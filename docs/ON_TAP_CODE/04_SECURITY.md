# 04 — Đọc trực tiếp app/core/security.py

Ngày đối chiếu: **09/12/2026** — Asia/Saigon. Source [app/core/security.py](../../app/core/security.py), **58 dòng**. [Lộ trình](00_LO_TRINH.md).

## Nhiệm vụ và điều cần hiểu

Băm/kiểm mật khẩu, tạo/đọc JWT, cấu hình từ biến môi trường.

- Hash là băm một chiều, không phải mã hóa để giải mã lại. verify kiểm mật khẩu theo chuỗi băm và thuật toán được hỗ trợ. Source gọi PasswordHash.recommended(), không tự cài thuật toán Argon2 bằng tay.
- Token chứa ma_nguoi_dung/vai_tro/exp; chữ ký chống sửa, payload không được giấu. exp tính theo UTC. algorithms=[JWT_ALGORITHM] giới hạn thuật toán chấp nhận.
- giai_ma_token để lỗi JWT lan ra; auth.py bắt InvalidTokenError và chuyển401. Các RuntimeError cấu hình chạy khi nạp module; không dùng được khóa rỗng hoặc thuật toán tùy ý.

Code trích nguyên văn theo từng khoảng dòng, tối đa 18 dòng mỗi khối. Một khối có thể là đoạn giữa hàm/câu lệnh nhiều dòng, không phải chương trình độc lập để copy chạy. Các đoạn lặp dùng cùng mục cú pháp; không bỏ qua nhánh có nghiệp vụ riêng. Số dòng là mốc source lúc xuất.

## Import và liên kết file

| Dòng | Import | Vai trò | Liên kết bài đích |
| --- | --- | --- | --- |
| 3 | `import os` | Import `os`. os: đọc biến môi trường/cấu hình. Chỉ đọc tên cấu hình trong source, không đọc giá trị .env. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 4 | `from datetime import datetime, timedelta, timezone` | Import `datetime, timedelta, timezone`. datetime/date/timedelta/timezone: thời gian, ngày, khoảng thời gian và UTC. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 5 | `from pathlib import Path` | Import `Path`. Path: ghép/chuẩn hóa và kiểm tra đường dẫn tệp, không phải URL API. Path: Nếu lấy từ fastapi: khai báo tham số đường dẫn; nếu lấy từ pathlib: xử lý đường dẫn tệp. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 7 | `import jwt` | Import `jwt`. PyJWT: ký/kiểm JWT và ngoại lệ token; chữ ký không phải mã hóa giấu nội dung. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 8 | `from dotenv import load_dotenv` | Import `load_dotenv`. load_dotenv: ứng dụng nạp cấu hình từ .env khi chạy; tài liệu không mở hoặc thực thi bước đó. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 9 | `from pwdlib import PasswordHash` | Import `PasswordHash`. pwdlib: băm/kiểm mật khẩu. Source dùng PasswordHash.recommended(), với cơ chế Argon2 của môi trường dự án. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 10 | `from pwdlib.exceptions import UnknownHashError` | Import `UnknownHashError`. pwdlib: băm/kiểm mật khẩu. Source dùng PasswordHash.recommended(), với cơ chế Argon2 của môi trường dự án. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |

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

**app/core/security.py, dòng 1–1:**

```python
"""Hash mat khau va xu ly JWT access token."""
```

- Dòng 1: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.

Dòng 2–2: chỉ là khoảng trống phân tách trình bày.

**app/core/security.py, dòng 3–3:**

```python
import os
```

- Dòng 3: Import `os`. os: đọc biến môi trường/cấu hình. Chỉ đọc tên cấu hình trong source, không đọc giá trị .env.

**app/core/security.py, dòng 4–4:**

```python
from datetime import datetime, timedelta, timezone
```

- Dòng 4: Import `datetime, timedelta, timezone`. datetime/date/timedelta/timezone: thời gian, ngày, khoảng thời gian và UTC.

**app/core/security.py, dòng 5–5:**

```python
from pathlib import Path
```

