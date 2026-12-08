# 31 — Đọc trực tiếp app/models/gio_hang.py

Ngày đối chiếu: **09/12/2026** — Asia/Saigon. Source [app/models/gio_hang.py](../../app/models/gio_hang.py), **81 dòng**. [Lộ trình](00_LO_TRINH.md).

## Nhiệm vụ và điều cần hiểu

Từng lớp, cột, khóa, quan hệ và ràng buộc trong file.

- Mỗi lớp trong file ánh xạ một bảng; Column/ForeignKey/relationship/constraint là cấu trúc Model, không phải endpoint hoặc câu lệnh chạy migration.
- Đơn giá/tiền lịch sử nằm trong Model đơn/chi tiết, GiaBan hiện tại ở biến thể. Lớp ThanhToan/VanChuyen tồn tại không chứng minh đã tích hợp cổng thu tiền/đơn vị giao hàng.
- Chỉ đối chiếu source Model trong lượt này, không truy vấn metadata hoặc dữ liệu SQL Server để khẳng định database thật đang khớp hoàn toàn.

Code trích nguyên văn theo từng khoảng dòng, tối đa 18 dòng mỗi khối. Một khối có thể là đoạn giữa hàm/câu lệnh nhiều dòng, không phải chương trình độc lập để copy chạy. Các đoạn lặp dùng cùng mục cú pháp; không bỏ qua nhánh có nghiệp vụ riêng. Số dòng là mốc source lúc xuất.

## Import và liên kết file

| Dòng | Import | Vai trò | Liên kết bài đích |
| --- | --- | --- | --- |
| 1 | `from sqlalchemy import Column, DECIMAL, ForeignKey, Integer, text` | Import `Column, DECIMAL, ForeignKey, Integer, text`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. Column: Khai báo cột ORM: tên Python có thể khác tên SQL; không tự ALTER bảng. DECIMAL: Số thập phân SQL với độ chính xác và số lẻ cụ thể. ForeignKey: Khai báo liên kết cột tới bảng/cột đích; không thay relationship Python. Integer: Số nguyên SQL; API còn kiểm phạm vi INT32 ở các nơi tương ứng. text: Biểu thức SQL dạng chuỗi được định nghĩa trong source; không ghép chuỗi người dùng thành SQL. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 2 | `from sqlalchemy.dialects.mssql import BIT, DATETIME2` | Import `BIT, DATETIME2`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. BIT: Cờ boolean SQL Server. DATETIME2: Ngày giờ SQL Server, không tự gắn timezone Python. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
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

**app/models/gio_hang.py, dòng 1–1:**

```python
from sqlalchemy import Column, DECIMAL, ForeignKey, Integer, text
```

- Dòng 1: Import `Column, DECIMAL, ForeignKey, Integer, text`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. Column: Khai báo cột ORM: tên Python có thể khác tên SQL; không tự ALTER bảng. DECIMAL: Số thập phân SQL với độ chính xác và số lẻ cụ thể. ForeignKey: Khai báo liên kết cột tới bảng/cột đích; không thay relationship Python. Integer: Số nguyên SQL; API còn kiểm phạm vi INT32 ở các nơi tương ứng. text: Biểu thức SQL dạng chuỗi được định nghĩa trong source; không ghép chuỗi người dùng thành SQL.

**app/models/gio_hang.py, dòng 2–2:**

```python
from sqlalchemy.dialects.mssql import BIT, DATETIME2
```

- Dòng 2: Import `BIT, DATETIME2`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. BIT: Cờ boolean SQL Server. DATETIME2: Ngày giờ SQL Server, không tự gắn timezone Python.

**app/models/gio_hang.py, dòng 3–3:**

```python
from sqlalchemy.orm import relationship
```

- Dòng 3: Import `relationship`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. relationship: Điều hướng giữa đối tượng ORM; không phải một cột mới trong SQL.

Dòng 4–4: chỉ là khoảng trống phân tách trình bày.

**app/models/gio_hang.py, dòng 5–5:**

