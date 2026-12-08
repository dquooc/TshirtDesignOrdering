# 24 — Đọc trực tiếp app/services/san_xuat.py

Ngày đối chiếu: **09/12/2026** — Asia/Saigon. Source [app/services/san_xuat.py](../../app/services/san_xuat.py), **132 dòng**. [Lộ trình](00_LO_TRINH.md).

## Nhiệm vụ và điều cần hiểu

Bảo toàn ảnh/nội dung/vùng và đọc dữ liệu sản xuất.

- giu_noi_dung_anh nhúng byte ảnh để lịch sử không phụ thuộc URL thay đổi, chỉ nhận data hoặc đường dẫn cục bộ trong uploads/app/static; không tự tải URL ngoài.
- SVG bị kiểm script/foreignObject/handler sự kiện/tài nguyên ngoài. Kiểm đường dẫn resolve giới hạn gốc. Đây không phải công cụ rasterize hoặc kiểm mọi lỗ hổng SVG.
- bao_toan_ban_thiet_ke ghi DuLieuSanXuat một lần; đã có thì kiểm và dùng lại, không ghi cấu hình mới vào lịch sử. Snapshot gồm các thành phần/vùng/ảnh, không tự commit.

Code trích nguyên văn theo từng khoảng dòng, tối đa 18 dòng mỗi khối. Một khối có thể là đoạn giữa hàm/câu lệnh nhiều dòng, không phải chương trình độc lập để copy chạy. Các đoạn lặp dùng cùng mục cú pháp; không bỏ qua nhánh có nghiệp vụ riêng. Số dòng là mốc source lúc xuất.

## Import và liên kết file

| Dòng | Import | Vai trò | Liên kết bài đích |
| --- | --- | --- | --- |
| 3 | `import base64` | Import `base64`. base64: đổi byte ảnh sang chuỗi để nhúng; không phải mã hóa bảo mật. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 4 | `import binascii` | Import `binascii`. binascii.Error: bắt lỗi khi giải mã dữ liệu nhúng không đúng định dạng. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 5 | `import mimetypes` | Import `mimetypes`. mimetypes: đoán MIME theo tên tệp; đây không phải kiểm toàn bộ nội dung ảnh. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 6 | `import re` | Import `re`. re: biểu thức chính quy để kiểm mẫu chuỗi và tài nguyên SVG. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 7 | `from pathlib import Path` | Import `Path`. Path: ghép/chuẩn hóa và kiểm tra đường dẫn tệp, không phải URL API. Path: Nếu lấy từ fastapi: khai báo tham số đường dẫn; nếu lấy từ pathlib: xử lý đường dẫn tệp. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 8 | `from urllib.parse import unquote, unquote_to_bytes, urlsplit` | Import `unquote, unquote_to_bytes, urlsplit`. urllib.parse: phân tích URL, giải mã URL hoặc escape chuỗi kết nối; không tự gửi HTTP. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 9 | `from xml.etree import ElementTree` | Import `ElementTree`. ElementTree: phân tích XML/SVG để kiểm thành phần và tài nguyên ngoài. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 11 | `from fastapi import HTTPException` | Import `HTTPException`. FastAPI: nhận HTTP, khai báo tham số, dependency, quyền và phản hồi; từng tên được giải thích bên dưới khi xuất hiện. HTTPException: Dừng luồng bằng lỗi HTTP với status_code/detail; không tự rollback. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 12 | `from pydantic import ValidationError` | Import `ValidationError`. Pydantic: khai báo/kiểm dữ liệu; BaseModel, Field, ConfigDict và validator không phải bảng database. ValidationError: Lỗi Pydantic khi validate thủ công; khác RequestValidationError của FastAPI. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 13 | `from sqlalchemy import select` | Import `select`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. select: Tạo truy vấn đọc; where/join/order_by bổ sung điều kiện. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 14 | `from sqlalchemy.orm import Session` | Import `Session`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. Session: Phiên SQLAlchemy được truyền xuyên luồng; đóng sau request, không mở phiên khác cho từng bước. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 16 | `from app.models import AnhTaiLen, BanThietKe, ChiTietBanThietKe, VungThietKe` | Lấy `AnhTaiLen, BanThietKe, ChiTietBanThietKe, VungThietKe` từ module dự án `app.models`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [AnhTaiLen](33_MODELS_NGUOI_DUNG.md), [BanThietKe](35_MODELS_THIET_KE.md), [ChiTietBanThietKe](35_MODELS_THIET_KE.md), [VungThietKe](34_MODELS_SAN_PHAM.md) |
| 17 | `from app.schemas.san_xuat import AnhSanXuat, DuLieuSanXuat` | Lấy `AnhSanXuat, DuLieuSanXuat` từ module dự án `app.schemas.san_xuat`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [AnhSanXuat](46_SCHEMAS_SAN_XUAT.md), [DuLieuSanXuat](46_SCHEMAS_SAN_XUAT.md) |
| 18 | `from app.schemas.thiet_ke import ThongTinChiTietBanThietKe` | Lấy `ThongTinChiTietBanThietKe` từ module dự án `app.schemas.thiet_ke`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [ThongTinChiTietBanThietKe](47_SCHEMAS_THIET_KE.md) |
| 19 | `from app.schemas.vung_thiet_ke import ThongTinVungThietKe` | Lấy `ThongTinVungThietKe` từ module dự án `app.schemas.vung_thiet_ke`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [ThongTinVungThietKe](50_SCHEMAS_VUNG_THIET_KE.md) |
| 20 | `from app.services.thiet_ke import dung_goc_nhin` | Lấy `dung_goc_nhin` từ module dự án `app.services.thiet_ke`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [dung_goc_nhin](23_SERVICES_THIET_KE.md) |
| 21 | `from app.services.vung_in import kiem_tra_phan_giao` | Lấy `kiem_tra_phan_giao` từ module dự án `app.services.vung_in`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [kiem_tra_phan_giao](25_SERVICES_VUNG_IN.md) |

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

