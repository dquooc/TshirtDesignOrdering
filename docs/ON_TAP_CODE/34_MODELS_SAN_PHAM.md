# 34 — Đọc trực tiếp app/models/san_pham.py

Ngày đối chiếu: **09/12/2026** — Asia/Saigon. Source [app/models/san_pham.py](../../app/models/san_pham.py), **276 dòng**. [Lộ trình](00_LO_TRINH.md).

## Nhiệm vụ và điều cần hiểu

Từng lớp, cột, khóa, quan hệ và ràng buộc trong file.

- Mỗi lớp trong file ánh xạ một bảng; Column/ForeignKey/relationship/constraint là cấu trúc Model, không phải endpoint hoặc câu lệnh chạy migration.
- Đơn giá/tiền lịch sử nằm trong Model đơn/chi tiết, GiaBan hiện tại ở biến thể. Lớp ThanhToan/VanChuyen tồn tại không chứng minh đã tích hợp cổng thu tiền/đơn vị giao hàng.
- Chỉ đối chiếu source Model trong lượt này, không truy vấn metadata hoặc dữ liệu SQL Server để khẳng định database thật đang khớp hoàn toàn.

Code trích nguyên văn theo từng khoảng dòng, tối đa 18 dòng mỗi khối. Một khối có thể là đoạn giữa hàm/câu lệnh nhiều dòng, không phải chương trình độc lập để copy chạy. Các đoạn lặp dùng cùng mục cú pháp; không bỏ qua nhánh có nghiệp vụ riêng. Số dòng là mốc source lúc xuất.

## Import và liên kết file

| Dòng | Import | Vai trò | Liên kết bài đích |
| --- | --- | --- | --- |
| 1 | `from sqlalchemy import CheckConstraint, Column, DECIMAL, ForeignKey, Integer, UniqueConstraint, text` | Import `CheckConstraint, Column, DECIMAL, ForeignKey, Integer, UniqueConstraint, text`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. CheckConstraint: Biểu thức ràng buộc giá trị SQL; chỉ đọc Model không chứng minh DB thật đã áp dụng. Column: Khai báo cột ORM: tên Python có thể khác tên SQL; không tự ALTER bảng. DECIMAL: Số thập phân SQL với độ chính xác và số lẻ cụ thể. ForeignKey: Khai báo liên kết cột tới bảng/cột đích; không thay relationship Python. Integer: Số nguyên SQL; API còn kiểm phạm vi INT32 ở các nơi tương ứng. UniqueConstraint: Ràng buộc không trùng cho một/nhiều cột, bảo vệ cả thao tác đồng thời. text: Biểu thức SQL dạng chuỗi được định nghĩa trong source; không ghép chuỗi người dùng thành SQL. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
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

**app/models/san_pham.py, dòng 1–1:**

```python
from sqlalchemy import CheckConstraint, Column, DECIMAL, ForeignKey, Integer, UniqueConstraint, text
```

- Dòng 1: Import `CheckConstraint, Column, DECIMAL, ForeignKey, Integer, UniqueConstraint, text`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. CheckConstraint: Biểu thức ràng buộc giá trị SQL; chỉ đọc Model không chứng minh DB thật đã áp dụng. Column: Khai báo cột ORM: tên Python có thể khác tên SQL; không tự ALTER bảng. DECIMAL: Số thập phân SQL với độ chính xác và số lẻ cụ thể. ForeignKey: Khai báo liên kết cột tới bảng/cột đích; không thay relationship Python. Integer: Số nguyên SQL; API còn kiểm phạm vi INT32 ở các nơi tương ứng. UniqueConstraint: Ràng buộc không trùng cho một/nhiều cột, bảo vệ cả thao tác đồng thời. text: Biểu thức SQL dạng chuỗi được định nghĩa trong source; không ghép chuỗi người dùng thành SQL.

**app/models/san_pham.py, dòng 2–2:**

```python
from sqlalchemy.dialects.mssql import BIT, DATETIME2, NVARCHAR, VARCHAR
```

- Dòng 2: Import `BIT, DATETIME2, NVARCHAR, VARCHAR`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. BIT: Cờ boolean SQL Server. DATETIME2: Ngày giờ SQL Server, không tự gắn timezone Python. NVARCHAR: Chuỗi Unicode SQL Server; giới hạn lưu trữ được kiểm theo UTF16 ở các Schema cần thiết. VARCHAR: Chuỗi SQL không Unicode theo kiểu cột, có collation riêng.

**app/models/san_pham.py, dòng 3–3:**

```python
from sqlalchemy.orm import relationship
```

- Dòng 3: Import `relationship`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. relationship: Điều hướng giữa đối tượng ORM; không phải một cột mới trong SQL.

Dòng 4–4: chỉ là khoảng trống phân tách trình bày.

**app/models/san_pham.py, dòng 5–5:**

```python
from app.db.database import Base
```

- Dòng 5: Lấy `Base` từ module dự án `app.db.database`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

Dòng 6–7: chỉ là khoảng trống phân tách trình bày.

### Lớp `LoaiAo` — dòng 8–32

Kế thừa `Base`. Ánh xạ bảng `dbo.LoaiAo`. Không có endpoint riêng; đối tượng được API/Services tạo/đọc qua Session.

| Dòng | Trường/thuộc tính | Kiểu/vai trò | Yêu cầu | Khai báo giá trị/ràng buộc đúng source |
| --- | --- | --- | --- | --- |
| 15 | `ma_loai_ao` | `ORM Column` | Theo Column/FK/relationship | `Column('MaLoaiAo', Integer, primary_key=True, autoincrement=True)` |
| 16 | `ten_loai_ao` | `ORM Column` | Theo Column/FK/relationship | `Column('TenLoaiAo', NVARCHAR(100, collation='Vietnamese_CI_AS'), nullable=False)` |
| 19 | `mo_ta` | `ORM Column` | Theo Column/FK/relationship | `Column('MoTa', NVARCHAR(1000, collation='Vietnamese_CI_AS'), nullable=True)` |
| 22 | `hinh_anh` | `ORM Column` | Theo Column/FK/relationship | `Column('HinhAnh', NVARCHAR(500, collation='Vietnamese_CI_AS'), nullable=True)` |
| 25 | `trang_thai` | `ORM Column` | Theo Column/FK/relationship | `Column('TrangThai', BIT, nullable=False, server_default=text('((1))'))` |
| 28 | `ngay_tao` | `ORM Column` | Theo Column/FK/relationship | `Column('NgayTao', DATETIME2, nullable=False, server_default=text('(sysdatetime())'))` |
| 32 | `san_pham` | `ORM relationship` | Theo Column/FK/relationship | `relationship('SanPham', back_populates='loai_ao')` |

Các khai báo được trích nguyên bên dưới. Với Schema, kiểu chứa None chỉ cho phép null; không tự cho bỏ trường nếu không có mặc định. Validator có thể từ chối null gửi tường minh. Với Model, nullable/server_default là SQL, không phải Field của Pydantic.

**Nơi lớp được dùng/import/kế thừa:**

- [app/api/loai_ao.py](03_API_LOAI_AO.md) — source dòng 12 — import LoaiAo.
- [app/api/loai_ao.py](03_API_LOAI_AO.md) — source dòng 27 — tham chiếu LoaiAo.
- [app/api/loai_ao.py](03_API_LOAI_AO.md) — source dòng 30 — tham chiếu LoaiAo.
- [app/api/loai_ao.py](03_API_LOAI_AO.md) — source dòng 31 — tham chiếu LoaiAo.
- [app/api/loai_ao.py](03_API_LOAI_AO.md) — source dòng 32 — tham chiếu LoaiAo.
- [app/api/loai_ao.py](03_API_LOAI_AO.md) — source dòng 50 — tham chiếu LoaiAo.
- [app/api/loai_ao.py](03_API_LOAI_AO.md) — source dòng 54 — tham chiếu LoaiAo.
- [app/api/loai_ao.py](03_API_LOAI_AO.md) — source dòng 72 — tham chiếu LoaiAo.
- [app/api/loai_ao.py](03_API_LOAI_AO.md) — source dòng 77 — tham chiếu LoaiAo.
- [app/api/loai_ao.py](03_API_LOAI_AO.md) — source dòng 84 — gọi LoaiAo.
- [app/api/loai_ao.py](03_API_LOAI_AO.md) — source dòng 84 — tham chiếu LoaiAo.
- [app/api/loai_ao.py](03_API_LOAI_AO.md) — source dòng 132 — tham chiếu LoaiAo.
- [app/api/loai_ao.py](03_API_LOAI_AO.md) — source dòng 133 — tham chiếu LoaiAo.
- [app/api/loai_ao.py](03_API_LOAI_AO.md) — source dòng 139 — tham chiếu LoaiAo.
- [app/api/loai_ao.py](03_API_LOAI_AO.md) — source dòng 175 — tham chiếu LoaiAo.
- [app/api/loai_ao.py](03_API_LOAI_AO.md) — source dòng 176 — tham chiếu LoaiAo.
- [app/api/loai_ao.py](03_API_LOAI_AO.md) — source dòng 182 — tham chiếu LoaiAo.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 12 — import LoaiAo.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 33 — tham chiếu LoaiAo.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 34 — tham chiếu LoaiAo.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 35 — tham chiếu LoaiAo.
- [app/models/__init__.py](55_KHOI_TAO_APP_MODELS.md) — source dòng 12 — import LoaiAo.

**app/models/san_pham.py, dòng 8–25:**

```python
class LoaiAo(Base):
    __tablename__ = "LoaiAo"
    __table_args__ = (
        UniqueConstraint("TenLoaiAo", name="UQ__LoaiAo__F4356AD0F096C11E"),
        {"schema": "dbo"},
    )

    ma_loai_ao = Column("MaLoaiAo", Integer, primary_key=True, autoincrement=True)
    ten_loai_ao = Column(
        "TenLoaiAo", NVARCHAR(100, collation="Vietnamese_CI_AS"), nullable=False
    )
    mo_ta = Column(
        "MoTa", NVARCHAR(1000, collation="Vietnamese_CI_AS"), nullable=True
    )
    hinh_anh = Column(
        "HinhAnh", NVARCHAR(500, collation="Vietnamese_CI_AS"), nullable=True
    )
    trang_thai = Column(
```