```python
from app.db.database import Base
```

- Dòng 5: Lấy `Base` từ module dự án `app.db.database`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

Dòng 6–7: chỉ là khoảng trống phân tách trình bày.

### Lớp `GioHang` — dòng 8–33

Kế thừa `Base`. Ánh xạ bảng `dbo.GioHang`. Không có endpoint riêng; đối tượng được API/Services tạo/đọc qua Session.

| Dòng | Trường/thuộc tính | Kiểu/vai trò | Yêu cầu | Khai báo giá trị/ràng buộc đúng source |
| --- | --- | --- | --- | --- |
| 12 | `ma_gio_hang` | `ORM Column` | Theo Column/FK/relationship | `Column('MaGioHang', Integer, primary_key=True, autoincrement=True)` |
| 13 | `ma_nguoi_dung` | `ORM Column` | Theo Column/FK/relationship | `Column('MaNguoiDung', Integer, ForeignKey('dbo.NguoiDung.MaNguoiDung', name='FK_GioHang_NguoiDung'), nullable=False)` |
| 19 | `trang_thai` | `ORM Column` | Theo Column/FK/relationship | `Column('TrangThai', BIT, nullable=False, server_default=text('((1))'))` |
| 22 | `ngay_tao` | `ORM Column` | Theo Column/FK/relationship | `Column('NgayTao', DATETIME2, nullable=False, server_default=text('(sysdatetime())'))` |
| 25 | `ngay_cap_nhat` | `ORM Column` | Theo Column/FK/relationship | `Column('NgayCapNhat', DATETIME2, nullable=False, server_default=text('(sysdatetime())'))` |
| 32 | `nguoi_dung` | `ORM relationship` | Theo Column/FK/relationship | `relationship('NguoiDung', back_populates='gio_hang')` |
| 33 | `chi_tiet_gio_hang` | `ORM relationship` | Theo Column/FK/relationship | `relationship('ChiTietGioHang', back_populates='gio_hang')` |

Các khai báo được trích nguyên bên dưới. Với Schema, kiểu chứa None chỉ cho phép null; không tự cho bỏ trường nếu không có mặc định. Validator có thể từ chối null gửi tường minh. Với Model, nullable/server_default là SQL, không phải Field của Pydantic.

**Nơi lớp được dùng/import/kế thừa:**

- [app/models/__init__.py](55_KHOI_TAO_APP_MODELS.md) — source dòng 9 — import GioHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 12 — import GioHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 98 — tham chiếu GioHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 99 — tham chiếu GioHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 100 — tham chiếu GioHang.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 10 — import GioHang.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 31 — tham chiếu GioHang.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 33 — tham chiếu GioHang.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 34 — tham chiếu GioHang.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 36 — tham chiếu GioHang.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 114 — tham chiếu GioHang.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 116 — tham chiếu GioHang.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 117 — tham chiếu GioHang.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 119 — tham chiếu GioHang.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 155 — tham chiếu GioHang.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 159 — tham chiếu GioHang.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 223 — tham chiếu GioHang.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 280 — tham chiếu GioHang.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 282 — tham chiếu GioHang.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 283 — tham chiếu GioHang.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 285 — tham chiếu GioHang.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 305 — gọi GioHang.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 305 — tham chiếu GioHang.

**app/models/gio_hang.py, dòng 8–25:**

```python
class GioHang(Base):
    __tablename__ = "GioHang"
    __table_args__ = {"schema": "dbo"}

    ma_gio_hang = Column("MaGioHang", Integer, primary_key=True, autoincrement=True)
    ma_nguoi_dung = Column(
        "MaNguoiDung",
        Integer,
        ForeignKey("dbo.NguoiDung.MaNguoiDung", name="FK_GioHang_NguoiDung"),
        nullable=False,
    )
    trang_thai = Column(
        "TrangThai", BIT, nullable=False, server_default=text("((1))")
    )
    ngay_tao = Column(
        "NgayTao", DATETIME2, nullable=False, server_default=text("(sysdatetime())")
    )
    ngay_cap_nhat = Column(
```

