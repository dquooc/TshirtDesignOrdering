# Bước 6 – Task 1: Phân tích database sản phẩm

Ngày đối chiếu: 12/11/2026. Nguồn: SQL Server `.\SQLEXPRESS`, database `TshirtDesignOrdering`, schema `dbo`; model `app/models/san_pham.py`.

## 1. Phạm vi và Skills

- Đã kiểm tra: không tìm thấy `AGENTS.md` ở gốc dự án hoặc trong các thư mục `app/`, `docs/`; không thấy skill cục bộ ở `.agents/skills`, `.codex/skills`.
- Skill đã đọc và áp dụng: `verification-before-completion` — đối chiếu kết luận với metadata thật và kiểm tra file báo cáo trước khi bàn giao. Không chạy kiểm thử tự động.
- Danh mục skill hiện có không có skill chuyên Python/FastAPI/SQLAlchemy/SQL Server phù hợp cho việc này. Không dùng skill dành cho PostgreSQL hoặc Next.js để suy luận cấu trúc SQL Server; không cài skill mới.
- Dùng SQLAlchemy Inspector để đọc cột, PK, FK, index và quan hệ ORM. Dialect MSSQL đang dùng không hỗ trợ `get_unique_constraints()` (trả `NotImplementedError`), nên đọc unique constraint từ `sys.indexes`, `sys.index_columns`, `sys.columns`; đọc CHECK, hành vi FK và trigger từ sys catalog.
- Chỉ truy vấn metadata, không đọc bản ghi sản phẩm, không thêm/sửa/xóa dữ liệu, không thay đổi model/backend. Đoạn Python đọc metadata chạy qua stdin, không tạo module mới.
- Phần mô tả công dụng cột là diễn giải theo tên cột và các ràng buộc đã đọc; nghiệp vụ chưa có API được ghi rõ là dự kiến.

## 2. Nhìn tổng thể

| Bảng | Vai trò |
|---|---|
| LoaiAo | Danh mục loại áo; một loại có thể có nhiều sản phẩm. |
| MauSac | Danh mục màu dùng cho biến thể. |
| KichThuoc | Danh mục size, số đo và gợi ý cân nặng. |
| SanPham | Thông tin chung: tên áo, loại áo, mô tả, chất liệu, giá cơ bản. |
| BienTheSanPham | Một tổ hợp sản phẩm–màu–size, có SKU, giá bán và tồn kho riêng. |
| HinhAnhSanPham | Đường dẫn ảnh sản phẩm; tùy chọn gắn thêm biến thể. |
| VungThietKe | Vị trí và hình chữ nhật cho vùng thiết kế thuộc sản phẩm. |

Có **51 cột**, **7 PK**, **7 FK đi ra từ 7 bảng**, **5 unique constraint** và **7 CHECK constraint**. Các bảng khác có thêm 3 FK tham chiếu nhóm sản phẩm, trình bày bên dưới.

### Cách đọc các bảng cột

- `NULL: Có`: có thể không cung cấp giá trị; `Không`: bắt buộc có giá trị, có thể do database sinh theo default/identity.
- `—` trong cột mặc định: không có DEFAULT. Riêng PK được đánh dấu `IDENTITY(1,1)` là cơ chế tự tăng, không phải DEFAULT.
- Mặc định `1`, `0` trong báo cáo tương ứng biểu thức SQL Server `((1))`, `((0))`.
- `datetime2(7)` được xác nhận từ `sys.columns.scale=7`.
- Tất cả 15 cột chuỗi trong nhóm này dùng collation thật **SQL_Latin1_General_CP1_CI_AS**. Điều này khác model.
- `nvarchar` lưu Unicode; `varchar` dùng mã ký tự theo collation. `decimal(p,s)` có tổng p chữ số, trong đó s chữ số thập phân; khi xử lý tiền nên giữ `Decimal`, tránh đổi sang float.
- `bit` biểu diễn 0/1. Database mặc định `TrangThai=1`; cách ứng dụng dùng cờ này để ẩn/hiện là nghiệp vụ cần triển khai sau.

## 3. Chi tiết 7 bảng

### 3.1. LoaiAo

