# 35 — Đọc trực tiếp app/models/thiet_ke.py

Ngày đối chiếu: **09/12/2026** — Asia/Saigon. Source [app/models/thiet_ke.py](../../app/models/thiet_ke.py), **142 dòng**. [Lộ trình](00_LO_TRINH.md).

## Nhiệm vụ và điều cần hiểu

Từng lớp, cột, khóa, quan hệ và ràng buộc trong file.

- Mỗi lớp trong file ánh xạ một bảng; Column/ForeignKey/relationship/constraint là cấu trúc Model, không phải endpoint hoặc câu lệnh chạy migration.
- Đơn giá/tiền lịch sử nằm trong Model đơn/chi tiết, GiaBan hiện tại ở biến thể. Lớp ThanhToan/VanChuyen tồn tại không chứng minh đã tích hợp cổng thu tiền/đơn vị giao hàng.
- Chỉ đối chiếu source Model trong lượt này, không truy vấn metadata hoặc dữ liệu SQL Server để khẳng định database thật đang khớp hoàn toàn.

Code trích nguyên văn theo từng khoảng dòng, tối đa 18 dòng mỗi khối. Một khối có thể là đoạn giữa hàm/câu lệnh nhiều dòng, không phải chương trình độc lập để copy chạy. Các đoạn lặp dùng cùng mục cú pháp; không bỏ qua nhánh có nghiệp vụ riêng. Số dòng là mốc source lúc xuất.

## Import và liên kết file

| Dòng | Import | Vai trò | Liên kết bài đích |
| --- | --- | --- | --- |
| 1 | `from sqlalchemy import CheckConstraint, Column, DECIMAL, ForeignKey, Integer, text` | Import `CheckConstraint, Column, DECIMAL, ForeignKey, Integer, text`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. CheckConstraint: Biểu thức ràng buộc giá trị SQL; chỉ đọc Model không chứng minh DB thật đã áp dụng. Column: Khai báo cột ORM: tên Python có thể khác tên SQL; không tự ALTER bảng. DECIMAL: Số thập phân SQL với độ chính xác và số lẻ cụ thể. ForeignKey: Khai báo liên kết cột tới bảng/cột đích; không thay relationship Python. Integer: Số nguyên SQL; API còn kiểm phạm vi INT32 ở các nơi tương ứng. text: Biểu thức SQL dạng chuỗi được định nghĩa trong source; không ghép chuỗi người dùng thành SQL. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 2 | `from sqlalchemy.dialects.mssql import BIT, DATETIME2, NVARCHAR, VARCHAR` | Import `BIT, DATETIME2, NVARCHAR, VARCHAR`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. BIT: Cờ boolean SQL Server. DATETIME2: Ngày giờ SQL Server, không tự gắn timezone Python. NVARCHAR: Chuỗi Unicode SQL Server; giới hạn lưu trữ được kiểm theo UTF16 ở các Schema cần thiết. VARCHAR: Chuỗi SQL không Unicode theo kiểu cột, có collation riêng. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 3 | `from sqlalchemy.orm import relationship` | Import `relationship`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. relationship: Điều hướng giữa đối tượng ORM; không phải một cột mới trong SQL. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 5 | `from app.db.database import Base` | Lấy `Base` từ module dự án `app.db.database`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [Base](02_DATABASE.md) |

## Cú pháp dùng lại khi đọc các đoạn dưới

- `def` định nghĩa hàm; `async def` là hàm bất đồng bộ. Hàm chỉ chạy khi được gọi; annotation `x: Kieu` và `-> Kieu` mô tả kiểu, không tự tạo dữ liệu.
- `=` gán; `==` so bằng; `!=` khác; `is None` kiểm không có đối tượng. `and/or/not` nối điều kiện Python và có ngắt sớm; `&`, `or_`, `.in_` trong biểu thức SQL có ý nghĩa SQL riêng.
- `a > b`, `>=`, `<`, `<=` so giới hạn; `in`/`not in` kiểm thuộc tập/khóa theo đối tượng, không phải tự truy vấn. `len` đếm; `any` có ít nhất một điều kiện đúng; `all` tất cả đúng.
- `for` duyệt từng phần tử; `if/elif/else` chọn nhánh; `return` kết thúc và trả giá trị; không có return khi đi hết thân thì None. `yield` tạm đưa giá trị và chạy tiếp phần dọn sau đó.
- `try/except` chọn cách xử lý lỗi; `raise` ném lỗi, `raise` trống ném lại; `from loi` giữ nguyên nhân. `finally` dọn kể cả khi có lỗi. HTTPException không tự rollback.
- `list`, `dict`, `tuple`, `set` là danh sách, ánh xạ, bộ giá trị, tập không trùng. `{}` rỗng là dict, `set()` mới tạo tập rỗng. `*` bung dãy; `**` bung dict thành đối số có tên; dấu `*` ở tham số nhận nhiều đối số khác với nhân số.
- Comprehension là biểu thức duyệt để tạo list/dict/set; generator cho kết quả khi được tiêu thụ. `lambda` là hàm ngắn. Các biểu thức xuất hiện sẽ được diễn giải theo đúng biến nguồn ở từng dòng.
- `with` dùng cơ chế vào/ra ngữ cảnh để dọn file/khóa; không mặc định commit SQL. Chuỗi `f"...{x}..."` chèn giá trị; `r"..."` giữ ký tự escape theo raw string.
- Tạo `select/update/delete` là dựng câu SQL, `execute/scalar/scalars/get` của Session mới truy cập. Gán thuộc tính ORM là thay trong phiên; flush khác commit, rollback chỉ hủy phần chưa commit. Chi tiết mỗi phương thức được giải thích tại lần xuất hiện đầu trong bài.

Các từ/đoạn lặp lại không được diễn giải lại toàn bộ cú pháp; đối chiếu phần này và lần dùng đầu, nhưng từng điều kiện/tham số/hành vi vẫn được chỉ đúng dòng.