- Dòng 9: Đặt tên bảng SQL là `'GioHang'`. Tên lớp Python không bắt buộc trùng tên SQL; khai báo không tự tạo bảng.
- Dòng 10: Khai báo schema dbo/ràng buộc bảng theo source. Unique chặn trùng, CHECK kiểm giá trị. Không suy DB thực tế đã đúng chỉ vì Model có khai báo.
- Dòng 12: Ánh xạ thuộc tính `ma_gio_hang` tới cột SQL `'MaGioHang'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. primary_key=True; autoincrement=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
  - `Column`: Khai báo cột ORM: tên Python có thể khác tên SQL; không tự ALTER bảng.
- Dòng 13: Ánh xạ thuộc tính `ma_nguoi_dung` tới cột SQL `'MaNguoiDung'`. Mã tài khoản/chủ sở hữu; ở API bảo vệ thường lấy từ người dùng đã xác thực. nullable=False. Khóa ngoại: `ForeignKey('dbo.NguoiDung.MaNguoiDung', name='FK_GioHang_NguoiDung')`. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
  - `ForeignKey`: Khai báo liên kết cột tới bảng/cột đích; không thay relationship Python.
- Dòng 19: Ánh xạ thuộc tính `trang_thai` tới cột SQL `'TrangThai'`. Cờ hiện/ẩn ở danh mục hoặc trạng thái chuỗi ở đơn; đọc kiểu cụ thể trong khai báo. nullable=False; server_default=text('((1))'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 22: Ánh xạ thuộc tính `ngay_tao` tới cột SQL `'NgayTao'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False; server_default=text('(sysdatetime())'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 25: Ánh xạ thuộc tính `ngay_cap_nhat` tới cột SQL `'NgayCapNhat'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False; server_default=text('(sysdatetime())'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.

**app/models/gio_hang.py, dòng 26–33:**

```python
        "NgayCapNhat",
        DATETIME2,
        nullable=False,
        server_default=text("(sysdatetime())"),
    )

    nguoi_dung = relationship("NguoiDung", back_populates="gio_hang")
    chi_tiet_gio_hang = relationship("ChiTietGioHang", back_populates="gio_hang")
```

- Dòng 32: Thuộc tính `nguoi_dung` điều hướng ORM `relationship('NguoiDung', back_populates='gio_hang')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.
  - `relationship`: Điều hướng giữa đối tượng ORM; không phải một cột mới trong SQL.
