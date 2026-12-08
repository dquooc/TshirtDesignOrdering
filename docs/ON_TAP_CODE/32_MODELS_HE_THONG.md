# 32 — Đọc trực tiếp app/models/he_thong.py

Ngày đối chiếu: **09/12/2026** — Asia/Saigon. Source [app/models/he_thong.py](../../app/models/he_thong.py), **22 dòng**. [Lộ trình](00_LO_TRINH.md).

## Nhiệm vụ và điều cần hiểu

Từng lớp, cột, khóa, quan hệ và ràng buộc trong file.

- Mỗi lớp trong file ánh xạ một bảng; Column/ForeignKey/relationship/constraint là cấu trúc Model, không phải endpoint hoặc câu lệnh chạy migration.
- Đơn giá/tiền lịch sử nằm trong Model đơn/chi tiết, GiaBan hiện tại ở biến thể. Lớp ThanhToan/VanChuyen tồn tại không chứng minh đã tích hợp cổng thu tiền/đơn vị giao hàng.
- Chỉ đối chiếu source Model trong lượt này, không truy vấn metadata hoặc dữ liệu SQL Server để khẳng định database thật đang khớp hoàn toàn.

Code trích nguyên văn theo từng khoảng dòng, tối đa 18 dòng mỗi khối. Một khối có thể là đoạn giữa hàm/câu lệnh nhiều dòng, không phải chương trình độc lập để copy chạy. Các đoạn lặp dùng cùng mục cú pháp; không bỏ qua nhánh có nghiệp vụ riêng. Số dòng là mốc source lúc xuất.

## Import và liên kết file

| Dòng | Import | Vai trò | Liên kết bài đích |
| --- | --- | --- | --- |
| 1 | `from sqlalchemy import Column, Integer, UniqueConstraint` | Import `Column, Integer, UniqueConstraint`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. Column: Khai báo cột ORM: tên Python có thể khác tên SQL; không tự ALTER bảng. Integer: Số nguyên SQL; API còn kiểm phạm vi INT32 ở các nơi tương ứng. UniqueConstraint: Ràng buộc không trùng cho một/nhiều cột, bảo vệ cả thao tác đồng thời. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 2 | `from sqlalchemy.dialects.mssql import NVARCHAR, VARBINARY` | Import `NVARCHAR, VARBINARY`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. NVARCHAR: Chuỗi Unicode SQL Server; giới hạn lưu trữ được kiểm theo UTF16 ở các Schema cần thiết. VARBINARY: Byte nhị phân, ở bảng sysdiagrams lưu dữ liệu sơ đồ. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 4 | `from app.db.database import Base` | Lấy `Base` từ module dự án `app.db.database`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [Base](02_DATABASE.md) |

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

**app/models/he_thong.py, dòng 1–1:**

```python
from sqlalchemy import Column, Integer, UniqueConstraint
```

- Dòng 1: Import `Column, Integer, UniqueConstraint`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. Column: Khai báo cột ORM: tên Python có thể khác tên SQL; không tự ALTER bảng. Integer: Số nguyên SQL; API còn kiểm phạm vi INT32 ở các nơi tương ứng. UniqueConstraint: Ràng buộc không trùng cho một/nhiều cột, bảo vệ cả thao tác đồng thời.

**app/models/he_thong.py, dòng 2–2:**

```python
from sqlalchemy.dialects.mssql import NVARCHAR, VARBINARY
```

- Dòng 2: Import `NVARCHAR, VARBINARY`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. NVARCHAR: Chuỗi Unicode SQL Server; giới hạn lưu trữ được kiểm theo UTF16 ở các Schema cần thiết. VARBINARY: Byte nhị phân, ở bảng sysdiagrams lưu dữ liệu sơ đồ.

Dòng 3–3: chỉ là khoảng trống phân tách trình bày.

**app/models/he_thong.py, dòng 4–4:**

```python
from app.db.database import Base
```

- Dòng 4: Lấy `Base` từ module dự án `app.db.database`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

Dòng 5–6: chỉ là khoảng trống phân tách trình bày.

### Lớp `SoDoHeThong` — dòng 7–22

Kế thừa `Base`. Ánh xạ bảng `dbo.sysdiagrams`. Không có endpoint riêng; đối tượng được API/Services tạo/đọc qua Session.

Docstring: Ánh xạ bảng sysdiagrams do SQL Server/SSMS quản lý.

| Dòng | Trường/thuộc tính | Kiểu/vai trò | Yêu cầu | Khai báo giá trị/ràng buộc đúng source |
| --- | --- | --- | --- | --- |
| 16 | `ten` | `ORM Column` | Theo Column/FK/relationship | `Column('name', NVARCHAR(128, collation='Vietnamese_CI_AS'), nullable=False)` |
| 19 | `ma_nguoi_so_huu` | `ORM Column` | Theo Column/FK/relationship | `Column('principal_id', Integer, nullable=False)` |
| 20 | `ma_so_do` | `ORM Column` | Theo Column/FK/relationship | `Column('diagram_id', Integer, primary_key=True, autoincrement=True)` |
| 21 | `phien_ban` | `ORM Column` | Theo Column/FK/relationship | `Column('version', Integer, nullable=True)` |
| 22 | `du_lieu` | `ORM Column` | Theo Column/FK/relationship | `Column('definition', VARBINARY(None), nullable=True)` |