## Đọc từ dòng đầu đến dòng cuối

**app/models/thiet_ke.py, dòng 1–1:**

```python
from sqlalchemy import CheckConstraint, Column, DECIMAL, ForeignKey, Integer, text
```

- Dòng 1: Import `CheckConstraint, Column, DECIMAL, ForeignKey, Integer, text`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. CheckConstraint: Biểu thức ràng buộc giá trị SQL; chỉ đọc Model không chứng minh DB thật đã áp dụng. Column: Khai báo cột ORM: tên Python có thể khác tên SQL; không tự ALTER bảng. DECIMAL: Số thập phân SQL với độ chính xác và số lẻ cụ thể. ForeignKey: Khai báo liên kết cột tới bảng/cột đích; không thay relationship Python. Integer: Số nguyên SQL; API còn kiểm phạm vi INT32 ở các nơi tương ứng. text: Biểu thức SQL dạng chuỗi được định nghĩa trong source; không ghép chuỗi người dùng thành SQL.

**app/models/thiet_ke.py, dòng 2–2:**

```python
from sqlalchemy.dialects.mssql import BIT, DATETIME2, NVARCHAR, VARCHAR
```

- Dòng 2: Import `BIT, DATETIME2, NVARCHAR, VARCHAR`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. BIT: Cờ boolean SQL Server. DATETIME2: Ngày giờ SQL Server, không tự gắn timezone Python. NVARCHAR: Chuỗi Unicode SQL Server; giới hạn lưu trữ được kiểm theo UTF16 ở các Schema cần thiết. VARCHAR: Chuỗi SQL không Unicode theo kiểu cột, có collation riêng.

**app/models/thiet_ke.py, dòng 3–3:**

```python
from sqlalchemy.orm import relationship
```

- Dòng 3: Import `relationship`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. relationship: Điều hướng giữa đối tượng ORM; không phải một cột mới trong SQL.

Dòng 4–4: chỉ là khoảng trống phân tách trình bày.

**app/models/thiet_ke.py, dòng 5–5:**

```python
from app.db.database import Base
```

- Dòng 5: Lấy `Base` từ module dự án `app.db.database`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

Dòng 6–7: chỉ là khoảng trống phân tách trình bày.

### Lớp `BanThietKe` — dòng 8–66

Kế thừa `Base`. Ánh xạ bảng `dbo.BanThietKe`. Không có endpoint riêng; đối tượng được API/Services tạo/đọc qua Session.

| Dòng | Trường/thuộc tính | Kiểu/vai trò | Yêu cầu | Khai báo giá trị/ràng buộc đúng source |
| --- | --- | --- | --- | --- |
| 15 | `ma_ban_thiet_ke` | `ORM Column` | Theo Column/FK/relationship | `Column('MaBanThietKe', Integer, primary_key=True, autoincrement=True)` |
| 18 | `ma_nguoi_dung` | `ORM Column` | Theo Column/FK/relationship | `Column('MaNguoiDung', Integer, ForeignKey('dbo.NguoiDung.MaNguoiDung', name='FK_BanThietKe_NguoiDung'), nullable=False)` |
| 24 | `ma_san_pham` | `ORM Column` | Theo Column/FK/relationship | `Column('MaSanPham', Integer, ForeignKey('dbo.SanPham.MaSanPham', name='FK_BanThietKe_SanPham'), nullable=False)` |
| 30 | `ten_ban_thiet_ke` | `ORM Column` | Theo Column/FK/relationship | `Column('TenBanThietKe', NVARCHAR(200, collation='Vietnamese_CI_AS'), nullable=False)` |
| 35 | `du_lieu_mat_truoc` | `ORM Column` | Theo Column/FK/relationship | `Column('DuLieuMatTruoc', NVARCHAR(None, collation='Vietnamese_CI_AS'), nullable=True)` |
| 38 | `du_lieu_mat_sau` | `ORM Column` | Theo Column/FK/relationship | `Column('DuLieuMatSau', NVARCHAR(None, collation='Vietnamese_CI_AS'), nullable=True)` |
| 41 | `anh_xem_truoc` | `ORM Column` | Theo Column/FK/relationship | `Column('AnhXemTruoc', NVARCHAR(500, collation='Vietnamese_CI_AS'), nullable=True)` |
| 44 | `da_luu` | `ORM Column` | Theo Column/FK/relationship | `Column('DaLuu', BIT, nullable=False, server_default=text('((1))'))` |
| 45 | `du_lieu_san_xuat` | `ORM Column` | Theo Column/FK/relationship | `Column('DuLieuSanXuat', NVARCHAR(None), nullable=True)` |
| 46 | `ngay_tao` | `ORM Column` | Theo Column/FK/relationship | `Column('NgayTao', DATETIME2, nullable=False, server_default=text('(sysdatetime())'))` |
| 49 | `ngay_cap_nhat` | `ORM Column` | Theo Column/FK/relationship | `Column('NgayCapNhat', DATETIME2, nullable=False, server_default=text('(sysdatetime())'))` |
| 56 | `nguoi_dung` | `ORM relationship` | Theo Column/FK/relationship | `relationship('NguoiDung', back_populates='ban_thiet_ke')` |
| 57 | `san_pham` | `ORM relationship` | Theo Column/FK/relationship | `relationship('SanPham', back_populates='ban_thiet_ke')` |
| 58 | `chi_tiet_ban_thiet_ke` | `ORM relationship` | Theo Column/FK/relationship | `relationship('ChiTietBanThietKe', back_populates='ban_thiet_ke')` |
| 61 | `chi_tiet_gio_hang` | `ORM relationship` | Theo Column/FK/relationship | `relationship('ChiTietGioHang', back_populates='ban_thiet_ke')` |
| 64 | `chi_tiet_don_hang` | `ORM relationship` | Theo Column/FK/relationship | `relationship('ChiTietDonHang', back_populates='ban_thiet_ke')` |