- Dòng 33: Thuộc tính `chi_tiet_gio_hang` điều hướng ORM `relationship('ChiTietGioHang', back_populates='gio_hang')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.


**Hỏi đáp sau lớp:**

- Hỏi: Khai báo `GioHang` có tạo bảng ngay không?
  - Đáp: Không; đây là ánh xạ `dbo.GioHang`. main.py không gọi create_all và lượt học không chạy migration.
- Hỏi: ForeignKey khác relationship thế nào?
  - Đáp: ForeignKey mô tả cột tham chiếu; relationship cho điều hướng đối tượng. ondelete tại FK và cascade ORM không thay thế nhau.
- Hỏi: Xóa/sửa một Column sai có ảnh hưởng gì?
  - Đáp: Có thể truy vấn sai tên/kiểu hoặc không khớp ràng buộc database; chỉ sửa Python không tự thay schema SQL đã tồn tại.
Dòng 34–35: chỉ là khoảng trống phân tách trình bày.

### Lớp `ChiTietGioHang` — dòng 36–81

Kế thừa `Base`. Ánh xạ bảng `dbo.ChiTietGioHang`. Không có endpoint riêng; đối tượng được API/Services tạo/đọc qua Session.

| Dòng | Trường/thuộc tính | Kiểu/vai trò | Yêu cầu | Khai báo giá trị/ràng buộc đúng source |
| --- | --- | --- | --- | --- |
| 40 | `ma_chi_tiet_gio_hang` | `ORM Column` | Theo Column/FK/relationship | `Column('MaChiTietGioHang', Integer, primary_key=True, autoincrement=True)` |
| 43 | `ma_gio_hang` | `ORM Column` | Theo Column/FK/relationship | `Column('MaGioHang', Integer, ForeignKey('dbo.GioHang.MaGioHang', name='FK_ChiTietGioHang_GioHang', ondelete='CASCADE'), nullable=False)` |
| 53 | `ma_bien_the` | `ORM Column` | Theo Column/FK/relationship | `Column('MaBienThe', Integer, ForeignKey('dbo.BienTheSanPham.MaBienThe', name='FK_ChiTietGioHang_BienThe'), nullable=False)` |
| 61 | `ma_ban_thiet_ke` | `ORM Column` | Theo Column/FK/relationship | `Column('MaBanThietKe', Integer, ForeignKey('dbo.BanThietKe.MaBanThietKe', name='FK_ChiTietGioHang_BanThietKe'), nullable=True)` |
| 69 | `so_luong` | `ORM Column` | Theo Column/FK/relationship | `Column('SoLuong', Integer, nullable=False, server_default=text('((1))'))` |
| 72 | `don_gia` | `ORM Column` | Theo Column/FK/relationship | `Column('DonGia', DECIMAL(18, 2), nullable=False)` |
| 73 | `ngay_tao` | `ORM Column` | Theo Column/FK/relationship | `Column('NgayTao', DATETIME2, nullable=False, server_default=text('(sysdatetime())'))` |
| 77 | `gio_hang` | `ORM relationship` | Theo Column/FK/relationship | `relationship('GioHang', back_populates='chi_tiet_gio_hang')` |
| 78 | `bien_the_san_pham` | `ORM relationship` | Theo Column/FK/relationship | `relationship('BienTheSanPham', back_populates='chi_tiet_gio_hang')` |
| 81 | `ban_thiet_ke` | `ORM relationship` | Theo Column/FK/relationship | `relationship('BanThietKe', back_populates='chi_tiet_gio_hang')` |

Các khai báo được trích nguyên bên dưới. Với Schema, kiểu chứa None chỉ cho phép null; không tự cho bỏ trường nếu không có mặc định. Validator có thể từ chối null gửi tường minh. Với Model, nullable/server_default là SQL, không phải Field của Pydantic.

**Nơi lớp được dùng/import/kế thừa:**

- [app/models/__init__.py](55_KHOI_TAO_APP_MODELS.md) — source dòng 9 — import ChiTietGioHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 12 — import ChiTietGioHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 50 — tham chiếu ChiTietGioHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 107 — tham chiếu ChiTietGioHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 108 — tham chiếu ChiTietGioHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 109 — tham chiếu ChiTietGioHang.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 10 — import ChiTietGioHang.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 43 — tham chiếu ChiTietGioHang.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 44 — tham chiếu ChiTietGioHang.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 47 — tham chiếu ChiTietGioHang.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 50 — tham chiếu ChiTietGioHang.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 51 — tham chiếu ChiTietGioHang.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 124 — tham chiếu ChiTietGioHang.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 125 — tham chiếu ChiTietGioHang.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 126 — tham chiếu ChiTietGioHang.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 155 — tham chiếu ChiTietGioHang.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 156 — tham chiếu ChiTietGioHang.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 158 — tham chiếu ChiTietGioHang.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 175 — tham chiếu ChiTietGioHang.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 177 — tham chiếu ChiTietGioHang.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 178 — tham chiếu ChiTietGioHang.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 179 — tham chiếu ChiTietGioHang.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 181 — tham chiếu ChiTietGioHang.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 219 — tham chiếu ChiTietGioHang.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 220 — tham chiếu ChiTietGioHang.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 222 — tham chiếu ChiTietGioHang.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 291 — tham chiếu ChiTietGioHang.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 293 — tham chiếu ChiTietGioHang.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 294 — tham chiếu ChiTietGioHang.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 296 — tham chiếu ChiTietGioHang.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 297 — tham chiếu ChiTietGioHang.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 315 — gọi ChiTietGioHang.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 315 — tham chiếu ChiTietGioHang.
- [app/services/thiet_ke.py](23_SERVICES_THIET_KE.md) — source dòng 8 — import ChiTietGioHang.
- [app/services/thiet_ke.py](23_SERVICES_THIET_KE.md) — source dòng 128 — tham chiếu ChiTietGioHang.
- [app/services/thiet_ke.py](23_SERVICES_THIET_KE.md) — source dòng 129 — tham chiếu ChiTietGioHang.
- [app/services/tinh_gia.py](17_SERVICES_TINH_GIA.md) — source dòng 10 — import ChiTietGioHang.
- [app/services/tinh_gia.py](17_SERVICES_TINH_GIA.md) — source dòng 85 — tham chiếu ChiTietGioHang.

**app/models/gio_hang.py, dòng 36–53:**

```python
class ChiTietGioHang(Base):
    __tablename__ = "ChiTietGioHang"
    __table_args__ = {"schema": "dbo"}

    ma_chi_tiet_gio_hang = Column(
        "MaChiTietGioHang", Integer, primary_key=True, autoincrement=True
    )
    ma_gio_hang = Column(
        "MaGioHang",
        Integer,
        ForeignKey(
            "dbo.GioHang.MaGioHang",
            name="FK_ChiTietGioHang_GioHang",
            ondelete="CASCADE",
        ),
        nullable=False,
    )
    ma_bien_the = Column(
```

- Dòng 37: Đặt tên bảng SQL là `'ChiTietGioHang'`. Tên lớp Python không bắt buộc trùng tên SQL; khai báo không tự tạo bảng.
- Dòng 38: Khai báo schema dbo/ràng buộc bảng theo source. Unique chặn trùng, CHECK kiểm giá trị. Không suy DB thực tế đã đúng chỉ vì Model có khai báo.
- Dòng 40: Ánh xạ thuộc tính `ma_chi_tiet_gio_hang` tới cột SQL `'MaChiTietGioHang'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. primary_key=True; autoincrement=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 43: Ánh xạ thuộc tính `ma_gio_hang` tới cột SQL `'MaGioHang'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False. Khóa ngoại: `ForeignKey('dbo.GioHang.MaGioHang', name='FK_ChiTietGioHang_GioHang', ondelete='CASCADE')`. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 53: Ánh xạ thuộc tính `ma_bien_the` tới cột SQL `'MaBienThe'`. Mã tổ hợp sản phẩm/màu/size, dùng giá và tồn riêng. nullable=False. Khóa ngoại: `ForeignKey('dbo.BienTheSanPham.MaBienThe', name='FK_ChiTietGioHang_BienThe')`. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.

**app/models/gio_hang.py, dòng 54–71:**

```python
        "MaBienThe",
        Integer,
        ForeignKey(
            "dbo.BienTheSanPham.MaBienThe", name="FK_ChiTietGioHang_BienThe"
        ),
        nullable=False,
    )
    ma_ban_thiet_ke = Column(
        "MaBanThietKe",
        Integer,
        ForeignKey(
            "dbo.BanThietKe.MaBanThietKe", name="FK_ChiTietGioHang_BanThietKe"
        ),
        nullable=True,
    )
    so_luong = Column(
        "SoLuong", Integer, nullable=False, server_default=text("((1))")
    )