Lưu loại áo để nhiều sản phẩm cùng tham chiếu; hình ảnh ở đây thuộc loại áo, khác ảnh chi tiết sản phẩm.

| Cột | Kiểu SQL Server | NULL | Mặc định / tự sinh | Ý nghĩa |
|---|---|---|---|---|
| MaLoaiAo | int | Không | IDENTITY(1,1) | Mã loại áo, PK |
| TenLoaiAo | nvarchar(100) | Không | — | Tên loại áo, unique |
| MoTa | nvarchar(1000) | Có | — | Mô tả loại |
| HinhAnh | nvarchar(500) | Có | — | Chuỗi tham chiếu ảnh của loại |
| TrangThai | bit | Không | 1 | Cờ trạng thái |
| NgayTao | datetime2(7) | Không | sysdatetime() | Thời điểm tạo |

- PK: `MaLoaiAo`, tên `PK__LoaiAo__1227D1AC1B3A4FA2`.
- Unique: `UQ__LoaiAo__F4356AD0CFBA85E8` trên `TenLoaiAo`.
- Không có FK đi ra; không có CHECK.
- Được `SanPham.MaLoaiAo` tham chiếu: một loại có thể có 0 hoặc nhiều sản phẩm.

### 3.2. MauSac

Danh mục màu được dùng lại giữa nhiều biến thể.

| Cột | Kiểu SQL Server | NULL | Mặc định / tự sinh | Ý nghĩa |
|---|---|---|---|---|
| MaMau | int | Không | IDENTITY(1,1) | Mã màu, PK |
| TenMau | nvarchar(100) | Không | — | Tên màu, unique |
| MaHex | varchar(20) | Có | — | Chuỗi mã màu; schema không kiểm tra định dạng hex |
| TrangThai | bit | Không | 1 | Cờ trạng thái |

- PK: `MaMau`, tên `PK__MauSac__3A5BBB7D6459BDCB`.
- Unique: `UQ__MauSac__332F6A9142D5CED3` trên `TenMau`.
- Không có FK đi ra; không có CHECK.
- Được `BienTheSanPham.MaMau` tham chiếu.

### 3.3. KichThuoc

Lưu size và thông tin số đo tham khảo. Các số đo ở bảng size không phải kích thước vùng thiết kế.

| Cột | Kiểu SQL Server | NULL | Mặc định / tự sinh | Ý nghĩa |
|---|---|---|---|---|
| MaKichThuoc | int | Không | IDENTITY(1,1) | Mã kích thước, PK |
| TenKichThuoc | varchar(20) | Không | — | Tên size, unique |
| ChieuRongCm | decimal(6,2) | Có | — | Chiều rộng theo cm |
| ChieuDaiCm | decimal(6,2) | Có | — | Chiều dài theo cm |
| CanNangGoiY | nvarchar(100) | Có | — | Nội dung gợi ý cân nặng, không phải cột số |
| TrangThai | bit | Không | 1 | Cờ trạng thái |

- PK: `MaKichThuoc`, tên `PK__KichThuo__22BFD66476DEE876`.
- Unique: `UQ__KichThuo__9D0743DAAE6528AA` trên `TenKichThuoc`.
- Không có FK đi ra; không có CHECK bảo đảm số đo dương.
- Được `BienTheSanPham.MaKichThuoc` tham chiếu.

### 3.4. SanPham

Lưu thông tin chung của áo. Màu, size và tồn kho cụ thể nằm ở biến thể.

| Cột | Kiểu SQL Server | NULL | Mặc định / tự sinh | Ý nghĩa |
|---|---|---|---|---|
| MaSanPham | int | Không | IDENTITY(1,1) | Mã sản phẩm, PK |
| MaLoaiAo | int | Không | — | FK tới LoaiAo |
| TenSanPham | nvarchar(200) | Không | — | Tên sản phẩm, không unique |
| MoTa | nvarchar(max) | Có | — | Mô tả dài |
| ChatLieu | nvarchar(150) | Có | — | Thông tin chất liệu |
| GiaCoBan | decimal(18,2) | Không | — | Giá cơ bản |
| TrangThai | bit | Không | 1 | Cờ trạng thái |
| NgayTao | datetime2(7) | Không | sysdatetime() | Thời điểm tạo |
| NgayCapNhat | datetime2(7) | Không | sysdatetime() | Giá trị ban đầu của thời điểm cập nhật |