**app/services/san_xuat.py, dòng 1–1:**

```python
"""Giữ nội dung ảnh và cấu hình vùng ngay trong dữ liệu sản xuất của bản thiết kế."""
```

- Dòng 1: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.

Dòng 2–2: chỉ là khoảng trống phân tách trình bày.

**app/services/san_xuat.py, dòng 3–3:**

```python
import base64
```

- Dòng 3: Import `base64`. base64: đổi byte ảnh sang chuỗi để nhúng; không phải mã hóa bảo mật.

**app/services/san_xuat.py, dòng 4–4:**

```python
import binascii
```

- Dòng 4: Import `binascii`. binascii.Error: bắt lỗi khi giải mã dữ liệu nhúng không đúng định dạng.

**app/services/san_xuat.py, dòng 5–5:**

```python
import mimetypes
```

- Dòng 5: Import `mimetypes`. mimetypes: đoán MIME theo tên tệp; đây không phải kiểm toàn bộ nội dung ảnh.

**app/services/san_xuat.py, dòng 6–6:**

```python
import re
```

- Dòng 6: Import `re`. re: biểu thức chính quy để kiểm mẫu chuỗi và tài nguyên SVG.

**app/services/san_xuat.py, dòng 7–7:**

```python
from pathlib import Path
```

- Dòng 7: Import `Path`. Path: ghép/chuẩn hóa và kiểm tra đường dẫn tệp, không phải URL API. Path: Nếu lấy từ fastapi: khai báo tham số đường dẫn; nếu lấy từ pathlib: xử lý đường dẫn tệp.

**app/services/san_xuat.py, dòng 8–8:**

```python
from urllib.parse import unquote, unquote_to_bytes, urlsplit
```

- Dòng 8: Import `unquote, unquote_to_bytes, urlsplit`. urllib.parse: phân tích URL, giải mã URL hoặc escape chuỗi kết nối; không tự gửi HTTP.

**app/services/san_xuat.py, dòng 9–9:**

```python
from xml.etree import ElementTree
```

- Dòng 9: Import `ElementTree`. ElementTree: phân tích XML/SVG để kiểm thành phần và tài nguyên ngoài.

Dòng 10–10: chỉ là khoảng trống phân tách trình bày.

**app/services/san_xuat.py, dòng 11–11:**

```python
from fastapi import HTTPException
```

- Dòng 11: Import `HTTPException`. FastAPI: nhận HTTP, khai báo tham số, dependency, quyền và phản hồi; từng tên được giải thích bên dưới khi xuất hiện. HTTPException: Dừng luồng bằng lỗi HTTP với status_code/detail; không tự rollback.

**app/services/san_xuat.py, dòng 12–12:**

```python
from pydantic import ValidationError
```

- Dòng 12: Import `ValidationError`. Pydantic: khai báo/kiểm dữ liệu; BaseModel, Field, ConfigDict và validator không phải bảng database. ValidationError: Lỗi Pydantic khi validate thủ công; khác RequestValidationError của FastAPI.

**app/services/san_xuat.py, dòng 13–13:**

```python
from sqlalchemy import select
```

- Dòng 13: Import `select`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. select: Tạo truy vấn đọc; where/join/order_by bổ sung điều kiện.

**app/services/san_xuat.py, dòng 14–14:**

```python
from sqlalchemy.orm import Session
```

- Dòng 14: Import `Session`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. Session: Phiên SQLAlchemy được truyền xuyên luồng; đóng sau request, không mở phiên khác cho từng bước.

Dòng 15–15: chỉ là khoảng trống phân tách trình bày.

**app/services/san_xuat.py, dòng 16–16:**

```python
from app.models import AnhTaiLen, BanThietKe, ChiTietBanThietKe, VungThietKe
```

- Dòng 16: Lấy `AnhTaiLen, BanThietKe, ChiTietBanThietKe, VungThietKe` từ module dự án `app.models`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/services/san_xuat.py, dòng 17–17:**

```python
from app.schemas.san_xuat import AnhSanXuat, DuLieuSanXuat
```

- Dòng 17: Lấy `AnhSanXuat, DuLieuSanXuat` từ module dự án `app.schemas.san_xuat`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/services/san_xuat.py, dòng 18–18:**

```python
from app.schemas.thiet_ke import ThongTinChiTietBanThietKe
```

- Dòng 18: Lấy `ThongTinChiTietBanThietKe` từ module dự án `app.schemas.thiet_ke`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/services/san_xuat.py, dòng 19–19:**

```python
from app.schemas.vung_thiet_ke import ThongTinVungThietKe
```

- Dòng 19: Lấy `ThongTinVungThietKe` từ module dự án `app.schemas.vung_thiet_ke`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/services/san_xuat.py, dòng 20–20:**

```python
from app.services.thiet_ke import dung_goc_nhin
```

- Dòng 20: Lấy `dung_goc_nhin` từ module dự án `app.services.thiet_ke`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/services/san_xuat.py, dòng 21–21:**

```python
from app.services.vung_in import kiem_tra_phan_giao
```

- Dòng 21: Lấy `kiem_tra_phan_giao` từ module dự án `app.services.vung_in`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

Dòng 22–23: chỉ là khoảng trống phân tách trình bày.

### Hàm `giu_noi_dung_anh` — dòng 24–66

**Nhiệm vụ theo source:** Nhúng nội dung ảnh để sản xuất không phụ thuộc đường dẫn có thể thay đổi.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- **Chú thích trả về:** `str | None`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `duong_dan` | `str \| None` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu do bên gọi truyền; đối chiếu bảng nơi gọi và biểu thức sử dụng bên dưới. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- Không xác định lời gọi đích nội bộ khác từ các tên import/tên gọi tường minh; lời gọi thư viện/động được đọc ngay trong khối source.

**Ai gọi/đăng ký tên này?**

- [app/services/san_xuat.py](24_SERVICES_SAN_XUAT.md) — gọi ở dòng 107, 115, 129.