- Dòng 5: Import `Path`. Path: ghép/chuẩn hóa và kiểm tra đường dẫn tệp, không phải URL API. Path: Nếu lấy từ fastapi: khai báo tham số đường dẫn; nếu lấy từ pathlib: xử lý đường dẫn tệp.

Dòng 6–6: chỉ là khoảng trống phân tách trình bày.

**app/core/security.py, dòng 7–7:**

```python
import jwt
```

- Dòng 7: Import `jwt`. PyJWT: ký/kiểm JWT và ngoại lệ token; chữ ký không phải mã hóa giấu nội dung.

**app/core/security.py, dòng 8–8:**

```python
from dotenv import load_dotenv
```

- Dòng 8: Import `load_dotenv`. load_dotenv: ứng dụng nạp cấu hình từ .env khi chạy; tài liệu không mở hoặc thực thi bước đó.

**app/core/security.py, dòng 9–9:**

```python
from pwdlib import PasswordHash
```

- Dòng 9: Import `PasswordHash`. pwdlib: băm/kiểm mật khẩu. Source dùng PasswordHash.recommended(), với cơ chế Argon2 của môi trường dự án.

**app/core/security.py, dòng 10–10:**

```python
from pwdlib.exceptions import UnknownHashError
```

- Dòng 10: Import `UnknownHashError`. pwdlib: băm/kiểm mật khẩu. Source dùng PasswordHash.recommended(), với cơ chế Argon2 của môi trường dự án.

Dòng 11–12: chỉ là khoảng trống phân tách trình bày.

**app/core/security.py, dòng 13–13:**

```python
load_dotenv(Path(__file__).resolve().parents[2] / ".env")
```

- Dòng 13: Thực hiện `load_dotenv(Path(__file__).resolve().parents[2] / '.env')`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `Path(__file__).resolve`: Chuẩn hóa đường dẫn để so phạm vi và tránh đi ra ngoài thư mục cho phép.

Dòng 14–14: chỉ là khoảng trống phân tách trình bày.

**app/core/security.py, dòng 15–15:**

```python
JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY")
```

- Dòng 15: Tính vế phải rồi gán cho `JWT_SECRET_KEY`: `os.getenv('JWT_SECRET_KEY')`. 
  - `os.getenv`: Lấy biến môi trường hoặc mặc định trong source; bài học không đọc giá trị bí mật thực tế.

**app/core/security.py, dòng 16–16:**

```python
JWT_ALGORITHM = os.getenv("JWT_ALGORITHM", "HS256")
```

- Dòng 16: Tính vế phải rồi gán cho `JWT_ALGORITHM`: `os.getenv('JWT_ALGORITHM', 'HS256')`. 

**app/core/security.py, dòng 17–17:**

```python
JWT_ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("JWT_ACCESS_TOKEN_EXPIRE_MINUTES", "60"))
```

- Dòng 17: Tính vế phải rồi gán cho `JWT_ACCESS_TOKEN_EXPIRE_MINUTES`: `int(os.getenv('JWT_ACCESS_TOKEN_EXPIRE_MINUTES', '60'))`. 

Dòng 18–18: chỉ là khoảng trống phân tách trình bày.

**app/core/security.py, dòng 19–20:**

```python
if not JWT_SECRET_KEY:
    raise RuntimeError("Can cau hinh JWT_SECRET_KEY trong .env")
```

- Dòng 19: Kiểm điều kiện `not JWT_SECRET_KEY`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 20: Ném `RuntimeError('Can cau hinh JWT_SECRET_KEY trong .env')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.

**app/core/security.py, dòng 21–22:**

```python
if JWT_ALGORITHM != "HS256":
    raise RuntimeError("JWT_ALGORITHM phai la HS256")
```

- Dòng 21: Kiểm điều kiện `JWT_ALGORITHM != 'HS256'`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 22: Ném `RuntimeError('JWT_ALGORITHM phai la HS256')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.

**app/core/security.py, dòng 23–24:**

```python
if JWT_ACCESS_TOKEN_EXPIRE_MINUTES <= 0:
    raise RuntimeError("JWT_ACCESS_TOKEN_EXPIRE_MINUTES phai lon hon 0")
```