Các khai báo được trích nguyên bên dưới. Với Schema, kiểu chứa None chỉ cho phép null; không tự cho bỏ trường nếu không có mặc định. Validator có thể từ chối null gửi tường minh. Với Model, nullable/server_default là SQL, không phải Field của Pydantic.

**Nơi lớp được dùng/import/kế thừa:**

- [app/api/anh_tai_len.py](14_API_ANH_TAI_LEN.md) — source dòng 12 — import BanThietKe.
- [app/api/anh_tai_len.py](14_API_ANH_TAI_LEN.md) — source dòng 104 — tham chiếu BanThietKe.
- [app/api/anh_tai_len.py](14_API_ANH_TAI_LEN.md) — source dòng 106 — tham chiếu BanThietKe.
- [app/api/anh_tai_len.py](14_API_ANH_TAI_LEN.md) — source dòng 107 — tham chiếu BanThietKe.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 11 — import BanThietKe.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 67 — tham chiếu BanThietKe.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 70 — tham chiếu BanThietKe.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 71 — tham chiếu BanThietKe.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 72 — tham chiếu BanThietKe.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 92 — tham chiếu BanThietKe.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 93 — tham chiếu BanThietKe.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 94 — tham chiếu BanThietKe.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 147 — gọi BanThietKe.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 147 — tham chiếu BanThietKe.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 190 — tham chiếu BanThietKe.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 191 — tham chiếu BanThietKe.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 192 — tham chiếu BanThietKe.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 193 — tham chiếu BanThietKe.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 236 — tham chiếu BanThietKe.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 237 — tham chiếu BanThietKe.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 240 — tham chiếu BanThietKe.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 242 — tham chiếu BanThietKe.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 281 — tham chiếu BanThietKe.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 282 — tham chiếu BanThietKe.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 285 — tham chiếu BanThietKe.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 287 — tham chiếu BanThietKe.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 372 — tham chiếu BanThietKe.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 373 — tham chiếu BanThietKe.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 374 — tham chiếu BanThietKe.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 375 — tham chiếu BanThietKe.
- [app/models/__init__.py](55_KHOI_TAO_APP_MODELS.md) — source dòng 21 — import BanThietKe.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 12 — import BanThietKe.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 51 — tham chiếu BanThietKe.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 56 — tham chiếu BanThietKe.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 57 — tham chiếu BanThietKe.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 59 — tham chiếu BanThietKe.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 60 — tham chiếu BanThietKe.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 63 — tham chiếu BanThietKe.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 308 — tham chiếu BanThietKe.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 309 — tham chiếu BanThietKe.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 325 — tham chiếu BanThietKe.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 10 — import BanThietKe.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 43 — tham chiếu BanThietKe.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 46 — tham chiếu BanThietKe.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 47 — tham chiếu BanThietKe.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 48 — tham chiếu BanThietKe.
- [app/services/san_xuat.py](24_SERVICES_SAN_XUAT.md) — source dòng 16 — import BanThietKe.
- [app/services/san_xuat.py](24_SERVICES_SAN_XUAT.md) — source dòng 69 — tham chiếu BanThietKe.
- [app/services/san_xuat.py](24_SERVICES_SAN_XUAT.md) — source dòng 81 — tham chiếu BanThietKe.
- [app/services/thiet_ke.py](23_SERVICES_THIET_KE.md) — source dòng 8 — import BanThietKe.
- [app/services/thiet_ke.py](23_SERVICES_THIET_KE.md) — source dòng 34 — tham chiếu BanThietKe.
- [app/services/thiet_ke.py](23_SERVICES_THIET_KE.md) — source dòng 55 — tham chiếu BanThietKe.
- [app/services/thiet_ke.py](23_SERVICES_THIET_KE.md) — source dòng 56 — tham chiếu BanThietKe.
- [app/services/thiet_ke.py](23_SERVICES_THIET_KE.md) — source dòng 57 — tham chiếu BanThietKe.
- [app/services/thiet_ke.py](23_SERVICES_THIET_KE.md) — source dòng 58 — tham chiếu BanThietKe.
- [app/services/thiet_ke.py](23_SERVICES_THIET_KE.md) — source dòng 68 — gọi BanThietKe.
- [app/services/thiet_ke.py](23_SERVICES_THIET_KE.md) — source dòng 68 — tham chiếu BanThietKe.
- [app/services/thiet_ke.py](23_SERVICES_THIET_KE.md) — source dòng 109 — tham chiếu BanThietKe.
- [app/services/thiet_ke.py](23_SERVICES_THIET_KE.md) — source dòng 110 — tham chiếu BanThietKe.
- [app/services/thiet_ke.py](23_SERVICES_THIET_KE.md) — source dòng 111 — tham chiếu BanThietKe.
- [app/services/thiet_ke.py](23_SERVICES_THIET_KE.md) — source dòng 112 — tham chiếu BanThietKe.
- [app/services/thiet_ke.py](23_SERVICES_THIET_KE.md) — source dòng 141 — tham chiếu BanThietKe.
- [app/services/thiet_ke.py](23_SERVICES_THIET_KE.md) — source dòng 142 — tham chiếu BanThietKe.
- [app/services/thiet_ke.py](23_SERVICES_THIET_KE.md) — source dòng 143 — tham chiếu BanThietKe.
- [app/services/tinh_gia.py](17_SERVICES_TINH_GIA.md) — source dòng 10 — import BanThietKe.
- [app/services/tinh_gia.py](17_SERVICES_TINH_GIA.md) — source dòng 31 — tham chiếu BanThietKe.
- [app/services/tinh_gia.py](17_SERVICES_TINH_GIA.md) — source dòng 32 — tham chiếu BanThietKe.
- [app/services/tinh_gia.py](17_SERVICES_TINH_GIA.md) — source dòng 33 — tham chiếu BanThietKe.
- [app/services/tinh_gia.py](17_SERVICES_TINH_GIA.md) — source dòng 34 — tham chiếu BanThietKe.
- [app/services/tinh_gia.py](17_SERVICES_TINH_GIA.md) — source dòng 35 — tham chiếu BanThietKe.

