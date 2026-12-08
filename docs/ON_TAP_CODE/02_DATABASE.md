# 02 — Đọc trực tiếp app/db/database.py

Ngày đối chiếu: **09/12/2026** — Asia/Saigon. Source [app/db/database.py](../../app/db/database.py), **71 dòng**. [Lộ trình](00_LO_TRINH.md).

## Nhiệm vụ và điều cần hiểu

Kết nối, Engine, Session, Base và hàm cung cấp phiên.

- Đọc code cấu hình chứ không mở .env. DB_SERVER/DB_NAME/DB_DRIVER trong file là giá trị dự phòng; không khẳng định đó là cấu hình thật đang chạy.
- Trusted_Connection=yes dùng tài khoản Windows của tiến trình; TrustServerCertificate=yes chấp nhận chứng chỉ máy chủ, không phải cơ chế đăng nhập. quote_plus escape URL chứ không mã hóa bí mật.
- SessionLocal là nhà máy; phien_csdl là một phiên. autocommit=False yêu cầu chốt giao dịch rõ ràng; autoflush=False không tự flush trước các truy vấn thông thường. commit vẫn flush thay đổi cần thiết.
- yield tạm đưa Session cho FastAPI; finally đóng sau sử dụng/khi lỗi. close không phải lệnh commit thành công. get_db là bí danh hàm, không gọi hàm tại phép gán.

Code trích nguyên văn theo từng khoảng dòng, tối đa 18 dòng mỗi khối. Một khối có thể là đoạn giữa hàm/câu lệnh nhiều dòng, không phải chương trình độc lập để copy chạy. Các đoạn lặp dùng cùng mục cú pháp; không bỏ qua nhánh có nghiệp vụ riêng. Số dòng là mốc source lúc xuất.

## Import và liên kết file

| Dòng | Import | Vai trò | Liên kết bài đích |
| --- | --- | --- | --- |
| 1 | `import os` | Import `os`. os: đọc biến môi trường/cấu hình. Chỉ đọc tên cấu hình trong source, không đọc giá trị .env. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 2 | `from pathlib import Path` | Import `Path`. Path: ghép/chuẩn hóa và kiểm tra đường dẫn tệp, không phải URL API. Path: Nếu lấy từ fastapi: khai báo tham số đường dẫn; nếu lấy từ pathlib: xử lý đường dẫn tệp. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 3 | `from urllib.parse import quote_plus` | Import `quote_plus`. urllib.parse: phân tích URL, giải mã URL hoặc escape chuỗi kết nối; không tự gửi HTTP. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 5 | `from dotenv import load_dotenv` | Import `load_dotenv`. load_dotenv: ứng dụng nạp cấu hình từ .env khi chạy; tài liệu không mở hoặc thực thi bước đó. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 6 | `from sqlalchemy import create_engine` | Import `create_engine`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. create_engine: Tạo bộ quản lý kết nối; chưa đồng nghĩa đã SELECT hoặc tự tạo bảng. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 7 | `from sqlalchemy.orm import declarative_base, sessionmaker` | Import `declarative_base, sessionmaker`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. declarative_base: Tạo lớp Base để Model kế thừa; không tự CREATE TABLE. sessionmaker: Tạo nhà máy Session; SessionLocal() tạo phiên cụ thể. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |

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

**app/db/database.py, dòng 1–1:**

```python
import os
```

- Dòng 1: Import `os`. os: đọc biến môi trường/cấu hình. Chỉ đọc tên cấu hình trong source, không đọc giá trị .env.

**app/db/database.py, dòng 2–2:**

```python
from pathlib import Path
```

- Dòng 2: Import `Path`. Path: ghép/chuẩn hóa và kiểm tra đường dẫn tệp, không phải URL API. Path: Nếu lấy từ fastapi: khai báo tham số đường dẫn; nếu lấy từ pathlib: xử lý đường dẫn tệp.

**app/db/database.py, dòng 3–3:**

```python
from urllib.parse import quote_plus
```

- Dòng 3: Import `quote_plus`. urllib.parse: phân tích URL, giải mã URL hoặc escape chuỗi kết nối; không tự gửi HTTP.

Dòng 4–4: chỉ là khoảng trống phân tách trình bày.

**app/db/database.py, dòng 5–5:**

```python
from dotenv import load_dotenv
```

- Dòng 5: Import `load_dotenv`. load_dotenv: ứng dụng nạp cấu hình từ .env khi chạy; tài liệu không mở hoặc thực thi bước đó.

**app/db/database.py, dòng 6–6:**

```python
from sqlalchemy import create_engine
```

- Dòng 6: Import `create_engine`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. create_engine: Tạo bộ quản lý kết nối; chưa đồng nghĩa đã SELECT hoặc tự tạo bảng.