- PK: `MaSanPham`, tên `PK__SanPham__FAC7442D468A24BB`.
- FK: `MaLoaiAo → dbo.LoaiAo.MaLoaiAo`.
- Không có unique constraint ngoài PK.
- CHECK `CK_SanPham_GiaCoBan`: `GiaCoBan >= 0`.
- `MoTa` có `max_length=-1` trong sys catalog, xác nhận là `nvarchar(max)`.
- Một sản phẩm có thể có nhiều biến thể, ảnh, vùng thiết kế và được `BanThietKe` tham chiếu.

### 3.5. BienTheSanPham

Mỗi dòng xác định một tổ hợp sản phẩm–màu–size có thể bán, với SKU và tồn kho riêng.

| Cột | Kiểu SQL Server | NULL | Mặc định / tự sinh | Ý nghĩa |
|---|---|---|---|---|
| MaBienThe | int | Không | IDENTITY(1,1) | Mã biến thể, PK |
| MaSanPham | int | Không | — | FK tới SanPham |
| MaMau | int | Không | — | FK tới MauSac |
| MaKichThuoc | int | Không | — | FK tới KichThuoc |
| MaSKU | varchar(100) | Không | — | Mã quản lý biến thể, unique |
| GiaBan | decimal(18,2) | Không | — | Giá bán riêng của biến thể |
| SoLuongTon | int | Không | 0 | Tồn kho của biến thể |
| TrangThai | bit | Không | 1 | Cờ trạng thái |
| NgayTao | datetime2(7) | Không | sysdatetime() | Thời điểm tạo |
| NgayCapNhat | datetime2(7) | Không | sysdatetime() | Thời điểm cập nhật ban đầu |

- PK: `MaBienThe`, tên `PK__BienTheS__3987CEF5CF2B6AF7`.
- Ba FK lần lượt tới `SanPham.MaSanPham`, `MauSac.MaMau`, `KichThuoc.MaKichThuoc`.
- Unique `UQ__BienTheS__318FCC49E2CA700E`: `MaSKU`.
- Unique `UQ_BienTheSanPham`: tổ hợp `(MaSanPham, MaMau, MaKichThuoc)`. Không được tạo hai biến thể trùng sản phẩm–màu–size, kể cả dùng SKU khác.
- CHECK `CK_BienTheSanPham_GiaBan`: `GiaBan >= 0`.
- CHECK `CK_BienTheSanPham_SoLuongTon`: `SoLuongTon >= 0`.
- Được `HinhAnhSanPham`, `ChiTietGioHang`, `ChiTietDonHang` tham chiếu.
- Không có ràng buộc buộc `GiaBan` phải bằng hoặc lớn hơn `SanPham.GiaCoBan`.

Ví dụ minh họa, không phải bản ghi đã đọc: áo A có biến thể đen–M và đen–L. Hai dòng có SKU và tồn kho riêng. Một sản phẩm không mặc nhiên có mọi tổ hợp màu–size; tổ hợp nào có dòng biến thể mới được lưu trong hệ thống.

### 3.6. HinhAnhSanPham

Lưu đường dẫn ảnh, không lưu dữ liệu ảnh dạng binary. Ảnh luôn thuộc một sản phẩm và có thể gắn thêm một biến thể.

| Cột | Kiểu SQL Server | NULL | Mặc định / tự sinh | Ý nghĩa |
|---|---|---|---|---|
| MaHinhAnh | int | Không | IDENTITY(1,1) | Mã ảnh, PK |
| MaSanPham | int | Không | — | FK tới SanPham |
| MaBienThe | int | Có | — | FK tùy chọn tới BienTheSanPham |
| DuongDanAnh | nvarchar(500) | Không | — | Đường dẫn/tham chiếu ảnh |
| LoaiAnh | varchar(20) | Không | 'mat_truoc' | Phân loại góc ảnh |
| LaAnhChinh | bit | Không | 0 | Đánh dấu ảnh chính |
| NgayTao | datetime2(7) | Không | sysdatetime() | Thời điểm tạo |

