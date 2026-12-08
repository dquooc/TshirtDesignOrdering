# 30 — Đọc trực tiếp app/models/don_hang.py

Ngày đối chiếu: **09/12/2026** — Asia/Saigon. Source [app/models/don_hang.py](../../app/models/don_hang.py), **320 dòng**. [Lộ trình](00_LO_TRINH.md).

## Nhiệm vụ và điều cần hiểu

Từng lớp, cột, khóa, quan hệ và ràng buộc trong file.

- Mỗi lớp trong file ánh xạ một bảng; Column/ForeignKey/relationship/constraint là cấu trúc Model, không phải endpoint hoặc câu lệnh chạy migration.
- Đơn giá/tiền lịch sử nằm trong Model đơn/chi tiết, GiaBan hiện tại ở biến thể. Lớp ThanhToan/VanChuyen tồn tại không chứng minh đã tích hợp cổng thu tiền/đơn vị giao hàng.
- Chỉ đối chiếu source Model trong lượt này, không truy vấn metadata hoặc dữ liệu SQL Server để khẳng định database thật đang khớp hoàn toàn.

Code trích nguyên văn theo từng khoảng dòng, tối đa 18 dòng mỗi khối. Một khối có thể là đoạn giữa hàm/câu lệnh nhiều dòng, không phải chương trình độc lập để copy chạy. Các đoạn lặp dùng cùng mục cú pháp; không bỏ qua nhánh có nghiệp vụ riêng. Số dòng là mốc source lúc xuất.

## Import và liên kết file

| Dòng | Import | Vai trò | Liên kết bài đích |
| --- | --- | --- | --- |
| 1 | `from sqlalchemy import Column, DECIMAL, Date, ForeignKey, Integer, UniqueConstraint, text` | Import `Column, DECIMAL, Date, ForeignKey, Integer, UniqueConstraint, text`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. Column: Khai báo cột ORM: tên Python có thể khác tên SQL; không tự ALTER bảng. DECIMAL: Số thập phân SQL với độ chính xác và số lẻ cụ thể. Date: Ngày không gồm giờ trong SQL. ForeignKey: Khai báo liên kết cột tới bảng/cột đích; không thay relationship Python. Integer: Số nguyên SQL; API còn kiểm phạm vi INT32 ở các nơi tương ứng. UniqueConstraint: Ràng buộc không trùng cho một/nhiều cột, bảo vệ cả thao tác đồng thời. text: Biểu thức SQL dạng chuỗi được định nghĩa trong source; không ghép chuỗi người dùng thành SQL. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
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

**app/models/don_hang.py, dòng 1–1:**

```python
from sqlalchemy import Column, DECIMAL, Date, ForeignKey, Integer, UniqueConstraint, text
```

- Dòng 1: Import `Column, DECIMAL, Date, ForeignKey, Integer, UniqueConstraint, text`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. Column: Khai báo cột ORM: tên Python có thể khác tên SQL; không tự ALTER bảng. DECIMAL: Số thập phân SQL với độ chính xác và số lẻ cụ thể. Date: Ngày không gồm giờ trong SQL. ForeignKey: Khai báo liên kết cột tới bảng/cột đích; không thay relationship Python. Integer: Số nguyên SQL; API còn kiểm phạm vi INT32 ở các nơi tương ứng. UniqueConstraint: Ràng buộc không trùng cho một/nhiều cột, bảo vệ cả thao tác đồng thời. text: Biểu thức SQL dạng chuỗi được định nghĩa trong source; không ghép chuỗi người dùng thành SQL.

**app/models/don_hang.py, dòng 2–2:**

```python
from sqlalchemy.dialects.mssql import BIT, DATETIME2, NVARCHAR, VARCHAR
```

- Dòng 2: Import `BIT, DATETIME2, NVARCHAR, VARCHAR`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. BIT: Cờ boolean SQL Server. DATETIME2: Ngày giờ SQL Server, không tự gắn timezone Python. NVARCHAR: Chuỗi Unicode SQL Server; giới hạn lưu trữ được kiểm theo UTF16 ở các Schema cần thiết. VARCHAR: Chuỗi SQL không Unicode theo kiểu cột, có collation riêng.

**app/models/don_hang.py, dòng 3–3:**

```python
from sqlalchemy.orm import relationship
```

- Dòng 3: Import `relationship`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. relationship: Điều hướng giữa đối tượng ORM; không phải một cột mới trong SQL.

Dòng 4–4: chỉ là khoảng trống phân tách trình bày.

**app/models/don_hang.py, dòng 5–5:**

```python
from app.db.database import Base
```

- Dòng 5: Lấy `Base` từ module dự án `app.db.database`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

Dòng 6–7: chỉ là khoảng trống phân tách trình bày.

### Lớp `MaGiamGia` — dòng 8–54

Kế thừa `Base`. Ánh xạ bảng `dbo.MaGiamGia`. Không có endpoint riêng; đối tượng được API/Services tạo/đọc qua Session.

| Dòng | Trường/thuộc tính | Kiểu/vai trò | Yêu cầu | Khai báo giá trị/ràng buộc đúng source |
| --- | --- | --- | --- | --- |
| 15 | `ma_giam_gia` | `ORM Column` | Theo Column/FK/relationship | `Column('MaGiamGia', Integer, primary_key=True, autoincrement=True)` |
| 16 | `code` | `ORM Column` | Theo Column/FK/relationship | `Column('Code', VARCHAR(50, collation='Vietnamese_CI_AS'), nullable=False)` |
| 19 | `ten_ma_giam_gia` | `ORM Column` | Theo Column/FK/relationship | `Column('TenMaGiamGia', NVARCHAR(200, collation='Vietnamese_CI_AS'), nullable=False)` |
| 24 | `loai_giam_gia` | `ORM Column` | Theo Column/FK/relationship | `Column('LoaiGiamGia', VARCHAR(20, collation='Vietnamese_CI_AS'), nullable=False)` |
| 27 | `gia_tri_giam` | `ORM Column` | Theo Column/FK/relationship | `Column('GiaTriGiam', DECIMAL(18, 2), nullable=False)` |
| 28 | `gia_tri_don_toi_thieu` | `ORM Column` | Theo Column/FK/relationship | `Column('GiaTriDonToiThieu', DECIMAL(18, 2), nullable=False, server_default=text('((0))'))` |
| 34 | `giam_toi_da` | `ORM Column` | Theo Column/FK/relationship | `Column('GiamToiDa', DECIMAL(18, 2), nullable=True)` |
| 35 | `ngay_bat_dau` | `ORM Column` | Theo Column/FK/relationship | `Column('NgayBatDau', DATETIME2, nullable=False)` |
| 36 | `ngay_ket_thuc` | `ORM Column` | Theo Column/FK/relationship | `Column('NgayKetThuc', DATETIME2, nullable=False)` |
| 37 | `gioi_han_su_dung` | `ORM Column` | Theo Column/FK/relationship | `Column('GioiHanSuDung', Integer, nullable=True)` |
| 38 | `so_lan_da_dung` | `ORM Column` | Theo Column/FK/relationship | `Column('SoLanDaDung', Integer, nullable=False, server_default=text('((0))'))` |
| 41 | `trang_thai` | `ORM Column` | Theo Column/FK/relationship | `Column('TrangThai', BIT, nullable=False, server_default=text('((1))'))` |
| 44 | `ngay_tao` | `ORM Column` | Theo Column/FK/relationship | `Column('NgayTao', DATETIME2, nullable=False, server_default=text('(sysdatetime())'))` |
| 47 | `ngay_cap_nhat` | `ORM Column` | Theo Column/FK/relationship | `Column('NgayCapNhat', DATETIME2, nullable=False, server_default=text('(sysdatetime())'))` |
| 54 | `don_hang` | `ORM relationship` | Theo Column/FK/relationship | `relationship('DonHang', back_populates='ma_giam_gia_ap_dung')` |

Các khai báo được trích nguyên bên dưới. Với Schema, kiểu chứa None chỉ cho phép null; không tự cho bỏ trường nếu không có mặc định. Validator có thể từ chối null gửi tường minh. Với Model, nullable/server_default là SQL, không phải Field của Pydantic.

**Nơi lớp được dùng/import/kế thừa:**