**app/db/database.py, dòng 7–7:**

```python
from sqlalchemy.orm import declarative_base, sessionmaker
```

- Dòng 7: Import `declarative_base, sessionmaker`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. declarative_base: Tạo lớp Base để Model kế thừa; không tự CREATE TABLE. sessionmaker: Tạo nhà máy Session; SessionLocal() tạo phiên cụ thể.

**app/db/database.py, dòng 8–10:**

```python


# Lấy đường dẫn tuyệt đối tới file .env nằm ở thư mục gốc của dự án.
```


**app/db/database.py, dòng 11–11:**

```python
ENV_FILE = Path(__file__).resolve().parents[2] / ".env"
```

- Dòng 11: Tính vế phải rồi gán cho `ENV_FILE`: `Path(__file__).resolve().parents[2] / '.env'`. 
  - `Path(__file__).resolve`: Chuẩn hóa đường dẫn để so phạm vi và tránh đi ra ngoài thư mục cho phép.

**app/db/database.py, dòng 12–13:**

```python

# Đọc các biến môi trường từ file .env.
```


**app/db/database.py, dòng 14–14:**

```python
load_dotenv(ENV_FILE)
```

- Dòng 14: Thực hiện `load_dotenv(ENV_FILE)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.

**app/db/database.py, dòng 15–18:**

```python


# Lấy thông tin kết nối SQL Server từ biến môi trường.
# Giá trị phía sau là giá trị mặc định nếu biến tương ứng không tồn tại.
```


**app/db/database.py, dòng 19–19:**

```python
DB_SERVER = os.getenv("DB_SERVER", r".\SQLEXPRESS")
```

- Dòng 19: Tính vế phải rồi gán cho `DB_SERVER`: `os.getenv('DB_SERVER', '.\\SQLEXPRESS')`. 
  - `os.getenv`: Lấy biến môi trường hoặc mặc định trong source; bài học không đọc giá trị bí mật thực tế.

**app/db/database.py, dòng 20–20:**

```python
DB_NAME = os.getenv("DB_NAME", "TshirtDesignOrdering")
```

- Dòng 20: Tính vế phải rồi gán cho `DB_NAME`: `os.getenv('DB_NAME', 'TshirtDesignOrdering')`. 

**app/db/database.py, dòng 21–21:**

```python
DB_DRIVER = os.getenv("DB_DRIVER", "ODBC Driver 18 for SQL Server")
```

- Dòng 21: Tính vế phải rồi gán cho `DB_DRIVER`: `os.getenv('DB_DRIVER', 'ODBC Driver 18 for SQL Server')`. 

**app/db/database.py, dòng 22–26:**

```python


# Tạo chuỗi kết nối ODBC:
# - Trusted_Connection=yes: sử dụng tài khoản Windows hiện tại.
# - TrustServerCertificate=yes: chấp nhận chứng chỉ của SQL Server cục bộ.
```


**app/db/database.py, dòng 27–33:**

```python
ODBC_CONNECTION_STRING = (
    f"DRIVER={{{DB_DRIVER}}};"
    f"SERVER={DB_SERVER};"
    f"DATABASE={DB_NAME};"
    "Trusted_Connection=yes;"
    "TrustServerCertificate=yes;"
)
```

- Dòng 27: Tính vế phải rồi gán cho `ODBC_CONNECTION_STRING`: `f'DRIVER={{{DB_DRIVER}}};SERVER={DB_SERVER};DATABASE={DB_NAME};Trusted_Connection=yes;TrustServerCertificate=yes;'`. 

**app/db/database.py, dòng 34–35:**

```python

# Mã hóa chuỗi ODBC để truyền an toàn vào URL của SQLAlchemy.
```


**app/db/database.py, dòng 36–39:**

```python
DATABASE_URL = (
    "mssql+pyodbc:///?odbc_connect="
    f"{quote_plus(ODBC_CONNECTION_STRING)}"
)
```

- Dòng 36: Tính vế phải rồi gán cho `DATABASE_URL`: `f'mssql+pyodbc:///?odbc_connect={quote_plus(ODBC_CONNECTION_STRING)}'`. 

**app/db/database.py, dòng 40–42:**

```python

# Engine quản lý kết nối giữa SQLAlchemy và SQL Server.
# pool_pre_ping=True kiểm tra kết nối trước khi tái sử dụng từ connection pool.
```


**app/db/database.py, dòng 43–43:**

```python
engine = create_engine(DATABASE_URL, pool_pre_ping=True)
```

- Dòng 43: Tính vế phải rồi gán cho `engine`: `create_engine(DATABASE_URL, pool_pre_ping=True)`. 

**app/db/database.py, dòng 44–46:**

```python