- PK: `MaHinhAnh`, tên `PK__HinhAnhS__A9C37A9B387DAFE1`.
- Hai FK tới `SanPham.MaSanPham` và `BienTheSanPham.MaBienThe`.
- Không có unique constraint ngoài PK.
- CHECK `CK_HinhAnhSanPham_LoaiAnh`: chỉ nhận `mat_truoc`, `mat_sau`, `ben_hong`, `chi_tiet`, `khac`.
- `MaBienThe=NULL` cho phép ảnh chung của sản phẩm.
- Schema không bảo đảm mỗi sản phẩm chỉ có một ảnh chính; không có unique index lọc theo `LaAnhChinh`.
- Hai FK độc lập chưa bảo đảm biến thể gắn vào ảnh thuộc chính `MaSanPham` của ảnh.

### 3.7. VungThietKe

Lưu một vùng hình chữ nhật theo sản phẩm và vị trí trên áo. Công dụng dự kiến là giới hạn nơi đặt nội dung thiết kế.

| Cột | Kiểu SQL Server | NULL | Mặc định / tự sinh | Ý nghĩa |
|---|---|---|---|---|
| MaVungThietKe | int | Không | IDENTITY(1,1) | Mã vùng, PK |
| MaSanPham | int | Không | — | FK tới SanPham |
| ViTri | varchar(30) | Không | — | Vị trí vùng trên áo |
| ToaDoX | decimal(10,2) | Không | 0 | Tọa độ X |
| ToaDoY | decimal(10,2) | Không | 0 | Tọa độ Y |
| ChieuRong | decimal(10,2) | Không | — | Chiều rộng vùng |
| ChieuCao | decimal(10,2) | Không | — | Chiều cao vùng |
| AnhPhu | nvarchar(500) | Có | — | Chuỗi tham chiếu ảnh phụ; cách dùng cần thống nhất khi làm thiết kế |
| NgayTao | datetime2(7) | Không | sysdatetime() | Thời điểm tạo |

- PK: `MaVungThietKe`, tên `PK__VungThie__C1D9AF3D2724BB97`.
- FK `MaSanPham → SanPham.MaSanPham`; không có unique constraint ngoài PK.
- CHECK `CK_VungThietKe_ChieuRong`: `ChieuRong > 0`.
- CHECK `CK_VungThietKe_ChieuCao`: `ChieuCao > 0`.
- CHECK `CK_VungThietKe_ViTri`: `mat_truoc`, `mat_sau`, `nguc_trai`, `nguc_phai`, `tay_trai`, `tay_phai`.
- Không có unique trên `(MaSanPham, ViTri)`: có thể lưu nhiều vùng cùng vị trí của một sản phẩm.
- Không có CHECK buộc X/Y không âm. Schema không cho biết đơn vị tọa độ/kích thước vùng là pixel, cm hay tỷ lệ; không được tự suy ra.
- Không có FK từ vùng thiết kế tới một ảnh cụ thể hoặc biến thể cụ thể.

## 4. Foreign Key, chỉ mục và quan hệ

### 4.1. Các FK thật của 7 bảng

| Tên FK | Cột bên con → cột bên cha | Khi xóa cha |
|---|---|---|
| FK_SanPham_LoaiAo | SanPham.MaLoaiAo → LoaiAo.MaLoaiAo | NO ACTION |
| FK_BienTheSanPham_SanPham | BienTheSanPham.MaSanPham → SanPham.MaSanPham | NO ACTION |
| FK_BienTheSanPham_MauSac | BienTheSanPham.MaMau → MauSac.MaMau | NO ACTION |
| FK_BienTheSanPham_KichThuoc | BienTheSanPham.MaKichThuoc → KichThuoc.MaKichThuoc | NO ACTION |
| FK_HinhAnhSanPham_SanPham | HinhAnhSanPham.MaSanPham → SanPham.MaSanPham | CASCADE |
| FK_HinhAnhSanPham_BienThe | HinhAnhSanPham.MaBienThe → BienTheSanPham.MaBienThe | NO ACTION |
| FK_VungThietKe_SanPham | VungThietKe.MaSanPham → SanPham.MaSanPham | CASCADE |