**Model/bảng xuất hiện trực tiếp trong hàm:** Không có tên Model bảng được dùng trực tiếp. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 66 | `409` | `'Không thể bảo toàn ảnh sản xuất. Cần ảnh nhúng hoặc tệp cục bộ hợp lệ'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/services/san_xuat.py, dòng 24–41:**

```python
def giu_noi_dung_anh(duong_dan: str | None) -> str | None:
    """Nhúng nội dung ảnh để sản xuất không phụ thuộc đường dẫn có thể thay đổi."""
    if not duong_dan:
        return None
    try:
        if duong_dan.startswith("data:"):
            tieu_de, noi_dung = duong_dan.split(",", 1)
            loai_anh = tieu_de[5:].split(";", 1)[0].lower()
            du_lieu = base64.b64decode(noi_dung, validate=True) if ";base64" in tieu_de else unquote_to_bytes(noi_dung)
        else:
            dia_chi = urlsplit(duong_dan)
            if dia_chi.scheme or dia_chi.netloc or dia_chi.query or dia_chi.fragment:
                raise ValueError("Ảnh phải là dữ liệu nhúng hoặc tệp cục bộ")
            goc = Path(__file__).resolve().parents[2]
            duong_dan_cuc_bo = unquote(dia_chi.path).lstrip("/").replace("\\", "/")
            if duong_dan_cuc_bo.startswith("static/"):
                duong_dan_cuc_bo = "app/" + duong_dan_cuc_bo
            tep = (goc / duong_dan_cuc_bo).resolve()
```

- Dòng 25: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 26: Kiểm điều kiện `not duong_dan`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 27: Kết thúc nhánh hiện tại và trả `None`. 
- Dòng 28: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 29: Kiểm điều kiện `duong_dan.startswith('data:')`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 30: Tính vế phải rồi gán cho `(tieu_de, noi_dung)`: `duong_dan.split(',', 1)`. 
- Dòng 31: Tính vế phải rồi gán cho `loai_anh`: `tieu_de[5:].split(';', 1)[0].lower()`. 
- Dòng 32: Tính vế phải rồi gán cho `du_lieu`: `base64.b64decode(noi_dung, validate=True) if ';base64' in tieu_de else unquote_to_bytes(noi_dung)`. 
  - Điều kiện rút gọn: kiểm `';base64' in tieu_de`; đúng lấy `base64.b64decode(noi_dung, validate=True)`, sai lấy `unquote_to_bytes(noi_dung)`.
- Dòng 34: Tính vế phải rồi gán cho `dia_chi`: `urlsplit(duong_dan)`. 
- Dòng 35: Kiểm điều kiện `dia_chi.scheme or dia_chi.netloc or dia_chi.query or dia_chi.fragment`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 36: Ném `ValueError('Ảnh phải là dữ liệu nhúng hoặc tệp cục bộ')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 37: Tính vế phải rồi gán cho `goc`: `Path(__file__).resolve().parents[2]`. 
  - `Path(__file__).resolve`: Chuẩn hóa đường dẫn để so phạm vi và tránh đi ra ngoài thư mục cho phép.
- Dòng 38: Tính vế phải rồi gán cho `duong_dan_cuc_bo`: `unquote(dia_chi.path).lstrip('/').replace('\\', '/')`. 
- Dòng 39: Kiểm điều kiện `duong_dan_cuc_bo.startswith('static/')`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 40: Tính vế phải rồi gán cho `duong_dan_cuc_bo`: `'app/' + duong_dan_cuc_bo`. 
- Dòng 41: Tính vế phải rồi gán cho `tep`: `(goc / duong_dan_cuc_bo).resolve()`. 
  - `(goc / duong_dan_cuc_bo).resolve`: Chuẩn hóa đường dẫn để so phạm vi và tránh đi ra ngoài thư mục cho phép.

**app/services/san_xuat.py, dòng 42–59:**

```python
            if not any(tep.is_relative_to((goc / thu_muc).resolve()) for thu_muc in ("uploads", "app/static")):
                raise ValueError("Tệp nằm ngoài thư mục tài nguyên")
            loai_anh = mimetypes.guess_type(tep.name)[0] or ""
            du_lieu = tep.read_bytes()
        if not loai_anh.startswith("image/") or not du_lieu:
            raise ValueError("Tài nguyên không phải ảnh")
        if loai_anh == "image/svg+xml":
            van_ban = du_lieu.decode("utf-8-sig")
            if "<!DOCTYPE" in van_ban.upper() or "<!ENTITY" in van_ban.upper():
                raise ValueError("SVG có khai báo tài nguyên ngoài")
            if re.search(r"@import\b", van_ban, re.I):
                raise ValueError("SVG tải thêm kiểu hiển thị bên ngoài")
            goc_svg = ElementTree.fromstring(van_ban)
            for nut in goc_svg.iter():
                if nut.tag.rsplit("}", 1)[-1] in ("script", "foreignObject"):
                    raise ValueError("SVG có nội dung động")
                if any(ten.lower().startswith("on") for ten in nut.attrib):
                    raise ValueError("SVG có xử lý sự kiện")
```

- Dòng 42: Kiểm điều kiện `not any((tep.is_relative_to((goc / thu_muc).resolve()) for thu_muc in ('uploads', 'app/static')))`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 43: Ném `ValueError('Tệp nằm ngoài thư mục tài nguyên')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 44: Tính vế phải rồi gán cho `loai_anh`: `mimetypes.guess_type(tep.name)[0] or ''`. 
- Dòng 45: Tính vế phải rồi gán cho `du_lieu`: `tep.read_bytes()`. 
  - `tep.read_bytes`: Đọc byte file; không tự chứng minh đây là ảnh an toàn hoặc thuộc quyền người gọi.
- Dòng 46: Kiểm điều kiện `not loai_anh.startswith('image/') or not du_lieu`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 47: Ném `ValueError('Tài nguyên không phải ảnh')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 48: Kiểm điều kiện `loai_anh == 'image/svg+xml'`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 49: Tính vế phải rồi gán cho `van_ban`: `du_lieu.decode('utf-8-sig')`. 
  - `du_lieu.decode`: Chuyển byte sang str theo bảng mã; lỗi giải mã cần được xét tại nhánh except.