# Nhà máy tạo phiên làm việc với cơ sở dữ liệu.
# Mỗi request API sẽ sử dụng một phiên riêng.
```


**app/db/database.py, dòng 47–51:**

```python
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
)
```

- Dòng 47: Tính vế phải rồi gán cho `SessionLocal`: `sessionmaker(autocommit=False, autoflush=False, bind=engine)`. 

**app/db/database.py, dòng 52–54:**

```python

# Lớp cơ sở để các SQLAlchemy Model trong app/models kế thừa.
# Dòng này chỉ tạo Base trong Python, không tự tạo bảng trong SQL Server.
```


**app/db/database.py, dòng 55–55:**

```python
Base = declarative_base()
```

- Dòng 55: Tính vế phải rồi gán cho `Base`: `declarative_base()`. 

Dòng 56–57: chỉ là khoảng trống phân tách trình bày.

### Hàm `lay_phien_csdl` — dòng 58–67

**Nhiệm vụ theo source:** Cung cấp một phiên CSDL và đóng phiên sau khi xử lý request.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- Không ghi annotation trả về; giá trị thực tế được xác định ở từng return/yield, không đồng nghĩa luôn trả None.

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| Không có | — | — | Hàm không nhận tham số. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- Không xác định lời gọi đích nội bộ khác từ các tên import/tên gọi tường minh; lời gọi thư viện/động được đọc ngay trong khối source.

**Ai gọi/đăng ký tên này?**

- [app/api/admin.py](21_API_ADMIN.md) — import ở dòng 13; tham chiếu ở dòng 39, 86, 115, 153, 170, 187, 205, 236; dependency ở dòng 39, 86, 115, 153, 170, 187, 205, 236.
- [app/api/anh_tai_len.py](14_API_ANH_TAI_LEN.md) — import ở dòng 11; tham chiếu ở dòng 36, 71, 82, 96; dependency ở dòng 36, 71, 82, 96.
- [app/api/auth.py](06_API_AUTH.md) — import ở dòng 16; tham chiếu ở dòng 36, 72, 101; dependency ở dòng 36, 72, 101.
- [app/api/bien_the_san_pham.py](10_API_BIEN_THE.md) — import ở dòng 9; tham chiếu ở dòng 28, 42, 81, 160, 181; dependency ở dòng 28, 42, 81, 160, 181.
- [app/api/don_hang.py](18_API_DON_HANG.md) — import ở dòng 7; tham chiếu ở dòng 28, 40, 48, 59, 73, 84, 94, 107, 117, 127, 137; dependency ở dòng 28, 40, 48, 59, 73, 84, 94, 107, 117, 127, 137.
- [app/api/gio_hang.py](15_API_GIO_HANG.md) — import ở dòng 7; tham chiếu ở dòng 24, 33, 45, 57, 72; dependency ở dòng 24, 33, 45, 57, 72.
- [app/api/health.py](28_API_HEALTH.md) — import ở dòng 6; tham chiếu ở dòng 14; dependency ở dòng 14.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — import ở dòng 12; tham chiếu ở dòng 105, 190, 238, 278, 332; dependency ở dòng 105, 190, 238, 278, 332.
- [app/api/kich_thuoc.py](08_API_KICH_THUOC.md) — import ở dòng 11; tham chiếu ở dòng 26, 49, 71, 124, 179; dependency ở dòng 26, 49, 71, 124, 179.
- [app/api/kiem_tra_model.py](29_API_KIEM_TRA_MODEL.md) — import ở dòng 6; tham chiếu ở dòng 15; dependency ở dòng 15.
- [app/api/loai_ao.py](03_API_LOAI_AO.md) — import ở dòng 11; tham chiếu ở dòng 26, 49, 71, 121, 171; dependency ở dòng 26, 49, 71, 121, 171.
- [app/api/mau_sac.py](07_API_MAU_SAC.md) — import ở dòng 11; tham chiếu ở dòng 26, 49, 71, 117, 167; dependency ở dòng 26, 49, 71, 117, 167.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — import ở dòng 11; tham chiếu ở dòng 59, 87, 101, 119, 135, 162, 186, 219, 245, 280, 334; dependency ở dòng 59, 87, 101, 119, 135, 162, 186, 219, 245, 280, 334.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — import ở dòng 10; tham chiếu ở dòng 38, 66, 87, 131, 172, 184, 230, 275, 366; dependency ở dòng 38, 66, 87, 131, 172, 184, 230, 275, 366.
- [app/api/thong_ke.py](22_API_THONG_KE.md) — import ở dòng 11; tham chiếu ở dòng 34, 71, 94; dependency ở dòng 34, 71, 94.
- [app/api/vung_thiet_ke.py](12_API_VUNG_THIET_KE.md) — import ở dòng 9; tham chiếu ở dòng 21, 58, 107, 154; dependency ở dòng 21, 58, 107, 154.

**Model/bảng xuất hiện trực tiếp trong hàm:** Không có tên Model bảng được dùng trực tiếp. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

**app/db/database.py, dòng 58–67:**

```python
def lay_phien_csdl():
    """Cung cấp một phiên CSDL và đóng phiên sau khi xử lý request."""
    # Mở phiên làm việc mới cho request hiện tại.
    phien_csdl = SessionLocal()
    try:
        # FastAPI nhận phiên này thông qua Depends(lay_phien_csdl).
        yield phien_csdl
    finally:
        # Luôn đóng phiên, kể cả khi quá trình xử lý request xảy ra lỗi.
        phien_csdl.close()