Cả 7 FK đều đang bật và trusted; khi sửa khóa cha đều `NO ACTION`.
`NO ACTION` nghĩa là thao tác vi phạm tham chiếu bị từ chối, không tự xóa/cập nhật dòng con.
`CASCADE` ở hai FK trên nghĩa là xóa sản phẩm có thể kéo theo ảnh/vùng, nhưng toàn bộ lệnh xóa vẫn có thể bị chặn bởi các FK khác, ví dụ biến thể hoặc bản thiết kế đang tham chiếu sản phẩm. Task này không thực hiện xóa.

Các FK đi vào từ bảng khác, đã xác nhận bằng Inspector:

| Tên FK | Quan hệ |
|---|---|
| FK_BanThietKe_SanPham | BanThietKe.MaSanPham → SanPham.MaSanPham |
| FK_ChiTietGioHang_BienThe | ChiTietGioHang.MaBienThe → BienTheSanPham.MaBienThe |
| FK_ChiTietDonHang_BienThe | ChiTietDonHang.MaBienThe → BienTheSanPham.MaBienThe |

Ba FK này không có cấu hình xóa cascade trong kết quả Inspector. Báo cáo không mở rộng phân tích nghiệp vụ giỏ hàng/đơn hàng.

### 4.2. Các index không unique

- `IX_SanPham_MaLoaiAo`: SanPham(MaLoaiAo).
- `IX_BienTheSanPham_MaSanPham`: BienTheSanPham(MaSanPham).
- `IX_BienTheSanPham_MaMau`: BienTheSanPham(MaMau).
- `IX_BienTheSanPham_MaKichThuoc`: BienTheSanPham(MaKichThuoc).
- `IX_HinhAnhSanPham_MaSanPham`: HinhAnhSanPham(MaSanPham).
- `IX_VungThietKe_MaSanPham`: VungThietKe(MaSanPham).

PK đều clustered. Năm unique constraint có các unique index tương ứng; không cộng chúng thành năm ràng buộc nghiệp vụ mới.

### 4.3. ERD của 7 bảng

```mermaid
erDiagram
    LoaiAo ||--o{ SanPham : MaLoaiAo
    SanPham ||--o{ BienTheSanPham : MaSanPham
    MauSac ||--o{ BienTheSanPham : MaMau
    KichThuoc ||--o{ BienTheSanPham : MaKichThuoc
    SanPham ||--o{ HinhAnhSanPham : MaSanPham
    BienTheSanPham |o--o{ HinhAnhSanPham : MaBienThe_tuy_chon
    SanPham ||--o{ VungThietKe : MaSanPham
```

- `||`: bên con tham chiếu đúng một cha bắt buộc.
- `o{`: một cha có thể có 0 đến nhiều dòng con. FK không bắt cha phải có ít nhất một dòng con.
- `|o` ở phía biến thể: một ảnh có thể không gắn biến thể hoặc gắn một biến thể.

**1–1**: một dòng liên kết tối đa một dòng phía kia, thường cần FK có unique. Không có quan hệ 1–1 giữa 7 bảng này.
**1–n**: một loại áo có nhiều sản phẩm, một sản phẩm có nhiều biến thể/ảnh/vùng. Một biến thể thuộc một sản phẩm, một màu và một size.

Thứ tự phụ thuộc khi dự kiến tạo dữ liệu: tạo loại áo, màu, size trước; tạo sản phẩm sau loại áo; tạo biến thể sau sản phẩm/màu/size; tạo ảnh theo sản phẩm và tùy chọn biến thể; tạo vùng theo sản phẩm.

### 4.4. Vì sao tách biến thể?

Nếu ghi danh sách màu và size trong một ô của SanPham, khó xác định màu–size nào thật sự có hàng và giá/tồn kho của từng tổ hợp.
Bảng BienTheSanPham cho mỗi tổ hợp một ID để ảnh, giỏ hàng và đơn hàng tham chiếu chính xác.
Danh mục màu/size được dùng lại; không lặp tên màu và thông tin số đo trên mỗi sản phẩm.
Unique tổ hợp ngăn hai dòng cùng sản phẩm–màu–size.

## 5. Đối chiếu SQLAlchemy Models