- Dòng 50: Kiểm điều kiện `'<!DOCTYPE' in van_ban.upper() or '<!ENTITY' in van_ban.upper()`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 51: Ném `ValueError('SVG có khai báo tài nguyên ngoài')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 52: Kiểm điều kiện `re.search('@import\\b', van_ban, re.I)`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 53: Ném `ValueError('SVG tải thêm kiểu hiển thị bên ngoài')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 54: Tính vế phải rồi gán cho `goc_svg`: `ElementTree.fromstring(van_ban)`. 
- Dòng 55: Duyệt `goc_svg.iter()`; mỗi lượt gán cho `nut`, rồi chạy thân. Tách nhiều biến từ tuple/cặp không phải nhiều request; break/continue/return trong thân quyết định khi nào dừng.
- Dòng 56: Kiểm điều kiện `nut.tag.rsplit('}', 1)[-1] in ('script', 'foreignObject')`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 57: Ném `ValueError('SVG có nội dung động')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 58: Kiểm điều kiện `any((ten.lower().startswith('on') for ten in nut.attrib))`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 59: Ném `ValueError('SVG có xử lý sự kiện')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.

**app/services/san_xuat.py, dòng 60–66:**

```python
                if any(ten.rsplit("}", 1)[-1] == "href" and not gia_tri.startswith("#") for ten, gia_tri in nut.attrib.items()):
                    raise ValueError("SVG tham chiếu tài nguyên khác")
            if any(not lien_ket.strip(" \"'").startswith("#") for lien_ket in re.findall(r"url\(([^)]*)\)", van_ban, re.I)):
                raise ValueError("SVG tham chiếu tài nguyên khác")
        return f"data:{loai_anh};base64," + base64.b64encode(du_lieu).decode("ascii")
    except (OSError, ValueError, binascii.Error, ElementTree.ParseError) as loi:
        raise HTTPException(status_code=409, detail="Không thể bảo toàn ảnh sản xuất. Cần ảnh nhúng hoặc tệp cục bộ hợp lệ") from loi
```

- Dòng 60: Kiểm điều kiện `any((ten.rsplit('}', 1)[-1] == 'href' and (not gia_tri.startswith('#')) for ten, gia_tri in nut.attrib.items()))`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 61: Ném `ValueError('SVG tham chiếu tài nguyên khác')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 62: Kiểm điều kiện `any((not lien_ket.strip(' "\'').startswith('#') for lien_ket in re.findall('url\\(([^)]*)\\)', van_ban, re.I)))`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 63: Ném `ValueError('SVG tham chiếu tài nguyên khác')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 64: Kết thúc nhánh hiện tại và trả `f'data:{loai_anh};base64,' + base64.b64encode(du_lieu).decode('ascii')`. 
  - `base64.b64encode(du_lieu).decode`: Chuyển byte sang str theo bảng mã; lỗi giải mã cần được xét tại nhánh except.
- Dòng 65: Bắt `(OSError, ValueError, binascii.Error, ElementTree.ParseError)` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 66: Ném `HTTPException(status_code=409, detail='Không thể bảo toàn ảnh sản xuất. Cần ảnh nhúng hoặc tệp cục bộ hợp lệ')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 26 `not duong_dan`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 27 trả `None`; dòng 64 trả `f'data:{loai_anh};base64,' + base64.b64encode(du_lieu).decode('ascii')`
Dòng 67–68: chỉ là khoảng trống phân tách trình bày.

### Hàm `doc_du_lieu_san_xuat` — dòng 69–78

**Nhiệm vụ theo source:** Kiểm tra định dạng trước khi dùng dữ liệu đã giữ.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- **Chú thích trả về:** `DuLieuSanXuat`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `ban_thiet_ke` | `BanThietKe` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu do bên gọi truyền; đối chiếu bảng nơi gọi và biểu thức sử dụng bên dưới. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- Không xác định lời gọi đích nội bộ khác từ các tên import/tên gọi tường minh; lời gọi thư viện/động được đọc ngay trong khối source.

**Ai gọi/đăng ký tên này?**

- [app/services/san_xuat.py](24_SERVICES_SAN_XUAT.md) — gọi ở dòng 84.
- [app/services/tinh_gia.py](17_SERVICES_TINH_GIA.md) — import ở dòng 17; gọi ở dòng 52; tham chiếu ở dòng 52.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.BanThietKe`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 78 | `409` | `'Dữ liệu sản xuất đã lưu không hợp lệ'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/services/san_xuat.py, dòng 69–78:**

```python
def doc_du_lieu_san_xuat(ban_thiet_ke: BanThietKe) -> DuLieuSanXuat:
    """Kiểm tra định dạng trước khi dùng dữ liệu đã giữ."""
    try:
        du_lieu = DuLieuSanXuat.model_validate_json(ban_thiet_ke.du_lieu_san_xuat)
        if (du_lieu.ma_ban_thiet_ke != ban_thiet_ke.ma_ban_thiet_ke
                or du_lieu.ma_san_pham != ban_thiet_ke.ma_san_pham):
            raise ValueError("Dữ liệu sản xuất sai bản thiết kế")
        return du_lieu
    except (ValidationError, ValueError) as loi:
        raise HTTPException(status_code=409, detail="Dữ liệu sản xuất đã lưu không hợp lệ") from loi