```

- Dòng 59: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 61: Tính vế phải rồi gán cho `phien_csdl`: `SessionLocal()`. 
- Dòng 62: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 64: yield đưa `phien_csdl` tạm cho bên dùng rồi tạm dừng; FastAPI tiếp tục phần dọn sau request. Khác return kết thúc hoàn toàn hàm.
- Dòng 67: Thực hiện `phien_csdl.close()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.close`: Đóng tài nguyên phiên/file sau sử dụng. Đóng Session không thay commit nghiệp vụ thành công.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: Không có return giá trị rõ ràng; nếu có yield thì bên dùng nhận giá trị qua generator, nếu đi hết thân bình thường thì trả None.
**app/db/database.py, dòng 68–70:**

```python


# Giữ tên get_db để các phần code cũ vẫn có thể sử dụng nếu cần.
```


**app/db/database.py, dòng 71–71:**

```python
get_db = lay_phien_csdl
```

- Dòng 71: Tính vế phải rồi gán cho `get_db`: `lay_phien_csdl`. 

## Sơ đồ lần theo source

```mermaid
flowchart TD
    A[Cấu hình từ môi trường khi ứng dụng chạy] --> B[Engine]
    B --> C[SessionLocal]
    C --> D[lay_phien_csdl yield Session]
    D --> E[API / Services dùng cùng phiên]
    E --> F[finally close]
```

Sơ đồ chỉ minh họa đường liên kết; thứ tự kiểm tra/nhánh lỗi cụ thể phải đọc theo khối source. Không giả định mọi dependency chạy sau kiểm body hoặc mọi hàm đều truy cập database.

## Ví dụ đọc luồng, không thực thi

**Đầu vào/tình huống:** Một request cần Session; FastAPI gọi lay_phien_csdl().

**Kết quả theo nhánh source:** Hàm yield một phiên cho request, sau đó finally đóng phiên. Không có JSON response hoặc bảng mặc định.

**Điểm cần giải thích:** Nếu bỏ finally, đường xử lý lỗi có thể giữ tài nguyên/khóa lâu; close không thay cho commit.

Các mã/giá/lượng ví dụ chỉ minh họa khi có ghi giả định, không phải dữ liệu thật vừa đọc. Không có request được gửi trong lượt viết bài.

## Năm câu vấn đáp cuối file

1. Chỉ vào `lay_phien_csdl`: nhiệm vụ và nơi được gọi/import là gì? Nếu file không có hàm, vì sao cần nhận diện đúng điều đó?
2. Chọn một tham số/trường/biến trong đoạn source trên: dữ liệu đến từ đâu, kiểu gì, mặc định hay bắt buộc?
3. Chỉ một điều kiện/validator/constraint trong file: nó chặn điều gì, bỏ đi ảnh hưởng cụ thể thế nào? Nếu file không có, trách nhiệm đó nằm ở file nào liên quan?
4. File này có trực tiếp truy vấn/commit DB hoặc ghi file không? Chỉ đúng dòng; phân biệt khai báo Model/Schema và tác động thực tế.
5. Lần theo một lời gọi sang bài đích: đầu ra được bên gọi sử dụng ra sao, lỗi lan về đâu? Với gói trống, giải thích vì sao không có response nghiệp vụ.

## Tự kiểm trước khi bảo vệ

Đọc lại bảng tham số/thuộc tính và hỏi đáp ngay sau từng hàm/lớp. Không học thuộc tên rồi bỏ qua nhánh; cần chỉ được dòng điều kiện, return và nơi chốt giao dịch cụ thể.

Tài liệu phân tích tĩnh từ source; không xác nhận đã chạy API, xử lý ảnh, kiểm DB hoặc tình huống đồng thời. Không đọc .env hoặc đưa token/hash người thật vào bài. Chưa có bằng chứng runtime không được nói là đã kiểm thử thành công.