**app/models/thiet_ke.py, dòng 8–25:**

```python
class BanThietKe(Base):
    __tablename__ = "BanThietKe"
    __table_args__ = (
        CheckConstraint("DuLieuSanXuat IS NULL OR ISJSON(DuLieuSanXuat) = 1", name="CK_BanThietKe_DuLieuSanXuat"),
        {"schema": "dbo"},
    )

    ma_ban_thiet_ke = Column(
        "MaBanThietKe", Integer, primary_key=True, autoincrement=True
    )
    ma_nguoi_dung = Column(
        "MaNguoiDung",
        Integer,
        ForeignKey("dbo.NguoiDung.MaNguoiDung", name="FK_BanThietKe_NguoiDung"),
        nullable=False,
    )
    ma_san_pham = Column(
        "MaSanPham",
```

- Dòng 9: Đặt tên bảng SQL là `'BanThietKe'`. Tên lớp Python không bắt buộc trùng tên SQL; khai báo không tự tạo bảng.
- Dòng 10: Khai báo schema dbo/ràng buộc bảng theo source. Unique chặn trùng, CHECK kiểm giá trị. Không suy DB thực tế đã đúng chỉ vì Model có khai báo.
  - `CheckConstraint`: Biểu thức ràng buộc giá trị SQL; chỉ đọc Model không chứng minh DB thật đã áp dụng.
- Dòng 15: Ánh xạ thuộc tính `ma_ban_thiet_ke` tới cột SQL `'MaBanThietKe'`. Mã bản thiết kế, không phải mã một thành phần. primary_key=True; autoincrement=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
  - `Column`: Khai báo cột ORM: tên Python có thể khác tên SQL; không tự ALTER bảng.
- Dòng 18: Ánh xạ thuộc tính `ma_nguoi_dung` tới cột SQL `'MaNguoiDung'`. Mã tài khoản/chủ sở hữu; ở API bảo vệ thường lấy từ người dùng đã xác thực. nullable=False. Khóa ngoại: `ForeignKey('dbo.NguoiDung.MaNguoiDung', name='FK_BanThietKe_NguoiDung')`. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
  - `ForeignKey`: Khai báo liên kết cột tới bảng/cột đích; không thay relationship Python.
- Dòng 24: Ánh xạ thuộc tính `ma_san_pham` tới cột SQL `'MaSanPham'`. Mã sản phẩm cụ thể; khác MaLoaiAo và MaBienThe. nullable=False. Khóa ngoại: `ForeignKey('dbo.SanPham.MaSanPham', name='FK_BanThietKe_SanPham')`. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.

**app/models/thiet_ke.py, dòng 26–43:**

```python
        Integer,
        ForeignKey("dbo.SanPham.MaSanPham", name="FK_BanThietKe_SanPham"),
        nullable=False,
    )
    ten_ban_thiet_ke = Column(
        "TenBanThietKe",
        NVARCHAR(200, collation="Vietnamese_CI_AS"),
        nullable=False,
    )
    du_lieu_mat_truoc = Column(
        "DuLieuMatTruoc", NVARCHAR(None, collation="Vietnamese_CI_AS"), nullable=True
    )
    du_lieu_mat_sau = Column(
        "DuLieuMatSau", NVARCHAR(None, collation="Vietnamese_CI_AS"), nullable=True
    )
    anh_xem_truoc = Column(
        "AnhXemTruoc", NVARCHAR(500, collation="Vietnamese_CI_AS"), nullable=True
    )
```

- Dòng 30: Ánh xạ thuộc tính `ten_ban_thiet_ke` tới cột SQL `'TenBanThietKe'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 35: Ánh xạ thuộc tính `du_lieu_mat_truoc` tới cột SQL `'DuLieuMatTruoc'`. Chuỗi dữ liệu/metadata của thiết kế; không thay bảng chi tiết. nullable=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 38: Ánh xạ thuộc tính `du_lieu_mat_sau` tới cột SQL `'DuLieuMatSau'`. Chuỗi dữ liệu/metadata mặt sau, cũng được đối chiếu vùng cắt. nullable=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 41: Ánh xạ thuộc tính `anh_xem_truoc` tới cột SQL `'AnhXemTruoc'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.

**app/models/thiet_ke.py, dòng 44–61:**

```python
    da_luu = Column("DaLuu", BIT, nullable=False, server_default=text("((1))"))
    du_lieu_san_xuat = Column("DuLieuSanXuat", NVARCHAR(None), nullable=True)
    ngay_tao = Column(
        "NgayTao", DATETIME2, nullable=False, server_default=text("(sysdatetime())")
    )
    ngay_cap_nhat = Column(
        "NgayCapNhat",
        DATETIME2,
        nullable=False,
        server_default=text("(sysdatetime())"),
    )

    nguoi_dung = relationship("NguoiDung", back_populates="ban_thiet_ke")
    san_pham = relationship("SanPham", back_populates="ban_thiet_ke")
    chi_tiet_ban_thiet_ke = relationship(
        "ChiTietBanThietKe", back_populates="ban_thiet_ke"
    )
    chi_tiet_gio_hang = relationship(
```

