# 33 — Đọc trực tiếp app/models/nguoi_dung.py

Ngày đối chiếu: **09/12/2026** — Asia/Saigon. Source [app/models/nguoi_dung.py](../../app/models/nguoi_dung.py), **141 dòng**. [Lộ trình](00_LO_TRINH.md).

## Nhiệm vụ và điều cần hiểu

Từng lớp, cột, khóa, quan hệ và ràng buộc trong file.

- Mỗi lớp trong file ánh xạ một bảng; Column/ForeignKey/relationship/constraint là cấu trúc Model, không phải endpoint hoặc câu lệnh chạy migration.
- Đơn giá/tiền lịch sử nằm trong Model đơn/chi tiết, GiaBan hiện tại ở biến thể. Lớp ThanhToan/VanChuyen tồn tại không chứng minh đã tích hợp cổng thu tiền/đơn vị giao hàng.
- Chỉ đối chiếu source Model trong lượt này, không truy vấn metadata hoặc dữ liệu SQL Server để khẳng định database thật đang khớp hoàn toàn.

Code trích nguyên văn theo từng khoảng dòng, tối đa 18 dòng mỗi khối. Một khối có thể là đoạn giữa hàm/câu lệnh nhiều dòng, không phải chương trình độc lập để copy chạy. Các đoạn lặp dùng cùng mục cú pháp; không bỏ qua nhánh có nghiệp vụ riêng. Số dòng là mốc source lúc xuất.

## Import và liên kết file

| Dòng | Import | Vai trò | Liên kết bài đích |
| --- | --- | --- | --- |
| 1 | `from sqlalchemy import BigInteger, Column, ForeignKey, Integer, UniqueConstraint, text` | Import `BigInteger, Column, ForeignKey, Integer, UniqueConstraint, text`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. BigInteger: Số nguyên lớn, dùng tránh tràn tổng số lượng. Column: Khai báo cột ORM: tên Python có thể khác tên SQL; không tự ALTER bảng. ForeignKey: Khai báo liên kết cột tới bảng/cột đích; không thay relationship Python. Integer: Số nguyên SQL; API còn kiểm phạm vi INT32 ở các nơi tương ứng. UniqueConstraint: Ràng buộc không trùng cho một/nhiều cột, bảo vệ cả thao tác đồng thời. text: Biểu thức SQL dạng chuỗi được định nghĩa trong source; không ghép chuỗi người dùng thành SQL. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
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

**app/models/nguoi_dung.py, dòng 1–1:**

```python
from sqlalchemy import BigInteger, Column, ForeignKey, Integer, UniqueConstraint, text
```

- Dòng 1: Import `BigInteger, Column, ForeignKey, Integer, UniqueConstraint, text`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. BigInteger: Số nguyên lớn, dùng tránh tràn tổng số lượng. Column: Khai báo cột ORM: tên Python có thể khác tên SQL; không tự ALTER bảng. ForeignKey: Khai báo liên kết cột tới bảng/cột đích; không thay relationship Python. Integer: Số nguyên SQL; API còn kiểm phạm vi INT32 ở các nơi tương ứng. UniqueConstraint: Ràng buộc không trùng cho một/nhiều cột, bảo vệ cả thao tác đồng thời. text: Biểu thức SQL dạng chuỗi được định nghĩa trong source; không ghép chuỗi người dùng thành SQL.

**app/models/nguoi_dung.py, dòng 2–2:**

```python
from sqlalchemy.dialects.mssql import BIT, DATETIME2, NVARCHAR, VARCHAR
```

- Dòng 2: Import `BIT, DATETIME2, NVARCHAR, VARCHAR`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. BIT: Cờ boolean SQL Server. DATETIME2: Ngày giờ SQL Server, không tự gắn timezone Python. NVARCHAR: Chuỗi Unicode SQL Server; giới hạn lưu trữ được kiểm theo UTF16 ở các Schema cần thiết. VARCHAR: Chuỗi SQL không Unicode theo kiểu cột, có collation riêng.

**app/models/nguoi_dung.py, dòng 3–3:**

```python
from sqlalchemy.orm import relationship
```

- Dòng 3: Import `relationship`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. relationship: Điều hướng giữa đối tượng ORM; không phải một cột mới trong SQL.

Dòng 4–4: chỉ là khoảng trống phân tách trình bày.

**app/models/nguoi_dung.py, dòng 5–5:**

```python
from app.db.database import Base
```

- Dòng 5: Lấy `Base` từ module dự án `app.db.database`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

Dòng 6–7: chỉ là khoảng trống phân tách trình bày.

### Lớp `NguoiDung` — dòng 8–56

Kế thừa `Base`. Ánh xạ bảng `dbo.NguoiDung`. Không có endpoint riêng; đối tượng được API/Services tạo/đọc qua Session.