```

- Dòng 70: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 71: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 72: Tính vế phải rồi gán cho `du_lieu`: `DuLieuSanXuat.model_validate_json(ban_thiet_ke.du_lieu_san_xuat)`. 
  - `DuLieuSanXuat.model_validate_json`: Đọc JSON và kiểm Schema; không chỉ json.loads vì còn kiểm trường/kiểu/phiên bản.
- Dòng 73: Kiểm điều kiện `du_lieu.ma_ban_thiet_ke != ban_thiet_ke.ma_ban_thiet_ke or du_lieu.ma_san_pham != ban_thiet_ke.ma_san_pham`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 75: Ném `ValueError('Dữ liệu sản xuất sai bản thiết kế')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 76: Kết thúc nhánh hiện tại và trả `du_lieu`. 
- Dòng 77: Bắt `(ValidationError, ValueError)` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 78: Ném `HTTPException(status_code=409, detail='Dữ liệu sản xuất đã lưu không hợp lệ')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 73 `du_lieu.ma_ban_thiet_ke != ban_thiet_ke.ma_ban_thiet_ke or du_lieu.ma_san_pham != ban_thiet_ke.ma_san_pham`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 76 trả `du_lieu`
Dòng 79–80: chỉ là khoảng trống phân tách trình bày.

### Hàm `bao_toan_ban_thiet_ke` — dòng 81–132

**Nhiệm vụ theo source:** Ghi một lần, commit cùng đơn hàng. Bản đã giữ dùng lại đúng dữ liệu đó.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- **Chú thích trả về:** `None`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `phien_csdl` | `Session` | `Không có — bắt buộc khi gọi trực tiếp` | Session do bên gọi truyền, tiếp tục cùng giao dịch; không tự nhận từ khách. |
| `ban_thiet_ke` | `BanThietKe` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu do bên gọi truyền; đối chiếu bảng nơi gọi và biểu thức sử dụng bên dưới. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [doc_du_lieu_san_xuat](24_SERVICES_SAN_XUAT.md) — source dòng 69; xem thân hàm đó để theo tiếp tác động.
- [dung_goc_nhin](23_SERVICES_THIET_KE.md) — source dòng 21; xem thân hàm đó để theo tiếp tác động.
- [kiem_tra_phan_giao](25_SERVICES_VUNG_IN.md) — source dòng 73; xem thân hàm đó để theo tiếp tác động.
- [giu_noi_dung_anh](24_SERVICES_SAN_XUAT.md) — source dòng 24; xem thân hàm đó để theo tiếp tác động.
- [AnhSanXuat](46_SCHEMAS_SAN_XUAT.md) — source dòng 11; xem thân hàm đó để theo tiếp tác động.
- [DuLieuSanXuat](46_SCHEMAS_SAN_XUAT.md) — source dòng 17; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — import ở dòng 35; gọi ở dòng 132; tham chiếu ở dòng 132.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.AnhTaiLen`, `dbo.BanThietKe`, `dbo.ChiTietBanThietKe`, `dbo.VungThietKe`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 101 | `409` | `'Thiết kế có vùng in chưa hợp lệ để sản xuất'` |
| 103 | `409` | `'Vùng in không khớp góc nhìn để sản xuất'` |
| 110 | `409` | `'Thiết kế thiếu ảnh sản xuất'` |
| 113 | `409` | `'Ảnh không thuộc chủ bản thiết kế'` |
| 117 | `409` | `'Ảnh sản xuất không có nội dung'` |
| 123 | `409` | `'Thiết kế chưa có thành phần xác định vùng in'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/services/san_xuat.py, dòng 81–98:**

```python
def bao_toan_ban_thiet_ke(phien_csdl: Session, ban_thiet_ke: BanThietKe) -> None:
    """Ghi một lần, commit cùng đơn hàng. Bản đã giữ dùng lại đúng dữ liệu đó."""
    if ban_thiet_ke.du_lieu_san_xuat is not None:
        doc_du_lieu_san_xuat(ban_thiet_ke)
        return
    cac_dong = phien_csdl.execute(
        select(ChiTietBanThietKe, VungThietKe, AnhTaiLen)
        .outerjoin(VungThietKe, ChiTietBanThietKe.ma_vung_thiet_ke == VungThietKe.ma_vung_thiet_ke)
        .outerjoin(AnhTaiLen, ChiTietBanThietKe.ma_anh_tai_len == AnhTaiLen.ma_anh_tai_len)
        .where(ChiTietBanThietKe.ma_ban_thiet_ke == ban_thiet_ke.ma_ban_thiet_ke)
        .order_by(ChiTietBanThietKe.ma_chi_tiet.asc())
        .with_hint(ChiTietBanThietKe.__table__, "WITH (HOLDLOCK)", dialect_name="mssql")
        .with_hint(VungThietKe.__table__, "WITH (HOLDLOCK)", dialect_name="mssql")
        .with_hint(AnhTaiLen.__table__, "WITH (HOLDLOCK)", dialect_name="mssql")
    ).all()
    cac_vung = {}
    cac_anh = {}
    cac_chi_tiet = []