### 5.1. Phần đang khớp

Bảy class `LoaiAo`, `MauSac`, `KichThuoc`, `SanPham`, `BienTheSanPham`, `HinhAnhSanPham`, `VungThietKe` có `__tablename__` đúng tên bảng và schema `dbo`.

Đối chiếu thấy khớp danh sách 51 cột, PK, nullable, độ dài chuỗi, precision/scale decimal, mặc định và các cột tự tăng. `Integer` ứng với int; `NVARCHAR(None)` của SanPham.MoTa được MSSQL biên dịch thành nvarchar(max); `DATETIME2` không chỉ định precision phù hợp mặc định 7 của database.
Các FK và hai khai báo `ondelete="CASCADE"` trong model khớp metadata thật. Các tập cột unique khớp, dù 4 tên constraint khác nhau.

### 5.2. relationship và back_populates hiện có

Trong mỗi cặp dưới đây, hai phía khai báo `back_populates` trỏ về tên thuộc tính đối ứng:

| Phía cha, dạng danh sách | Phía con, dạng đối tượng |
|---|---|
| LoaiAo.san_pham | SanPham.loai_ao |
| MauSac.bien_the_san_pham | BienTheSanPham.mau_sac |
| KichThuoc.bien_the_san_pham | BienTheSanPham.kich_thuoc |
| SanPham.bien_the_san_pham | BienTheSanPham.san_pham |
| SanPham.hinh_anh_san_pham | HinhAnhSanPham.san_pham |
| SanPham.vung_thiet_ke | VungThietKe.san_pham |
| BienTheSanPham.hinh_anh_san_pham | HinhAnhSanPham.bien_the_san_pham |

Inspector ORM xác nhận các phía danh sách là ONETOMANY (`uselist=True`), phía đối tượng là MANYTOONE (`uselist=False`).
Ảnh có `MaBienThe=NULL` thì thuộc tính `bien_the_san_pham` có thể là None.
Model còn có các cặp `SanPham.ban_thiet_ke ↔ BanThietKe.san_pham`,
`BienTheSanPham.chi_tiet_gio_hang ↔ ChiTietGioHang.bien_the_san_pham`,
`BienTheSanPham.chi_tiet_don_hang ↔ ChiTietDonHang.bien_the_san_pham`, phù hợp ba FK bên ngoài đã đọc.

### 5.3. ForeignKey khác relationship như thế nào?

Ví dụ chính trong SanPham:

```python
ForeignKey("dbo.LoaiAo.MaLoaiAo", name="FK_SanPham_LoaiAo")
loai_ao = relationship("LoaiAo", back_populates="san_pham")
```

Đoạn trên là trích dẫn code hiện có, không phải thay đổi model.

- `ForeignKey` mô tả ràng buộc của cột MaLoaiAo: ID phải tham chiếu một loại áo tồn tại. Ràng buộc SQL Server thật bảo vệ tính hợp lệ ngay cả khi ứng dụng không dùng ORM.
- `relationship` cho phép làm việc bằng đối tượng Python: `san_pham.loai_ao` thay vì tự tìm loại áo bằng ID mỗi lần. Nó không tạo thêm cột, không thay FK và có thể phát sinh truy vấn khi truy cập.
- `back_populates="san_pham"` nối với `LoaiAo.san_pham` để ORM quản lý hai chiều. Nó không phải unique constraint hoặc quy tắc phân quyền.
- Khai báo model không tự thay database đang tồn tại. Task này không gọi create_all hay migration.

## 6. Khác biệt và điểm cần lưu ý

### 6.1. Collation khác nhau ở 15 cột chuỗi

Model khai báo **Vietnamese_CI_AS**, database thật là **SQL_Latin1_General_CP1_CI_AS** ở:

- LoaiAo: TenLoaiAo, MoTa, HinhAnh.
- MauSac: TenMau, MaHex.
- KichThuoc: TenKichThuoc, CanNangGoiY.
- SanPham: TenSanPham, MoTa, ChatLieu.
- BienTheSanPham: MaSKU.
- HinhAnhSanPham: DuongDanAnh, LoaiAnh.
- VungThietKe: ViTri, AnhPhu.