| Dòng | Trường/thuộc tính | Kiểu/vai trò | Yêu cầu | Khai báo giá trị/ràng buộc đúng source |
| --- | --- | --- | --- | --- |
| 15 | `ma_nguoi_dung` | `ORM Column` | Theo Column/FK/relationship | `Column('MaNguoiDung', Integer, primary_key=True, autoincrement=True)` |
| 16 | `ho_ten` | `ORM Column` | Theo Column/FK/relationship | `Column('HoTen', NVARCHAR(150, collation='Vietnamese_CI_AS'), nullable=False)` |
| 19 | `email` | `ORM Column` | Theo Column/FK/relationship | `Column('Email', VARCHAR(255, collation='Vietnamese_CI_AS'), nullable=False)` |
| 24 | `mat_khau` | `ORM Column` | Theo Column/FK/relationship | `Column('MatKhau', VARCHAR(255, collation='Vietnamese_CI_AS'), nullable=False)` |
| 27 | `so_dien_thoai` | `ORM Column` | Theo Column/FK/relationship | `Column('SoDienThoai', VARCHAR(20, collation='Vietnamese_CI_AS'), nullable=True)` |
| 30 | `vai_tro` | `ORM Column` | Theo Column/FK/relationship | `Column('VaiTro', VARCHAR(20, collation='Vietnamese_CI_AS'), nullable=False, server_default=text("('khach_hang')"))` |
| 36 | `trang_thai` | `ORM Column` | Theo Column/FK/relationship | `Column('TrangThai', BIT, nullable=False, server_default=text('((1))'))` |
| 39 | `ngay_tao` | `ORM Column` | Theo Column/FK/relationship | `Column('NgayTao', DATETIME2, nullable=False, server_default=text('(sysdatetime())'))` |
| 42 | `ngay_cap_nhat` | `ORM Column` | Theo Column/FK/relationship | `Column('NgayCapNhat', DATETIME2, nullable=False, server_default=text('(sysdatetime())'))` |
| 49 | `dia_chi` | `ORM relationship` | Theo Column/FK/relationship | `relationship('DiaChi', back_populates='nguoi_dung')` |
| 50 | `anh_tai_len` | `ORM relationship` | Theo Column/FK/relationship | `relationship('AnhTaiLen', back_populates='nguoi_dung')` |
| 51 | `ban_thiet_ke` | `ORM relationship` | Theo Column/FK/relationship | `relationship('BanThietKe', back_populates='nguoi_dung')` |
| 52 | `gio_hang` | `ORM relationship` | Theo Column/FK/relationship | `relationship('GioHang', back_populates='nguoi_dung')` |
| 53 | `don_hang` | `ORM relationship` | Theo Column/FK/relationship | `relationship('DonHang', back_populates='nguoi_dung')` |
| 54 | `lich_su_thay_doi_trang_thai` | `ORM relationship` | Theo Column/FK/relationship | `relationship('LichSuTrangThaiDonHang', back_populates='nguoi_thay_doi')` |

Các khai báo được trích nguyên bên dưới. Với Schema, kiểu chứa None chỉ cho phép null; không tự cho bỏ trường nếu không có mặc định. Validator có thể từ chối null gửi tường minh. Với Model, nullable/server_default là SQL, không phải Field của Pydantic.

**Nơi lớp được dùng/import/kế thừa:**