```

- Dòng 82: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 83: Kiểm điều kiện `ban_thiet_ke.du_lieu_san_xuat is not None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 84: Thực hiện `doc_du_lieu_san_xuat(ban_thiet_ke)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 85: return không có giá trị: kết thúc hàm và trả None, bên gọi không nhận một response nghiệp vụ mới từ dòng này.
- Dòng 86: Tính vế phải rồi gán cho `cac_dong`: `phien_csdl.execute(select(ChiTietBanThietKe, VungThietKe, AnhTaiLen).outerjoin(VungThietKe, ChiTietBanThietKe.ma_vung_thiet_ke == VungThietKe.ma_vung_thiet_ke).outerjoin(AnhTaiLen, ChiTietBanThietKe.ma_anh_tai_len == Anh… (xem đầy đủ trong khối source)`. 
  - `phien_csdl.execute(select(ChiTietBanThietKe, VungThietKe, AnhTaiLen).outerjoin(VungThietKe, ChiTietBanThietKe.ma_vung_thiet_ke == VungThietKe.ma_vung_thiet_ke).outerjoin(AnhTaiLen, ChiTietBanThietKe.ma_anh_tai_len == AnhTaiLen.ma_anh_tai_len).where(ChiTietBanThietKe.ma_ban_thiet_ke == ban_thiet_ke.ma_ban_thiet_ke).order_by(ChiTietBanThietKe.ma_chi_tiet.asc()).with_hint(ChiTietBanThietKe.__table__, 'WITH (HOLDLOCK)', dialect_name='mssql').with_hint(VungThietKe.__table__, 'WITH (HOLDLOCK)', dialect_name='mssql').with_hint(AnhTaiLen.__table__, 'WITH (HOLDLOCK)', dialect_name='mssql')).all`: Thu hết các phần tử kết quả. Danh sách rỗng hợp lệ; không đồng nghĩa404 nếu code không chủ động báo.
  - `phien_csdl.execute`: Thực hiện câu SQLAlchemy trong Session; kết quả có thể là các hàng, cần scalars/mappings theo cách lấy dữ liệu.
  - `select(ChiTietBanThietKe, VungThietKe, AnhTaiLen).outerjoin(VungThietKe, ChiTietBanThietKe.ma_vung_thiet_ke == VungThietKe.ma_vung_thiet_ke).outerjoin(AnhTaiLen, ChiTietBanThietKe.ma_anh_tai_len == AnhTaiLen.ma_anh_tai_len).where(ChiTietBanThietKe.ma_ban_thiet_ke == ban_thiet_ke.ma_ban_thiet_ke).order_by(ChiTietBanThietKe.ma_chi_tiet.asc()).with_hint(ChiTietBanThietKe.__table__, 'WITH (HOLDLOCK)', dialect_name='mssql').with_hint(VungThietKe.__table__, 'WITH (HOLDLOCK)', dialect_name='mssql').with_hint`: Gắn gợi ý SQL Server: HOLDLOCK giữ khóa đọc theo phạm vi giao dịch; UPDLOCK khóa cập nhật; ROWLOCK yêu cầu ưu tiên khóa dòng, vẫn có thể nâng cấp khóa.
  - `select(ChiTietBanThietKe, VungThietKe, AnhTaiLen).outerjoin(VungThietKe, ChiTietBanThietKe.ma_vung_thiet_ke == VungThietKe.ma_vung_thiet_ke).outerjoin(AnhTaiLen, ChiTietBanThietKe.ma_anh_tai_len == AnhTaiLen.ma_anh_tai_len).where(ChiTietBanThietKe.ma_ban_thiet_ke == ban_thiet_ke.ma_ban_thiet_ke).order_by(ChiTietBanThietKe.ma_chi_tiet.asc()).with_hint(ChiTietBanThietKe.__table__, 'WITH (HOLDLOCK)', dialect_name='mssql').with_hint`: Gắn gợi ý SQL Server: HOLDLOCK giữ khóa đọc theo phạm vi giao dịch; UPDLOCK khóa cập nhật; ROWLOCK yêu cầu ưu tiên khóa dòng, vẫn có thể nâng cấp khóa.
  - `select(ChiTietBanThietKe, VungThietKe, AnhTaiLen).outerjoin(VungThietKe, ChiTietBanThietKe.ma_vung_thiet_ke == VungThietKe.ma_vung_thiet_ke).outerjoin(AnhTaiLen, ChiTietBanThietKe.ma_anh_tai_len == AnhTaiLen.ma_anh_tai_len).where(ChiTietBanThietKe.ma_ban_thiet_ke == ban_thiet_ke.ma_ban_thiet_ke).order_by(ChiTietBanThietKe.ma_chi_tiet.asc()).with_hint`: Gắn gợi ý SQL Server: HOLDLOCK giữ khóa đọc theo phạm vi giao dịch; UPDLOCK khóa cập nhật; ROWLOCK yêu cầu ưu tiên khóa dòng, vẫn có thể nâng cấp khóa.
  - `select(ChiTietBanThietKe, VungThietKe, AnhTaiLen).outerjoin(VungThietKe, ChiTietBanThietKe.ma_vung_thiet_ke == VungThietKe.ma_vung_thiet_ke).outerjoin(AnhTaiLen, ChiTietBanThietKe.ma_anh_tai_len == AnhTaiLen.ma_anh_tai_len).where(ChiTietBanThietKe.ma_ban_thiet_ke == ban_thiet_ke.ma_ban_thiet_ke).order_by`: Sắp xếp ổn định theo cột, asc tăng/desc giảm; đặc biệt quan trọng khi chọn giỏ mới nhất hoặc thứ tự khóa.
  - `select(ChiTietBanThietKe, VungThietKe, AnhTaiLen).outerjoin(VungThietKe, ChiTietBanThietKe.ma_vung_thiet_ke == VungThietKe.ma_vung_thiet_ke).outerjoin(AnhTaiLen, ChiTietBanThietKe.ma_anh_tai_len == AnhTaiLen.ma_anh_tai_len).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
  - `select(ChiTietBanThietKe, VungThietKe, AnhTaiLen).outerjoin(VungThietKe, ChiTietBanThietKe.ma_vung_thiet_ke == VungThietKe.ma_vung_thiet_ke).outerjoin`: Nối trái để giữ hàng chính khi thiếu liên kết; code phải xử lý giá trị None phía được nối.
  - `select(ChiTietBanThietKe, VungThietKe, AnhTaiLen).outerjoin`: Nối trái để giữ hàng chính khi thiếu liên kết; code phải xử lý giá trị None phía được nối.
- Dòng 96: Tính vế phải rồi gán cho `cac_vung`: `{}`. Tạo cấu trúc dữ liệu trong bộ nhớ; chưa ghi DB. 
- Dòng 97: Tính vế phải rồi gán cho `cac_anh`: `{}`. Tạo cấu trúc dữ liệu trong bộ nhớ; chưa ghi DB. 
- Dòng 98: Tính vế phải rồi gán cho `cac_chi_tiet`: `[]`. Tạo cấu trúc dữ liệu trong bộ nhớ; chưa ghi DB. 

**app/services/san_xuat.py, dòng 99–116:**

```python
    for thanh_phan, vung, anh in cac_dong:
        if vung is None or vung.ma_san_pham != ban_thiet_ke.ma_san_pham:
            raise HTTPException(status_code=409, detail="Thiết kế có vùng in chưa hợp lệ để sản xuất")
        if not dung_goc_nhin(thanh_phan.mat_thiet_ke, vung.vi_tri):
            raise HTTPException(status_code=409, detail="Vùng in không khớp góc nhìn để sản xuất")
        kiem_tra_phan_giao(ban_thiet_ke, thanh_phan, vung)
        if vung.ma_vung_thiet_ke not in cac_vung:
            thong_tin_vung = ThongTinVungThietKe.model_validate(vung)
            thong_tin_vung.anh_phu = giu_noi_dung_anh(vung.anh_phu)
            cac_vung[vung.ma_vung_thiet_ke] = thong_tin_vung
        if thanh_phan.loai_thanh_phan == "hinh_anh" and anh is None:
            raise HTTPException(status_code=409, detail="Thiết kế thiếu ảnh sản xuất")
        if thanh_phan.ma_anh_tai_len is not None:
            if anh is None or anh.ma_nguoi_dung != ban_thiet_ke.ma_nguoi_dung:
                raise HTTPException(status_code=409, detail="Ảnh không thuộc chủ bản thiết kế")
            if anh.ma_anh_tai_len not in cac_anh:
                noi_dung = giu_noi_dung_anh(anh.duong_dan_tep)
                if noi_dung is None:
```

- Dòng 99: Duyệt `cac_dong`; mỗi lượt gán cho `(thanh_phan, vung, anh)`, rồi chạy thân. Tách nhiều biến từ tuple/cặp không phải nhiều request; break/continue/return trong thân quyết định khi nào dừng.
- Dòng 100: Kiểm điều kiện `vung is None or vung.ma_san_pham != ban_thiet_ke.ma_san_pham`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 101: Ném `HTTPException(status_code=409, detail='Thiết kế có vùng in chưa hợp lệ để sản xuất')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 102: Kiểm điều kiện `not dung_goc_nhin(thanh_phan.mat_thiet_ke, vung.vi_tri)`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 103: Ném `HTTPException(status_code=409, detail='Vùng in không khớp góc nhìn để sản xuất')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 104: Thực hiện `kiem_tra_phan_giao(ban_thiet_ke, thanh_phan, vung)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 105: Kiểm điều kiện `vung.ma_vung_thiet_ke not in cac_vung`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 106: Tính vế phải rồi gán cho `thong_tin_vung`: `ThongTinVungThietKe.model_validate(vung)`. 
  - `ThongTinVungThietKe.model_validate`: Kiểm/tạo đối tượng Pydantic từ dữ liệu hoặc thuộc tính ORM khi from_attributes được bật; không tự ghi DB.
- Dòng 107: Tính vế phải rồi gán cho `thong_tin_vung.anh_phu`: `giu_noi_dung_anh(vung.anh_phu)`. 
- Dòng 108: Tính vế phải rồi gán cho `cac_vung[vung.ma_vung_thiet_ke]`: `thong_tin_vung`. 
- Dòng 109: Kiểm điều kiện `thanh_phan.loai_thanh_phan == 'hinh_anh' and anh is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 110: Ném `HTTPException(status_code=409, detail='Thiết kế thiếu ảnh sản xuất')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 111: Kiểm điều kiện `thanh_phan.ma_anh_tai_len is not None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 112: Kiểm điều kiện `anh is None or anh.ma_nguoi_dung != ban_thiet_ke.ma_nguoi_dung`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 113: Ném `HTTPException(status_code=409, detail='Ảnh không thuộc chủ bản thiết kế')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 114: Kiểm điều kiện `anh.ma_anh_tai_len not in cac_anh`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 115: Tính vế phải rồi gán cho `noi_dung`: `giu_noi_dung_anh(anh.duong_dan_tep)`. 
- Dòng 116: Kiểm điều kiện `noi_dung is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.

**app/services/san_xuat.py, dòng 117–132:**

```python
                    raise HTTPException(status_code=409, detail="Ảnh sản xuất không có nội dung")
                cac_anh[anh.ma_anh_tai_len] = AnhSanXuat(
                    ma_anh_tai_len=anh.ma_anh_tai_len, ten_tep=anh.ten_tep, noi_dung_anh=noi_dung,
                )
        cac_chi_tiet.append(ThongTinChiTietBanThietKe.model_validate(thanh_phan))
    if not cac_dong and (ban_thiet_ke.du_lieu_mat_truoc or ban_thiet_ke.du_lieu_mat_sau):
        raise HTTPException(status_code=409, detail="Thiết kế chưa có thành phần xác định vùng in")
    du_lieu = DuLieuSanXuat(
        ma_ban_thiet_ke=ban_thiet_ke.ma_ban_thiet_ke, ma_san_pham=ban_thiet_ke.ma_san_pham,
        ten_ban_thiet_ke=ban_thiet_ke.ten_ban_thiet_ke,
        du_lieu_mat_truoc=ban_thiet_ke.du_lieu_mat_truoc,
        du_lieu_mat_sau=ban_thiet_ke.du_lieu_mat_sau,
        anh_xem_truoc=giu_noi_dung_anh(ban_thiet_ke.anh_xem_truoc),
        chi_tiet=cac_chi_tiet, vung_in=list(cac_vung.values()), anh_tai_len=list(cac_anh.values()),
    )
    ban_thiet_ke.du_lieu_san_xuat = du_lieu.model_dump_json()
```

- Dòng 117: Ném `HTTPException(status_code=409, detail='Ảnh sản xuất không có nội dung')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 118: Tính vế phải rồi gán cho `cac_anh[anh.ma_anh_tai_len]`: `AnhSanXuat(ma_anh_tai_len=anh.ma_anh_tai_len, ten_tep=anh.ten_tep, noi_dung_anh=noi_dung)`. 
- Dòng 121: Thực hiện `cac_chi_tiet.append(ThongTinChiTietBanThietKe.model_validate(thanh_phan))`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `cac_chi_tiet.append`: Thêm một phần tử vào danh sách; không phải INSERT vào DB nếu đó chỉ là list thường.
  - `ThongTinChiTietBanThietKe.model_validate`: Kiểm/tạo đối tượng Pydantic từ dữ liệu hoặc thuộc tính ORM khi from_attributes được bật; không tự ghi DB.
- Dòng 122: Kiểm điều kiện `not cac_dong and (ban_thiet_ke.du_lieu_mat_truoc or ban_thiet_ke.du_lieu_mat_sau)`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 123: Ném `HTTPException(status_code=409, detail='Thiết kế chưa có thành phần xác định vùng in')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 124: Tính vế phải rồi gán cho `du_lieu`: `DuLieuSanXuat(ma_ban_thiet_ke=ban_thiet_ke.ma_ban_thiet_ke, ma_san_pham=ban_thiet_ke.ma_san_pham, ten_ban_thiet_ke=ban_thiet_ke.ten_ban_thiet_ke, du_lieu_mat_truoc=ban_thiet_ke.du_lieu_mat_truoc, du_lieu_mat_sau=ban_thie… (xem đầy đủ trong khối source)`. 
  - `cac_vung.values`: Gán các cột cho UPDATE/INSERT bằng đối số tên hoặc **dict, không phải lọc hàng.
  - `cac_anh.values`: Gán các cột cho UPDATE/INSERT bằng đối số tên hoặc **dict, không phải lọc hàng.
- Dòng 132: Tính vế phải rồi gán cho `ban_thiet_ke.du_lieu_san_xuat`: `du_lieu.model_dump_json()`. 
  - `du_lieu.model_dump_json`: Xuất Schema thành chuỗi JSON để lưu vào cột JSON hiện có; không tạo một bảng mới.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 83 `ban_thiet_ke.du_lieu_san_xuat is not None`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 85 trả None
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [doc_du_lieu_san_xuat](24_SERVICES_SAN_XUAT.md), [dung_goc_nhin](23_SERVICES_THIET_KE.md), [kiem_tra_phan_giao](25_SERVICES_VUNG_IN.md), [giu_noi_dung_anh](24_SERVICES_SAN_XUAT.md), [AnhSanXuat](46_SCHEMAS_SAN_XUAT.md), [DuLieuSanXuat](46_SCHEMAS_SAN_XUAT.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
## Sơ đồ lần theo source

```mermaid
flowchart TD
    A[bao_toan_ban_thiet_ke] --> B{Đã có DuLieuSanXuat?}
    B -- Có --> C[Đọc và kiểm snapshot đã lưu]
    B -- Chưa --> D[Đọc thành phần và vùng thiết kế]
    D --> E[Kiểm phần giao và đúng sản phẩm/góc nhìn]
    E --> F[Giữ byte ảnh hợp lệ và dữ liệu vùng cắt]
    F --> G[Tạo DuLieuSanXuat và gán JSON vào bản]
    G --> H[Service đơn hàng commit cùng đơn]
    C --> I[Sử dụng dữ liệu đã bảo toàn]
```

Sơ đồ chỉ minh họa đường liên kết; thứ tự kiểm tra/nhánh lỗi cụ thể phải đọc theo khối source. Không giả định mọi dependency chạy sau kiểm body hoặc mọi hàm đều truy cập database.

## Ví dụ đọc luồng, không thực thi

**Đầu vào/tình huống:** Đường dẫn ảnh sản xuất là URL https ngoài máy chủ, thay vì data hoặc tệp cục bộ.

**Kết quả theo nhánh source:** giu_noi_dung_anh từ chối409; checkout không ghi snapshot thiếu ảnh. Không tải tài nguyên ngoài để bịa đủ dữ liệu.

**Điểm cần giải thích:** Đã có snapshot hợp lệ thì kiểm/dùng lại; không dựng lại từ vùng Admin vừa sửa.

Các mã/giá/lượng ví dụ chỉ minh họa khi có ghi giả định, không phải dữ liệu thật vừa đọc. Không có request được gửi trong lượt viết bài.

## Năm câu vấn đáp cuối file

1. Chỉ vào `giu_noi_dung_anh`: nhiệm vụ và nơi được gọi/import là gì? Nếu file không có hàm, vì sao cần nhận diện đúng điều đó?
2. Chọn một tham số/trường/biến trong đoạn source trên: dữ liệu đến từ đâu, kiểu gì, mặc định hay bắt buộc?
3. Chỉ một điều kiện/validator/constraint trong file: nó chặn điều gì, bỏ đi ảnh hưởng cụ thể thế nào? Nếu file không có, trách nhiệm đó nằm ở file nào liên quan?
4. File này có trực tiếp truy vấn/commit DB hoặc ghi file không? Chỉ đúng dòng; phân biệt khai báo Model/Schema và tác động thực tế.
5. Lần theo một lời gọi sang bài đích: đầu ra được bên gọi sử dụng ra sao, lỗi lan về đâu? Với gói trống, giải thích vì sao không có response nghiệp vụ.

## Tự kiểm trước khi bảo vệ

Đọc lại bảng tham số/thuộc tính và hỏi đáp ngay sau từng hàm/lớp. Không học thuộc tên rồi bỏ qua nhánh; cần chỉ được dòng điều kiện, return và nơi chốt giao dịch cụ thể.

Tài liệu phân tích tĩnh từ source; không xác nhận đã chạy API, xử lý ảnh, kiểm DB hoặc tình huống đồng thời. Không đọc .env hoặc đưa token/hash người thật vào bài. Chưa có bằng chứng runtime không được nói là đã kiểm thử thành công.