- Dòng 23: Kiểm điều kiện `JWT_ACCESS_TOKEN_EXPIRE_MINUTES <= 0`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 24: Ném `RuntimeError('JWT_ACCESS_TOKEN_EXPIRE_MINUTES phai lon hon 0')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.

Dòng 25–25: chỉ là khoảng trống phân tách trình bày.

**app/core/security.py, dòng 26–26:**

```python
password_hash = PasswordHash.recommended()
```

- Dòng 26: Tính vế phải rồi gán cho `password_hash`: `PasswordHash.recommended()`. 
  - `PasswordHash.recommended`: Tạo bộ băm theo cấu hình khuyến nghị thư viện; không tự triển khai hàm Argon2.

Dòng 27–28: chỉ là khoảng trống phân tách trình bày.

### Hàm `bam_mat_khau` — dòng 29–30

**Nhiệm vụ theo source:** Hàm phụ thực hiện các bước theo phần thân bên dưới; tên `bam_mat_khau` không tự tạo endpoint.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- **Chú thích trả về:** `str`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `mat_khau` | `str` | `Không có — bắt buộc khi gọi trực tiếp` | Đầu vào đăng ký/login là chuỗi gốc; cột NguoiDung lưu hash, response không có trường này. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- Không xác định lời gọi đích nội bộ khác từ các tên import/tên gọi tường minh; lời gọi thư viện/động được đọc ngay trong khối source.

**Ai gọi/đăng ký tên này?**

- [app/api/admin.py](21_API_ADMIN.md) — import ở dòng 12; gọi ở dòng 57; tham chiếu ở dòng 57.
- [app/api/auth.py](06_API_AUTH.md) — import ở dòng 10; gọi ở dòng 51; tham chiếu ở dòng 51.

**Model/bảng xuất hiện trực tiếp trong hàm:** Không có tên Model bảng được dùng trực tiếp. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

**app/core/security.py, dòng 29–30:**

```python
def bam_mat_khau(mat_khau: str) -> str:
    return password_hash.hash(mat_khau)
```

- Dòng 30: Kết thúc nhánh hiện tại và trả `password_hash.hash(mat_khau)`. 


**Hỏi đáp ngay sau hàm:**

- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 30 trả `password_hash.hash(mat_khau)`
Dòng 31–32: chỉ là khoảng trống phân tách trình bày.

### Hàm `kiem_tra_mat_khau` — dòng 33–37

**Nhiệm vụ theo source:** Hàm phụ thực hiện các bước theo phần thân bên dưới; tên `kiem_tra_mat_khau` không tự tạo endpoint.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- **Chú thích trả về:** `bool`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `mat_khau` | `str` | `Không có — bắt buộc khi gọi trực tiếp` | Đầu vào đăng ký/login là chuỗi gốc; cột NguoiDung lưu hash, response không có trường này. |
| `mat_khau_da_bam` | `str` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu do bên gọi truyền; đối chiếu bảng nơi gọi và biểu thức sử dụng bên dưới. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- Không xác định lời gọi đích nội bộ khác từ các tên import/tên gọi tường minh; lời gọi thư viện/động được đọc ngay trong khối source.

**Ai gọi/đăng ký tên này?**

- [app/api/auth.py](06_API_AUTH.md) — import ở dòng 10; gọi ở dòng 81; tham chiếu ở dòng 81.

**Model/bảng xuất hiện trực tiếp trong hàm:** Không có tên Model bảng được dùng trực tiếp. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

**app/core/security.py, dòng 33–37:**

```python
def kiem_tra_mat_khau(mat_khau: str, mat_khau_da_bam: str) -> bool:
    try:
        return password_hash.verify(mat_khau, mat_khau_da_bam)
    except UnknownHashError:
        return False