```

- Dòng 61: Ánh xạ thuộc tính `ma_ban_thiet_ke` tới cột SQL `'MaBanThietKe'`. Mã bản thiết kế, không phải mã một thành phần. nullable=True. Khóa ngoại: `ForeignKey('dbo.BanThietKe.MaBanThietKe', name='FK_ChiTietGioHang_BanThietKe')`. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 69: Ánh xạ thuộc tính `so_luong` tới cột SQL `'SoLuong'`. Số áo của một dòng; không phải số dòng trong giỏ. nullable=False; server_default=text('((1))'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.

**app/models/gio_hang.py, dòng 72–81:**

```python
    don_gia = Column("DonGia", DECIMAL(18, 2), nullable=False)
    ngay_tao = Column(
        "NgayTao", DATETIME2, nullable=False, server_default=text("(sysdatetime())")
    )

    gio_hang = relationship("GioHang", back_populates="chi_tiet_gio_hang")
    bien_the_san_pham = relationship(
        "BienTheSanPham", back_populates="chi_tiet_gio_hang"
    )
    ban_thiet_ke = relationship("BanThietKe", back_populates="chi_tiet_gio_hang")
```

- Dòng 72: Ánh xạ thuộc tính `don_gia` tới cột SQL `'DonGia'`. Giá một áo tại ngữ cảnh dòng, gồm phí in khi có thiết kế. nullable=False. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 73: Ánh xạ thuộc tính `ngay_tao` tới cột SQL `'NgayTao'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False; server_default=text('(sysdatetime())'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 77: Thuộc tính `gio_hang` điều hướng ORM `relationship('GioHang', back_populates='chi_tiet_gio_hang')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.
- Dòng 78: Thuộc tính `bien_the_san_pham` điều hướng ORM `relationship('BienTheSanPham', back_populates='chi_tiet_gio_hang')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.
- Dòng 81: Thuộc tính `ban_thiet_ke` điều hướng ORM `relationship('BanThietKe', back_populates='chi_tiet_gio_hang')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.


**Hỏi đáp sau lớp:**

- Hỏi: Khai báo `ChiTietGioHang` có tạo bảng ngay không?
  - Đáp: Không; đây là ánh xạ `dbo.ChiTietGioHang`. main.py không gọi create_all và lượt học không chạy migration.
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

Một dòng của bảng `dbo.GioHang` được đọc bằng Session sẽ thành đối tượng `GioHang` theo ánh xạ cột ở bài. Khóa chính được dùng tìm bản ghi; relationship có thể dẫn tới đối tượng liên quan khi Session cho phép tải. Đây không phải dữ liệu DB thật.

Tạo đối tượng lớp trong bộ nhớ chưa INSERT; add/flush/commit thuộc hàm sử dụng. Gán sai tên cột/nullable/quan hệ có thể làm ORM không đọc/ghi được đúng cấu trúc DB.

## Năm câu vấn đáp cuối file

1. Chỉ vào `GioHang`: nhiệm vụ và nơi được gọi/import là gì? Nếu file không có hàm, vì sao cần nhận diện đúng điều đó?
2. Chọn một tham số/trường/biến trong đoạn source trên: dữ liệu đến từ đâu, kiểu gì, mặc định hay bắt buộc?
3. Chỉ một điều kiện/validator/constraint trong file: nó chặn điều gì, bỏ đi ảnh hưởng cụ thể thế nào? Nếu file không có, trách nhiệm đó nằm ở file nào liên quan?
4. File này có trực tiếp truy vấn/commit DB hoặc ghi file không? Chỉ đúng dòng; phân biệt khai báo Model/Schema và tác động thực tế.
5. Lần theo một lời gọi sang bài đích: đầu ra được bên gọi sử dụng ra sao, lỗi lan về đâu? Với gói trống, giải thích vì sao không có response nghiệp vụ.

## Tự kiểm trước khi bảo vệ

Đọc lại bảng tham số/thuộc tính và hỏi đáp ngay sau từng hàm/lớp. Không học thuộc tên rồi bỏ qua nhánh; cần chỉ được dòng điều kiện, return và nơi chốt giao dịch cụ thể.

Tài liệu phân tích tĩnh từ source; không xác nhận đã chạy API, xử lý ảnh, kiểm DB hoặc tình huống đồng thời. Không đọc .env hoặc đưa token/hash người thật vào bài. Chưa có bằng chứng runtime không được nói là đã kiểm thử thành công.