- Dòng 44: Ánh xạ thuộc tính `da_luu` tới cột SQL `'DaLuu'`. Trạng thái lưu bản; không phải cờ ẩn bản đã đặt. nullable=False; server_default=text('((1))'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 45: Ánh xạ thuộc tính `du_lieu_san_xuat` tới cột SQL `'DuLieuSanXuat'`. JSON đã bảo toàn khi đặt, giữ nội dung sản xuất để bản đã đặt không bị sửa. nullable=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 46: Ánh xạ thuộc tính `ngay_tao` tới cột SQL `'NgayTao'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False; server_default=text('(sysdatetime())'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 49: Ánh xạ thuộc tính `ngay_cap_nhat` tới cột SQL `'NgayCapNhat'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False; server_default=text('(sysdatetime())'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 56: Thuộc tính `nguoi_dung` điều hướng ORM `relationship('NguoiDung', back_populates='ban_thiet_ke')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.
  - `relationship`: Điều hướng giữa đối tượng ORM; không phải một cột mới trong SQL.
- Dòng 57: Thuộc tính `san_pham` điều hướng ORM `relationship('SanPham', back_populates='ban_thiet_ke')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.
- Dòng 58: Thuộc tính `chi_tiet_ban_thiet_ke` điều hướng ORM `relationship('ChiTietBanThietKe', back_populates='ban_thiet_ke')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.
- Dòng 61: Thuộc tính `chi_tiet_gio_hang` điều hướng ORM `relationship('ChiTietGioHang', back_populates='ban_thiet_ke')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.

**app/models/thiet_ke.py, dòng 62–66:**

```python
        "ChiTietGioHang", back_populates="ban_thiet_ke"
    )
    chi_tiet_don_hang = relationship(
        "ChiTietDonHang", back_populates="ban_thiet_ke"
    )
```

- Dòng 64: Thuộc tính `chi_tiet_don_hang` điều hướng ORM `relationship('ChiTietDonHang', back_populates='ban_thiet_ke')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.


**Hỏi đáp sau lớp:**

- Hỏi: Khai báo `BanThietKe` có tạo bảng ngay không?
  - Đáp: Không; đây là ánh xạ `dbo.BanThietKe`. main.py không gọi create_all và lượt học không chạy migration.
- Hỏi: ForeignKey khác relationship thế nào?
  - Đáp: ForeignKey mô tả cột tham chiếu; relationship cho điều hướng đối tượng. ondelete tại FK và cascade ORM không thay thế nhau.
- Hỏi: Xóa/sửa một Column sai có ảnh hưởng gì?
  - Đáp: Có thể truy vấn sai tên/kiểu hoặc không khớp ràng buộc database; chỉ sửa Python không tự thay schema SQL đã tồn tại.
Dòng 67–68: chỉ là khoảng trống phân tách trình bày.

### Lớp `ChiTietBanThietKe` — dòng 69–142

Kế thừa `Base`. Ánh xạ bảng `dbo.ChiTietBanThietKe`. Không có endpoint riêng; đối tượng được API/Services tạo/đọc qua Session.

| Dòng | Trường/thuộc tính | Kiểu/vai trò | Yêu cầu | Khai báo giá trị/ràng buộc đúng source |
| --- | --- | --- | --- | --- |
| 76 | `ma_chi_tiet` | `ORM Column` | Theo Column/FK/relationship | `Column('MaChiTiet', Integer, primary_key=True, autoincrement=True)` |
| 77 | `ma_vung_thiet_ke` | `ORM Column` | Theo Column/FK/relationship | `Column('MaVungThietKe', Integer, ForeignKey('dbo.VungThietKe.MaVungThietKe', name='FK_ChiTietBanThietKe_VungThietKe'), nullable=True)` |
| 82 | `ma_ban_thiet_ke` | `ORM Column` | Theo Column/FK/relationship | `Column('MaBanThietKe', Integer, ForeignKey('dbo.BanThietKe.MaBanThietKe', name='FK_ChiTietBanThietKe_BanThietKe', ondelete='CASCADE'), nullable=False)` |
| 92 | `ma_anh_tai_len` | `ORM Column` | Theo Column/FK/relationship | `Column('MaAnhTaiLen', Integer, ForeignKey('dbo.AnhTaiLen.MaAnhTaiLen', name='FK_ChiTietBanThietKe_AnhTaiLen'), nullable=True)` |
| 100 | `loai_thanh_phan` | `ORM Column` | Theo Column/FK/relationship | `Column('LoaiThanhPhan', VARCHAR(20, collation='Vietnamese_CI_AS'), nullable=False)` |
| 103 | `noi_dung` | `ORM Column` | Theo Column/FK/relationship | `Column('NoiDung', NVARCHAR(None, collation='Vietnamese_CI_AS'), nullable=True)` |
| 106 | `mat_thiet_ke` | `ORM Column` | Theo Column/FK/relationship | `Column('MatThietKe', VARCHAR(20, collation='Vietnamese_CI_AS'), nullable=False, server_default=text("('mat_truoc')"))` |
| 112 | `toa_do_x` | `ORM Column` | Theo Column/FK/relationship | `Column('ToaDoX', DECIMAL(10, 2), nullable=False, server_default=text('((0))'))` |
| 115 | `toa_do_y` | `ORM Column` | Theo Column/FK/relationship | `Column('ToaDoY', DECIMAL(10, 2), nullable=False, server_default=text('((0))'))` |
| 118 | `chieu_rong` | `ORM Column` | Theo Column/FK/relationship | `Column('ChieuRong', DECIMAL(10, 2), nullable=True)` |
| 119 | `chieu_cao` | `ORM Column` | Theo Column/FK/relationship | `Column('ChieuCao', DECIMAL(10, 2), nullable=True)` |
| 120 | `goc_xoay` | `ORM Column` | Theo Column/FK/relationship | `Column('GocXoay', DECIMAL(8, 2), nullable=False, server_default=text('((0))'))` |
| 123 | `mau_sac` | `ORM Column` | Theo Column/FK/relationship | `Column('MauSac', VARCHAR(20, collation='Vietnamese_CI_AS'), nullable=True)` |
| 126 | `phong_chu` | `ORM Column` | Theo Column/FK/relationship | `Column('PhongChu', NVARCHAR(100, collation='Vietnamese_CI_AS'), nullable=True)` |
| 129 | `co_chu` | `ORM Column` | Theo Column/FK/relationship | `Column('CoChu', DECIMAL(8, 2), nullable=True)` |
| 130 | `thu_tu_lop` | `ORM Column` | Theo Column/FK/relationship | `Column('ThuTuLop', Integer, nullable=False, server_default=text('((0))'))` |
| 133 | `ngay_tao` | `ORM Column` | Theo Column/FK/relationship | `Column('NgayTao', DATETIME2, nullable=False, server_default=text('(sysdatetime())'))` |
| 137 | `ban_thiet_ke` | `ORM relationship` | Theo Column/FK/relationship | `relationship('BanThietKe', back_populates='chi_tiet_ban_thiet_ke')` |
| 140 | `anh_tai_len` | `ORM relationship` | Theo Column/FK/relationship | `relationship('AnhTaiLen', back_populates='chi_tiet_ban_thiet_ke')` |

Các khai báo được trích nguyên bên dưới. Với Schema, kiểu chứa None chỉ cho phép null; không tự cho bỏ trường nếu không có mặc định. Validator có thể từ chối null gửi tường minh. Với Model, nullable/server_default là SQL, không phải Field của Pydantic.

**Nơi lớp được dùng/import/kế thừa:**

- [app/api/anh_tai_len.py](14_API_ANH_TAI_LEN.md) — source dòng 12 — import ChiTietBanThietKe.
- [app/api/anh_tai_len.py](14_API_ANH_TAI_LEN.md) — source dòng 101 — tham chiếu ChiTietBanThietKe.
- [app/api/anh_tai_len.py](14_API_ANH_TAI_LEN.md) — source dòng 102 — tham chiếu ChiTietBanThietKe.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 11 — import ChiTietBanThietKe.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 104 — tham chiếu ChiTietBanThietKe.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 105 — tham chiếu ChiTietBanThietKe.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 106 — tham chiếu ChiTietBanThietKe.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 236 — tham chiếu ChiTietBanThietKe.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 237 — tham chiếu ChiTietBanThietKe.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 239 — tham chiếu ChiTietBanThietKe.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 281 — tham chiếu ChiTietBanThietKe.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 282 — tham chiếu ChiTietBanThietKe.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 284 — tham chiếu ChiTietBanThietKe.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 411 — gọi ChiTietBanThietKe.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 411 — tham chiếu ChiTietBanThietKe.
- [app/models/__init__.py](55_KHOI_TAO_APP_MODELS.md) — source dòng 21 — import ChiTietBanThietKe.
- [app/services/san_xuat.py](24_SERVICES_SAN_XUAT.md) — source dòng 16 — import ChiTietBanThietKe.
- [app/services/san_xuat.py](24_SERVICES_SAN_XUAT.md) — source dòng 87 — tham chiếu ChiTietBanThietKe.
- [app/services/san_xuat.py](24_SERVICES_SAN_XUAT.md) — source dòng 88 — tham chiếu ChiTietBanThietKe.
- [app/services/san_xuat.py](24_SERVICES_SAN_XUAT.md) — source dòng 89 — tham chiếu ChiTietBanThietKe.
- [app/services/san_xuat.py](24_SERVICES_SAN_XUAT.md) — source dòng 90 — tham chiếu ChiTietBanThietKe.
- [app/services/san_xuat.py](24_SERVICES_SAN_XUAT.md) — source dòng 91 — tham chiếu ChiTietBanThietKe.
- [app/services/san_xuat.py](24_SERVICES_SAN_XUAT.md) — source dòng 92 — tham chiếu ChiTietBanThietKe.
- [app/services/thiet_ke.py](23_SERVICES_THIET_KE.md) — source dòng 8 — import ChiTietBanThietKe.
- [app/services/thiet_ke.py](23_SERVICES_THIET_KE.md) — source dòng 63 — tham chiếu ChiTietBanThietKe.
- [app/services/thiet_ke.py](23_SERVICES_THIET_KE.md) — source dòng 64 — tham chiếu ChiTietBanThietKe.
- [app/services/thiet_ke.py](23_SERVICES_THIET_KE.md) — source dòng 65 — tham chiếu ChiTietBanThietKe.
- [app/services/thiet_ke.py](23_SERVICES_THIET_KE.md) — source dòng 66 — tham chiếu ChiTietBanThietKe.
- [app/services/thiet_ke.py](23_SERVICES_THIET_KE.md) — source dòng 77 — gọi ChiTietBanThietKe.
- [app/services/thiet_ke.py](23_SERVICES_THIET_KE.md) — source dòng 77 — tham chiếu ChiTietBanThietKe.
- [app/services/thiet_ke.py](23_SERVICES_THIET_KE.md) — source dòng 138 — tham chiếu ChiTietBanThietKe.
- [app/services/thiet_ke.py](23_SERVICES_THIET_KE.md) — source dòng 139 — tham chiếu ChiTietBanThietKe.
- [app/services/tinh_gia.py](17_SERVICES_TINH_GIA.md) — source dòng 10 — import ChiTietBanThietKe.
- [app/services/tinh_gia.py](17_SERVICES_TINH_GIA.md) — source dòng 40 — tham chiếu ChiTietBanThietKe.
- [app/services/tinh_gia.py](17_SERVICES_TINH_GIA.md) — source dòng 41 — tham chiếu ChiTietBanThietKe.
- [app/services/tinh_gia.py](17_SERVICES_TINH_GIA.md) — source dòng 42 — tham chiếu ChiTietBanThietKe.
- [app/services/tinh_gia.py](17_SERVICES_TINH_GIA.md) — source dòng 43 — tham chiếu ChiTietBanThietKe.
- [app/services/tinh_gia.py](17_SERVICES_TINH_GIA.md) — source dòng 44 — tham chiếu ChiTietBanThietKe.

**app/models/thiet_ke.py, dòng 69–86:**

```python
class ChiTietBanThietKe(Base):
    __tablename__ = "ChiTietBanThietKe"
    __table_args__ = (
        CheckConstraint("MatThietKe IN ('mat_truoc', 'mat_sau', 'tay_trai', 'tay_phai')", name="CK_ChiTietBanThietKe_Mat"),
        {"schema": "dbo"},
    )

    ma_chi_tiet = Column("MaChiTiet", Integer, primary_key=True, autoincrement=True)
    ma_vung_thiet_ke = Column(
        "MaVungThietKe", Integer,
        ForeignKey("dbo.VungThietKe.MaVungThietKe", name="FK_ChiTietBanThietKe_VungThietKe"),
        nullable=True,
    )
    ma_ban_thiet_ke = Column(
        "MaBanThietKe",
        Integer,
        ForeignKey(
            "dbo.BanThietKe.MaBanThietKe",
```

- Dòng 70: Đặt tên bảng SQL là `'ChiTietBanThietKe'`. Tên lớp Python không bắt buộc trùng tên SQL; khai báo không tự tạo bảng.
- Dòng 71: Khai báo schema dbo/ràng buộc bảng theo source. Unique chặn trùng, CHECK kiểm giá trị. Không suy DB thực tế đã đúng chỉ vì Model có khai báo.
- Dòng 76: Ánh xạ thuộc tính `ma_chi_tiet` tới cột SQL `'MaChiTiet'`. Mã thành phần thiết kế hoặc chi tiết theo ngữ cảnh Model. primary_key=True; autoincrement=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 77: Ánh xạ thuộc tính `ma_vung_thiet_ke` tới cột SQL `'MaVungThietKe'`. Mã vùng gắn với thành phần để kiểm phần in và tính phí. nullable=True. Khóa ngoại: `ForeignKey('dbo.VungThietKe.MaVungThietKe', name='FK_ChiTietBanThietKe_VungThietKe')`. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 82: Ánh xạ thuộc tính `ma_ban_thiet_ke` tới cột SQL `'MaBanThietKe'`. Mã bản thiết kế, không phải mã một thành phần. nullable=False. Khóa ngoại: `ForeignKey('dbo.BanThietKe.MaBanThietKe', name='FK_ChiTietBanThietKe_BanThietKe', ondelete='CASCADE')`. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.

**app/models/thiet_ke.py, dòng 87–104:**

```python
            name="FK_ChiTietBanThietKe_BanThietKe",
            ondelete="CASCADE",
        ),
        nullable=False,
    )
    ma_anh_tai_len = Column(
        "MaAnhTaiLen",
        Integer,
        ForeignKey(
            "dbo.AnhTaiLen.MaAnhTaiLen", name="FK_ChiTietBanThietKe_AnhTaiLen"
        ),
        nullable=True,
    )
    loai_thanh_phan = Column(
        "LoaiThanhPhan", VARCHAR(20, collation="Vietnamese_CI_AS"), nullable=False
    )
    noi_dung = Column(
        "NoiDung", NVARCHAR(None, collation="Vietnamese_CI_AS"), nullable=True
```

- Dòng 92: Ánh xạ thuộc tính `ma_anh_tai_len` tới cột SQL `'MaAnhTaiLen'`. Mã ảnh của khách, khác ảnh nền sản phẩm. nullable=True. Khóa ngoại: `ForeignKey('dbo.AnhTaiLen.MaAnhTaiLen', name='FK_ChiTietBanThietKe_AnhTaiLen')`. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 100: Ánh xạ thuộc tính `loai_thanh_phan` tới cột SQL `'LoaiThanhPhan'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 103: Ánh xạ thuộc tính `noi_dung` tới cột SQL `'NoiDung'`. Nội dung chữ/biểu tượng; hình ảnh dùng MaAnhTaiLen. nullable=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.

**app/models/thiet_ke.py, dòng 105–122:**

```python
    )
    mat_thiet_ke = Column(
        "MatThietKe",
        VARCHAR(20, collation="Vietnamese_CI_AS"),
        nullable=False,
        server_default=text("('mat_truoc')"),
    )
    toa_do_x = Column(
        "ToaDoX", DECIMAL(10, 2), nullable=False, server_default=text("((0))")
    )
    toa_do_y = Column(
        "ToaDoY", DECIMAL(10, 2), nullable=False, server_default=text("((0))")
    )
    chieu_rong = Column("ChieuRong", DECIMAL(10, 2), nullable=True)
    chieu_cao = Column("ChieuCao", DECIMAL(10, 2), nullable=True)
    goc_xoay = Column(
        "GocXoay", DECIMAL(8, 2), nullable=False, server_default=text("((0))")
    )
```

- Dòng 106: Ánh xạ thuộc tính `mat_thiet_ke` tới cột SQL `'MatThietKe'`. Một trong4mặt; ngực là vị trí thuộc mat_truoc. nullable=False; server_default=text("('mat_truoc')"). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 112: Ánh xạ thuộc tính `toa_do_x` tới cột SQL `'ToaDoX'`. Tọa độ ngang theo pixel ảnh gốc, không lấy pixel sau zoom. nullable=False; server_default=text('((0))'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 115: Ánh xạ thuộc tính `toa_do_y` tới cột SQL `'ToaDoY'`. Tọa độ dọc theo pixel ảnh gốc. nullable=False; server_default=text('((0))'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 118: Ánh xạ thuộc tính `chieu_rong` tới cột SQL `'ChieuRong'`. Rộng đối tượng/vùng theo pixel, cần phân biệt với số đo size cm. nullable=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 119: Ánh xạ thuộc tính `chieu_cao` tới cột SQL `'ChieuCao'`. Cao đối tượng/vùng theo pixel. nullable=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 120: Ánh xạ thuộc tính `goc_xoay` tới cột SQL `'GocXoay'`. Góc quay đối tượng, được dùng khi kiểm hình học phần giao. nullable=False; server_default=text('((0))'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.

**app/models/thiet_ke.py, dòng 123–140:**

```python
    mau_sac = Column(
        "MauSac", VARCHAR(20, collation="Vietnamese_CI_AS"), nullable=True
    )
    phong_chu = Column(
        "PhongChu", NVARCHAR(100, collation="Vietnamese_CI_AS"), nullable=True
    )
    co_chu = Column("CoChu", DECIMAL(8, 2), nullable=True)
    thu_tu_lop = Column(
        "ThuTuLop", Integer, nullable=False, server_default=text("((0))")
    )
    ngay_tao = Column(
        "NgayTao", DATETIME2, nullable=False, server_default=text("(sysdatetime())")
    )

    ban_thiet_ke = relationship(
        "BanThietKe", back_populates="chi_tiet_ban_thiet_ke"
    )
    anh_tai_len = relationship(
```

- Dòng 123: Ánh xạ thuộc tính `mau_sac` tới cột SQL `'MauSac'`. Màu của thành phần chữ, không phải khóa MauSac của áo. nullable=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 126: Ánh xạ thuộc tính `phong_chu` tới cột SQL `'PhongChu'`. Tên font chữ cần dựng lại khi mở/xem sản xuất. nullable=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 129: Ánh xạ thuộc tính `co_chu` tới cột SQL `'CoChu'`. Cỡ font, khác chiều rộng/cao hình học của chữ. nullable=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 130: Ánh xạ thuộc tính `thu_tu_lop` tới cột SQL `'ThuTuLop'`. Thứ tự vẽ lớp trong một mặt. nullable=False; server_default=text('((0))'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 133: Ánh xạ thuộc tính `ngay_tao` tới cột SQL `'NgayTao'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False; server_default=text('(sysdatetime())'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 137: Thuộc tính `ban_thiet_ke` điều hướng ORM `relationship('BanThietKe', back_populates='chi_tiet_ban_thiet_ke')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.
- Dòng 140: Thuộc tính `anh_tai_len` điều hướng ORM `relationship('AnhTaiLen', back_populates='chi_tiet_ban_thiet_ke')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.

**app/models/thiet_ke.py, dòng 141–142:**

```python
        "AnhTaiLen", back_populates="chi_tiet_ban_thiet_ke"
    )
```



**Hỏi đáp sau lớp:**

- Hỏi: Khai báo `ChiTietBanThietKe` có tạo bảng ngay không?
  - Đáp: Không; đây là ánh xạ `dbo.ChiTietBanThietKe`. main.py không gọi create_all và lượt học không chạy migration.
- Hỏi: ForeignKey khác relationship thế nào?
  - Đáp: ForeignKey mô tả cột tham chiếu; relationship cho điều hướng đối tượng. ondelete tại FK và cascade ORM không thay thế nhau.
- Hỏi: Xóa/sửa một Column sai có ảnh hưởng gì?
  - Đáp: Có thể truy vấn sai tên/kiểu hoặc không khớp ràng buộc database; chỉ sửa Python không tự thay schema SQL đã tồn tại.
## Sơ đồ lần theo source

```mermaid
flowchart TD
    A[API hoặc Services] --> B[Session SQLAlchemy]
    B --> C[Lớp Model và quan hệ trong file]
    C --> D[(Bảng SQL Server đã tồn tại)]
    D --> B
    B --> E[Đối tượng ORM]
```

Sơ đồ chỉ minh họa đường liên kết; thứ tự kiểm tra/nhánh lỗi cụ thể phải đọc theo khối source. Không giả định mọi dependency chạy sau kiểm body hoặc mọi hàm đều truy cập database.

## Ví dụ lần theo đối tượng

Một dòng của bảng `dbo.BanThietKe` được đọc bằng Session sẽ thành đối tượng `BanThietKe` theo ánh xạ cột ở bài. Khóa chính được dùng tìm bản ghi; relationship có thể dẫn tới đối tượng liên quan khi Session cho phép tải. Đây không phải dữ liệu DB thật.

Tạo đối tượng lớp trong bộ nhớ chưa INSERT; add/flush/commit thuộc hàm sử dụng. Gán sai tên cột/nullable/quan hệ có thể làm ORM không đọc/ghi được đúng cấu trúc DB.

## Năm câu vấn đáp cuối file

1. Chỉ vào `BanThietKe`: nhiệm vụ và nơi được gọi/import là gì? Nếu file không có hàm, vì sao cần nhận diện đúng điều đó?
2. Chọn một tham số/trường/biến trong đoạn source trên: dữ liệu đến từ đâu, kiểu gì, mặc định hay bắt buộc?
3. Chỉ một điều kiện/validator/constraint trong file: nó chặn điều gì, bỏ đi ảnh hưởng cụ thể thế nào? Nếu file không có, trách nhiệm đó nằm ở file nào liên quan?
4. File này có trực tiếp truy vấn/commit DB hoặc ghi file không? Chỉ đúng dòng; phân biệt khai báo Model/Schema và tác động thực tế.
5. Lần theo một lời gọi sang bài đích: đầu ra được bên gọi sử dụng ra sao, lỗi lan về đâu? Với gói trống, giải thích vì sao không có response nghiệp vụ.

## Tự kiểm trước khi bảo vệ

Đọc lại bảng tham số/thuộc tính và hỏi đáp ngay sau từng hàm/lớp. Không học thuộc tên rồi bỏ qua nhánh; cần chỉ được dòng điều kiện, return và nơi chốt giao dịch cụ thể.

Tài liệu phân tích tĩnh từ source; không xác nhận đã chạy API, xử lý ảnh, kiểm DB hoặc tình huống đồng thời. Không đọc .env hoặc đưa token/hash người thật vào bài. Chưa có bằng chứng runtime không được nói là đã kiểm thử thành công.