- [app/models/__init__.py](55_KHOI_TAO_APP_MODELS.md) — source dòng 1 — import MaGiamGia.
- [app/services/tinh_gia.py](17_SERVICES_TINH_GIA.md) — source dòng 10 — import MaGiamGia.
- [app/services/tinh_gia.py](17_SERVICES_TINH_GIA.md) — source dòng 122 — tham chiếu MaGiamGia.
- [app/services/tinh_gia.py](17_SERVICES_TINH_GIA.md) — source dòng 124 — tham chiếu MaGiamGia.
- [app/services/tinh_gia.py](17_SERVICES_TINH_GIA.md) — source dòng 125 — tham chiếu MaGiamGia.
- [app/services/tinh_gia.py](17_SERVICES_TINH_GIA.md) — source dòng 126 — tham chiếu MaGiamGia.
- [app/services/tinh_gia.py](17_SERVICES_TINH_GIA.md) — source dòng 127 — tham chiếu MaGiamGia.
- [app/services/tinh_gia.py](17_SERVICES_TINH_GIA.md) — source dòng 128 — tham chiếu MaGiamGia.
- [app/services/tinh_gia.py](17_SERVICES_TINH_GIA.md) — source dòng 130 — tham chiếu MaGiamGia.

**app/models/don_hang.py, dòng 8–25:**

```python
class MaGiamGia(Base):
    __tablename__ = "MaGiamGia"
    __table_args__ = (
        UniqueConstraint("Code", name="UQ__MaGiamGi__A25C5AA7EF36B306"),
        {"schema": "dbo"},
    )

    ma_giam_gia = Column("MaGiamGia", Integer, primary_key=True, autoincrement=True)
    code = Column(
        "Code", VARCHAR(50, collation="Vietnamese_CI_AS"), nullable=False
    )
    ten_ma_giam_gia = Column(
        "TenMaGiamGia",
        NVARCHAR(200, collation="Vietnamese_CI_AS"),
        nullable=False,
    )
    loai_giam_gia = Column(
        "LoaiGiamGia", VARCHAR(20, collation="Vietnamese_CI_AS"), nullable=False
```

- Dòng 9: Đặt tên bảng SQL là `'MaGiamGia'`. Tên lớp Python không bắt buộc trùng tên SQL; khai báo không tự tạo bảng.
- Dòng 10: Khai báo schema dbo/ràng buộc bảng theo source. Unique chặn trùng, CHECK kiểm giá trị. Không suy DB thực tế đã đúng chỉ vì Model có khai báo.
  - `UniqueConstraint`: Ràng buộc không trùng cho một/nhiều cột, bảo vệ cả thao tác đồng thời.
- Dòng 15: Ánh xạ thuộc tính `ma_giam_gia` tới cột SQL `'MaGiamGia'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. primary_key=True; autoincrement=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
  - `Column`: Khai báo cột ORM: tên Python có thể khác tên SQL; không tự ALTER bảng.
- Dòng 16: Ánh xạ thuộc tính `code` tới cột SQL `'Code'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 19: Ánh xạ thuộc tính `ten_ma_giam_gia` tới cột SQL `'TenMaGiamGia'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 24: Ánh xạ thuộc tính `loai_giam_gia` tới cột SQL `'LoaiGiamGia'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.

**app/models/don_hang.py, dòng 26–43:**

```python
    )
    gia_tri_giam = Column("GiaTriGiam", DECIMAL(18, 2), nullable=False)
    gia_tri_don_toi_thieu = Column(
        "GiaTriDonToiThieu",
        DECIMAL(18, 2),
        nullable=False,
        server_default=text("((0))"),
    )
    giam_toi_da = Column("GiamToiDa", DECIMAL(18, 2), nullable=True)
    ngay_bat_dau = Column("NgayBatDau", DATETIME2, nullable=False)
    ngay_ket_thuc = Column("NgayKetThuc", DATETIME2, nullable=False)
    gioi_han_su_dung = Column("GioiHanSuDung", Integer, nullable=True)
    so_lan_da_dung = Column(
        "SoLanDaDung", Integer, nullable=False, server_default=text("((0))")
    )
    trang_thai = Column(
        "TrangThai", BIT, nullable=False, server_default=text("((1))")
    )
```