- [app/api/admin.py](21_API_ADMIN.md) — source dòng 14 — import NguoiDung.
- [app/api/admin.py](21_API_ADMIN.md) — source dòng 40 — tham chiếu NguoiDung.
- [app/api/admin.py](21_API_ADMIN.md) — source dòng 44 — tham chiếu NguoiDung.
- [app/api/admin.py](21_API_ADMIN.md) — source dòng 54 — gọi NguoiDung.
- [app/api/admin.py](21_API_ADMIN.md) — source dòng 54 — tham chiếu NguoiDung.
- [app/api/admin.py](21_API_ADMIN.md) — source dòng 91 — tham chiếu NguoiDung.
- [app/api/admin.py](21_API_ADMIN.md) — source dòng 92 — tham chiếu NguoiDung.
- [app/api/admin.py](21_API_ADMIN.md) — source dòng 93 — tham chiếu NguoiDung.
- [app/api/admin.py](21_API_ADMIN.md) — source dòng 94 — tham chiếu NguoiDung.
- [app/api/admin.py](21_API_ADMIN.md) — source dòng 95 — tham chiếu NguoiDung.
- [app/api/admin.py](21_API_ADMIN.md) — source dòng 96 — tham chiếu NguoiDung.
- [app/api/admin.py](21_API_ADMIN.md) — source dòng 97 — tham chiếu NguoiDung.
- [app/api/admin.py](21_API_ADMIN.md) — source dòng 98 — tham chiếu NguoiDung.
- [app/api/admin.py](21_API_ADMIN.md) — source dòng 100 — tham chiếu NguoiDung.
- [app/api/admin.py](21_API_ADMIN.md) — source dòng 101 — tham chiếu NguoiDung.
- [app/api/admin.py](21_API_ADMIN.md) — source dòng 125 — tham chiếu NguoiDung.
- [app/api/admin.py](21_API_ADMIN.md) — source dòng 126 — tham chiếu NguoiDung.
- [app/api/admin.py](21_API_ADMIN.md) — source dòng 129 — tham chiếu NguoiDung.
- [app/api/admin.py](21_API_ADMIN.md) — source dòng 136 — tham chiếu NguoiDung.
- [app/api/admin.py](21_API_ADMIN.md) — source dòng 157 — tham chiếu NguoiDung.
- [app/api/admin.py](21_API_ADMIN.md) — source dòng 158 — tham chiếu NguoiDung.
- [app/api/admin.py](21_API_ADMIN.md) — source dòng 159 — tham chiếu NguoiDung.
- [app/api/admin.py](21_API_ADMIN.md) — source dòng 160 — tham chiếu NguoiDung.
- [app/api/admin.py](21_API_ADMIN.md) — source dòng 171 — tham chiếu NguoiDung.
- [app/api/admin.py](21_API_ADMIN.md) — source dòng 173 — tham chiếu NguoiDung.
- [app/api/admin.py](21_API_ADMIN.md) — source dòng 174 — tham chiếu NguoiDung.
- [app/api/admin.py](21_API_ADMIN.md) — source dòng 175 — tham chiếu NguoiDung.
- [app/api/admin.py](21_API_ADMIN.md) — source dòng 188 — tham chiếu NguoiDung.
- [app/api/admin.py](21_API_ADMIN.md) — source dòng 190 — tham chiếu NguoiDung.
- [app/api/admin.py](21_API_ADMIN.md) — source dòng 191 — tham chiếu NguoiDung.
- [app/api/admin.py](21_API_ADMIN.md) — source dòng 192 — tham chiếu NguoiDung.
- [app/api/admin.py](21_API_ADMIN.md) — source dòng 208 — tham chiếu NguoiDung.
- [app/api/admin.py](21_API_ADMIN.md) — source dòng 209 — tham chiếu NguoiDung.
- [app/api/admin.py](21_API_ADMIN.md) — source dòng 210 — tham chiếu NguoiDung.
- [app/api/admin.py](21_API_ADMIN.md) — source dòng 211 — tham chiếu NguoiDung.
- [app/api/admin.py](21_API_ADMIN.md) — source dòng 240 — tham chiếu NguoiDung.
- [app/api/admin.py](21_API_ADMIN.md) — source dòng 241 — tham chiếu NguoiDung.
- [app/api/admin.py](21_API_ADMIN.md) — source dòng 244 — tham chiếu NguoiDung.
- [app/api/admin.py](21_API_ADMIN.md) — source dòng 251 — tham chiếu NguoiDung.
- [app/api/anh_tai_len.py](14_API_ANH_TAI_LEN.md) — source dòng 12 — import NguoiDung.
- [app/api/anh_tai_len.py](14_API_ANH_TAI_LEN.md) — source dòng 22 — tham chiếu NguoiDung.
- [app/api/anh_tai_len.py](14_API_ANH_TAI_LEN.md) — source dòng 35 — tham chiếu NguoiDung.
- [app/api/anh_tai_len.py](14_API_ANH_TAI_LEN.md) — source dòng 70 — tham chiếu NguoiDung.
- [app/api/anh_tai_len.py](14_API_ANH_TAI_LEN.md) — source dòng 81 — tham chiếu NguoiDung.
- [app/api/anh_tai_len.py](14_API_ANH_TAI_LEN.md) — source dòng 95 — tham chiếu NguoiDung.
- [app/api/auth.py](06_API_AUTH.md) — source dòng 17 — import NguoiDung.
- [app/api/auth.py](06_API_AUTH.md) — source dòng 37 — tham chiếu NguoiDung.
- [app/api/auth.py](06_API_AUTH.md) — source dòng 40 — tham chiếu NguoiDung.
- [app/api/auth.py](06_API_AUTH.md) — source dòng 48 — gọi NguoiDung.
- [app/api/auth.py](06_API_AUTH.md) — source dòng 48 — tham chiếu NguoiDung.
- [app/api/auth.py](06_API_AUTH.md) — source dòng 76 — tham chiếu NguoiDung.
- [app/api/auth.py](06_API_AUTH.md) — source dòng 102 — tham chiếu NguoiDung.
- [app/api/auth.py](06_API_AUTH.md) — source dòng 121 — tham chiếu NguoiDung.
- [app/api/auth.py](06_API_AUTH.md) — source dòng 134 — tham chiếu NguoiDung.
- [app/api/auth.py](06_API_AUTH.md) — source dòng 135 — tham chiếu NguoiDung.
- [app/api/don_hang.py](18_API_DON_HANG.md) — source dòng 8 — import NguoiDung.
- [app/api/don_hang.py](18_API_DON_HANG.md) — source dòng 27 — tham chiếu NguoiDung.
- [app/api/don_hang.py](18_API_DON_HANG.md) — source dòng 72 — tham chiếu NguoiDung.
- [app/api/don_hang.py](18_API_DON_HANG.md) — source dòng 83 — tham chiếu NguoiDung.
- [app/api/don_hang.py](18_API_DON_HANG.md) — source dòng 93 — tham chiếu NguoiDung.
- [app/api/don_hang.py](18_API_DON_HANG.md) — source dòng 106 — tham chiếu NguoiDung.
- [app/api/don_hang.py](18_API_DON_HANG.md) — source dòng 116 — tham chiếu NguoiDung.
- [app/api/don_hang.py](18_API_DON_HANG.md) — source dòng 126 — tham chiếu NguoiDung.
- [app/api/don_hang.py](18_API_DON_HANG.md) — source dòng 136 — tham chiếu NguoiDung.
- [app/api/gio_hang.py](15_API_GIO_HANG.md) — source dòng 8 — import NguoiDung.
- [app/api/gio_hang.py](15_API_GIO_HANG.md) — source dòng 23 — tham chiếu NguoiDung.
- [app/api/gio_hang.py](15_API_GIO_HANG.md) — source dòng 32 — tham chiếu NguoiDung.
- [app/api/gio_hang.py](15_API_GIO_HANG.md) — source dòng 44 — tham chiếu NguoiDung.
- [app/api/gio_hang.py](15_API_GIO_HANG.md) — source dòng 56 — tham chiếu NguoiDung.
- [app/api/gio_hang.py](15_API_GIO_HANG.md) — source dòng 71 — tham chiếu NguoiDung.
- [app/api/kiem_tra_model.py](29_API_KIEM_TRA_MODEL.md) — source dòng 7 — import NguoiDung.
- [app/api/kiem_tra_model.py](29_API_KIEM_TRA_MODEL.md) — source dòng 19 — tham chiếu NguoiDung.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 11 — import NguoiDung.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 37 — tham chiếu NguoiDung.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 65 — tham chiếu NguoiDung.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 86 — tham chiếu NguoiDung.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 130 — tham chiếu NguoiDung.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 171 — tham chiếu NguoiDung.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 183 — tham chiếu NguoiDung.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 229 — tham chiếu NguoiDung.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 274 — tham chiếu NguoiDung.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 365 — tham chiếu NguoiDung.
- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 12 — import NguoiDung.
- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 37 — tham chiếu NguoiDung.
- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 42 — tham chiếu NguoiDung.
- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 43 — tham chiếu NguoiDung.
- [app/core/phan_quyen.py](05_PHAN_QUYEN.md) — source dòng 6 — import NguoiDung.
- [app/core/phan_quyen.py](05_PHAN_QUYEN.md) — source dòng 13 — tham chiếu NguoiDung.
- [app/core/phan_quyen.py](05_PHAN_QUYEN.md) — source dòng 14 — tham chiếu NguoiDung.
- [app/models/__init__.py](55_KHOI_TAO_APP_MODELS.md) — source dòng 11 — import NguoiDung.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 12 — import NguoiDung.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 85 — tham chiếu NguoiDung.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 93 — tham chiếu NguoiDung.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 94 — tham chiếu NguoiDung.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 95 — tham chiếu NguoiDung.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 205 — tham chiếu NguoiDung.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 258 — tham chiếu NguoiDung.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 353 — tham chiếu NguoiDung.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 400 — tham chiếu NguoiDung.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 10 — import NguoiDung.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 25 — tham chiếu NguoiDung.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 101 — tham chiếu NguoiDung.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 108 — tham chiếu NguoiDung.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 109 — tham chiếu NguoiDung.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 110 — tham chiếu NguoiDung.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 143 — tham chiếu NguoiDung.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 150 — tham chiếu NguoiDung.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 151 — tham chiếu NguoiDung.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 152 — tham chiếu NguoiDung.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 206 — tham chiếu NguoiDung.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 213 — tham chiếu NguoiDung.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 214 — tham chiếu NguoiDung.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 215 — tham chiếu NguoiDung.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 247 — tham chiếu NguoiDung.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 254 — tham chiếu NguoiDung.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 255 — tham chiếu NguoiDung.
- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — source dòng 256 — tham chiếu NguoiDung.
- [app/services/thiet_ke.py](23_SERVICES_THIET_KE.md) — source dòng 8 — import NguoiDung.
- [app/services/thiet_ke.py](23_SERVICES_THIET_KE.md) — source dòng 29 — tham chiếu NguoiDung.
- [app/services/thiet_ke.py](23_SERVICES_THIET_KE.md) — source dòng 30 — tham chiếu NguoiDung.
- [app/services/thiet_ke.py](23_SERVICES_THIET_KE.md) — source dòng 48 — tham chiếu NguoiDung.
- [app/services/thiet_ke.py](23_SERVICES_THIET_KE.md) — source dòng 102 — tham chiếu NguoiDung.