Đây là khác biệt metadata thực tế, không phải kết luận dữ liệu đã bị lỗi.
Các phép so sánh/sắp xếp hiện tại do collation thật của SQL Server quyết định; khai báo model không đổi collation cột đã có.
Nên xác nhận quy tắc tiếng Việt mong muốn, rồi ở task sửa phù hợp có thể đồng bộ model theo database hiện tại. Nếu muốn đổi database thì cần đánh giá riêng dữ liệu/index/tác động, không tự thực hiện trong Task 1.

### 6.2. Bốn tên unique constraint không khớp

| Cột được bảo vệ | Tên trong SQL Server | Tên trong model |
|---|---|---|
| LoaiAo.TenLoaiAo | UQ__LoaiAo__F4356AD0CFBA85E8 | UQ__LoaiAo__F4356AD0F096C11E |
| MauSac.TenMau | UQ__MauSac__332F6A9142D5CED3 | UQ__MauSac__332F6A91A97CF81D |
| KichThuoc.TenKichThuoc | UQ__KichThuo__9D0743DAAE6528AA | UQ__KichThuo__9D0743DA730DEEFD |
| BienTheSanPham.MaSKU | UQ__BienTheS__318FCC49E2CA700E | UQ__BienTheS__318FCC4903DD66CB |

Unique tổ hợp `UQ_BienTheSanPham` khớp cả tên và cột. Tên tự sinh khác nhau không làm mất bảo vệ unique của database thật; không nên xử lý lỗi tương lai dựa vào tên model đang sai. Có thể đồng bộ tên model ở task riêng sau khi được yêu cầu.

### 6.3. CHECK và index chưa được mô tả đầy đủ trong model

Bảy CHECK đã liệt kê ở mục 3 đều đang bật và trusted, nhưng file model không khai báo `CheckConstraint`.
Sáu index không unique ở mục 4.2 cũng chưa được khai báo trong model.
Backend vẫn chịu CHECK của database thật. Khi xây schema/API sau này, cần phản hồi rõ lỗi giá/tồn kho âm, kích thước vùng không dương, loại ảnh/vị trí không hợp lệ; không giả định model đã kiểm tra sẵn.

### 6.4. NgayCapNhat không tự đổi mỗi lần UPDATE

SanPham và BienTheSanPham có DEFAULT sysdatetime() cho NgayCapNhat, nhưng không có trigger trên 7 bảng và model không có `onupdate` cho cột này.
DEFAULT chỉ cấp giá trị lúc INSERT khi không truyền cột, không tự làm mới khi UPDATE.
Ở task cập nhật sản phẩm sau này cần chủ động xử lý thời điểm cập nhật theo quy tắc thống nhất.

### 6.5. Những quy tắc schema chưa bảo đảm

- Ảnh gắn biến thể cần kiểm tra biến thể thuộc đúng sản phẩm; hai FK hiện tại chưa đủ bảo đảm điều đó.
- Chưa có ràng buộc mỗi sản phẩm chỉ một ảnh chính. Cần chốt đây có phải quy tắc mong muốn không trước khi triển khai.
- Nhiều vùng cùng vị trí đang được phép; không tự xem đây là lỗi.
- Đơn vị và hệ tọa độ vùng thiết kế, vai trò cụ thể của AnhPhu chưa thể xác định chỉ từ metadata.
- Chưa có CHECK định dạng MaHex, số đo size dương hoặc liên hệ GiaBan–GiaCoBan.
- Không có FK hay CHECK tự bảo đảm danh mục đang hoạt động khi tạo biến thể; lọc trạng thái và quyền admin thuộc logic API tương lai.
- Chưa kiểm tra bản ghi nên không kết luận có ảnh sai sản phẩm, nhiều ảnh chính hay dữ liệu bất thường đang tồn tại.

Các điểm này là thông tin để quyết định ở các task tiếp theo; Task 1 không sửa model/schema/database.

## 7. Luồng nghiệp vụ dự kiến

### 7.1. Khách hàng xem sản phẩm