```

- Dòng 34: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 35: Kết thúc nhánh hiện tại và trả `password_hash.verify(mat_khau, mat_khau_da_bam)`. 
  - `password_hash.verify`: Theo đối tượng: Pillow.verify kiểm file ảnh; password_hash.verify kiểm mật khẩu so với hash. Xem đúng đối tượng trong code.
- Dòng 36: Bắt `UnknownHashError`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 37: Kết thúc nhánh hiện tại và trả `False`. 


**Hỏi đáp ngay sau hàm:**

- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 35 trả `password_hash.verify(mat_khau, mat_khau_da_bam)`; dòng 37 trả `False`
Dòng 38–39: chỉ là khoảng trống phân tách trình bày.

### Hàm `tao_access_token` — dòng 40–49

**Nhiệm vụ theo source:** Hàm phụ thực hiện các bước theo phần thân bên dưới; tên `tao_access_token` không tự tạo endpoint.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- **Chú thích trả về:** `str`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `ma_nguoi_dung` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Mã tài khoản/chủ sở hữu; ở API bảo vệ thường lấy từ người dùng đã xác thực. |
| `vai_tro` | `str` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu do bên gọi truyền; đối chiếu bảng nơi gọi và biểu thức sử dụng bên dưới. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- Không xác định lời gọi đích nội bộ khác từ các tên import/tên gọi tường minh; lời gọi thư viện/động được đọc ngay trong khối source.

**Ai gọi/đăng ký tên này?**

- [app/api/auth.py](06_API_AUTH.md) — import ở dòng 10; gọi ở dòng 92; tham chiếu ở dòng 92.

**Model/bảng xuất hiện trực tiếp trong hàm:** Không có tên Model bảng được dùng trực tiếp. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

**app/core/security.py, dòng 40–49:**

```python
def tao_access_token(ma_nguoi_dung: int, vai_tro: str) -> str:
    het_han = datetime.now(timezone.utc) + timedelta(
        minutes=JWT_ACCESS_TOKEN_EXPIRE_MINUTES
    )
    du_lieu = {
        "ma_nguoi_dung": ma_nguoi_dung,
        "vai_tro": vai_tro,
        "exp": het_han,
    }
    return jwt.encode(du_lieu, JWT_SECRET_KEY, algorithm=JWT_ALGORITHM)
```

- Dòng 41: Tính vế phải rồi gán cho `het_han`: `datetime.now(timezone.utc) + timedelta(minutes=JWT_ACCESS_TOKEN_EXPIRE_MINUTES)`. 
- Dòng 44: Tính vế phải rồi gán cho `du_lieu`: `{'ma_nguoi_dung': ma_nguoi_dung, 'vai_tro': vai_tro, 'exp': het_han}`. Tạo cấu trúc dữ liệu trong bộ nhớ; chưa ghi DB. 
- Dòng 49: Kết thúc nhánh hiện tại và trả `jwt.encode(du_lieu, JWT_SECRET_KEY, algorithm=JWT_ALGORITHM)`. 
  - `jwt.encode`: Chuyển str sang bytes theo encoding; UTF16-LE dùng kiểm đơn vị lưu NVARCHAR, không phải mã hóa bảo mật.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 49 trả `jwt.encode(du_lieu, JWT_SECRET_KEY, algorithm=JWT_ALGORITHM)`
Dòng 50–51: chỉ là khoảng trống phân tách trình bày.

### Hàm `giai_ma_token` — dòng 52–58

**Nhiệm vụ theo source:** Hàm phụ thực hiện các bước theo phần thân bên dưới; tên `giai_ma_token` không tự tạo endpoint.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- **Chú thích trả về:** `dict`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `token` | `str` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu do bên gọi truyền; đối chiếu bảng nơi gọi và biểu thức sử dụng bên dưới. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- Không xác định lời gọi đích nội bộ khác từ các tên import/tên gọi tường minh; lời gọi thư viện/động được đọc ngay trong khối source.

**Ai gọi/đăng ký tên này?**

- [app/api/auth.py](06_API_AUTH.md) — import ở dòng 10; gọi ở dòng 112; tham chiếu ở dòng 112.

**Model/bảng xuất hiện trực tiếp trong hàm:** Không có tên Model bảng được dùng trực tiếp. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

**app/core/security.py, dòng 52–58:**

```python
def giai_ma_token(token: str) -> dict:
    return jwt.decode(
        token,
        JWT_SECRET_KEY,
        algorithms=[JWT_ALGORITHM],
        options={"require": ["ma_nguoi_dung", "vai_tro", "exp"]},
    )