- Dòng 9: Đặt tên bảng SQL là `'LoaiAo'`. Tên lớp Python không bắt buộc trùng tên SQL; khai báo không tự tạo bảng.
- Dòng 10: Khai báo schema dbo/ràng buộc bảng theo source. Unique chặn trùng, CHECK kiểm giá trị. Không suy DB thực tế đã đúng chỉ vì Model có khai báo.
  - `UniqueConstraint`: Ràng buộc không trùng cho một/nhiều cột, bảo vệ cả thao tác đồng thời.
- Dòng 15: Ánh xạ thuộc tính `ma_loai_ao` tới cột SQL `'MaLoaiAo'`. Mã loại/dáng áo; một loại có thể chứa nhiều sản phẩm. primary_key=True; autoincrement=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
  - `Column`: Khai báo cột ORM: tên Python có thể khác tên SQL; không tự ALTER bảng.
- Dòng 16: Ánh xạ thuộc tính `ten_loai_ao` tới cột SQL `'TenLoaiAo'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 19: Ánh xạ thuộc tính `mo_ta` tới cột SQL `'MoTa'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 22: Ánh xạ thuộc tính `hinh_anh` tới cột SQL `'HinhAnh'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 25: Ánh xạ thuộc tính `trang_thai` tới cột SQL `'TrangThai'`. Cờ hiện/ẩn ở danh mục hoặc trạng thái chuỗi ở đơn; đọc kiểu cụ thể trong khai báo. nullable=False; server_default=text('((1))'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.

**app/models/san_pham.py, dòng 26–32:**

```python
        "TrangThai", BIT, nullable=False, server_default=text("((1))")
    )
    ngay_tao = Column(
        "NgayTao", DATETIME2, nullable=False, server_default=text("(sysdatetime())")
    )

    san_pham = relationship("SanPham", back_populates="loai_ao")