- Dòng 27: Ánh xạ thuộc tính `gia_tri_giam` tới cột SQL `'GiaTriGiam'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 28: Ánh xạ thuộc tính `gia_tri_don_toi_thieu` tới cột SQL `'GiaTriDonToiThieu'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False; server_default=text('((0))'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 34: Ánh xạ thuộc tính `giam_toi_da` tới cột SQL `'GiamToiDa'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 35: Ánh xạ thuộc tính `ngay_bat_dau` tới cột SQL `'NgayBatDau'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 36: Ánh xạ thuộc tính `ngay_ket_thuc` tới cột SQL `'NgayKetThuc'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 37: Ánh xạ thuộc tính `gioi_han_su_dung` tới cột SQL `'GioiHanSuDung'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 38: Ánh xạ thuộc tính `so_lan_da_dung` tới cột SQL `'SoLanDaDung'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False; server_default=text('((0))'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 41: Ánh xạ thuộc tính `trang_thai` tới cột SQL `'TrangThai'`. Cờ hiện/ẩn ở danh mục hoặc trạng thái chuỗi ở đơn; đọc kiểu cụ thể trong khai báo. nullable=False; server_default=text('((1))'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.

**app/models/don_hang.py, dòng 44–54:**

```python
    ngay_tao = Column(
        "NgayTao", DATETIME2, nullable=False, server_default=text("(sysdatetime())")
    )
    ngay_cap_nhat = Column(
        "NgayCapNhat",
        DATETIME2,
        nullable=False,
        server_default=text("(sysdatetime())"),
    )

    don_hang = relationship("DonHang", back_populates="ma_giam_gia_ap_dung")
```

- Dòng 44: Ánh xạ thuộc tính `ngay_tao` tới cột SQL `'NgayTao'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False; server_default=text('(sysdatetime())'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 47: Ánh xạ thuộc tính `ngay_cap_nhat` tới cột SQL `'NgayCapNhat'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False; server_default=text('(sysdatetime())'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 54: Thuộc tính `don_hang` điều hướng ORM `relationship('DonHang', back_populates='ma_giam_gia_ap_dung')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.
  - `relationship`: Điều hướng giữa đối tượng ORM; không phải một cột mới trong SQL.


**Hỏi đáp sau lớp:**

- Hỏi: Khai báo `MaGiamGia` có tạo bảng ngay không?
  - Đáp: Không; đây là ánh xạ `dbo.MaGiamGia`. main.py không gọi create_all và lượt học không chạy migration.
- Hỏi: ForeignKey khác relationship thế nào?
  - Đáp: ForeignKey mô tả cột tham chiếu; relationship cho điều hướng đối tượng. ondelete tại FK và cascade ORM không thay thế nhau.
- Hỏi: Xóa/sửa một Column sai có ảnh hưởng gì?
  - Đáp: Có thể truy vấn sai tên/kiểu hoặc không khớp ràng buộc database; chỉ sửa Python không tự thay schema SQL đã tồn tại.
Dòng 55–56: chỉ là khoảng trống phân tách trình bày.

### Lớp `DonHang` — dòng 57–139

Kế thừa `Base`. Ánh xạ bảng `dbo.DonHang`. Không có endpoint riêng; đối tượng được API/Services tạo/đọc qua Session.

| Dòng | Trường/thuộc tính | Kiểu/vai trò | Yêu cầu | Khai báo giá trị/ràng buộc đúng source |
| --- | --- | --- | --- | --- |
| 58 | `ly_do_yeu_cau_huy` | `ORM Column` | Theo Column/FK/relationship | `Column('LyDoYeuCauHuy', NVARCHAR(500), nullable=True)` |
| 66 | `ma_don_hang` | `ORM Column` | Theo Column/FK/relationship | `Column('MaDonHang', Integer, primary_key=True, autoincrement=True)` |
| 67 | `ma_nguoi_dung` | `ORM Column` | Theo Column/FK/relationship | `Column('MaNguoiDung', Integer, ForeignKey('dbo.NguoiDung.MaNguoiDung', name='FK_DonHang_NguoiDung'), nullable=False)` |
| 73 | `ma_giam_gia` | `ORM Column` | Theo Column/FK/relationship | `Column('MaGiamGia', Integer, ForeignKey('dbo.MaGiamGia.MaGiamGia', name='FK_DonHang_MaGiamGia'), nullable=True)` |
| 79 | `ma_don` | `ORM Column` | Theo Column/FK/relationship | `Column('MaDon', VARCHAR(50, collation='Vietnamese_CI_AS'), nullable=False)` |
| 82 | `ten_nguoi_nhan` | `ORM Column` | Theo Column/FK/relationship | `Column('TenNguoiNhan', NVARCHAR(150, collation='Vietnamese_CI_AS'), nullable=False)` |
| 85 | `so_dien_thoai_nhan` | `ORM Column` | Theo Column/FK/relationship | `Column('SoDienThoaiNhan', VARCHAR(20, collation='Vietnamese_CI_AS'), nullable=False)` |
| 90 | `dia_chi_giao_hang` | `ORM Column` | Theo Column/FK/relationship | `Column('DiaChiGiaoHang', NVARCHAR(500, collation='Vietnamese_CI_AS'), nullable=False)` |
| 95 | `tien_hang` | `ORM Column` | Theo Column/FK/relationship | `Column('TienHang', DECIMAL(18, 2), nullable=False, server_default=text('((0))'))` |
| 98 | `phi_van_chuyen` | `ORM Column` | Theo Column/FK/relationship | `Column('PhiVanChuyen', DECIMAL(18, 2), nullable=False, server_default=text('((0))'))` |
| 104 | `tien_giam` | `ORM Column` | Theo Column/FK/relationship | `Column('TienGiam', DECIMAL(18, 2), nullable=False, server_default=text('((0))'))` |
| 107 | `tong_thanh_toan` | `ORM Column` | Theo Column/FK/relationship | `Column('TongThanhToan', DECIMAL(18, 2), nullable=False, server_default=text('((0))'))` |
| 113 | `trang_thai` | `ORM Column` | Theo Column/FK/relationship | `Column('TrangThai', VARCHAR(30, collation='Vietnamese_CI_AS'), nullable=False, server_default=text("('cho_xac_nhan')"))` |
| 119 | `ghi_chu` | `ORM Column` | Theo Column/FK/relationship | `Column('GhiChu', NVARCHAR(1000, collation='Vietnamese_CI_AS'), nullable=True)` |
| 122 | `ngay_dat` | `ORM Column` | Theo Column/FK/relationship | `Column('NgayDat', DATETIME2, nullable=False, server_default=text('(sysdatetime())'))` |
| 125 | `ngay_cap_nhat` | `ORM Column` | Theo Column/FK/relationship | `Column('NgayCapNhat', DATETIME2, nullable=False, server_default=text('(sysdatetime())'))` |
| 132 | `nguoi_dung` | `ORM relationship` | Theo Column/FK/relationship | `relationship('NguoiDung', back_populates='don_hang')` |
| 133 | `ma_giam_gia_ap_dung` | `ORM relationship` | Theo Column/FK/relationship | `relationship('MaGiamGia', back_populates='don_hang')` |
| 134 | `chi_tiet_don_hang` | `ORM relationship` | Theo Column/FK/relationship | `relationship('ChiTietDonHang', back_populates='don_hang')` |
| 135 | `lich_su_trang_thai` | `ORM relationship` | Theo Column/FK/relationship | `relationship('LichSuTrangThaiDonHang', back_populates='don_hang')` |
| 138 | `thanh_toan` | `ORM relationship` | Theo Column/FK/relationship | `relationship('ThanhToan', back_populates='don_hang')` |
| 139 | `van_chuyen` | `ORM relationship` | Theo Column/FK/relationship | `relationship('VanChuyen', back_populates='don_hang')` |

Các khai báo được trích nguyên bên dưới. Với Schema, kiểu chứa None chỉ cho phép null; không tự cho bỏ trường nếu không có mặc định. Validator có thể từ chối null gửi tường minh. Với Model, nullable/server_default là SQL, không phải Field của Pydantic.

**Nơi lớp được dùng/import/kế thừa:**

- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 12 — import DonHang.
- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 36 — tham chiếu DonHang.
- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 40 — tham chiếu DonHang.
- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 41 — tham chiếu DonHang.
- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 46 — tham chiếu DonHang.
- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 47 — tham chiếu DonHang.
- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 53 — tham chiếu DonHang.
- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 56 — tham chiếu DonHang.
- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 73 — tham chiếu DonHang.
- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 74 — tham chiếu DonHang.
- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 76 — tham chiếu DonHang.
- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 78 — tham chiếu DonHang.
- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 81 — tham chiếu DonHang.
- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 82 — tham chiếu DonHang.
- [app/models/__init__.py](55_KHOI_TAO_APP_MODELS.md) — source dòng 1 — import DonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 12 — import DonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 136 — gọi DonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 136 — tham chiếu DonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 187 — tham chiếu DonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 188 — tham chiếu DonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 189 — tham chiếu DonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 190 — tham chiếu DonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 191 — tham chiếu DonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 192 — tham chiếu DonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 211 — tham chiếu DonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 212 — tham chiếu DonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 213 — tham chiếu DonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 264 — tham chiếu DonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 265 — tham chiếu DonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 266 — tham chiếu DonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 267 — tham chiếu DonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 268 — tham chiếu DonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 270 — tham chiếu DonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 271 — tham chiếu DonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 289 — tham chiếu DonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 290 — tham chiếu DonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 294 — tham chiếu DonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 357 — tham chiếu DonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 359 — tham chiếu DonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 361 — tham chiếu DonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 404 — tham chiếu DonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 406 — tham chiếu DonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 407 — tham chiếu DonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 436 — tham chiếu DonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 437 — tham chiếu DonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 438 — tham chiếu DonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 439 — tham chiếu DonHang.

**app/models/don_hang.py, dòng 57–74:**

```python
class DonHang(Base):
    ly_do_yeu_cau_huy = Column("LyDoYeuCauHuy", NVARCHAR(500), nullable=True)

    __tablename__ = "DonHang"
    __table_args__ = (
        UniqueConstraint("MaDon", name="UQ__DonHang__3D89F56956DD3B44"),
        {"schema": "dbo"},
    )

    ma_don_hang = Column("MaDonHang", Integer, primary_key=True, autoincrement=True)
    ma_nguoi_dung = Column(
        "MaNguoiDung",
        Integer,
        ForeignKey("dbo.NguoiDung.MaNguoiDung", name="FK_DonHang_NguoiDung"),
        nullable=False,
    )
    ma_giam_gia = Column(
        "MaGiamGia",
```

- Dòng 58: Ánh xạ thuộc tính `ly_do_yeu_cau_huy` tới cột SQL `'LyDoYeuCauHuy'`. Yêu cầu hủy đang chờ; không phải trạng thái đơn mới. nullable=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 60: Đặt tên bảng SQL là `'DonHang'`. Tên lớp Python không bắt buộc trùng tên SQL; khai báo không tự tạo bảng.
- Dòng 61: Khai báo schema dbo/ràng buộc bảng theo source. Unique chặn trùng, CHECK kiểm giá trị. Không suy DB thực tế đã đúng chỉ vì Model có khai báo.
- Dòng 66: Ánh xạ thuộc tính `ma_don_hang` tới cột SQL `'MaDonHang'`. Khóa số nguyên của đơn trong DB, khác chuỗi ma_don hiển thị. primary_key=True; autoincrement=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 67: Ánh xạ thuộc tính `ma_nguoi_dung` tới cột SQL `'MaNguoiDung'`. Mã tài khoản/chủ sở hữu; ở API bảo vệ thường lấy từ người dùng đã xác thực. nullable=False. Khóa ngoại: `ForeignKey('dbo.NguoiDung.MaNguoiDung', name='FK_DonHang_NguoiDung')`. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
  - `ForeignKey`: Khai báo liên kết cột tới bảng/cột đích; không thay relationship Python.
- Dòng 73: Ánh xạ thuộc tính `ma_giam_gia` tới cột SQL `'MaGiamGia'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=True. Khóa ngoại: `ForeignKey('dbo.MaGiamGia.MaGiamGia', name='FK_DonHang_MaGiamGia')`. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.

**app/models/don_hang.py, dòng 75–92:**

```python
        Integer,
        ForeignKey("dbo.MaGiamGia.MaGiamGia", name="FK_DonHang_MaGiamGia"),
        nullable=True,
    )
    ma_don = Column(
        "MaDon", VARCHAR(50, collation="Vietnamese_CI_AS"), nullable=False
    )
    ten_nguoi_nhan = Column(
        "TenNguoiNhan", NVARCHAR(150, collation="Vietnamese_CI_AS"), nullable=False
    )
    so_dien_thoai_nhan = Column(
        "SoDienThoaiNhan",
        VARCHAR(20, collation="Vietnamese_CI_AS"),
        nullable=False,
    )
    dia_chi_giao_hang = Column(
        "DiaChiGiaoHang",
        NVARCHAR(500, collation="Vietnamese_CI_AS"),
```

- Dòng 79: Ánh xạ thuộc tính `ma_don` tới cột SQL `'MaDon'`. Mã đơn hiển thị, được tạo bằng UUID trong service. nullable=False. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 82: Ánh xạ thuộc tính `ten_nguoi_nhan` tới cột SQL `'TenNguoiNhan'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 85: Ánh xạ thuộc tính `so_dien_thoai_nhan` tới cột SQL `'SoDienThoaiNhan'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 90: Ánh xạ thuộc tính `dia_chi_giao_hang` tới cột SQL `'DiaChiGiaoHang'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.

**app/models/don_hang.py, dòng 93–110:**

```python
        nullable=False,
    )
    tien_hang = Column(
        "TienHang", DECIMAL(18, 2), nullable=False, server_default=text("((0))")
    )
    phi_van_chuyen = Column(
        "PhiVanChuyen",
        DECIMAL(18, 2),
        nullable=False,
        server_default=text("((0))"),
    )
    tien_giam = Column(
        "TienGiam", DECIMAL(18, 2), nullable=False, server_default=text("((0))")
    )
    tong_thanh_toan = Column(
        "TongThanhToan",
        DECIMAL(18, 2),
        nullable=False,
```

- Dòng 95: Ánh xạ thuộc tính `tien_hang` tới cột SQL `'TienHang'`. Tổng tiền các dòng trước phí vận chuyển/giảm cấp đơn. nullable=False; server_default=text('((0))'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 98: Ánh xạ thuộc tính `phi_van_chuyen` tới cột SQL `'PhiVanChuyen'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False; server_default=text('((0))'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 104: Ánh xạ thuộc tính `tien_giam` tới cột SQL `'TienGiam'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False; server_default=text('((0))'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 107: Ánh xạ thuộc tính `tong_thanh_toan` tới cột SQL `'TongThanhToan'`. Tổng tiền lưu trên đơn, không tự chứng minh đã thu tiền. nullable=False; server_default=text('((0))'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.

**app/models/don_hang.py, dòng 111–128:**

```python
        server_default=text("((0))"),
    )
    trang_thai = Column(
        "TrangThai",
        VARCHAR(30, collation="Vietnamese_CI_AS"),
        nullable=False,
        server_default=text("('cho_xac_nhan')"),
    )
    ghi_chu = Column(
        "GhiChu", NVARCHAR(1000, collation="Vietnamese_CI_AS"), nullable=True
    )
    ngay_dat = Column(
        "NgayDat", DATETIME2, nullable=False, server_default=text("(sysdatetime())")
    )
    ngay_cap_nhat = Column(
        "NgayCapNhat",
        DATETIME2,
        nullable=False,
```

- Dòng 113: Ánh xạ thuộc tính `trang_thai` tới cột SQL `'TrangThai'`. Cờ hiện/ẩn ở danh mục hoặc trạng thái chuỗi ở đơn; đọc kiểu cụ thể trong khai báo. nullable=False; server_default=text("('cho_xac_nhan')"). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 119: Ánh xạ thuộc tính `ghi_chu` tới cột SQL `'GhiChu'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 122: Ánh xạ thuộc tính `ngay_dat` tới cột SQL `'NgayDat'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False; server_default=text('(sysdatetime())'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 125: Ánh xạ thuộc tính `ngay_cap_nhat` tới cột SQL `'NgayCapNhat'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False; server_default=text('(sysdatetime())'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.

**app/models/don_hang.py, dòng 129–139:**

```python
        server_default=text("(sysdatetime())"),
    )

    nguoi_dung = relationship("NguoiDung", back_populates="don_hang")
    ma_giam_gia_ap_dung = relationship("MaGiamGia", back_populates="don_hang")
    chi_tiet_don_hang = relationship("ChiTietDonHang", back_populates="don_hang")
    lich_su_trang_thai = relationship(
        "LichSuTrangThaiDonHang", back_populates="don_hang"
    )
    thanh_toan = relationship("ThanhToan", back_populates="don_hang")
    van_chuyen = relationship("VanChuyen", back_populates="don_hang")
```

- Dòng 132: Thuộc tính `nguoi_dung` điều hướng ORM `relationship('NguoiDung', back_populates='don_hang')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.
- Dòng 133: Thuộc tính `ma_giam_gia_ap_dung` điều hướng ORM `relationship('MaGiamGia', back_populates='don_hang')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.
- Dòng 134: Thuộc tính `chi_tiet_don_hang` điều hướng ORM `relationship('ChiTietDonHang', back_populates='don_hang')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.
- Dòng 135: Thuộc tính `lich_su_trang_thai` điều hướng ORM `relationship('LichSuTrangThaiDonHang', back_populates='don_hang')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.
- Dòng 138: Thuộc tính `thanh_toan` điều hướng ORM `relationship('ThanhToan', back_populates='don_hang')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.
- Dòng 139: Thuộc tính `van_chuyen` điều hướng ORM `relationship('VanChuyen', back_populates='don_hang')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.


**Hỏi đáp sau lớp:**

- Hỏi: Khai báo `DonHang` có tạo bảng ngay không?
  - Đáp: Không; đây là ánh xạ `dbo.DonHang`. main.py không gọi create_all và lượt học không chạy migration.
- Hỏi: ForeignKey khác relationship thế nào?
  - Đáp: ForeignKey mô tả cột tham chiếu; relationship cho điều hướng đối tượng. ondelete tại FK và cascade ORM không thay thế nhau.
- Hỏi: Xóa/sửa một Column sai có ảnh hưởng gì?
  - Đáp: Có thể truy vấn sai tên/kiểu hoặc không khớp ràng buộc database; chỉ sửa Python không tự thay schema SQL đã tồn tại.
Dòng 140–141: chỉ là khoảng trống phân tách trình bày.

### Lớp `ChiTietDonHang` — dòng 142–186

Kế thừa `Base`. Ánh xạ bảng `dbo.ChiTietDonHang`. Không có endpoint riêng; đối tượng được API/Services tạo/đọc qua Session.

| Dòng | Trường/thuộc tính | Kiểu/vai trò | Yêu cầu | Khai báo giá trị/ràng buộc đúng source |
| --- | --- | --- | --- | --- |
| 146 | `ma_chi_tiet_don_hang` | `ORM Column` | Theo Column/FK/relationship | `Column('MaChiTietDonHang', Integer, primary_key=True, autoincrement=True)` |
| 149 | `ma_don_hang` | `ORM Column` | Theo Column/FK/relationship | `Column('MaDonHang', Integer, ForeignKey('dbo.DonHang.MaDonHang', name='FK_ChiTietDonHang_DonHang', ondelete='CASCADE'), nullable=False)` |
| 159 | `ma_bien_the` | `ORM Column` | Theo Column/FK/relationship | `Column('MaBienThe', Integer, ForeignKey('dbo.BienTheSanPham.MaBienThe', name='FK_ChiTietDonHang_BienThe'), nullable=False)` |
| 167 | `ma_ban_thiet_ke` | `ORM Column` | Theo Column/FK/relationship | `Column('MaBanThietKe', Integer, ForeignKey('dbo.BanThietKe.MaBanThietKe', name='FK_ChiTietDonHang_BanThietKe'), nullable=True)` |
| 175 | `so_luong` | `ORM Column` | Theo Column/FK/relationship | `Column('SoLuong', Integer, nullable=False)` |
| 176 | `don_gia` | `ORM Column` | Theo Column/FK/relationship | `Column('DonGia', DECIMAL(18, 2), nullable=False)` |
| 177 | `thanh_tien` | `ORM Column` | Theo Column/FK/relationship | `Column('ThanhTien', DECIMAL(18, 2), nullable=False)` |
| 178 | `ngay_tao` | `ORM Column` | Theo Column/FK/relationship | `Column('NgayTao', DATETIME2, nullable=False, server_default=text('(sysdatetime())'))` |
| 182 | `don_hang` | `ORM relationship` | Theo Column/FK/relationship | `relationship('DonHang', back_populates='chi_tiet_don_hang')` |
| 183 | `bien_the_san_pham` | `ORM relationship` | Theo Column/FK/relationship | `relationship('BienTheSanPham', back_populates='chi_tiet_don_hang')` |
| 186 | `ban_thiet_ke` | `ORM relationship` | Theo Column/FK/relationship | `relationship('BanThietKe', back_populates='chi_tiet_don_hang')` |

Các khai báo được trích nguyên bên dưới. Với Schema, kiểu chứa None chỉ cho phép null; không tự cho bỏ trường nếu không có mặc định. Validator có thể từ chối null gửi tường minh. Với Model, nullable/server_default là SQL, không phải Field của Pydantic.

**Nơi lớp được dùng/import/kế thừa:**

- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 12 — import ChiTietDonHang.
- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 44 — tham chiếu ChiTietDonHang.
- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 45 — tham chiếu ChiTietDonHang.
- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 46 — tham chiếu ChiTietDonHang.
- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 52 — tham chiếu ChiTietDonHang.
- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 53 — tham chiếu ChiTietDonHang.
- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 54 — tham chiếu ChiTietDonHang.
- [app/models/__init__.py](55_KHOI_TAO_APP_MODELS.md) — source dòng 1 — import ChiTietDonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 12 — import ChiTietDonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 73 — tham chiếu ChiTietDonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 74 — tham chiếu ChiTietDonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 305 — tham chiếu ChiTietDonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 306 — tham chiếu ChiTietDonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 307 — tham chiếu ChiTietDonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 310 — tham chiếu ChiTietDonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 311 — tham chiếu ChiTietDonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 312 — tham chiếu ChiTietDonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 313 — tham chiếu ChiTietDonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 318 — tham chiếu ChiTietDonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 319 — tham chiếu ChiTietDonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 324 — tham chiếu ChiTietDonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 328 — tham chiếu ChiTietDonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 329 — tham chiếu ChiTietDonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 380 — tham chiếu ChiTietDonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 381 — tham chiếu ChiTietDonHang.
- [app/services/thiet_ke.py](23_SERVICES_THIET_KE.md) — source dòng 8 — import ChiTietDonHang.
- [app/services/thiet_ke.py](23_SERVICES_THIET_KE.md) — source dòng 37 — tham chiếu ChiTietDonHang.
- [app/services/thiet_ke.py](23_SERVICES_THIET_KE.md) — source dòng 38 — tham chiếu ChiTietDonHang.
- [app/services/thiet_ke.py](23_SERVICES_THIET_KE.md) — source dòng 118 — tham chiếu ChiTietDonHang.
- [app/services/thiet_ke.py](23_SERVICES_THIET_KE.md) — source dòng 119 — tham chiếu ChiTietDonHang.
- [app/services/tinh_gia.py](17_SERVICES_TINH_GIA.md) — source dòng 10 — import ChiTietDonHang.
- [app/services/tinh_gia.py](17_SERVICES_TINH_GIA.md) — source dòng 89 — tham chiếu ChiTietDonHang.
- [app/services/tinh_gia.py](17_SERVICES_TINH_GIA.md) — source dòng 101 — gọi ChiTietDonHang.
- [app/services/tinh_gia.py](17_SERVICES_TINH_GIA.md) — source dòng 101 — tham chiếu ChiTietDonHang.

**app/models/don_hang.py, dòng 142–159:**

```python
class ChiTietDonHang(Base):
    __tablename__ = "ChiTietDonHang"
    __table_args__ = {"schema": "dbo"}

    ma_chi_tiet_don_hang = Column(
        "MaChiTietDonHang", Integer, primary_key=True, autoincrement=True
    )
    ma_don_hang = Column(
        "MaDonHang",
        Integer,
        ForeignKey(
            "dbo.DonHang.MaDonHang",
            name="FK_ChiTietDonHang_DonHang",
            ondelete="CASCADE",
        ),
        nullable=False,
    )
    ma_bien_the = Column(
```

- Dòng 143: Đặt tên bảng SQL là `'ChiTietDonHang'`. Tên lớp Python không bắt buộc trùng tên SQL; khai báo không tự tạo bảng.
- Dòng 144: Khai báo schema dbo/ràng buộc bảng theo source. Unique chặn trùng, CHECK kiểm giá trị. Không suy DB thực tế đã đúng chỉ vì Model có khai báo.
- Dòng 146: Ánh xạ thuộc tính `ma_chi_tiet_don_hang` tới cột SQL `'MaChiTietDonHang'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. primary_key=True; autoincrement=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 149: Ánh xạ thuộc tính `ma_don_hang` tới cột SQL `'MaDonHang'`. Khóa số nguyên của đơn trong DB, khác chuỗi ma_don hiển thị. nullable=False. Khóa ngoại: `ForeignKey('dbo.DonHang.MaDonHang', name='FK_ChiTietDonHang_DonHang', ondelete='CASCADE')`. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 159: Ánh xạ thuộc tính `ma_bien_the` tới cột SQL `'MaBienThe'`. Mã tổ hợp sản phẩm/màu/size, dùng giá và tồn riêng. nullable=False. Khóa ngoại: `ForeignKey('dbo.BienTheSanPham.MaBienThe', name='FK_ChiTietDonHang_BienThe')`. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.

**app/models/don_hang.py, dòng 160–177:**

```python
        "MaBienThe",
        Integer,
        ForeignKey(
            "dbo.BienTheSanPham.MaBienThe", name="FK_ChiTietDonHang_BienThe"
        ),
        nullable=False,
    )
    ma_ban_thiet_ke = Column(
        "MaBanThietKe",
        Integer,
        ForeignKey(
            "dbo.BanThietKe.MaBanThietKe", name="FK_ChiTietDonHang_BanThietKe"
        ),
        nullable=True,
    )
    so_luong = Column("SoLuong", Integer, nullable=False)
    don_gia = Column("DonGia", DECIMAL(18, 2), nullable=False)
    thanh_tien = Column("ThanhTien", DECIMAL(18, 2), nullable=False)
```

- Dòng 167: Ánh xạ thuộc tính `ma_ban_thiet_ke` tới cột SQL `'MaBanThietKe'`. Mã bản thiết kế, không phải mã một thành phần. nullable=True. Khóa ngoại: `ForeignKey('dbo.BanThietKe.MaBanThietKe', name='FK_ChiTietDonHang_BanThietKe')`. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 175: Ánh xạ thuộc tính `so_luong` tới cột SQL `'SoLuong'`. Số áo của một dòng; không phải số dòng trong giỏ. nullable=False. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 176: Ánh xạ thuộc tính `don_gia` tới cột SQL `'DonGia'`. Giá một áo tại ngữ cảnh dòng, gồm phí in khi có thiết kế. nullable=False. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 177: Ánh xạ thuộc tính `thanh_tien` tới cột SQL `'ThanhTien'`. Đơn giá nhân lượng dòng, khác tổng thanh toán cả đơn. nullable=False. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.

**app/models/don_hang.py, dòng 178–186:**

```python
    ngay_tao = Column(
        "NgayTao", DATETIME2, nullable=False, server_default=text("(sysdatetime())")
    )

    don_hang = relationship("DonHang", back_populates="chi_tiet_don_hang")
    bien_the_san_pham = relationship(
        "BienTheSanPham", back_populates="chi_tiet_don_hang"
    )
    ban_thiet_ke = relationship("BanThietKe", back_populates="chi_tiet_don_hang")
```

- Dòng 178: Ánh xạ thuộc tính `ngay_tao` tới cột SQL `'NgayTao'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False; server_default=text('(sysdatetime())'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 182: Thuộc tính `don_hang` điều hướng ORM `relationship('DonHang', back_populates='chi_tiet_don_hang')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.
- Dòng 183: Thuộc tính `bien_the_san_pham` điều hướng ORM `relationship('BienTheSanPham', back_populates='chi_tiet_don_hang')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.
- Dòng 186: Thuộc tính `ban_thiet_ke` điều hướng ORM `relationship('BanThietKe', back_populates='chi_tiet_don_hang')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.


**Hỏi đáp sau lớp:**

- Hỏi: Khai báo `ChiTietDonHang` có tạo bảng ngay không?
  - Đáp: Không; đây là ánh xạ `dbo.ChiTietDonHang`. main.py không gọi create_all và lượt học không chạy migration.
- Hỏi: ForeignKey khác relationship thế nào?
  - Đáp: ForeignKey mô tả cột tham chiếu; relationship cho điều hướng đối tượng. ondelete tại FK và cascade ORM không thay thế nhau.
- Hỏi: Xóa/sửa một Column sai có ảnh hưởng gì?
  - Đáp: Có thể truy vấn sai tên/kiểu hoặc không khớp ràng buộc database; chỉ sửa Python không tự thay schema SQL đã tồn tại.
Dòng 187–188: chỉ là khoảng trống phân tách trình bày.

### Lớp `LichSuTrangThaiDonHang` — dòng 189–229

Kế thừa `Base`. Ánh xạ bảng `dbo.LichSuTrangThaiDonHang`. Không có endpoint riêng; đối tượng được API/Services tạo/đọc qua Session.

| Dòng | Trường/thuộc tính | Kiểu/vai trò | Yêu cầu | Khai báo giá trị/ràng buộc đúng source |
| --- | --- | --- | --- | --- |
| 193 | `ma_lich_su` | `ORM Column` | Theo Column/FK/relationship | `Column('MaLichSu', Integer, primary_key=True, autoincrement=True)` |
| 194 | `ma_don_hang` | `ORM Column` | Theo Column/FK/relationship | `Column('MaDonHang', Integer, ForeignKey('dbo.DonHang.MaDonHang', name='FK_LichSu_DonHang', ondelete='CASCADE'), nullable=False)` |
| 204 | `trang_thai_cu` | `ORM Column` | Theo Column/FK/relationship | `Column('TrangThaiCu', VARCHAR(30, collation='Vietnamese_CI_AS'), nullable=True)` |
| 207 | `trang_thai_moi` | `ORM Column` | Theo Column/FK/relationship | `Column('TrangThaiMoi', VARCHAR(30, collation='Vietnamese_CI_AS'), nullable=False)` |
| 210 | `ghi_chu` | `ORM Column` | Theo Column/FK/relationship | `Column('GhiChu', NVARCHAR(500, collation='Vietnamese_CI_AS'), nullable=True)` |
| 213 | `ma_nguoi_thay_doi` | `ORM Column` | Theo Column/FK/relationship | `Column('NguoiThayDoi', Integer, ForeignKey('dbo.NguoiDung.MaNguoiDung', name='FK_LichSu_NguoiDung'), nullable=True)` |
| 219 | `thoi_gian_thay_doi` | `ORM Column` | Theo Column/FK/relationship | `Column('ThoiGianThayDoi', DATETIME2, nullable=False, server_default=text('(sysdatetime())'))` |
| 226 | `don_hang` | `ORM relationship` | Theo Column/FK/relationship | `relationship('DonHang', back_populates='lich_su_trang_thai')` |
| 227 | `nguoi_thay_doi` | `ORM relationship` | Theo Column/FK/relationship | `relationship('NguoiDung', back_populates='lich_su_thay_doi_trang_thai')` |

Các khai báo được trích nguyên bên dưới. Với Schema, kiểu chứa None chỉ cho phép null; không tự cho bỏ trường nếu không có mặc định. Validator có thể từ chối null gửi tường minh. Với Model, nullable/server_default là SQL, không phải Field của Pydantic.

**Nơi lớp được dùng/import/kế thừa:**

- [app/models/__init__.py](55_KHOI_TAO_APP_MODELS.md) — source dòng 1 — import LichSuTrangThaiDonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 12 — import LichSuTrangThaiDonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 154 — gọi LichSuTrangThaiDonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 154 — tham chiếu LichSuTrangThaiDonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 236 — gọi LichSuTrangThaiDonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 236 — tham chiếu LichSuTrangThaiDonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 373 — tham chiếu LichSuTrangThaiDonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 374 — tham chiếu LichSuTrangThaiDonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 375 — tham chiếu LichSuTrangThaiDonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 386 — gọi LichSuTrangThaiDonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 386 — tham chiếu LichSuTrangThaiDonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 418 — gọi LichSuTrangThaiDonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 418 — tham chiếu LichSuTrangThaiDonHang.

**app/models/don_hang.py, dòng 189–206:**

```python
class LichSuTrangThaiDonHang(Base):
    __tablename__ = "LichSuTrangThaiDonHang"
    __table_args__ = {"schema": "dbo"}

    ma_lich_su = Column("MaLichSu", Integer, primary_key=True, autoincrement=True)
    ma_don_hang = Column(
        "MaDonHang",
        Integer,
        ForeignKey(
            "dbo.DonHang.MaDonHang",
            name="FK_LichSu_DonHang",
            ondelete="CASCADE",
        ),
        nullable=False,
    )
    trang_thai_cu = Column(
        "TrangThaiCu", VARCHAR(30, collation="Vietnamese_CI_AS"), nullable=True
    )
```

- Dòng 190: Đặt tên bảng SQL là `'LichSuTrangThaiDonHang'`. Tên lớp Python không bắt buộc trùng tên SQL; khai báo không tự tạo bảng.
- Dòng 191: Khai báo schema dbo/ràng buộc bảng theo source. Unique chặn trùng, CHECK kiểm giá trị. Không suy DB thực tế đã đúng chỉ vì Model có khai báo.
- Dòng 193: Ánh xạ thuộc tính `ma_lich_su` tới cột SQL `'MaLichSu'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. primary_key=True; autoincrement=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 194: Ánh xạ thuộc tính `ma_don_hang` tới cột SQL `'MaDonHang'`. Khóa số nguyên của đơn trong DB, khác chuỗi ma_don hiển thị. nullable=False. Khóa ngoại: `ForeignKey('dbo.DonHang.MaDonHang', name='FK_LichSu_DonHang', ondelete='CASCADE')`. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 204: Ánh xạ thuộc tính `trang_thai_cu` tới cột SQL `'TrangThaiCu'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.

**app/models/don_hang.py, dòng 207–224:**

```python
    trang_thai_moi = Column(
        "TrangThaiMoi", VARCHAR(30, collation="Vietnamese_CI_AS"), nullable=False
    )
    ghi_chu = Column(
        "GhiChu", NVARCHAR(500, collation="Vietnamese_CI_AS"), nullable=True
    )
    ma_nguoi_thay_doi = Column(
        "NguoiThayDoi",
        Integer,
        ForeignKey("dbo.NguoiDung.MaNguoiDung", name="FK_LichSu_NguoiDung"),
        nullable=True,
    )
    thoi_gian_thay_doi = Column(
        "ThoiGianThayDoi",
        DATETIME2,
        nullable=False,
        server_default=text("(sysdatetime())"),
    )
```

- Dòng 207: Ánh xạ thuộc tính `trang_thai_moi` tới cột SQL `'TrangThaiMoi'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 210: Ánh xạ thuộc tính `ghi_chu` tới cột SQL `'GhiChu'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 213: Ánh xạ thuộc tính `ma_nguoi_thay_doi` tới cột SQL `'NguoiThayDoi'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=True. Khóa ngoại: `ForeignKey('dbo.NguoiDung.MaNguoiDung', name='FK_LichSu_NguoiDung')`. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 219: Ánh xạ thuộc tính `thoi_gian_thay_doi` tới cột SQL `'ThoiGianThayDoi'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False; server_default=text('(sysdatetime())'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.

**app/models/don_hang.py, dòng 225–229:**

```python

    don_hang = relationship("DonHang", back_populates="lich_su_trang_thai")
    nguoi_thay_doi = relationship(
        "NguoiDung", back_populates="lich_su_thay_doi_trang_thai"
    )
```

- Dòng 226: Thuộc tính `don_hang` điều hướng ORM `relationship('DonHang', back_populates='lich_su_trang_thai')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.
- Dòng 227: Thuộc tính `nguoi_thay_doi` điều hướng ORM `relationship('NguoiDung', back_populates='lich_su_thay_doi_trang_thai')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.


**Hỏi đáp sau lớp:**

- Hỏi: Khai báo `LichSuTrangThaiDonHang` có tạo bảng ngay không?
  - Đáp: Không; đây là ánh xạ `dbo.LichSuTrangThaiDonHang`. main.py không gọi create_all và lượt học không chạy migration.
- Hỏi: ForeignKey khác relationship thế nào?
  - Đáp: ForeignKey mô tả cột tham chiếu; relationship cho điều hướng đối tượng. ondelete tại FK và cascade ORM không thay thế nhau.
- Hỏi: Xóa/sửa một Column sai có ảnh hưởng gì?
  - Đáp: Có thể truy vấn sai tên/kiểu hoặc không khớp ràng buộc database; chỉ sửa Python không tự thay schema SQL đã tồn tại.
Dòng 230–231: chỉ là khoảng trống phân tách trình bày.

### Lớp `ThanhToan` — dòng 232–267

Kế thừa `Base`. Ánh xạ bảng `dbo.ThanhToan`. Không có endpoint riêng; đối tượng được API/Services tạo/đọc qua Session.

| Dòng | Trường/thuộc tính | Kiểu/vai trò | Yêu cầu | Khai báo giá trị/ràng buộc đúng source |
| --- | --- | --- | --- | --- |
| 236 | `ma_thanh_toan` | `ORM Column` | Theo Column/FK/relationship | `Column('MaThanhToan', Integer, primary_key=True, autoincrement=True)` |
| 239 | `ma_don_hang` | `ORM Column` | Theo Column/FK/relationship | `Column('MaDonHang', Integer, ForeignKey('dbo.DonHang.MaDonHang', name='FK_ThanhToan_DonHang', ondelete='CASCADE'), nullable=False)` |
| 249 | `phuong_thuc` | `ORM Column` | Theo Column/FK/relationship | `Column('PhuongThuc', VARCHAR(30, collation='Vietnamese_CI_AS'), nullable=False)` |
| 252 | `so_tien` | `ORM Column` | Theo Column/FK/relationship | `Column('SoTien', DECIMAL(18, 2), nullable=False)` |
| 253 | `trang_thai` | `ORM Column` | Theo Column/FK/relationship | `Column('TrangThai', VARCHAR(20, collation='Vietnamese_CI_AS'), nullable=False, server_default=text("('cho_thanh_toan')"))` |
| 259 | `ma_giao_dich` | `ORM Column` | Theo Column/FK/relationship | `Column('MaGiaoDich', VARCHAR(255, collation='Vietnamese_CI_AS'), nullable=True)` |
| 262 | `thoi_gian_thanh_toan` | `ORM Column` | Theo Column/FK/relationship | `Column('ThoiGianThanhToan', DATETIME2, nullable=True)` |
| 263 | `ngay_tao` | `ORM Column` | Theo Column/FK/relationship | `Column('NgayTao', DATETIME2, nullable=False, server_default=text('(sysdatetime())'))` |
| 267 | `don_hang` | `ORM relationship` | Theo Column/FK/relationship | `relationship('DonHang', back_populates='thanh_toan')` |

Các khai báo được trích nguyên bên dưới. Với Schema, kiểu chứa None chỉ cho phép null; không tự cho bỏ trường nếu không có mặc định. Validator có thể từ chối null gửi tường minh. Với Model, nullable/server_default là SQL, không phải Field của Pydantic.

**Nơi lớp được dùng/import/kế thừa:**

- [app/models/__init__.py](55_KHOI_TAO_APP_MODELS.md) — source dòng 1 — import ThanhToan.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 12 — import ThanhToan.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 151 — gọi ThanhToan.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 151 — tham chiếu ThanhToan.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 333 — tham chiếu ThanhToan.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 334 — tham chiếu ThanhToan.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 336 — tham chiếu ThanhToan.

**app/models/don_hang.py, dòng 232–249:**

```python
class ThanhToan(Base):
    __tablename__ = "ThanhToan"
    __table_args__ = {"schema": "dbo"}

    ma_thanh_toan = Column(
        "MaThanhToan", Integer, primary_key=True, autoincrement=True
    )
    ma_don_hang = Column(
        "MaDonHang",
        Integer,
        ForeignKey(
            "dbo.DonHang.MaDonHang",
            name="FK_ThanhToan_DonHang",
            ondelete="CASCADE",
        ),
        nullable=False,
    )
    phuong_thuc = Column(
```

- Dòng 233: Đặt tên bảng SQL là `'ThanhToan'`. Tên lớp Python không bắt buộc trùng tên SQL; khai báo không tự tạo bảng.
- Dòng 234: Khai báo schema dbo/ràng buộc bảng theo source. Unique chặn trùng, CHECK kiểm giá trị. Không suy DB thực tế đã đúng chỉ vì Model có khai báo.
- Dòng 236: Ánh xạ thuộc tính `ma_thanh_toan` tới cột SQL `'MaThanhToan'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. primary_key=True; autoincrement=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 239: Ánh xạ thuộc tính `ma_don_hang` tới cột SQL `'MaDonHang'`. Khóa số nguyên của đơn trong DB, khác chuỗi ma_don hiển thị. nullable=False. Khóa ngoại: `ForeignKey('dbo.DonHang.MaDonHang', name='FK_ThanhToan_DonHang', ondelete='CASCADE')`. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 249: Ánh xạ thuộc tính `phuong_thuc` tới cột SQL `'PhuongThuc'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.

**app/models/don_hang.py, dòng 250–267:**

```python
        "PhuongThuc", VARCHAR(30, collation="Vietnamese_CI_AS"), nullable=False
    )
    so_tien = Column("SoTien", DECIMAL(18, 2), nullable=False)
    trang_thai = Column(
        "TrangThai",
        VARCHAR(20, collation="Vietnamese_CI_AS"),
        nullable=False,
        server_default=text("('cho_thanh_toan')"),
    )
    ma_giao_dich = Column(
        "MaGiaoDich", VARCHAR(255, collation="Vietnamese_CI_AS"), nullable=True
    )
    thoi_gian_thanh_toan = Column("ThoiGianThanhToan", DATETIME2, nullable=True)
    ngay_tao = Column(
        "NgayTao", DATETIME2, nullable=False, server_default=text("(sysdatetime())")
    )

    don_hang = relationship("DonHang", back_populates="thanh_toan")
```

- Dòng 252: Ánh xạ thuộc tính `so_tien` tới cột SQL `'SoTien'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 253: Ánh xạ thuộc tính `trang_thai` tới cột SQL `'TrangThai'`. Cờ hiện/ẩn ở danh mục hoặc trạng thái chuỗi ở đơn; đọc kiểu cụ thể trong khai báo. nullable=False; server_default=text("('cho_thanh_toan')"). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 259: Ánh xạ thuộc tính `ma_giao_dich` tới cột SQL `'MaGiaoDich'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 262: Ánh xạ thuộc tính `thoi_gian_thanh_toan` tới cột SQL `'ThoiGianThanhToan'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 263: Ánh xạ thuộc tính `ngay_tao` tới cột SQL `'NgayTao'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False; server_default=text('(sysdatetime())'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 267: Thuộc tính `don_hang` điều hướng ORM `relationship('DonHang', back_populates='thanh_toan')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.


**Hỏi đáp sau lớp:**

- Hỏi: Khai báo `ThanhToan` có tạo bảng ngay không?
  - Đáp: Không; đây là ánh xạ `dbo.ThanhToan`. main.py không gọi create_all và lượt học không chạy migration.
- Hỏi: ForeignKey khác relationship thế nào?
  - Đáp: ForeignKey mô tả cột tham chiếu; relationship cho điều hướng đối tượng. ondelete tại FK và cascade ORM không thay thế nhau.
- Hỏi: Xóa/sửa một Column sai có ảnh hưởng gì?
  - Đáp: Có thể truy vấn sai tên/kiểu hoặc không khớp ràng buộc database; chỉ sửa Python không tự thay schema SQL đã tồn tại.
Dòng 268–269: chỉ là khoảng trống phân tách trình bày.

### Lớp `VanChuyen` — dòng 270–320

Kế thừa `Base`. Ánh xạ bảng `dbo.VanChuyen`. Không có endpoint riêng; đối tượng được API/Services tạo/đọc qua Session.

| Dòng | Trường/thuộc tính | Kiểu/vai trò | Yêu cầu | Khai báo giá trị/ràng buộc đúng source |
| --- | --- | --- | --- | --- |
| 274 | `ma_van_chuyen` | `ORM Column` | Theo Column/FK/relationship | `Column('MaVanChuyen', Integer, primary_key=True, autoincrement=True)` |
| 277 | `ma_don_hang` | `ORM Column` | Theo Column/FK/relationship | `Column('MaDonHang', Integer, ForeignKey('dbo.DonHang.MaDonHang', name='FK_VanChuyen_DonHang', ondelete='CASCADE'), nullable=False)` |
| 287 | `don_vi_van_chuyen` | `ORM Column` | Theo Column/FK/relationship | `Column('DonViVanChuyen', NVARCHAR(150, collation='Vietnamese_CI_AS'), nullable=True)` |
| 292 | `ma_van_don` | `ORM Column` | Theo Column/FK/relationship | `Column('MaVanDon', VARCHAR(100, collation='Vietnamese_CI_AS'), nullable=True)` |
| 295 | `trang_thai` | `ORM Column` | Theo Column/FK/relationship | `Column('TrangThai', VARCHAR(30, collation='Vietnamese_CI_AS'), nullable=False, server_default=text("('cho_lay_hang')"))` |
| 301 | `phi_van_chuyen` | `ORM Column` | Theo Column/FK/relationship | `Column('PhiVanChuyen', DECIMAL(18, 2), nullable=False, server_default=text('((0))'))` |
| 307 | `ngay_du_kien_giao` | `ORM Column` | Theo Column/FK/relationship | `Column('NgayDuKienGiao', Date, nullable=True)` |
| 308 | `ngay_gui_hang` | `ORM Column` | Theo Column/FK/relationship | `Column('NgayGuiHang', DATETIME2, nullable=True)` |
| 309 | `ngay_giao_thanh_cong` | `ORM Column` | Theo Column/FK/relationship | `Column('NgayGiaoThanhCong', DATETIME2, nullable=True)` |
| 310 | `ngay_tao` | `ORM Column` | Theo Column/FK/relationship | `Column('NgayTao', DATETIME2, nullable=False, server_default=text('(sysdatetime())'))` |
| 313 | `ngay_cap_nhat` | `ORM Column` | Theo Column/FK/relationship | `Column('NgayCapNhat', DATETIME2, nullable=False, server_default=text('(sysdatetime())'))` |
| 320 | `don_hang` | `ORM relationship` | Theo Column/FK/relationship | `relationship('DonHang', back_populates='van_chuyen')` |

Các khai báo được trích nguyên bên dưới. Với Schema, kiểu chứa None chỉ cho phép null; không tự cho bỏ trường nếu không có mặc định. Validator có thể từ chối null gửi tường minh. Với Model, nullable/server_default là SQL, không phải Field của Pydantic.

**Nơi lớp được dùng/import/kế thừa:**

- [app/models/__init__.py](55_KHOI_TAO_APP_MODELS.md) — source dòng 1 — import VanChuyen.

**app/models/don_hang.py, dòng 270–287:**

```python
class VanChuyen(Base):
    __tablename__ = "VanChuyen"
    __table_args__ = {"schema": "dbo"}

    ma_van_chuyen = Column(
        "MaVanChuyen", Integer, primary_key=True, autoincrement=True
    )
    ma_don_hang = Column(
        "MaDonHang",
        Integer,
        ForeignKey(
            "dbo.DonHang.MaDonHang",
            name="FK_VanChuyen_DonHang",
            ondelete="CASCADE",
        ),
        nullable=False,
    )
    don_vi_van_chuyen = Column(
```

- Dòng 271: Đặt tên bảng SQL là `'VanChuyen'`. Tên lớp Python không bắt buộc trùng tên SQL; khai báo không tự tạo bảng.
- Dòng 272: Khai báo schema dbo/ràng buộc bảng theo source. Unique chặn trùng, CHECK kiểm giá trị. Không suy DB thực tế đã đúng chỉ vì Model có khai báo.
- Dòng 274: Ánh xạ thuộc tính `ma_van_chuyen` tới cột SQL `'MaVanChuyen'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. primary_key=True; autoincrement=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 277: Ánh xạ thuộc tính `ma_don_hang` tới cột SQL `'MaDonHang'`. Khóa số nguyên của đơn trong DB, khác chuỗi ma_don hiển thị. nullable=False. Khóa ngoại: `ForeignKey('dbo.DonHang.MaDonHang', name='FK_VanChuyen_DonHang', ondelete='CASCADE')`. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 287: Ánh xạ thuộc tính `don_vi_van_chuyen` tới cột SQL `'DonViVanChuyen'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.

**app/models/don_hang.py, dòng 288–305:**

```python
        "DonViVanChuyen",
        NVARCHAR(150, collation="Vietnamese_CI_AS"),
        nullable=True,
    )
    ma_van_don = Column(
        "MaVanDon", VARCHAR(100, collation="Vietnamese_CI_AS"), nullable=True
    )
    trang_thai = Column(
        "TrangThai",
        VARCHAR(30, collation="Vietnamese_CI_AS"),
        nullable=False,
        server_default=text("('cho_lay_hang')"),
    )
    phi_van_chuyen = Column(
        "PhiVanChuyen",
        DECIMAL(18, 2),
        nullable=False,
        server_default=text("((0))"),
```

- Dòng 292: Ánh xạ thuộc tính `ma_van_don` tới cột SQL `'MaVanDon'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 295: Ánh xạ thuộc tính `trang_thai` tới cột SQL `'TrangThai'`. Cờ hiện/ẩn ở danh mục hoặc trạng thái chuỗi ở đơn; đọc kiểu cụ thể trong khai báo. nullable=False; server_default=text("('cho_lay_hang')"). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 301: Ánh xạ thuộc tính `phi_van_chuyen` tới cột SQL `'PhiVanChuyen'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False; server_default=text('((0))'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.

**app/models/don_hang.py, dòng 306–320:**

```python
    )
    ngay_du_kien_giao = Column("NgayDuKienGiao", Date, nullable=True)
    ngay_gui_hang = Column("NgayGuiHang", DATETIME2, nullable=True)
    ngay_giao_thanh_cong = Column("NgayGiaoThanhCong", DATETIME2, nullable=True)
    ngay_tao = Column(
        "NgayTao", DATETIME2, nullable=False, server_default=text("(sysdatetime())")
    )
    ngay_cap_nhat = Column(
        "NgayCapNhat",
        DATETIME2,
        nullable=False,
        server_default=text("(sysdatetime())"),
    )

    don_hang = relationship("DonHang", back_populates="van_chuyen")
```

- Dòng 307: Ánh xạ thuộc tính `ngay_du_kien_giao` tới cột SQL `'NgayDuKienGiao'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 308: Ánh xạ thuộc tính `ngay_gui_hang` tới cột SQL `'NgayGuiHang'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 309: Ánh xạ thuộc tính `ngay_giao_thanh_cong` tới cột SQL `'NgayGiaoThanhCong'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 310: Ánh xạ thuộc tính `ngay_tao` tới cột SQL `'NgayTao'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False; server_default=text('(sysdatetime())'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 313: Ánh xạ thuộc tính `ngay_cap_nhat` tới cột SQL `'NgayCapNhat'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False; server_default=text('(sysdatetime())'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 320: Thuộc tính `don_hang` điều hướng ORM `relationship('DonHang', back_populates='van_chuyen')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.


**Hỏi đáp sau lớp:**

- Hỏi: Khai báo `VanChuyen` có tạo bảng ngay không?
  - Đáp: Không; đây là ánh xạ `dbo.VanChuyen`. main.py không gọi create_all và lượt học không chạy migration.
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

Một dòng của bảng `dbo.MaGiamGia` được đọc bằng Session sẽ thành đối tượng `MaGiamGia` theo ánh xạ cột ở bài. Khóa chính được dùng tìm bản ghi; relationship có thể dẫn tới đối tượng liên quan khi Session cho phép tải. Đây không phải dữ liệu DB thật.

Tạo đối tượng lớp trong bộ nhớ chưa INSERT; add/flush/commit thuộc hàm sử dụng. Gán sai tên cột/nullable/quan hệ có thể làm ORM không đọc/ghi được đúng cấu trúc DB.

## Năm câu vấn đáp cuối file

1. Chỉ vào `MaGiamGia`: nhiệm vụ và nơi được gọi/import là gì? Nếu file không có hàm, vì sao cần nhận diện đúng điều đó?
2. Chọn một tham số/trường/biến trong đoạn source trên: dữ liệu đến từ đâu, kiểu gì, mặc định hay bắt buộc?
3. Chỉ một điều kiện/validator/constraint trong file: nó chặn điều gì, bỏ đi ảnh hưởng cụ thể thế nào? Nếu file không có, trách nhiệm đó nằm ở file nào liên quan?
4. File này có trực tiếp truy vấn/commit DB hoặc ghi file không? Chỉ đúng dòng; phân biệt khai báo Model/Schema và tác động thực tế.
5. Lần theo một lời gọi sang bài đích: đầu ra được bên gọi sử dụng ra sao, lỗi lan về đâu? Với gói trống, giải thích vì sao không có response nghiệp vụ.

## Tự kiểm trước khi bảo vệ

Đọc lại bảng tham số/thuộc tính và hỏi đáp ngay sau từng hàm/lớp. Không học thuộc tên rồi bỏ qua nhánh; cần chỉ được dòng điều kiện, return và nơi chốt giao dịch cụ thể.

Tài liệu phân tích tĩnh từ source; không xác nhận đã chạy API, xử lý ảnh, kiểm DB hoặc tình huống đồng thời. Không đọc .env hoặc đưa token/hash người thật vào bài. Chưa có bằng chứng runtime không được nói là đã kiểm thử thành công.