**app/models/nguoi_dung.py, dòng 8–25:**

```python
class NguoiDung(Base):
    __tablename__ = "NguoiDung"
    __table_args__ = (
        UniqueConstraint("Email", name="UQ__NguoiDun__A9D10534940FB735"),
        {"schema": "dbo"},
    )

    ma_nguoi_dung = Column("MaNguoiDung", Integer, primary_key=True, autoincrement=True)
    ho_ten = Column(
        "HoTen", NVARCHAR(150, collation="Vietnamese_CI_AS"), nullable=False
    )
    email = Column(
        "Email",
        VARCHAR(255, collation="Vietnamese_CI_AS"),
        nullable=False,
    )
    mat_khau = Column(
        "MatKhau", VARCHAR(255, collation="Vietnamese_CI_AS"), nullable=False
```

- Dòng 9: Đặt tên bảng SQL là `'NguoiDung'`. Tên lớp Python không bắt buộc trùng tên SQL; khai báo không tự tạo bảng.
- Dòng 10: Khai báo schema dbo/ràng buộc bảng theo source. Unique chặn trùng, CHECK kiểm giá trị. Không suy DB thực tế đã đúng chỉ vì Model có khai báo.
  - `UniqueConstraint`: Ràng buộc không trùng cho một/nhiều cột, bảo vệ cả thao tác đồng thời.
- Dòng 15: Ánh xạ thuộc tính `ma_nguoi_dung` tới cột SQL `'MaNguoiDung'`. Mã tài khoản/chủ sở hữu; ở API bảo vệ thường lấy từ người dùng đã xác thực. primary_key=True; autoincrement=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
  - `Column`: Khai báo cột ORM: tên Python có thể khác tên SQL; không tự ALTER bảng.
- Dòng 16: Ánh xạ thuộc tính `ho_ten` tới cột SQL `'HoTen'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 19: Ánh xạ thuộc tính `email` tới cột SQL `'Email'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 24: Ánh xạ thuộc tính `mat_khau` tới cột SQL `'MatKhau'`. Đầu vào đăng ký/login là chuỗi gốc; cột NguoiDung lưu hash, response không có trường này. nullable=False. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.

**app/models/nguoi_dung.py, dòng 26–43:**

```python
    )
    so_dien_thoai = Column(
        "SoDienThoai", VARCHAR(20, collation="Vietnamese_CI_AS"), nullable=True
    )
    vai_tro = Column(
        "VaiTro",
        VARCHAR(20, collation="Vietnamese_CI_AS"),
        nullable=False,
        server_default=text("('khach_hang')"),
    )
    trang_thai = Column(
        "TrangThai", BIT, nullable=False, server_default=text("((1))")
    )
    ngay_tao = Column(
        "NgayTao", DATETIME2, nullable=False, server_default=text("(sysdatetime())")
    )
    ngay_cap_nhat = Column(
        "NgayCapNhat",
```