```

- Dòng 28: Ánh xạ thuộc tính `ngay_tao` tới cột SQL `'NgayTao'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False; server_default=text('(sysdatetime())'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 32: Thuộc tính `san_pham` điều hướng ORM `relationship('SanPham', back_populates='loai_ao')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.
  - `relationship`: Điều hướng giữa đối tượng ORM; không phải một cột mới trong SQL.


**Hỏi đáp sau lớp:**

- Hỏi: Khai báo `LoaiAo` có tạo bảng ngay không?
  - Đáp: Không; đây là ánh xạ `dbo.LoaiAo`. main.py không gọi create_all và lượt học không chạy migration.
- Hỏi: ForeignKey khác relationship thế nào?
  - Đáp: ForeignKey mô tả cột tham chiếu; relationship cho điều hướng đối tượng. ondelete tại FK và cascade ORM không thay thế nhau.
- Hỏi: Xóa/sửa một Column sai có ảnh hưởng gì?
  - Đáp: Có thể truy vấn sai tên/kiểu hoặc không khớp ràng buộc database; chỉ sửa Python không tự thay schema SQL đã tồn tại.
Dòng 33–34: chỉ là khoảng trống phân tách trình bày.

### Lớp `MauSac` — dòng 35–53

Kế thừa `Base`. Ánh xạ bảng `dbo.MauSac`. Không có endpoint riêng; đối tượng được API/Services tạo/đọc qua Session.

| Dòng | Trường/thuộc tính | Kiểu/vai trò | Yêu cầu | Khai báo giá trị/ràng buộc đúng source |
| --- | --- | --- | --- | --- |
| 42 | `ma_mau` | `ORM Column` | Theo Column/FK/relationship | `Column('MaMau', Integer, primary_key=True, autoincrement=True)` |
| 43 | `ten_mau` | `ORM Column` | Theo Column/FK/relationship | `Column('TenMau', NVARCHAR(100, collation='Vietnamese_CI_AS'), nullable=False)` |
| 46 | `ma_hex` | `ORM Column` | Theo Column/FK/relationship | `Column('MaHex', VARCHAR(20, collation='Vietnamese_CI_AS'), nullable=True)` |
| 49 | `trang_thai` | `ORM Column` | Theo Column/FK/relationship | `Column('TrangThai', BIT, nullable=False, server_default=text('((1))'))` |
| 53 | `bien_the_san_pham` | `ORM relationship` | Theo Column/FK/relationship | `relationship('BienTheSanPham', back_populates='mau_sac')` |

Các khai báo được trích nguyên bên dưới. Với Schema, kiểu chứa None chỉ cho phép null; không tự cho bỏ trường nếu không có mặc định. Validator có thể từ chối null gửi tường minh. Với Model, nullable/server_default là SQL, không phải Field của Pydantic.

**Nơi lớp được dùng/import/kế thừa:**

- [app/api/bien_the_san_pham.py](10_API_BIEN_THE.md) — source dòng 10 — import MauSac.
- [app/api/bien_the_san_pham.py](10_API_BIEN_THE.md) — source dòng 86 — tham chiếu MauSac.
- [app/api/mau_sac.py](07_API_MAU_SAC.md) — source dòng 12 — import MauSac.
- [app/api/mau_sac.py](07_API_MAU_SAC.md) — source dòng 27 — tham chiếu MauSac.
- [app/api/mau_sac.py](07_API_MAU_SAC.md) — source dòng 30 — tham chiếu MauSac.
- [app/api/mau_sac.py](07_API_MAU_SAC.md) — source dòng 31 — tham chiếu MauSac.
- [app/api/mau_sac.py](07_API_MAU_SAC.md) — source dòng 32 — tham chiếu MauSac.
- [app/api/mau_sac.py](07_API_MAU_SAC.md) — source dòng 50 — tham chiếu MauSac.
- [app/api/mau_sac.py](07_API_MAU_SAC.md) — source dòng 54 — tham chiếu MauSac.
- [app/api/mau_sac.py](07_API_MAU_SAC.md) — source dòng 72 — tham chiếu MauSac.
- [app/api/mau_sac.py](07_API_MAU_SAC.md) — source dòng 77 — tham chiếu MauSac.
- [app/api/mau_sac.py](07_API_MAU_SAC.md) — source dòng 84 — gọi MauSac.
- [app/api/mau_sac.py](07_API_MAU_SAC.md) — source dòng 84 — tham chiếu MauSac.
- [app/api/mau_sac.py](07_API_MAU_SAC.md) — source dòng 128 — tham chiếu MauSac.
- [app/api/mau_sac.py](07_API_MAU_SAC.md) — source dòng 129 — tham chiếu MauSac.
- [app/api/mau_sac.py](07_API_MAU_SAC.md) — source dòng 135 — tham chiếu MauSac.
- [app/api/mau_sac.py](07_API_MAU_SAC.md) — source dòng 171 — tham chiếu MauSac.
- [app/api/mau_sac.py](07_API_MAU_SAC.md) — source dòng 172 — tham chiếu MauSac.
- [app/api/mau_sac.py](07_API_MAU_SAC.md) — source dòng 178 — tham chiếu MauSac.
- [app/models/__init__.py](55_KHOI_TAO_APP_MODELS.md) — source dòng 12 — import MauSac.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 12 — import MauSac.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 315 — tham chiếu MauSac.

**app/models/san_pham.py, dòng 35–52:**

```python
class MauSac(Base):
    __tablename__ = "MauSac"
    __table_args__ = (
        UniqueConstraint("TenMau", name="UQ__MauSac__332F6A91A97CF81D"),
        {"schema": "dbo"},
    )

    ma_mau = Column("MaMau", Integer, primary_key=True, autoincrement=True)
    ten_mau = Column(
        "TenMau", NVARCHAR(100, collation="Vietnamese_CI_AS"), nullable=False
    )
    ma_hex = Column(
        "MaHex", VARCHAR(20, collation="Vietnamese_CI_AS"), nullable=True
    )
    trang_thai = Column(
        "TrangThai", BIT, nullable=False, server_default=text("((1))")
    )

```

- Dòng 36: Đặt tên bảng SQL là `'MauSac'`. Tên lớp Python không bắt buộc trùng tên SQL; khai báo không tự tạo bảng.
- Dòng 37: Khai báo schema dbo/ràng buộc bảng theo source. Unique chặn trùng, CHECK kiểm giá trị. Không suy DB thực tế đã đúng chỉ vì Model có khai báo.
- Dòng 42: Ánh xạ thuộc tính `ma_mau` tới cột SQL `'MaMau'`. Khóa màu trong danh mục, không phải mã HEX trực tiếp. primary_key=True; autoincrement=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 43: Ánh xạ thuộc tính `ten_mau` tới cột SQL `'TenMau'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 46: Ánh xạ thuộc tính `ma_hex` tới cột SQL `'MaHex'`. Mã màu danh mục để mô phỏng áo, không phải giá hoặc tồn. nullable=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 49: Ánh xạ thuộc tính `trang_thai` tới cột SQL `'TrangThai'`. Cờ hiện/ẩn ở danh mục hoặc trạng thái chuỗi ở đơn; đọc kiểu cụ thể trong khai báo. nullable=False; server_default=text('((1))'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.

**app/models/san_pham.py, dòng 53–53:**

```python
    bien_the_san_pham = relationship("BienTheSanPham", back_populates="mau_sac")
```

- Dòng 53: Thuộc tính `bien_the_san_pham` điều hướng ORM `relationship('BienTheSanPham', back_populates='mau_sac')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.


**Hỏi đáp sau lớp:**

- Hỏi: Khai báo `MauSac` có tạo bảng ngay không?
  - Đáp: Không; đây là ánh xạ `dbo.MauSac`. main.py không gọi create_all và lượt học không chạy migration.
- Hỏi: ForeignKey khác relationship thế nào?
  - Đáp: ForeignKey mô tả cột tham chiếu; relationship cho điều hướng đối tượng. ondelete tại FK và cascade ORM không thay thế nhau.
- Hỏi: Xóa/sửa một Column sai có ảnh hưởng gì?
  - Đáp: Có thể truy vấn sai tên/kiểu hoặc không khớp ràng buộc database; chỉ sửa Python không tự thay schema SQL đã tồn tại.
Dòng 54–55: chỉ là khoảng trống phân tách trình bày.

### Lớp `KichThuoc` — dòng 56–80

Kế thừa `Base`. Ánh xạ bảng `dbo.KichThuoc`. Không có endpoint riêng; đối tượng được API/Services tạo/đọc qua Session.

| Dòng | Trường/thuộc tính | Kiểu/vai trò | Yêu cầu | Khai báo giá trị/ràng buộc đúng source |
| --- | --- | --- | --- | --- |
| 63 | `ma_kich_thuoc` | `ORM Column` | Theo Column/FK/relationship | `Column('MaKichThuoc', Integer, primary_key=True, autoincrement=True)` |
| 66 | `ten_kich_thuoc` | `ORM Column` | Theo Column/FK/relationship | `Column('TenKichThuoc', VARCHAR(20, collation='Vietnamese_CI_AS'), nullable=False)` |
| 69 | `chieu_rong_cm` | `ORM Column` | Theo Column/FK/relationship | `Column('ChieuRongCm', DECIMAL(6, 2), nullable=True)` |
| 70 | `chieu_dai_cm` | `ORM Column` | Theo Column/FK/relationship | `Column('ChieuDaiCm', DECIMAL(6, 2), nullable=True)` |
| 71 | `can_nang_goi_y` | `ORM Column` | Theo Column/FK/relationship | `Column('CanNangGoiY', NVARCHAR(100, collation='Vietnamese_CI_AS'), nullable=True)` |
| 74 | `trang_thai` | `ORM Column` | Theo Column/FK/relationship | `Column('TrangThai', BIT, nullable=False, server_default=text('((1))'))` |
| 78 | `bien_the_san_pham` | `ORM relationship` | Theo Column/FK/relationship | `relationship('BienTheSanPham', back_populates='kich_thuoc')` |

Các khai báo được trích nguyên bên dưới. Với Schema, kiểu chứa None chỉ cho phép null; không tự cho bỏ trường nếu không có mặc định. Validator có thể từ chối null gửi tường minh. Với Model, nullable/server_default là SQL, không phải Field của Pydantic.

**Nơi lớp được dùng/import/kế thừa:**

- [app/api/bien_the_san_pham.py](10_API_BIEN_THE.md) — source dòng 10 — import KichThuoc.
- [app/api/bien_the_san_pham.py](10_API_BIEN_THE.md) — source dòng 87 — tham chiếu KichThuoc.
- [app/api/kich_thuoc.py](08_API_KICH_THUOC.md) — source dòng 12 — import KichThuoc.
- [app/api/kich_thuoc.py](08_API_KICH_THUOC.md) — source dòng 27 — tham chiếu KichThuoc.
- [app/api/kich_thuoc.py](08_API_KICH_THUOC.md) — source dòng 30 — tham chiếu KichThuoc.
- [app/api/kich_thuoc.py](08_API_KICH_THUOC.md) — source dòng 31 — tham chiếu KichThuoc.
- [app/api/kich_thuoc.py](08_API_KICH_THUOC.md) — source dòng 32 — tham chiếu KichThuoc.
- [app/api/kich_thuoc.py](08_API_KICH_THUOC.md) — source dòng 50 — tham chiếu KichThuoc.
- [app/api/kich_thuoc.py](08_API_KICH_THUOC.md) — source dòng 54 — tham chiếu KichThuoc.
- [app/api/kich_thuoc.py](08_API_KICH_THUOC.md) — source dòng 72 — tham chiếu KichThuoc.
- [app/api/kich_thuoc.py](08_API_KICH_THUOC.md) — source dòng 77 — tham chiếu KichThuoc.
- [app/api/kich_thuoc.py](08_API_KICH_THUOC.md) — source dòng 78 — tham chiếu KichThuoc.
- [app/api/kich_thuoc.py](08_API_KICH_THUOC.md) — source dòng 86 — gọi KichThuoc.
- [app/api/kich_thuoc.py](08_API_KICH_THUOC.md) — source dòng 86 — tham chiếu KichThuoc.
- [app/api/kich_thuoc.py](08_API_KICH_THUOC.md) — source dòng 140 — tham chiếu KichThuoc.
- [app/api/kich_thuoc.py](08_API_KICH_THUOC.md) — source dòng 141 — tham chiếu KichThuoc.
- [app/api/kich_thuoc.py](08_API_KICH_THUOC.md) — source dòng 147 — tham chiếu KichThuoc.
- [app/api/kich_thuoc.py](08_API_KICH_THUOC.md) — source dòng 183 — tham chiếu KichThuoc.
- [app/api/kich_thuoc.py](08_API_KICH_THUOC.md) — source dòng 184 — tham chiếu KichThuoc.
- [app/api/kich_thuoc.py](08_API_KICH_THUOC.md) — source dòng 190 — tham chiếu KichThuoc.
- [app/models/__init__.py](55_KHOI_TAO_APP_MODELS.md) — source dòng 12 — import KichThuoc.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 12 — import KichThuoc.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 316 — tham chiếu KichThuoc.

**app/models/san_pham.py, dòng 56–73:**

```python
class KichThuoc(Base):
    __tablename__ = "KichThuoc"
    __table_args__ = (
        UniqueConstraint("TenKichThuoc", name="UQ__KichThuo__9D0743DA730DEEFD"),
        {"schema": "dbo"},
    )

    ma_kich_thuoc = Column(
        "MaKichThuoc", Integer, primary_key=True, autoincrement=True
    )
    ten_kich_thuoc = Column(
        "TenKichThuoc", VARCHAR(20, collation="Vietnamese_CI_AS"), nullable=False
    )
    chieu_rong_cm = Column("ChieuRongCm", DECIMAL(6, 2), nullable=True)
    chieu_dai_cm = Column("ChieuDaiCm", DECIMAL(6, 2), nullable=True)
    can_nang_goi_y = Column(
        "CanNangGoiY", NVARCHAR(100, collation="Vietnamese_CI_AS"), nullable=True
    )
```

- Dòng 57: Đặt tên bảng SQL là `'KichThuoc'`. Tên lớp Python không bắt buộc trùng tên SQL; khai báo không tự tạo bảng.
- Dòng 58: Khai báo schema dbo/ràng buộc bảng theo source. Unique chặn trùng, CHECK kiểm giá trị. Không suy DB thực tế đã đúng chỉ vì Model có khai báo.
- Dòng 63: Ánh xạ thuộc tính `ma_kich_thuoc` tới cột SQL `'MaKichThuoc'`. Khóa size trong danh mục. primary_key=True; autoincrement=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 66: Ánh xạ thuộc tính `ten_kich_thuoc` tới cột SQL `'TenKichThuoc'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 69: Ánh xạ thuộc tính `chieu_rong_cm` tới cột SQL `'ChieuRongCm'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 70: Ánh xạ thuộc tính `chieu_dai_cm` tới cột SQL `'ChieuDaiCm'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 71: Ánh xạ thuộc tính `can_nang_goi_y` tới cột SQL `'CanNangGoiY'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.

**app/models/san_pham.py, dòng 74–80:**

```python
    trang_thai = Column(
        "TrangThai", BIT, nullable=False, server_default=text("((1))")
    )

    bien_the_san_pham = relationship(
        "BienTheSanPham", back_populates="kich_thuoc"
    )
```

- Dòng 74: Ánh xạ thuộc tính `trang_thai` tới cột SQL `'TrangThai'`. Cờ hiện/ẩn ở danh mục hoặc trạng thái chuỗi ở đơn; đọc kiểu cụ thể trong khai báo. nullable=False; server_default=text('((1))'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 78: Thuộc tính `bien_the_san_pham` điều hướng ORM `relationship('BienTheSanPham', back_populates='kich_thuoc')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.


**Hỏi đáp sau lớp:**

- Hỏi: Khai báo `KichThuoc` có tạo bảng ngay không?
  - Đáp: Không; đây là ánh xạ `dbo.KichThuoc`. main.py không gọi create_all và lượt học không chạy migration.
- Hỏi: ForeignKey khác relationship thế nào?
  - Đáp: ForeignKey mô tả cột tham chiếu; relationship cho điều hướng đối tượng. ondelete tại FK và cascade ORM không thay thế nhau.
- Hỏi: Xóa/sửa một Column sai có ảnh hưởng gì?
  - Đáp: Có thể truy vấn sai tên/kiểu hoặc không khớp ràng buộc database; chỉ sửa Python không tự thay schema SQL đã tồn tại.
Dòng 81–82: chỉ là khoảng trống phân tách trình bày.

### Lớp `SanPham` — dòng 83–119

Kế thừa `Base`. Ánh xạ bảng `dbo.SanPham`. Không có endpoint riêng; đối tượng được API/Services tạo/đọc qua Session.

| Dòng | Trường/thuộc tính | Kiểu/vai trò | Yêu cầu | Khai báo giá trị/ràng buộc đúng source |
| --- | --- | --- | --- | --- |
| 87 | `ma_san_pham` | `ORM Column` | Theo Column/FK/relationship | `Column('MaSanPham', Integer, primary_key=True, autoincrement=True)` |
| 88 | `ma_loai_ao` | `ORM Column` | Theo Column/FK/relationship | `Column('MaLoaiAo', Integer, ForeignKey('dbo.LoaiAo.MaLoaiAo', name='FK_SanPham_LoaiAo'), nullable=False)` |
| 94 | `ten_san_pham` | `ORM Column` | Theo Column/FK/relationship | `Column('TenSanPham', NVARCHAR(200, collation='Vietnamese_CI_AS'), nullable=False)` |
| 97 | `mo_ta` | `ORM Column` | Theo Column/FK/relationship | `Column('MoTa', NVARCHAR(None, collation='Vietnamese_CI_AS'), nullable=True)` |
| 98 | `chat_lieu` | `ORM Column` | Theo Column/FK/relationship | `Column('ChatLieu', NVARCHAR(150, collation='Vietnamese_CI_AS'), nullable=True)` |
| 101 | `gia_co_ban` | `ORM Column` | Theo Column/FK/relationship | `Column('GiaCoBan', DECIMAL(18, 2), nullable=False)` |
| 102 | `trang_thai` | `ORM Column` | Theo Column/FK/relationship | `Column('TrangThai', BIT, nullable=False, server_default=text('((1))'))` |
| 105 | `ngay_tao` | `ORM Column` | Theo Column/FK/relationship | `Column('NgayTao', DATETIME2, nullable=False, server_default=text('(sysdatetime())'))` |
| 108 | `ngay_cap_nhat` | `ORM Column` | Theo Column/FK/relationship | `Column('NgayCapNhat', DATETIME2, nullable=False, server_default=text('(sysdatetime())'))` |
| 115 | `loai_ao` | `ORM relationship` | Theo Column/FK/relationship | `relationship('LoaiAo', back_populates='san_pham')` |
| 116 | `bien_the_san_pham` | `ORM relationship` | Theo Column/FK/relationship | `relationship('BienTheSanPham', back_populates='san_pham')` |
| 117 | `hinh_anh_san_pham` | `ORM relationship` | Theo Column/FK/relationship | `relationship('HinhAnhSanPham', back_populates='san_pham')` |
| 118 | `vung_thiet_ke` | `ORM relationship` | Theo Column/FK/relationship | `relationship('VungThietKe', back_populates='san_pham')` |
| 119 | `ban_thiet_ke` | `ORM relationship` | Theo Column/FK/relationship | `relationship('BanThietKe', back_populates='san_pham')` |

Các khai báo được trích nguyên bên dưới. Với Schema, kiểu chứa None chỉ cho phép null; không tự cho bỏ trường nếu không có mặc định. Validator có thể từ chối null gửi tường minh. Với Model, nullable/server_default là SQL, không phải Field của Pydantic.

**Nơi lớp được dùng/import/kế thừa:**

- [app/api/bien_the_san_pham.py](10_API_BIEN_THE.md) — source dòng 10 — import SanPham.
- [app/api/bien_the_san_pham.py](10_API_BIEN_THE.md) — source dòng 51 — tham chiếu SanPham.
- [app/api/bien_the_san_pham.py](10_API_BIEN_THE.md) — source dòng 85 — tham chiếu SanPham.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 13 — import SanPham.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 51 — tham chiếu SanPham.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 52 — tham chiếu SanPham.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 53 — tham chiếu SanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 12 — import SanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 47 — tham chiếu SanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 48 — tham chiếu SanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 49 — tham chiếu SanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 61 — tham chiếu SanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 64 — tham chiếu SanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 65 — tham chiếu SanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 66 — tham chiếu SanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 71 — tham chiếu SanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 88 — tham chiếu SanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 91 — tham chiếu SanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 105 — tham chiếu SanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 123 — tham chiếu SanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 136 — tham chiếu SanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 138 — tham chiếu SanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 139 — tham chiếu SanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 140 — tham chiếu SanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 250 — gọi SanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 250 — tham chiếu SanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 292 — tham chiếu SanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 293 — tham chiếu SanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 294 — tham chiếu SanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 338 — tham chiếu SanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 339 — tham chiếu SanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 348 — tham chiếu SanPham.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 11 — import SanPham.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 136 — tham chiếu SanPham.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 137 — tham chiếu SanPham.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 138 — tham chiếu SanPham.
- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 12 — import SanPham.
- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 50 — tham chiếu SanPham.
- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 55 — tham chiếu SanPham.
- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 57 — tham chiếu SanPham.
- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 58 — tham chiếu SanPham.
- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 98 — tham chiếu SanPham.
- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 101 — tham chiếu SanPham.
- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 103 — tham chiếu SanPham.
- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 105 — tham chiếu SanPham.
- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 106 — tham chiếu SanPham.
- [app/api/vung_thiet_ke.py](12_API_VUNG_THIET_KE.md) — source dòng 10 — import SanPham.
- [app/api/vung_thiet_ke.py](12_API_VUNG_THIET_KE.md) — source dòng 29 — tham chiếu SanPham.
- [app/api/vung_thiet_ke.py](12_API_VUNG_THIET_KE.md) — source dòng 63 — tham chiếu SanPham.
- [app/api/vung_thiet_ke.py](12_API_VUNG_THIET_KE.md) — source dòng 64 — tham chiếu SanPham.
- [app/api/vung_thiet_ke.py](12_API_VUNG_THIET_KE.md) — source dòng 65 — tham chiếu SanPham.
- [app/models/__init__.py](55_KHOI_TAO_APP_MODELS.md) — source dòng 12 — import SanPham.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 12 — import SanPham.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 314 — tham chiếu SanPham.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 10 — import SanPham.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 264 — tham chiếu SanPham.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 267 — tham chiếu SanPham.
- [app/services/ton_kho.py](20_SERVICES_TON_KHO.md) — source dòng 7 — import SanPham.
- [app/services/ton_kho.py](20_SERVICES_TON_KHO.md) — source dòng 22 — tham chiếu SanPham.
- [app/services/ton_kho.py](20_SERVICES_TON_KHO.md) — source dòng 25 — tham chiếu SanPham.

**app/models/san_pham.py, dòng 83–100:**

```python
class SanPham(Base):
    __tablename__ = "SanPham"
    __table_args__ = {"schema": "dbo"}

    ma_san_pham = Column("MaSanPham", Integer, primary_key=True, autoincrement=True)
    ma_loai_ao = Column(
        "MaLoaiAo",
        Integer,
        ForeignKey("dbo.LoaiAo.MaLoaiAo", name="FK_SanPham_LoaiAo"),
        nullable=False,
    )
    ten_san_pham = Column(
        "TenSanPham", NVARCHAR(200, collation="Vietnamese_CI_AS"), nullable=False
    )
    mo_ta = Column("MoTa", NVARCHAR(None, collation="Vietnamese_CI_AS"), nullable=True)
    chat_lieu = Column(
        "ChatLieu", NVARCHAR(150, collation="Vietnamese_CI_AS"), nullable=True
    )
```

- Dòng 84: Đặt tên bảng SQL là `'SanPham'`. Tên lớp Python không bắt buộc trùng tên SQL; khai báo không tự tạo bảng.
- Dòng 85: Khai báo schema dbo/ràng buộc bảng theo source. Unique chặn trùng, CHECK kiểm giá trị. Không suy DB thực tế đã đúng chỉ vì Model có khai báo.
- Dòng 87: Ánh xạ thuộc tính `ma_san_pham` tới cột SQL `'MaSanPham'`. Mã sản phẩm cụ thể; khác MaLoaiAo và MaBienThe. primary_key=True; autoincrement=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 88: Ánh xạ thuộc tính `ma_loai_ao` tới cột SQL `'MaLoaiAo'`. Mã loại/dáng áo; một loại có thể chứa nhiều sản phẩm. nullable=False. Khóa ngoại: `ForeignKey('dbo.LoaiAo.MaLoaiAo', name='FK_SanPham_LoaiAo')`. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
  - `ForeignKey`: Khai báo liên kết cột tới bảng/cột đích; không thay relationship Python.
- Dòng 94: Ánh xạ thuộc tính `ten_san_pham` tới cột SQL `'TenSanPham'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 97: Ánh xạ thuộc tính `mo_ta` tới cột SQL `'MoTa'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 98: Ánh xạ thuộc tính `chat_lieu` tới cột SQL `'ChatLieu'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.

**app/models/san_pham.py, dòng 101–118:**

```python
    gia_co_ban = Column("GiaCoBan", DECIMAL(18, 2), nullable=False)
    trang_thai = Column(
        "TrangThai", BIT, nullable=False, server_default=text("((1))")
    )
    ngay_tao = Column(
        "NgayTao", DATETIME2, nullable=False, server_default=text("(sysdatetime())")
    )
    ngay_cap_nhat = Column(
        "NgayCapNhat",
        DATETIME2,
        nullable=False,
        server_default=text("(sysdatetime())"),
    )

    loai_ao = relationship("LoaiAo", back_populates="san_pham")
    bien_the_san_pham = relationship("BienTheSanPham", back_populates="san_pham")
    hinh_anh_san_pham = relationship("HinhAnhSanPham", back_populates="san_pham")
    vung_thiet_ke = relationship("VungThietKe", back_populates="san_pham")
```

- Dòng 101: Ánh xạ thuộc tính `gia_co_ban` tới cột SQL `'GiaCoBan'`. Giá tham khảo ở sản phẩm; không cộng chồng lên GiaBan. nullable=False. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 102: Ánh xạ thuộc tính `trang_thai` tới cột SQL `'TrangThai'`. Cờ hiện/ẩn ở danh mục hoặc trạng thái chuỗi ở đơn; đọc kiểu cụ thể trong khai báo. nullable=False; server_default=text('((1))'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 105: Ánh xạ thuộc tính `ngay_tao` tới cột SQL `'NgayTao'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False; server_default=text('(sysdatetime())'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 108: Ánh xạ thuộc tính `ngay_cap_nhat` tới cột SQL `'NgayCapNhat'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False; server_default=text('(sysdatetime())'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 115: Thuộc tính `loai_ao` điều hướng ORM `relationship('LoaiAo', back_populates='san_pham')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.
- Dòng 116: Thuộc tính `bien_the_san_pham` điều hướng ORM `relationship('BienTheSanPham', back_populates='san_pham')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.
- Dòng 117: Thuộc tính `hinh_anh_san_pham` điều hướng ORM `relationship('HinhAnhSanPham', back_populates='san_pham')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.
- Dòng 118: Thuộc tính `vung_thiet_ke` điều hướng ORM `relationship('VungThietKe', back_populates='san_pham')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.

**app/models/san_pham.py, dòng 119–119:**

```python
    ban_thiet_ke = relationship("BanThietKe", back_populates="san_pham")
```

- Dòng 119: Thuộc tính `ban_thiet_ke` điều hướng ORM `relationship('BanThietKe', back_populates='san_pham')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.


**Hỏi đáp sau lớp:**

- Hỏi: Khai báo `SanPham` có tạo bảng ngay không?
  - Đáp: Không; đây là ánh xạ `dbo.SanPham`. main.py không gọi create_all và lượt học không chạy migration.
- Hỏi: ForeignKey khác relationship thế nào?
  - Đáp: ForeignKey mô tả cột tham chiếu; relationship cho điều hướng đối tượng. ondelete tại FK và cascade ORM không thay thế nhau.
- Hỏi: Xóa/sửa một Column sai có ảnh hưởng gì?
  - Đáp: Có thể truy vấn sai tên/kiểu hoặc không khớp ràng buộc database; chỉ sửa Python không tự thay schema SQL đã tồn tại.
Dòng 120–121: chỉ là khoảng trống phân tách trình bày.

### Lớp `BienTheSanPham` — dòng 122–184

Kế thừa `Base`. Ánh xạ bảng `dbo.BienTheSanPham`. Không có endpoint riêng; đối tượng được API/Services tạo/đọc qua Session.

| Dòng | Trường/thuộc tính | Kiểu/vai trò | Yêu cầu | Khai báo giá trị/ràng buộc đúng source |
| --- | --- | --- | --- | --- |
| 132 | `ma_bien_the` | `ORM Column` | Theo Column/FK/relationship | `Column('MaBienThe', Integer, primary_key=True, autoincrement=True)` |
| 133 | `ma_san_pham` | `ORM Column` | Theo Column/FK/relationship | `Column('MaSanPham', Integer, ForeignKey('dbo.SanPham.MaSanPham', name='FK_BienTheSanPham_SanPham'), nullable=False)` |
| 139 | `ma_mau` | `ORM Column` | Theo Column/FK/relationship | `Column('MaMau', Integer, ForeignKey('dbo.MauSac.MaMau', name='FK_BienTheSanPham_MauSac'), nullable=False)` |
| 145 | `ma_kich_thuoc` | `ORM Column` | Theo Column/FK/relationship | `Column('MaKichThuoc', Integer, ForeignKey('dbo.KichThuoc.MaKichThuoc', name='FK_BienTheSanPham_KichThuoc'), nullable=False)` |
| 153 | `ma_sku` | `ORM Column` | Theo Column/FK/relationship | `Column('MaSKU', VARCHAR(100, collation='Vietnamese_CI_AS'), nullable=False)` |
| 156 | `gia_ban` | `ORM Column` | Theo Column/FK/relationship | `Column('GiaBan', DECIMAL(18, 2), nullable=False)` |
| 157 | `so_luong_ton` | `ORM Column` | Theo Column/FK/relationship | `Column('SoLuongTon', Integer, nullable=False, server_default=text('((0))'))` |
| 160 | `trang_thai` | `ORM Column` | Theo Column/FK/relationship | `Column('TrangThai', BIT, nullable=False, server_default=text('((1))'))` |
| 163 | `ngay_tao` | `ORM Column` | Theo Column/FK/relationship | `Column('NgayTao', DATETIME2, nullable=False, server_default=text('(sysdatetime())'))` |
| 166 | `ngay_cap_nhat` | `ORM Column` | Theo Column/FK/relationship | `Column('NgayCapNhat', DATETIME2, nullable=False, server_default=text('(sysdatetime())'))` |
| 173 | `san_pham` | `ORM relationship` | Theo Column/FK/relationship | `relationship('SanPham', back_populates='bien_the_san_pham')` |
| 174 | `mau_sac` | `ORM relationship` | Theo Column/FK/relationship | `relationship('MauSac', back_populates='bien_the_san_pham')` |
| 175 | `kich_thuoc` | `ORM relationship` | Theo Column/FK/relationship | `relationship('KichThuoc', back_populates='bien_the_san_pham')` |
| 176 | `hinh_anh_san_pham` | `ORM relationship` | Theo Column/FK/relationship | `relationship('HinhAnhSanPham', back_populates='bien_the_san_pham')` |
| 179 | `chi_tiet_gio_hang` | `ORM relationship` | Theo Column/FK/relationship | `relationship('ChiTietGioHang', back_populates='bien_the_san_pham')` |
| 182 | `chi_tiet_don_hang` | `ORM relationship` | Theo Column/FK/relationship | `relationship('ChiTietDonHang', back_populates='bien_the_san_pham')` |

Các khai báo được trích nguyên bên dưới. Với Schema, kiểu chứa None chỉ cho phép null; không tự cho bỏ trường nếu không có mặc định. Validator có thể từ chối null gửi tường minh. Với Model, nullable/server_default là SQL, không phải Field của Pydantic.

**Nơi lớp được dùng/import/kế thừa:**

- [app/api/bien_the_san_pham.py](10_API_BIEN_THE.md) — source dòng 10 — import BienTheSanPham.
- [app/api/bien_the_san_pham.py](10_API_BIEN_THE.md) — source dòng 32 — tham chiếu BienTheSanPham.
- [app/api/bien_the_san_pham.py](10_API_BIEN_THE.md) — source dòng 33 — tham chiếu BienTheSanPham.
- [app/api/bien_the_san_pham.py](10_API_BIEN_THE.md) — source dòng 43 — tham chiếu BienTheSanPham.
- [app/api/bien_the_san_pham.py](10_API_BIEN_THE.md) — source dòng 46 — tham chiếu BienTheSanPham.
- [app/api/bien_the_san_pham.py](10_API_BIEN_THE.md) — source dòng 47 — tham chiếu BienTheSanPham.
- [app/api/bien_the_san_pham.py](10_API_BIEN_THE.md) — source dòng 49 — tham chiếu BienTheSanPham.
- [app/api/bien_the_san_pham.py](10_API_BIEN_THE.md) — source dòng 50 — tham chiếu BienTheSanPham.
- [app/api/bien_the_san_pham.py](10_API_BIEN_THE.md) — source dòng 103 — tham chiếu BienTheSanPham.
- [app/api/bien_the_san_pham.py](10_API_BIEN_THE.md) — source dòng 104 — tham chiếu BienTheSanPham.
- [app/api/bien_the_san_pham.py](10_API_BIEN_THE.md) — source dòng 111 — tham chiếu BienTheSanPham.
- [app/api/bien_the_san_pham.py](10_API_BIEN_THE.md) — source dòng 112 — tham chiếu BienTheSanPham.
- [app/api/bien_the_san_pham.py](10_API_BIEN_THE.md) — source dòng 113 — tham chiếu BienTheSanPham.
- [app/api/bien_the_san_pham.py](10_API_BIEN_THE.md) — source dòng 114 — tham chiếu BienTheSanPham.
- [app/api/bien_the_san_pham.py](10_API_BIEN_THE.md) — source dòng 122 — gọi BienTheSanPham.
- [app/api/bien_the_san_pham.py](10_API_BIEN_THE.md) — source dòng 122 — tham chiếu BienTheSanPham.
- [app/api/bien_the_san_pham.py](10_API_BIEN_THE.md) — source dòng 195 — tham chiếu BienTheSanPham.
- [app/api/bien_the_san_pham.py](10_API_BIEN_THE.md) — source dòng 196 — tham chiếu BienTheSanPham.
- [app/api/bien_the_san_pham.py](10_API_BIEN_THE.md) — source dòng 205 — tham chiếu BienTheSanPham.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 13 — import BienTheSanPham.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 34 — tham chiếu BienTheSanPham.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 36 — tham chiếu BienTheSanPham.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 37 — tham chiếu BienTheSanPham.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 39 — tham chiếu BienTheSanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 12 — import BienTheSanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 163 — tham chiếu BienTheSanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 166 — tham chiếu BienTheSanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 168 — tham chiếu BienTheSanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 169 — tham chiếu BienTheSanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 171 — tham chiếu BienTheSanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 190 — tham chiếu BienTheSanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 192 — tham chiếu BienTheSanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 193 — tham chiếu BienTheSanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 194 — tham chiếu BienTheSanPham.
- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 12 — import BienTheSanPham.
- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 54 — tham chiếu BienTheSanPham.
- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 55 — tham chiếu BienTheSanPham.
- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 98 — tham chiếu BienTheSanPham.
- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 99 — tham chiếu BienTheSanPham.
- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 100 — tham chiếu BienTheSanPham.
- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 101 — tham chiếu BienTheSanPham.
- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 102 — tham chiếu BienTheSanPham.
- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 104 — tham chiếu BienTheSanPham.
- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 105 — tham chiếu BienTheSanPham.
- [app/models/__init__.py](55_KHOI_TAO_APP_MODELS.md) — source dòng 12 — import BienTheSanPham.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 12 — import BienTheSanPham.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 57 — tham chiếu BienTheSanPham.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 61 — tham chiếu BienTheSanPham.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 64 — tham chiếu BienTheSanPham.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 320 — tham chiếu BienTheSanPham.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 321 — tham chiếu BienTheSanPham.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 322 — tham chiếu BienTheSanPham.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 10 — import BienTheSanPham.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 43 — tham chiếu BienTheSanPham.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 167 — tham chiếu BienTheSanPham.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 168 — tham chiếu BienTheSanPham.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 169 — tham chiếu BienTheSanPham.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 259 — tham chiếu BienTheSanPham.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 260 — tham chiếu BienTheSanPham.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 262 — tham chiếu BienTheSanPham.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 263 — tham chiếu BienTheSanPham.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 266 — tham chiếu BienTheSanPham.
- [app/services/tinh_gia.py](17_SERVICES_TINH_GIA.md) — source dòng 10 — import BienTheSanPham.
- [app/services/tinh_gia.py](17_SERVICES_TINH_GIA.md) — source dòng 23 — tham chiếu BienTheSanPham.
- [app/services/tinh_gia.py](17_SERVICES_TINH_GIA.md) — source dòng 86 — tham chiếu BienTheSanPham.
- [app/services/ton_kho.py](20_SERVICES_TON_KHO.md) — source dòng 7 — import BienTheSanPham.
- [app/services/ton_kho.py](20_SERVICES_TON_KHO.md) — source dòng 12 — tham chiếu BienTheSanPham.
- [app/services/ton_kho.py](20_SERVICES_TON_KHO.md) — source dòng 17 — tham chiếu BienTheSanPham.
- [app/services/ton_kho.py](20_SERVICES_TON_KHO.md) — source dòng 18 — tham chiếu BienTheSanPham.
- [app/services/ton_kho.py](20_SERVICES_TON_KHO.md) — source dòng 20 — tham chiếu BienTheSanPham.
- [app/services/ton_kho.py](20_SERVICES_TON_KHO.md) — source dòng 21 — tham chiếu BienTheSanPham.
- [app/services/ton_kho.py](20_SERVICES_TON_KHO.md) — source dòng 24 — tham chiếu BienTheSanPham.
- [app/services/ton_kho.py](20_SERVICES_TON_KHO.md) — source dòng 42 — tham chiếu BienTheSanPham.
- [app/services/ton_kho.py](20_SERVICES_TON_KHO.md) — source dòng 55 — tham chiếu BienTheSanPham.
- [app/services/ton_kho.py](20_SERVICES_TON_KHO.md) — source dòng 56 — tham chiếu BienTheSanPham.
- [app/services/ton_kho.py](20_SERVICES_TON_KHO.md) — source dòng 57 — tham chiếu BienTheSanPham.

**app/models/san_pham.py, dòng 122–139:**

```python
class BienTheSanPham(Base):
    __tablename__ = "BienTheSanPham"
    __table_args__ = (
        UniqueConstraint("MaSKU", name="UQ__BienTheS__318FCC4903DD66CB"),
        UniqueConstraint(
            "MaSanPham", "MaMau", "MaKichThuoc", name="UQ_BienTheSanPham"
        ),
        {"schema": "dbo"},
    )

    ma_bien_the = Column("MaBienThe", Integer, primary_key=True, autoincrement=True)
    ma_san_pham = Column(
        "MaSanPham",
        Integer,
        ForeignKey("dbo.SanPham.MaSanPham", name="FK_BienTheSanPham_SanPham"),
        nullable=False,
    )
    ma_mau = Column(
```

- Dòng 123: Đặt tên bảng SQL là `'BienTheSanPham'`. Tên lớp Python không bắt buộc trùng tên SQL; khai báo không tự tạo bảng.
- Dòng 124: Khai báo schema dbo/ràng buộc bảng theo source. Unique chặn trùng, CHECK kiểm giá trị. Không suy DB thực tế đã đúng chỉ vì Model có khai báo.
- Dòng 132: Ánh xạ thuộc tính `ma_bien_the` tới cột SQL `'MaBienThe'`. Mã tổ hợp sản phẩm/màu/size, dùng giá và tồn riêng. primary_key=True; autoincrement=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 133: Ánh xạ thuộc tính `ma_san_pham` tới cột SQL `'MaSanPham'`. Mã sản phẩm cụ thể; khác MaLoaiAo và MaBienThe. nullable=False. Khóa ngoại: `ForeignKey('dbo.SanPham.MaSanPham', name='FK_BienTheSanPham_SanPham')`. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 139: Ánh xạ thuộc tính `ma_mau` tới cột SQL `'MaMau'`. Khóa màu trong danh mục, không phải mã HEX trực tiếp. nullable=False. Khóa ngoại: `ForeignKey('dbo.MauSac.MaMau', name='FK_BienTheSanPham_MauSac')`. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.

**app/models/san_pham.py, dòng 140–157:**

```python
        "MaMau",
        Integer,
        ForeignKey("dbo.MauSac.MaMau", name="FK_BienTheSanPham_MauSac"),
        nullable=False,
    )
    ma_kich_thuoc = Column(
        "MaKichThuoc",
        Integer,
        ForeignKey(
            "dbo.KichThuoc.MaKichThuoc", name="FK_BienTheSanPham_KichThuoc"
        ),
        nullable=False,
    )
    ma_sku = Column(
        "MaSKU", VARCHAR(100, collation="Vietnamese_CI_AS"), nullable=False
    )
    gia_ban = Column("GiaBan", DECIMAL(18, 2), nullable=False)
    so_luong_ton = Column(
```

- Dòng 145: Ánh xạ thuộc tính `ma_kich_thuoc` tới cột SQL `'MaKichThuoc'`. Khóa size trong danh mục. nullable=False. Khóa ngoại: `ForeignKey('dbo.KichThuoc.MaKichThuoc', name='FK_BienTheSanPham_KichThuoc')`. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 153: Ánh xạ thuộc tính `ma_sku` tới cột SQL `'MaSKU'`. Mã nhận diện biến thể; unique riêng ngoài tổ hợp màu/size. nullable=False. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 156: Ánh xạ thuộc tính `gia_ban` tới cột SQL `'GiaBan'`. Giá áo nền thực tế theo biến thể. nullable=False. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 157: Ánh xạ thuộc tính `so_luong_ton` tới cột SQL `'SoLuongTon'`. Lượng áo hiện còn ở biến thể. nullable=False; server_default=text('((0))'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.

**app/models/san_pham.py, dòng 158–175:**

```python
        "SoLuongTon", Integer, nullable=False, server_default=text("((0))")
    )
    trang_thai = Column(
        "TrangThai", BIT, nullable=False, server_default=text("((1))")
    )
    ngay_tao = Column(
        "NgayTao", DATETIME2, nullable=False, server_default=text("(sysdatetime())")
    )
    ngay_cap_nhat = Column(
        "NgayCapNhat",
        DATETIME2,
        nullable=False,
        server_default=text("(sysdatetime())"),
    )

    san_pham = relationship("SanPham", back_populates="bien_the_san_pham")
    mau_sac = relationship("MauSac", back_populates="bien_the_san_pham")
    kich_thuoc = relationship("KichThuoc", back_populates="bien_the_san_pham")
```

- Dòng 160: Ánh xạ thuộc tính `trang_thai` tới cột SQL `'TrangThai'`. Cờ hiện/ẩn ở danh mục hoặc trạng thái chuỗi ở đơn; đọc kiểu cụ thể trong khai báo. nullable=False; server_default=text('((1))'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 163: Ánh xạ thuộc tính `ngay_tao` tới cột SQL `'NgayTao'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False; server_default=text('(sysdatetime())'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 166: Ánh xạ thuộc tính `ngay_cap_nhat` tới cột SQL `'NgayCapNhat'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False; server_default=text('(sysdatetime())'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 173: Thuộc tính `san_pham` điều hướng ORM `relationship('SanPham', back_populates='bien_the_san_pham')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.
- Dòng 174: Thuộc tính `mau_sac` điều hướng ORM `relationship('MauSac', back_populates='bien_the_san_pham')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.
- Dòng 175: Thuộc tính `kich_thuoc` điều hướng ORM `relationship('KichThuoc', back_populates='bien_the_san_pham')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.

**app/models/san_pham.py, dòng 176–184:**

```python
    hinh_anh_san_pham = relationship(
        "HinhAnhSanPham", back_populates="bien_the_san_pham"
    )
    chi_tiet_gio_hang = relationship(
        "ChiTietGioHang", back_populates="bien_the_san_pham"
    )
    chi_tiet_don_hang = relationship(
        "ChiTietDonHang", back_populates="bien_the_san_pham"
    )
```

- Dòng 176: Thuộc tính `hinh_anh_san_pham` điều hướng ORM `relationship('HinhAnhSanPham', back_populates='bien_the_san_pham')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.
- Dòng 179: Thuộc tính `chi_tiet_gio_hang` điều hướng ORM `relationship('ChiTietGioHang', back_populates='bien_the_san_pham')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.
- Dòng 182: Thuộc tính `chi_tiet_don_hang` điều hướng ORM `relationship('ChiTietDonHang', back_populates='bien_the_san_pham')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.


**Hỏi đáp sau lớp:**

- Hỏi: Khai báo `BienTheSanPham` có tạo bảng ngay không?
  - Đáp: Không; đây là ánh xạ `dbo.BienTheSanPham`. main.py không gọi create_all và lượt học không chạy migration.
- Hỏi: ForeignKey khác relationship thế nào?
  - Đáp: ForeignKey mô tả cột tham chiếu; relationship cho điều hướng đối tượng. ondelete tại FK và cascade ORM không thay thế nhau.
- Hỏi: Xóa/sửa một Column sai có ảnh hưởng gì?
  - Đáp: Có thể truy vấn sai tên/kiểu hoặc không khớp ràng buộc database; chỉ sửa Python không tự thay schema SQL đã tồn tại.
Dòng 185–186: chỉ là khoảng trống phân tách trình bày.

### Lớp `HinhAnhSanPham` — dòng 187–232

Kế thừa `Base`. Ánh xạ bảng `dbo.HinhAnhSanPham`. Không có endpoint riêng; đối tượng được API/Services tạo/đọc qua Session.

| Dòng | Trường/thuộc tính | Kiểu/vai trò | Yêu cầu | Khai báo giá trị/ràng buộc đúng source |
| --- | --- | --- | --- | --- |
| 194 | `ma_hinh_anh` | `ORM Column` | Theo Column/FK/relationship | `Column('MaHinhAnh', Integer, primary_key=True, autoincrement=True)` |
| 195 | `ma_san_pham` | `ORM Column` | Theo Column/FK/relationship | `Column('MaSanPham', Integer, ForeignKey('dbo.SanPham.MaSanPham', name='FK_HinhAnhSanPham_SanPham', ondelete='CASCADE'), nullable=False)` |
| 205 | `ma_bien_the` | `ORM Column` | Theo Column/FK/relationship | `Column('MaBienThe', Integer, ForeignKey('dbo.BienTheSanPham.MaBienThe', name='FK_HinhAnhSanPham_BienThe'), nullable=True)` |
| 213 | `duong_dan_anh` | `ORM Column` | Theo Column/FK/relationship | `Column('DuongDanAnh', NVARCHAR(500, collation='Vietnamese_CI_AS'), nullable=False)` |
| 216 | `loai_anh` | `ORM Column` | Theo Column/FK/relationship | `Column('LoaiAnh', VARCHAR(20, collation='Vietnamese_CI_AS'), nullable=False, server_default=text("('mat_truoc')"))` |
| 222 | `la_anh_chinh` | `ORM Column` | Theo Column/FK/relationship | `Column('LaAnhChinh', BIT, nullable=False, server_default=text('((0))'))` |
| 225 | `ngay_tao` | `ORM Column` | Theo Column/FK/relationship | `Column('NgayTao', DATETIME2, nullable=False, server_default=text('(sysdatetime())'))` |
| 229 | `san_pham` | `ORM relationship` | Theo Column/FK/relationship | `relationship('SanPham', back_populates='hinh_anh_san_pham')` |
| 230 | `bien_the_san_pham` | `ORM relationship` | Theo Column/FK/relationship | `relationship('BienTheSanPham', back_populates='hinh_anh_san_pham')` |

Các khai báo được trích nguyên bên dưới. Với Schema, kiểu chứa None chỉ cho phép null; không tự cho bỏ trường nếu không có mặc định. Validator có thể từ chối null gửi tường minh. Với Model, nullable/server_default là SQL, không phải Field của Pydantic.

**Nơi lớp được dùng/import/kế thừa:**

- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 13 — import HinhAnhSanPham.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 62 — tham chiếu HinhAnhSanPham.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 64 — tham chiếu HinhAnhSanPham.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 65 — tham chiếu HinhAnhSanPham.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 71 — tham chiếu HinhAnhSanPham.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 75 — tham chiếu HinhAnhSanPham.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 77 — tham chiếu HinhAnhSanPham.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 78 — tham chiếu HinhAnhSanPham.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 79 — tham chiếu HinhAnhSanPham.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 129 — tham chiếu HinhAnhSanPham.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 130 — tham chiếu HinhAnhSanPham.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 131 — tham chiếu HinhAnhSanPham.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 161 — gọi HinhAnhSanPham.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 161 — tham chiếu HinhAnhSanPham.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 208 — gọi HinhAnhSanPham.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 208 — tham chiếu HinhAnhSanPham.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 285 — tham chiếu HinhAnhSanPham.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 286 — tham chiếu HinhAnhSanPham.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 295 — tham chiếu HinhAnhSanPham.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 297 — tham chiếu HinhAnhSanPham.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 298 — tham chiếu HinhAnhSanPham.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 300 — tham chiếu HinhAnhSanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 12 — import HinhAnhSanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 102 — tham chiếu HinhAnhSanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 107 — tham chiếu HinhAnhSanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 108 — tham chiếu HinhAnhSanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 109 — tham chiếu HinhAnhSanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 187 — tham chiếu HinhAnhSanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 192 — tham chiếu HinhAnhSanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 193 — tham chiếu HinhAnhSanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 199 — tham chiếu HinhAnhSanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 201 — tham chiếu HinhAnhSanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 202 — tham chiếu HinhAnhSanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 204 — tham chiếu HinhAnhSanPham.
- [app/models/__init__.py](55_KHOI_TAO_APP_MODELS.md) — source dòng 12 — import HinhAnhSanPham.

**app/models/san_pham.py, dòng 187–204:**

```python
class HinhAnhSanPham(Base):
    __tablename__ = "HinhAnhSanPham"
    __table_args__ = (
        CheckConstraint("LoaiAnh IN ('mat_truoc', 'mat_sau', 'tay_trai', 'tay_phai', 'ben_hong', 'chi_tiet', 'khac')", name="CK_HinhAnhSanPham_LoaiAnh"),
        {"schema": "dbo"},
    )

    ma_hinh_anh = Column("MaHinhAnh", Integer, primary_key=True, autoincrement=True)
    ma_san_pham = Column(
        "MaSanPham",
        Integer,
        ForeignKey(
            "dbo.SanPham.MaSanPham",
            name="FK_HinhAnhSanPham_SanPham",
            ondelete="CASCADE",
        ),
        nullable=False,
    )
```

- Dòng 188: Đặt tên bảng SQL là `'HinhAnhSanPham'`. Tên lớp Python không bắt buộc trùng tên SQL; khai báo không tự tạo bảng.
- Dòng 189: Khai báo schema dbo/ràng buộc bảng theo source. Unique chặn trùng, CHECK kiểm giá trị. Không suy DB thực tế đã đúng chỉ vì Model có khai báo.
  - `CheckConstraint`: Biểu thức ràng buộc giá trị SQL; chỉ đọc Model không chứng minh DB thật đã áp dụng.
- Dòng 194: Ánh xạ thuộc tính `ma_hinh_anh` tới cột SQL `'MaHinhAnh'`. Mã ảnh nền/đại diện của sản phẩm. primary_key=True; autoincrement=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 195: Ánh xạ thuộc tính `ma_san_pham` tới cột SQL `'MaSanPham'`. Mã sản phẩm cụ thể; khác MaLoaiAo và MaBienThe. nullable=False. Khóa ngoại: `ForeignKey('dbo.SanPham.MaSanPham', name='FK_HinhAnhSanPham_SanPham', ondelete='CASCADE')`. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.

**app/models/san_pham.py, dòng 205–222:**

```python
    ma_bien_the = Column(
        "MaBienThe",
        Integer,
        ForeignKey(
            "dbo.BienTheSanPham.MaBienThe", name="FK_HinhAnhSanPham_BienThe"
        ),
        nullable=True,
    )
    duong_dan_anh = Column(
        "DuongDanAnh", NVARCHAR(500, collation="Vietnamese_CI_AS"), nullable=False
    )
    loai_anh = Column(
        "LoaiAnh",
        VARCHAR(20, collation="Vietnamese_CI_AS"),
        nullable=False,
        server_default=text("('mat_truoc')"),
    )
    la_anh_chinh = Column(
```

- Dòng 205: Ánh xạ thuộc tính `ma_bien_the` tới cột SQL `'MaBienThe'`. Mã tổ hợp sản phẩm/màu/size, dùng giá và tồn riêng. nullable=True. Khóa ngoại: `ForeignKey('dbo.BienTheSanPham.MaBienThe', name='FK_HinhAnhSanPham_BienThe')`. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 213: Ánh xạ thuộc tính `duong_dan_anh` tới cột SQL `'DuongDanAnh'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 216: Ánh xạ thuộc tính `loai_anh` tới cột SQL `'LoaiAnh'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False; server_default=text("('mat_truoc')"). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 222: Ánh xạ thuộc tính `la_anh_chinh` tới cột SQL `'LaAnhChinh'`. Cờ ảnh đại diện, không phải tên góc nhìn. nullable=False; server_default=text('((0))'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.

**app/models/san_pham.py, dòng 223–232:**

```python
        "LaAnhChinh", BIT, nullable=False, server_default=text("((0))")
    )
    ngay_tao = Column(
        "NgayTao", DATETIME2, nullable=False, server_default=text("(sysdatetime())")
    )

    san_pham = relationship("SanPham", back_populates="hinh_anh_san_pham")
    bien_the_san_pham = relationship(
        "BienTheSanPham", back_populates="hinh_anh_san_pham"
    )
```

- Dòng 225: Ánh xạ thuộc tính `ngay_tao` tới cột SQL `'NgayTao'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False; server_default=text('(sysdatetime())'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 229: Thuộc tính `san_pham` điều hướng ORM `relationship('SanPham', back_populates='hinh_anh_san_pham')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.
- Dòng 230: Thuộc tính `bien_the_san_pham` điều hướng ORM `relationship('BienTheSanPham', back_populates='hinh_anh_san_pham')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.


**Hỏi đáp sau lớp:**

- Hỏi: Khai báo `HinhAnhSanPham` có tạo bảng ngay không?
  - Đáp: Không; đây là ánh xạ `dbo.HinhAnhSanPham`. main.py không gọi create_all và lượt học không chạy migration.
- Hỏi: ForeignKey khác relationship thế nào?
  - Đáp: ForeignKey mô tả cột tham chiếu; relationship cho điều hướng đối tượng. ondelete tại FK và cascade ORM không thay thế nhau.
- Hỏi: Xóa/sửa một Column sai có ảnh hưởng gì?
  - Đáp: Có thể truy vấn sai tên/kiểu hoặc không khớp ràng buộc database; chỉ sửa Python không tự thay schema SQL đã tồn tại.
Dòng 233–234: chỉ là khoảng trống phân tách trình bày.

### Lớp `VungThietKe` — dòng 235–276

Kế thừa `Base`. Ánh xạ bảng `dbo.VungThietKe`. Không có endpoint riêng; đối tượng được API/Services tạo/đọc qua Session.

| Dòng | Trường/thuộc tính | Kiểu/vai trò | Yêu cầu | Khai báo giá trị/ràng buộc đúng source |
| --- | --- | --- | --- | --- |
| 243 | `ma_vung_thiet_ke` | `ORM Column` | Theo Column/FK/relationship | `Column('MaVungThietKe', Integer, primary_key=True, autoincrement=True)` |
| 246 | `ma_san_pham` | `ORM Column` | Theo Column/FK/relationship | `Column('MaSanPham', Integer, ForeignKey('dbo.SanPham.MaSanPham', name='FK_VungThietKe_SanPham', ondelete='CASCADE'), nullable=False)` |
| 256 | `vi_tri` | `ORM Column` | Theo Column/FK/relationship | `Column('ViTri', VARCHAR(30, collation='Vietnamese_CI_AS'), nullable=False)` |
| 259 | `toa_do_x` | `ORM Column` | Theo Column/FK/relationship | `Column('ToaDoX', DECIMAL(10, 2), nullable=False, server_default=text('((0))'))` |
| 262 | `toa_do_y` | `ORM Column` | Theo Column/FK/relationship | `Column('ToaDoY', DECIMAL(10, 2), nullable=False, server_default=text('((0))'))` |
| 265 | `chieu_rong` | `ORM Column` | Theo Column/FK/relationship | `Column('ChieuRong', DECIMAL(10, 2), nullable=False)` |
| 266 | `chieu_cao` | `ORM Column` | Theo Column/FK/relationship | `Column('ChieuCao', DECIMAL(10, 2), nullable=False)` |
| 267 | `anh_phu` | `ORM Column` | Theo Column/FK/relationship | `Column('AnhPhu', NVARCHAR(500, collation='Vietnamese_CI_AS'), nullable=True)` |
| 271 | `gia_in` | `ORM Column` | Theo Column/FK/relationship | `Column('GiaIn', DECIMAL(18, 2), nullable=True)` |
| 272 | `ngay_tao` | `ORM Column` | Theo Column/FK/relationship | `Column('NgayTao', DATETIME2, nullable=False, server_default=text('(sysdatetime())'))` |
| 276 | `san_pham` | `ORM relationship` | Theo Column/FK/relationship | `relationship('SanPham', back_populates='vung_thiet_ke')` |

Các khai báo được trích nguyên bên dưới. Với Schema, kiểu chứa None chỉ cho phép null; không tự cho bỏ trường nếu không có mặc định. Validator có thể từ chối null gửi tường minh. Với Model, nullable/server_default là SQL, không phải Field của Pydantic.

**Nơi lớp được dùng/import/kế thừa:**

- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 13 — import VungThietKe.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 141 — tham chiếu VungThietKe.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 142 — tham chiếu VungThietKe.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 143 — tham chiếu VungThietKe.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 12 — import VungThietKe.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 120 — tham chiếu VungThietKe.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 125 — tham chiếu VungThietKe.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 126 — tham chiếu VungThietKe.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 127 — tham chiếu VungThietKe.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 220 — tham chiếu VungThietKe.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 223 — tham chiếu VungThietKe.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 224 — tham chiếu VungThietKe.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 225 — tham chiếu VungThietKe.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 11 — import VungThietKe.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 48 — tham chiếu VungThietKe.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 51 — tham chiếu VungThietKe.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 52 — tham chiếu VungThietKe.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 53 — tham chiếu VungThietKe.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 54 — tham chiếu VungThietKe.
- [app/api/vung_thiet_ke.py](12_API_VUNG_THIET_KE.md) — source dòng 10 — import VungThietKe.
- [app/api/vung_thiet_ke.py](12_API_VUNG_THIET_KE.md) — source dòng 22 — tham chiếu VungThietKe.
- [app/api/vung_thiet_ke.py](12_API_VUNG_THIET_KE.md) — source dòng 25 — tham chiếu VungThietKe.
- [app/api/vung_thiet_ke.py](12_API_VUNG_THIET_KE.md) — source dòng 26 — tham chiếu VungThietKe.
- [app/api/vung_thiet_ke.py](12_API_VUNG_THIET_KE.md) — source dòng 28 — tham chiếu VungThietKe.
- [app/api/vung_thiet_ke.py](12_API_VUNG_THIET_KE.md) — source dòng 74 — gọi VungThietKe.
- [app/api/vung_thiet_ke.py](12_API_VUNG_THIET_KE.md) — source dòng 74 — tham chiếu VungThietKe.
- [app/api/vung_thiet_ke.py](12_API_VUNG_THIET_KE.md) — source dòng 118 — tham chiếu VungThietKe.
- [app/api/vung_thiet_ke.py](12_API_VUNG_THIET_KE.md) — source dòng 119 — tham chiếu VungThietKe.
- [app/api/vung_thiet_ke.py](12_API_VUNG_THIET_KE.md) — source dòng 128 — tham chiếu VungThietKe.
- [app/api/vung_thiet_ke.py](12_API_VUNG_THIET_KE.md) — source dòng 158 — tham chiếu VungThietKe.
- [app/api/vung_thiet_ke.py](12_API_VUNG_THIET_KE.md) — source dòng 159 — tham chiếu VungThietKe.
- [app/api/vung_thiet_ke.py](12_API_VUNG_THIET_KE.md) — source dòng 160 — tham chiếu VungThietKe.
- [app/models/__init__.py](55_KHOI_TAO_APP_MODELS.md) — source dòng 12 — import VungThietKe.
- [app/services/san_xuat.py](24_SERVICES_SAN_XUAT.md) — source dòng 16 — import VungThietKe.
- [app/services/san_xuat.py](24_SERVICES_SAN_XUAT.md) — source dòng 87 — tham chiếu VungThietKe.
- [app/services/san_xuat.py](24_SERVICES_SAN_XUAT.md) — source dòng 88 — tham chiếu VungThietKe.
- [app/services/san_xuat.py](24_SERVICES_SAN_XUAT.md) — source dòng 93 — tham chiếu VungThietKe.
- [app/services/tinh_gia.py](17_SERVICES_TINH_GIA.md) — source dòng 10 — import VungThietKe.
- [app/services/tinh_gia.py](17_SERVICES_TINH_GIA.md) — source dòng 40 — tham chiếu VungThietKe.
- [app/services/tinh_gia.py](17_SERVICES_TINH_GIA.md) — source dòng 41 — tham chiếu VungThietKe.
- [app/services/tinh_gia.py](17_SERVICES_TINH_GIA.md) — source dòng 45 — tham chiếu VungThietKe.

**app/models/san_pham.py, dòng 235–252:**

```python
class VungThietKe(Base):
    __tablename__ = "VungThietKe"
    __table_args__ = (
        CheckConstraint("GiaIn IS NULL OR GiaIn >= 0", name="CK_VungThietKe_GiaIn"),
        CheckConstraint("ViTri IN ('mat_truoc', 'mat_sau', 'nguc_trai', 'nguc_phai', 'tay_trai', 'tay_phai')", name="CK_VungThietKe_ViTri"),
        {"schema": "dbo"},
    )

    ma_vung_thiet_ke = Column(
        "MaVungThietKe", Integer, primary_key=True, autoincrement=True
    )
    ma_san_pham = Column(
        "MaSanPham",
        Integer,
        ForeignKey(
            "dbo.SanPham.MaSanPham",
            name="FK_VungThietKe_SanPham",
            ondelete="CASCADE",
```

- Dòng 236: Đặt tên bảng SQL là `'VungThietKe'`. Tên lớp Python không bắt buộc trùng tên SQL; khai báo không tự tạo bảng.
- Dòng 237: Khai báo schema dbo/ràng buộc bảng theo source. Unique chặn trùng, CHECK kiểm giá trị. Không suy DB thực tế đã đúng chỉ vì Model có khai báo.
- Dòng 243: Ánh xạ thuộc tính `ma_vung_thiet_ke` tới cột SQL `'MaVungThietKe'`. Mã vùng gắn với thành phần để kiểm phần in và tính phí. primary_key=True; autoincrement=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 246: Ánh xạ thuộc tính `ma_san_pham` tới cột SQL `'MaSanPham'`. Mã sản phẩm cụ thể; khác MaLoaiAo và MaBienThe. nullable=False. Khóa ngoại: `ForeignKey('dbo.SanPham.MaSanPham', name='FK_VungThietKe_SanPham', ondelete='CASCADE')`. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.

**app/models/san_pham.py, dòng 253–270:**

```python
        ),
        nullable=False,
    )
    vi_tri = Column(
        "ViTri", VARCHAR(30, collation="Vietnamese_CI_AS"), nullable=False
    )
    toa_do_x = Column(
        "ToaDoX", DECIMAL(10, 2), nullable=False, server_default=text("((0))")
    )
    toa_do_y = Column(
        "ToaDoY", DECIMAL(10, 2), nullable=False, server_default=text("((0))")
    )
    chieu_rong = Column("ChieuRong", DECIMAL(10, 2), nullable=False)
    chieu_cao = Column("ChieuCao", DECIMAL(10, 2), nullable=False)
    anh_phu = Column(
        "AnhPhu", NVARCHAR(500, collation="Vietnamese_CI_AS"), nullable=True
    )
    # NULL ở vùng cũ nghĩa là quản trị viên chưa thiết lập giá.
```

- Dòng 256: Ánh xạ thuộc tính `vi_tri` tới cột SQL `'ViTri'`. Một trong6vị trí in khi ở VungThietKe. nullable=False. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 259: Ánh xạ thuộc tính `toa_do_x` tới cột SQL `'ToaDoX'`. Tọa độ ngang theo pixel ảnh gốc, không lấy pixel sau zoom. nullable=False; server_default=text('((0))'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 262: Ánh xạ thuộc tính `toa_do_y` tới cột SQL `'ToaDoY'`. Tọa độ dọc theo pixel ảnh gốc. nullable=False; server_default=text('((0))'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 265: Ánh xạ thuộc tính `chieu_rong` tới cột SQL `'ChieuRong'`. Rộng đối tượng/vùng theo pixel, cần phân biệt với số đo size cm. nullable=False. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 266: Ánh xạ thuộc tính `chieu_cao` tới cột SQL `'ChieuCao'`. Cao đối tượng/vùng theo pixel. nullable=False. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 267: Ánh xạ thuộc tính `anh_phu` tới cột SQL `'AnhPhu'`. Ảnh phụ vùng còn được bảo toàn trong Backend dù form hiện ẩn. nullable=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.

**app/models/san_pham.py, dòng 271–276:**

```python
    gia_in = Column("GiaIn", DECIMAL(18, 2), nullable=True)
    ngay_tao = Column(
        "NgayTao", DATETIME2, nullable=False, server_default=text("(sysdatetime())")
    )

    san_pham = relationship("SanPham", back_populates="vung_thiet_ke")
```

- Dòng 271: Ánh xạ thuộc tính `gia_in` tới cột SQL `'GiaIn'`. Phí một vùng in trên một áo; NULL lịch sử khác giá0 được thiết lập. nullable=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 272: Ánh xạ thuộc tính `ngay_tao` tới cột SQL `'NgayTao'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False; server_default=text('(sysdatetime())'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 276: Thuộc tính `san_pham` điều hướng ORM `relationship('SanPham', back_populates='vung_thiet_ke')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.


**Hỏi đáp sau lớp:**

- Hỏi: Khai báo `VungThietKe` có tạo bảng ngay không?
  - Đáp: Không; đây là ánh xạ `dbo.VungThietKe`. main.py không gọi create_all và lượt học không chạy migration.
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

Một dòng của bảng `dbo.LoaiAo` được đọc bằng Session sẽ thành đối tượng `LoaiAo` theo ánh xạ cột ở bài. Khóa chính được dùng tìm bản ghi; relationship có thể dẫn tới đối tượng liên quan khi Session cho phép tải. Đây không phải dữ liệu DB thật.

Tạo đối tượng lớp trong bộ nhớ chưa INSERT; add/flush/commit thuộc hàm sử dụng. Gán sai tên cột/nullable/quan hệ có thể làm ORM không đọc/ghi được đúng cấu trúc DB.

## Năm câu vấn đáp cuối file

1. Chỉ vào `LoaiAo`: nhiệm vụ và nơi được gọi/import là gì? Nếu file không có hàm, vì sao cần nhận diện đúng điều đó?
2. Chọn một tham số/trường/biến trong đoạn source trên: dữ liệu đến từ đâu, kiểu gì, mặc định hay bắt buộc?
3. Chỉ một điều kiện/validator/constraint trong file: nó chặn điều gì, bỏ đi ảnh hưởng cụ thể thế nào? Nếu file không có, trách nhiệm đó nằm ở file nào liên quan?
4. File này có trực tiếp truy vấn/commit DB hoặc ghi file không? Chỉ đúng dòng; phân biệt khai báo Model/Schema và tác động thực tế.
5. Lần theo một lời gọi sang bài đích: đầu ra được bên gọi sử dụng ra sao, lỗi lan về đâu? Với gói trống, giải thích vì sao không có response nghiệp vụ.

## Tự kiểm trước khi bảo vệ

Đọc lại bảng tham số/thuộc tính và hỏi đáp ngay sau từng hàm/lớp. Không học thuộc tên rồi bỏ qua nhánh; cần chỉ được dòng điều kiện, return và nơi chốt giao dịch cụ thể.

Tài liệu phân tích tĩnh từ source; không xác nhận đã chạy API, xử lý ảnh, kiểm DB hoặc tình huống đồng thời. Không đọc .env hoặc đưa token/hash người thật vào bài. Chưa có bằng chứng runtime không được nói là đã kiểm thử thành công.