```

- Dòng 53: Kết thúc nhánh hiện tại và trả `jwt.decode(token, JWT_SECRET_KEY, algorithms=[JWT_ALGORITHM], options={'require': ['ma_nguoi_dung', 'vai_tro', 'exp']})`. 
  - `jwt.decode`: Chuyển byte sang str theo bảng mã; lỗi giải mã cần được xét tại nhánh except.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 53 trả `jwt.decode(token, JWT_SECRET_KEY, algorithms=[JWT_ALGORITHM], options={'require': ['ma_nguoi_dung', … (xem đầy đủ trong khối source)`
## Sơ đồ lần theo source

```mermaid
flowchart TD
    A[Nạp module security] --> B[Đọc cấu hình JWT và kiểm điều kiện]
    B --> C[Khởi tạo bộ băm pwdlib]
    D[Đăng ký hoặc tạo nhân viên] --> E[bam_mat_khau]
    E --> F[Chuỗi hash để lưu DB]
    G[Đăng nhập] --> H[kiem_tra_mat_khau]
    H --> I[True hoặc False]
    G --> J[tao_access_token]
    J --> K[Ký JWT có exp theo UTC]
    L[Kiểm request đã đăng nhập] --> M[giai_ma_token]
    M --> N[Payload đã kiểm chữ ký hoặc lỗi JWT]
```

Sơ đồ chỉ minh họa đường liên kết; thứ tự kiểm tra/nhánh lỗi cụ thể phải đọc theo khối source. Không giả định mọi dependency chạy sau kiểm body hoặc mọi hàm đều truy cập database.

## Ví dụ đọc luồng, không thực thi

**Đầu vào/tình huống:** Một mật khẩu do người dùng nhập được đưa vào bam_mat_khau; không đưa mật khẩu/token thật vào tài liệu.

**Kết quả theo nhánh source:** Trả chuỗi hash; cùng mật khẩu có thể có hash khác do salt. verify đúng trả True, sai trả False, UnknownHashError được chuyển False.

**Điểm cần giải thích:** Nếu lưu thẳng mật khẩu hoặc so sánh chuỗi hash bằng == thay verify thì làm sai cơ chế bảo mật.

Các mã/giá/lượng ví dụ chỉ minh họa khi có ghi giả định, không phải dữ liệu thật vừa đọc. Không có request được gửi trong lượt viết bài.

## Năm câu vấn đáp cuối file

1. Chỉ vào `bam_mat_khau`: nhiệm vụ và nơi được gọi/import là gì? Nếu file không có hàm, vì sao cần nhận diện đúng điều đó?
2. Chọn một tham số/trường/biến trong đoạn source trên: dữ liệu đến từ đâu, kiểu gì, mặc định hay bắt buộc?
3. Chỉ một điều kiện/validator/constraint trong file: nó chặn điều gì, bỏ đi ảnh hưởng cụ thể thế nào? Nếu file không có, trách nhiệm đó nằm ở file nào liên quan?
4. File này có trực tiếp truy vấn/commit DB hoặc ghi file không? Chỉ đúng dòng; phân biệt khai báo Model/Schema và tác động thực tế.
5. Lần theo một lời gọi sang bài đích: đầu ra được bên gọi sử dụng ra sao, lỗi lan về đâu? Với gói trống, giải thích vì sao không có response nghiệp vụ.

## Tự kiểm trước khi bảo vệ

Đọc lại bảng tham số/thuộc tính và hỏi đáp ngay sau từng hàm/lớp. Không học thuộc tên rồi bỏ qua nhánh; cần chỉ được dòng điều kiện, return và nơi chốt giao dịch cụ thể.

Tài liệu phân tích tĩnh từ source; không xác nhận đã chạy API, xử lý ảnh, kiểm DB hoặc tình huống đồng thời. Không đọc .env hoặc đưa token/hash người thật vào bài. Chưa có bằng chứng runtime không được nói là đã kiểm thử thành công.