1. Xem danh sách áo: dữ liệu chính từ SanPham, có thể kết hợp LoaiAo.
2. Chọn sản phẩm: đọc tên, mô tả, chất liệu, GiaCoBan.
3. Xem màu và size: đọc các biến thể của sản phẩm rồi nối MauSac, KichThuoc. Dùng GiaBan, SoLuongTon của biến thể được chọn; không suy ra mọi tổ hợp đều có hàng.
4. Xem ảnh: đọc HinhAnhSanPham theo MaSanPham; nếu chọn biến thể thì có thể ưu tiên ảnh gắn đúng MaBienThe và kết hợp ảnh chung.
5. Khi có chức năng thiết kế: đọc VungThietKe của sản phẩm để biết các vùng được cấu hình.

Database đã có cột và quan hệ để truy vấn các dữ liệu trên. API liệt kê/chi tiết, phân trang, tìm kiếm, lọc trạng thái và quy tắc ưu tiên ảnh đều là nghiệp vụ dự kiến, chưa được Task 1 triển khai.

### 7.2. Admin quản lý sản phẩm

1. Dùng danh mục LoaiAo, MauSac, KichThuoc đã có hoặc được quản lý ở bước phù hợp.
2. Tạo SanPham thuộc một loại áo.
3. Thiết lập BienTheSanPham theo màu–size, SKU, giá và tồn kho.
4. Gắn HinhAnhSanPham cho sản phẩm và tùy chọn biến thể.
5. Thiết lập VungThietKe theo sản phẩm nếu cần.

Database hỗ trợ lưu các quan hệ đó, cùng FK/unique/CHECK đã ghi nhận.
Endpoint admin sản phẩm, validation đầu vào, transaction cho một chuỗi thao tác, lưu file ảnh, kiểm tra quyền và chính sách sản phẩm chưa có biến thể là phần sẽ cần thiết kế/triển khai sau.
Vai trò quan_tri trong authentication hiện có không tự biến thành quyền trên API sản phẩm chưa được tạo.

## 8. Cần hiểu trước Task 2

1. Phân biệt dữ liệu chung của sản phẩm với giá/tồn kho của một biến thể.
2. Hiểu PK là định danh, FK là tham chiếu, unique là chống trùng; NULL khác 0 hoặc chuỗi rỗng.
3. Hiểu default của database khác giá trị client gửi và khác cập nhật tự động.
4. Tập đọc quan hệ 1–n, phân biệt danh sách ORM và đối tượng ORM.
5. Biết CHECK thật để xây validation sau này, không sửa database theo giả định.
6. Hiểu JOIN dữ liệu khác việc tạo bảng mới; truy cập relationship có thể phát sinh thêm SQL, cần chọn cách tải dữ liệu phù hợp khi viết API.
7. Khi có API, schema đầu ra cần chọn trường và cấu trúc trả về; SQLAlchemy model không thay thế Pydantic schema.
8. Chốt quy tắc ảnh chính, ảnh theo biến thể và hệ tọa độ vùng trước khi triển khai phần có liên quan.

Swagger `/docs` hiện vẫn phục vụ các endpoint đã có. Task 1 không tạo endpoint sản phẩm, nên chưa có API sản phẩm để thử trong Swagger. Các task sau sẽ dùng Swagger khi bắt đầu tạo API; nếu cần kiểm tra kết nối, có sẵn `GET /health/database`.

## 9. Ghi nhớ ngắn

- **Model**: ánh xạ bảng/cột SQL Server sang class/thuộc tính Python để truy vấn bằng ORM.
- **Foreign Key**: bảo đảm ID tham chiếu tồn tại và quy định tác động khi sửa/xóa khóa cha.
- **Relationship**: giúp truy cập các đối tượng Python có liên quan qua các FK, ví dụ san_pham.loai_ao và san_pham.bien_the_san_pham.
- **Biến thể sản phẩm**: một tổ hợp sản phẩm–màu–size có SKU, giá và tồn kho riêng.
- **Nguồn dữ liệu API sản phẩm sau này**: SanPham và LoaiAo cho thông tin chung; BienTheSanPham cùng MauSac/KichThuoc cho lựa chọn mua; HinhAnhSanPham cho ảnh; VungThietKe cho cấu hình vùng thiết kế.

Task 1 kết thúc ở báo cáo này. Chưa bắt đầu Task 2.