- Dòng 27: Ánh xạ thuộc tính `so_dien_thoai` tới cột SQL `'SoDienThoai'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 30: Ánh xạ thuộc tính `vai_tro` tới cột SQL `'VaiTro'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False; server_default=text("('khach_hang')"). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 36: Ánh xạ thuộc tính `trang_thai` tới cột SQL `'TrangThai'`. Cờ hiện/ẩn ở danh mục hoặc trạng thái chuỗi ở đơn; đọc kiểu cụ thể trong khai báo. nullable=False; server_default=text('((1))'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 39: Ánh xạ thuộc tính `ngay_tao` tới cột SQL `'NgayTao'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False; server_default=text('(sysdatetime())'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 42: Ánh xạ thuộc tính `ngay_cap_nhat` tới cột SQL `'NgayCapNhat'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False; server_default=text('(sysdatetime())'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.

**app/models/nguoi_dung.py, dòng 44–56:**

```python
        DATETIME2,
        nullable=False,
        server_default=text("(sysdatetime())"),
    )

    dia_chi = relationship("DiaChi", back_populates="nguoi_dung")
    anh_tai_len = relationship("AnhTaiLen", back_populates="nguoi_dung")
    ban_thiet_ke = relationship("BanThietKe", back_populates="nguoi_dung")
    gio_hang = relationship("GioHang", back_populates="nguoi_dung")
    don_hang = relationship("DonHang", back_populates="nguoi_dung")
    lich_su_thay_doi_trang_thai = relationship(
        "LichSuTrangThaiDonHang", back_populates="nguoi_thay_doi"
    )
```

- Dòng 49: Thuộc tính `dia_chi` điều hướng ORM `relationship('DiaChi', back_populates='nguoi_dung')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.
  - `relationship`: Điều hướng giữa đối tượng ORM; không phải một cột mới trong SQL.
- Dòng 50: Thuộc tính `anh_tai_len` điều hướng ORM `relationship('AnhTaiLen', back_populates='nguoi_dung')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.
- Dòng 51: Thuộc tính `ban_thiet_ke` điều hướng ORM `relationship('BanThietKe', back_populates='nguoi_dung')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.
- Dòng 52: Thuộc tính `gio_hang` điều hướng ORM `relationship('GioHang', back_populates='nguoi_dung')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.
- Dòng 53: Thuộc tính `don_hang` điều hướng ORM `relationship('DonHang', back_populates='nguoi_dung')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.
- Dòng 54: Thuộc tính `lich_su_thay_doi_trang_thai` điều hướng ORM `relationship('LichSuTrangThaiDonHang', back_populates='nguoi_thay_doi')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.


**Hỏi đáp sau lớp:**

- Hỏi: Khai báo `NguoiDung` có tạo bảng ngay không?
  - Đáp: Không; đây là ánh xạ `dbo.NguoiDung`. main.py không gọi create_all và lượt học không chạy migration.
- Hỏi: ForeignKey khác relationship thế nào?
  - Đáp: ForeignKey mô tả cột tham chiếu; relationship cho điều hướng đối tượng. ondelete tại FK và cascade ORM không thay thế nhau.
- Hỏi: Xóa/sửa một Column sai có ảnh hưởng gì?
  - Đáp: Có thể truy vấn sai tên/kiểu hoặc không khớp ràng buộc database; chỉ sửa Python không tự thay schema SQL đã tồn tại.
Dòng 57–58: chỉ là khoảng trống phân tách trình bày.

### Lớp `DiaChi` — dòng 59–101

Kế thừa `Base`. Ánh xạ bảng `dbo.DiaChi`. Không có endpoint riêng; đối tượng được API/Services tạo/đọc qua Session.

| Dòng | Trường/thuộc tính | Kiểu/vai trò | Yêu cầu | Khai báo giá trị/ràng buộc đúng source |
| --- | --- | --- | --- | --- |
| 63 | `ma_dia_chi` | `ORM Column` | Theo Column/FK/relationship | `Column('MaDiaChi', Integer, primary_key=True, autoincrement=True)` |
| 64 | `ma_nguoi_dung` | `ORM Column` | Theo Column/FK/relationship | `Column('MaNguoiDung', Integer, ForeignKey('dbo.NguoiDung.MaNguoiDung', name='FK_DiaChi_NguoiDung', ondelete='CASCADE'), nullable=False)` |
| 74 | `ten_nguoi_nhan` | `ORM Column` | Theo Column/FK/relationship | `Column('TenNguoiNhan', NVARCHAR(150, collation='Vietnamese_CI_AS'), nullable=False)` |
| 77 | `so_dien_thoai` | `ORM Column` | Theo Column/FK/relationship | `Column('SoDienThoai', VARCHAR(20, collation='Vietnamese_CI_AS'), nullable=False)` |
| 80 | `dia_chi_chi_tiet` | `ORM Column` | Theo Column/FK/relationship | `Column('DiaChiChiTiet', NVARCHAR(255, collation='Vietnamese_CI_AS'), nullable=False)` |
| 85 | `phuong_xa` | `ORM Column` | Theo Column/FK/relationship | `Column('PhuongXa', NVARCHAR(100, collation='Vietnamese_CI_AS'), nullable=True)` |
| 88 | `quan_huyen` | `ORM Column` | Theo Column/FK/relationship | `Column('QuanHuyen', NVARCHAR(100, collation='Vietnamese_CI_AS'), nullable=True)` |
| 91 | `tinh_thanh` | `ORM Column` | Theo Column/FK/relationship | `Column('TinhThanh', NVARCHAR(100, collation='Vietnamese_CI_AS'), nullable=False)` |
| 94 | `la_dia_chi_mac_dinh` | `ORM Column` | Theo Column/FK/relationship | `Column('LaDiaChiMacDinh', BIT, nullable=False, server_default=text('((0))'))` |
| 97 | `ngay_tao` | `ORM Column` | Theo Column/FK/relationship | `Column('NgayTao', DATETIME2, nullable=False, server_default=text('(sysdatetime())'))` |
| 101 | `nguoi_dung` | `ORM relationship` | Theo Column/FK/relationship | `relationship('NguoiDung', back_populates='dia_chi')` |

Các khai báo được trích nguyên bên dưới. Với Schema, kiểu chứa None chỉ cho phép null; không tự cho bỏ trường nếu không có mặc định. Validator có thể từ chối null gửi tường minh. Với Model, nullable/server_default là SQL, không phải Field của Pydantic.

**Nơi lớp được dùng/import/kế thừa:**

- [app/models/__init__.py](55_KHOI_TAO_APP_MODELS.md) — source dòng 11 — import DiaChi.

**app/models/nguoi_dung.py, dòng 59–76:**

```python
class DiaChi(Base):
    __tablename__ = "DiaChi"
    __table_args__ = {"schema": "dbo"}

    ma_dia_chi = Column("MaDiaChi", Integer, primary_key=True, autoincrement=True)
    ma_nguoi_dung = Column(
        "MaNguoiDung",
        Integer,
        ForeignKey(
            "dbo.NguoiDung.MaNguoiDung",
            name="FK_DiaChi_NguoiDung",
            ondelete="CASCADE",
        ),
        nullable=False,
    )
    ten_nguoi_nhan = Column(
        "TenNguoiNhan", NVARCHAR(150, collation="Vietnamese_CI_AS"), nullable=False
    )
```

- Dòng 60: Đặt tên bảng SQL là `'DiaChi'`. Tên lớp Python không bắt buộc trùng tên SQL; khai báo không tự tạo bảng.
- Dòng 61: Khai báo schema dbo/ràng buộc bảng theo source. Unique chặn trùng, CHECK kiểm giá trị. Không suy DB thực tế đã đúng chỉ vì Model có khai báo.
- Dòng 63: Ánh xạ thuộc tính `ma_dia_chi` tới cột SQL `'MaDiaChi'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. primary_key=True; autoincrement=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 64: Ánh xạ thuộc tính `ma_nguoi_dung` tới cột SQL `'MaNguoiDung'`. Mã tài khoản/chủ sở hữu; ở API bảo vệ thường lấy từ người dùng đã xác thực. nullable=False. Khóa ngoại: `ForeignKey('dbo.NguoiDung.MaNguoiDung', name='FK_DiaChi_NguoiDung', ondelete='CASCADE')`. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
  - `ForeignKey`: Khai báo liên kết cột tới bảng/cột đích; không thay relationship Python.
- Dòng 74: Ánh xạ thuộc tính `ten_nguoi_nhan` tới cột SQL `'TenNguoiNhan'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.

**app/models/nguoi_dung.py, dòng 77–94:**

```python
    so_dien_thoai = Column(
        "SoDienThoai", VARCHAR(20, collation="Vietnamese_CI_AS"), nullable=False
    )
    dia_chi_chi_tiet = Column(
        "DiaChiChiTiet",
        NVARCHAR(255, collation="Vietnamese_CI_AS"),
        nullable=False,
    )
    phuong_xa = Column(
        "PhuongXa", NVARCHAR(100, collation="Vietnamese_CI_AS"), nullable=True
    )
    quan_huyen = Column(
        "QuanHuyen", NVARCHAR(100, collation="Vietnamese_CI_AS"), nullable=True
    )
    tinh_thanh = Column(
        "TinhThanh", NVARCHAR(100, collation="Vietnamese_CI_AS"), nullable=False
    )
    la_dia_chi_mac_dinh = Column(
```

- Dòng 77: Ánh xạ thuộc tính `so_dien_thoai` tới cột SQL `'SoDienThoai'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 80: Ánh xạ thuộc tính `dia_chi_chi_tiet` tới cột SQL `'DiaChiChiTiet'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 85: Ánh xạ thuộc tính `phuong_xa` tới cột SQL `'PhuongXa'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 88: Ánh xạ thuộc tính `quan_huyen` tới cột SQL `'QuanHuyen'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 91: Ánh xạ thuộc tính `tinh_thanh` tới cột SQL `'TinhThanh'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 94: Ánh xạ thuộc tính `la_dia_chi_mac_dinh` tới cột SQL `'LaDiaChiMacDinh'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False; server_default=text('((0))'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.

**app/models/nguoi_dung.py, dòng 95–101:**

```python
        "LaDiaChiMacDinh", BIT, nullable=False, server_default=text("((0))")
    )
    ngay_tao = Column(
        "NgayTao", DATETIME2, nullable=False, server_default=text("(sysdatetime())")
    )

    nguoi_dung = relationship("NguoiDung", back_populates="dia_chi")
```

- Dòng 97: Ánh xạ thuộc tính `ngay_tao` tới cột SQL `'NgayTao'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False; server_default=text('(sysdatetime())'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 101: Thuộc tính `nguoi_dung` điều hướng ORM `relationship('NguoiDung', back_populates='dia_chi')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.


**Hỏi đáp sau lớp:**

- Hỏi: Khai báo `DiaChi` có tạo bảng ngay không?
  - Đáp: Không; đây là ánh xạ `dbo.DiaChi`. main.py không gọi create_all và lượt học không chạy migration.
- Hỏi: ForeignKey khác relationship thế nào?
  - Đáp: ForeignKey mô tả cột tham chiếu; relationship cho điều hướng đối tượng. ondelete tại FK và cascade ORM không thay thế nhau.
- Hỏi: Xóa/sửa một Column sai có ảnh hưởng gì?
  - Đáp: Có thể truy vấn sai tên/kiểu hoặc không khớp ràng buộc database; chỉ sửa Python không tự thay schema SQL đã tồn tại.
Dòng 102–103: chỉ là khoảng trống phân tách trình bày.

### Lớp `AnhTaiLen` — dòng 104–141

Kế thừa `Base`. Ánh xạ bảng `dbo.AnhTaiLen`. Không có endpoint riêng; đối tượng được API/Services tạo/đọc qua Session.

| Dòng | Trường/thuộc tính | Kiểu/vai trò | Yêu cầu | Khai báo giá trị/ràng buộc đúng source |
| --- | --- | --- | --- | --- |
| 108 | `ma_anh_tai_len` | `ORM Column` | Theo Column/FK/relationship | `Column('MaAnhTaiLen', Integer, primary_key=True, autoincrement=True)` |
| 111 | `ma_nguoi_dung` | `ORM Column` | Theo Column/FK/relationship | `Column('MaNguoiDung', Integer, ForeignKey('dbo.NguoiDung.MaNguoiDung', name='FK_AnhTaiLen_NguoiDung', ondelete='CASCADE'), nullable=False)` |
| 121 | `ten_tep` | `ORM Column` | Theo Column/FK/relationship | `Column('TenTep', NVARCHAR(255, collation='Vietnamese_CI_AS'), nullable=False)` |
| 124 | `duong_dan_tep` | `ORM Column` | Theo Column/FK/relationship | `Column('DuongDanTep', NVARCHAR(500, collation='Vietnamese_CI_AS'), nullable=False)` |
| 127 | `loai_tep` | `ORM Column` | Theo Column/FK/relationship | `Column('LoaiTep', VARCHAR(50, collation='Vietnamese_CI_AS'), nullable=True)` |
| 130 | `kich_thuoc_tep` | `ORM Column` | Theo Column/FK/relationship | `Column('KichThuocTep', BigInteger, nullable=True)` |
| 131 | `ngay_tai_len` | `ORM Column` | Theo Column/FK/relationship | `Column('NgayTaiLen', DATETIME2, nullable=False, server_default=text('(sysdatetime())'))` |
| 138 | `nguoi_dung` | `ORM relationship` | Theo Column/FK/relationship | `relationship('NguoiDung', back_populates='anh_tai_len')` |
| 139 | `chi_tiet_ban_thiet_ke` | `ORM relationship` | Theo Column/FK/relationship | `relationship('ChiTietBanThietKe', back_populates='anh_tai_len')` |

Các khai báo được trích nguyên bên dưới. Với Schema, kiểu chứa None chỉ cho phép null; không tự cho bỏ trường nếu không có mặc định. Validator có thể từ chối null gửi tường minh. Với Model, nullable/server_default là SQL, không phải Field của Pydantic.

**Nơi lớp được dùng/import/kế thừa:**

- [app/api/anh_tai_len.py](14_API_ANH_TAI_LEN.md) — source dòng 12 — import AnhTaiLen.
- [app/api/anh_tai_len.py](14_API_ANH_TAI_LEN.md) — source dòng 22 — tham chiếu AnhTaiLen.
- [app/api/anh_tai_len.py](14_API_ANH_TAI_LEN.md) — source dòng 23 — tham chiếu AnhTaiLen.
- [app/api/anh_tai_len.py](14_API_ANH_TAI_LEN.md) — source dòng 24 — tham chiếu AnhTaiLen.
- [app/api/anh_tai_len.py](14_API_ANH_TAI_LEN.md) — source dòng 25 — tham chiếu AnhTaiLen.
- [app/api/anh_tai_len.py](14_API_ANH_TAI_LEN.md) — source dòng 48 — gọi AnhTaiLen.
- [app/api/anh_tai_len.py](14_API_ANH_TAI_LEN.md) — source dòng 48 — tham chiếu AnhTaiLen.
- [app/api/anh_tai_len.py](14_API_ANH_TAI_LEN.md) — source dòng 73 — tham chiếu AnhTaiLen.
- [app/api/anh_tai_len.py](14_API_ANH_TAI_LEN.md) — source dòng 74 — tham chiếu AnhTaiLen.
- [app/api/anh_tai_len.py](14_API_ANH_TAI_LEN.md) — source dòng 75 — tham chiếu AnhTaiLen.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 11 — import AnhTaiLen.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 325 — tham chiếu AnhTaiLen.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 326 — tham chiếu AnhTaiLen.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 327 — tham chiếu AnhTaiLen.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 392 — tham chiếu AnhTaiLen.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 393 — tham chiếu AnhTaiLen.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — source dòng 394 — tham chiếu AnhTaiLen.
- [app/models/__init__.py](55_KHOI_TAO_APP_MODELS.md) — source dòng 11 — import AnhTaiLen.
- [app/services/san_xuat.py](24_SERVICES_SAN_XUAT.md) — source dòng 16 — import AnhTaiLen.
- [app/services/san_xuat.py](24_SERVICES_SAN_XUAT.md) — source dòng 87 — tham chiếu AnhTaiLen.
- [app/services/san_xuat.py](24_SERVICES_SAN_XUAT.md) — source dòng 89 — tham chiếu AnhTaiLen.
- [app/services/san_xuat.py](24_SERVICES_SAN_XUAT.md) — source dòng 94 — tham chiếu AnhTaiLen.

**app/models/nguoi_dung.py, dòng 104–121:**

```python
class AnhTaiLen(Base):
    __tablename__ = "AnhTaiLen"
    __table_args__ = {"schema": "dbo"}

    ma_anh_tai_len = Column(
        "MaAnhTaiLen", Integer, primary_key=True, autoincrement=True
    )
    ma_nguoi_dung = Column(
        "MaNguoiDung",
        Integer,
        ForeignKey(
            "dbo.NguoiDung.MaNguoiDung",
            name="FK_AnhTaiLen_NguoiDung",
            ondelete="CASCADE",
        ),
        nullable=False,
    )
    ten_tep = Column(
```

- Dòng 105: Đặt tên bảng SQL là `'AnhTaiLen'`. Tên lớp Python không bắt buộc trùng tên SQL; khai báo không tự tạo bảng.
- Dòng 106: Khai báo schema dbo/ràng buộc bảng theo source. Unique chặn trùng, CHECK kiểm giá trị. Không suy DB thực tế đã đúng chỉ vì Model có khai báo.
- Dòng 108: Ánh xạ thuộc tính `ma_anh_tai_len` tới cột SQL `'MaAnhTaiLen'`. Mã ảnh của khách, khác ảnh nền sản phẩm. primary_key=True; autoincrement=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 111: Ánh xạ thuộc tính `ma_nguoi_dung` tới cột SQL `'MaNguoiDung'`. Mã tài khoản/chủ sở hữu; ở API bảo vệ thường lấy từ người dùng đã xác thực. nullable=False. Khóa ngoại: `ForeignKey('dbo.NguoiDung.MaNguoiDung', name='FK_AnhTaiLen_NguoiDung', ondelete='CASCADE')`. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 121: Ánh xạ thuộc tính `ten_tep` tới cột SQL `'TenTep'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.

**app/models/nguoi_dung.py, dòng 122–139:**

```python
        "TenTep", NVARCHAR(255, collation="Vietnamese_CI_AS"), nullable=False
    )
    duong_dan_tep = Column(
        "DuongDanTep", NVARCHAR(500, collation="Vietnamese_CI_AS"), nullable=False
    )
    loai_tep = Column(
        "LoaiTep", VARCHAR(50, collation="Vietnamese_CI_AS"), nullable=True
    )
    kich_thuoc_tep = Column("KichThuocTep", BigInteger, nullable=True)
    ngay_tai_len = Column(
        "NgayTaiLen",
        DATETIME2,
        nullable=False,
        server_default=text("(sysdatetime())"),
    )

    nguoi_dung = relationship("NguoiDung", back_populates="anh_tai_len")
    chi_tiet_ban_thiet_ke = relationship(
```

- Dòng 124: Ánh xạ thuộc tính `duong_dan_tep` tới cột SQL `'DuongDanTep'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 127: Ánh xạ thuộc tính `loai_tep` tới cột SQL `'LoaiTep'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 130: Ánh xạ thuộc tính `kich_thuoc_tep` tới cột SQL `'KichThuocTep'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 131: Ánh xạ thuộc tính `ngay_tai_len` tới cột SQL `'NgayTaiLen'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False; server_default=text('(sysdatetime())'). server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 138: Thuộc tính `nguoi_dung` điều hướng ORM `relationship('NguoiDung', back_populates='anh_tai_len')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.
- Dòng 139: Thuộc tính `chi_tiet_ban_thiet_ke` điều hướng ORM `relationship('ChiTietBanThietKe', back_populates='anh_tai_len')`. back_populates chỉ tên thuộc tính đối ứng, không tạo cột; ondelete FK và cascade ORM là hai cơ chế khác nhau.

**app/models/nguoi_dung.py, dòng 140–141:**

```python
        "ChiTietBanThietKe", back_populates="anh_tai_len"
    )
```



**Hỏi đáp sau lớp:**

- Hỏi: Khai báo `AnhTaiLen` có tạo bảng ngay không?
  - Đáp: Không; đây là ánh xạ `dbo.AnhTaiLen`. main.py không gọi create_all và lượt học không chạy migration.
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

Một dòng của bảng `dbo.NguoiDung` được đọc bằng Session sẽ thành đối tượng `NguoiDung` theo ánh xạ cột ở bài. Khóa chính được dùng tìm bản ghi; relationship có thể dẫn tới đối tượng liên quan khi Session cho phép tải. Đây không phải dữ liệu DB thật.

Tạo đối tượng lớp trong bộ nhớ chưa INSERT; add/flush/commit thuộc hàm sử dụng. Gán sai tên cột/nullable/quan hệ có thể làm ORM không đọc/ghi được đúng cấu trúc DB.

## Năm câu vấn đáp cuối file

1. Chỉ vào `NguoiDung`: nhiệm vụ và nơi được gọi/import là gì? Nếu file không có hàm, vì sao cần nhận diện đúng điều đó?
2. Chọn một tham số/trường/biến trong đoạn source trên: dữ liệu đến từ đâu, kiểu gì, mặc định hay bắt buộc?
3. Chỉ một điều kiện/validator/constraint trong file: nó chặn điều gì, bỏ đi ảnh hưởng cụ thể thế nào? Nếu file không có, trách nhiệm đó nằm ở file nào liên quan?
4. File này có trực tiếp truy vấn/commit DB hoặc ghi file không? Chỉ đúng dòng; phân biệt khai báo Model/Schema và tác động thực tế.
5. Lần theo một lời gọi sang bài đích: đầu ra được bên gọi sử dụng ra sao, lỗi lan về đâu? Với gói trống, giải thích vì sao không có response nghiệp vụ.

## Tự kiểm trước khi bảo vệ

Đọc lại bảng tham số/thuộc tính và hỏi đáp ngay sau từng hàm/lớp. Không học thuộc tên rồi bỏ qua nhánh; cần chỉ được dòng điều kiện, return và nơi chốt giao dịch cụ thể.

Tài liệu phân tích tĩnh từ source; không xác nhận đã chạy API, xử lý ảnh, kiểm DB hoặc tình huống đồng thời. Không đọc .env hoặc đưa token/hash người thật vào bài. Chưa có bằng chứng runtime không được nói là đã kiểm thử thành công.