Các khai báo được trích nguyên bên dưới. Với Schema, kiểu chứa None chỉ cho phép null; không tự cho bỏ trường nếu không có mặc định. Validator có thể từ chối null gửi tường minh. Với Model, nullable/server_default là SQL, không phải Field của Pydantic.

**Nơi lớp được dùng/import/kế thừa:**

- [app/models/__init__.py](55_KHOI_TAO_APP_MODELS.md) — source dòng 10 — import SoDoHeThong.

**app/models/he_thong.py, dòng 7–22:**

```python
class SoDoHeThong(Base):
    """Ánh xạ bảng sysdiagrams do SQL Server/SSMS quản lý."""

    __tablename__ = "sysdiagrams"
    __table_args__ = (
        UniqueConstraint("principal_id", "name", name="UK_principal_name"),
        {"schema": "dbo"},
    )

    ten = Column(
        "name", NVARCHAR(128, collation="Vietnamese_CI_AS"), nullable=False
    )
    ma_nguoi_so_huu = Column("principal_id", Integer, nullable=False)
    ma_so_do = Column("diagram_id", Integer, primary_key=True, autoincrement=True)
    phien_ban = Column("version", Integer, nullable=True)
    du_lieu = Column("definition", VARBINARY(None), nullable=True)
```

- Dòng 8: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 10: Đặt tên bảng SQL là `'sysdiagrams'`. Tên lớp Python không bắt buộc trùng tên SQL; khai báo không tự tạo bảng.
- Dòng 11: Khai báo schema dbo/ràng buộc bảng theo source. Unique chặn trùng, CHECK kiểm giá trị. Không suy DB thực tế đã đúng chỉ vì Model có khai báo.
  - `UniqueConstraint`: Ràng buộc không trùng cho một/nhiều cột, bảo vệ cả thao tác đồng thời.
- Dòng 16: Ánh xạ thuộc tính `ten` tới cột SQL `'name'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
  - `Column`: Khai báo cột ORM: tên Python có thể khác tên SQL; không tự ALTER bảng.
- Dòng 19: Ánh xạ thuộc tính `ma_nguoi_so_huu` tới cột SQL `'principal_id'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=False. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 20: Ánh xạ thuộc tính `ma_so_do` tới cột SQL `'diagram_id'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. primary_key=True; autoincrement=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 21: Ánh xạ thuộc tính `phien_ban` tới cột SQL `'version'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.
- Dòng 22: Ánh xạ thuộc tính `du_lieu` tới cột SQL `'definition'`. Kiểu và quy tắc lưu theo các đối số Column bên dưới. nullable=True. server_default là mặc định phía DB khi INSERT bỏ cột, không tự cập nhật ngày mỗi lần UPDATE.


**Hỏi đáp sau lớp:**

- Hỏi: Khai báo `SoDoHeThong` có tạo bảng ngay không?
  - Đáp: Không; đây là ánh xạ `dbo.sysdiagrams`. main.py không gọi create_all và lượt học không chạy migration.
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

Một dòng của bảng `dbo.sysdiagrams` được đọc bằng Session sẽ thành đối tượng `SoDoHeThong` theo ánh xạ cột ở bài. Khóa chính được dùng tìm bản ghi; relationship có thể dẫn tới đối tượng liên quan khi Session cho phép tải. Đây không phải dữ liệu DB thật.

Tạo đối tượng lớp trong bộ nhớ chưa INSERT; add/flush/commit thuộc hàm sử dụng. Gán sai tên cột/nullable/quan hệ có thể làm ORM không đọc/ghi được đúng cấu trúc DB.

## Năm câu vấn đáp cuối file

1. Chỉ vào `SoDoHeThong`: nhiệm vụ và nơi được gọi/import là gì? Nếu file không có hàm, vì sao cần nhận diện đúng điều đó?
2. Chọn một tham số/trường/biến trong đoạn source trên: dữ liệu đến từ đâu, kiểu gì, mặc định hay bắt buộc?
3. Chỉ một điều kiện/validator/constraint trong file: nó chặn điều gì, bỏ đi ảnh hưởng cụ thể thế nào? Nếu file không có, trách nhiệm đó nằm ở file nào liên quan?
4. File này có trực tiếp truy vấn/commit DB hoặc ghi file không? Chỉ đúng dòng; phân biệt khai báo Model/Schema và tác động thực tế.
5. Lần theo một lời gọi sang bài đích: đầu ra được bên gọi sử dụng ra sao, lỗi lan về đâu? Với gói trống, giải thích vì sao không có response nghiệp vụ.

## Tự kiểm trước khi bảo vệ

Đọc lại bảng tham số/thuộc tính và hỏi đáp ngay sau từng hàm/lớp. Không học thuộc tên rồi bỏ qua nhánh; cần chỉ được dòng điều kiện, return và nơi chốt giao dịch cụ thể.

Tài liệu phân tích tĩnh từ source; không xác nhận đã chạy API, xử lý ảnh, kiểm DB hoặc tình huống đồng thời. Không đọc .env hoặc đưa token/hash người thật vào bài. Chưa có bằng chứng runtime không được nói là đã kiểm thử thành công.
