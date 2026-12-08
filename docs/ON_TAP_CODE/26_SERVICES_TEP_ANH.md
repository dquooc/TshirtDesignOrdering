# 26 — Đọc trực tiếp app/services/tep_anh.py

Ngày đối chiếu: **09/12/2026** — Asia/Saigon. Source [app/services/tep_anh.py](../../app/services/tep_anh.py), **46 dòng**. [Lộ trình](00_LO_TRINH.md).

## Nhiệm vụ và điều cần hiểu

Kiểm tra nội dung/định dạng/dung lượng và xử lý tệp ảnh.

- Đọc tối đa5MiB+1 để phát hiện vượt; đối chiếu đuôi với nội dung Pillow và giới hạn25triệu pixel. Mở verify rồi mở lại/load vì verify không phục vụ biến đổi tiếp cùng đối tượng.
- Chuẩn hóa bỏ metadata. Tùy chọn giữ hướng gốc tránh tự xoay EXIF khi cần bảo toàn tọa độ ảnh; không crop/resize. Trả bytes, format, rộng, cao và kiểm lại dung lượng sau mã hóa.

Code trích nguyên văn theo từng khoảng dòng, tối đa 18 dòng mỗi khối. Một khối có thể là đoạn giữa hàm/câu lệnh nhiều dòng, không phải chương trình độc lập để copy chạy. Các đoạn lặp dùng cùng mục cú pháp; không bỏ qua nhánh có nghiệp vụ riêng. Số dòng là mốc source lúc xuất.

## Import và liên kết file

| Dòng | Import | Vai trò | Liên kết bài đích |
| --- | --- | --- | --- |
| 2 | `from io import BytesIO` | Import `BytesIO`. BytesIO: bộ đệm byte trong bộ nhớ, dùng đọc/ghi ảnh mà không cần tệp trung gian. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 3 | `from pathlib import Path` | Import `Path`. Path: ghép/chuẩn hóa và kiểm tra đường dẫn tệp, không phải URL API. Path: Nếu lấy từ fastapi: khai báo tham số đường dẫn; nếu lấy từ pathlib: xử lý đường dẫn tệp. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 4 | `import warnings` | Import `warnings`. warnings: chuyển cảnh báo ảnh quá nhiều pixel thành lỗi để chặn đầu vào. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 6 | `from fastapi import HTTPException, UploadFile` | Import `HTTPException, UploadFile`. FastAPI: nhận HTTP, khai báo tham số, dependency, quyền và phản hồi; từng tên được giải thích bên dưới khi xuất hiện. HTTPException: Dừng luồng bằng lỗi HTTP với status_code/detail; không tự rollback. UploadFile: Đối tượng file upload; đọc stream bằng tep.file, phải đóng tài nguyên. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 7 | `from PIL import Image, ImageOps, UnidentifiedImageError` | Import `Image, ImageOps, UnidentifiedImageError`. Pillow: mở/kiểm/giải mã/biến đổi ảnh, alpha và pixel. Không chỉ tin đuôi file. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |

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

**app/services/tep_anh.py, dòng 1–1:**

```python
"""Kiểm tra và chuẩn hóa tệp ảnh trước khi lưu."""
```

- Dòng 1: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.

**app/services/tep_anh.py, dòng 2–2:**

```python
from io import BytesIO
```

- Dòng 2: Import `BytesIO`. BytesIO: bộ đệm byte trong bộ nhớ, dùng đọc/ghi ảnh mà không cần tệp trung gian.

**app/services/tep_anh.py, dòng 3–3:**

```python
from pathlib import Path
```

- Dòng 3: Import `Path`. Path: ghép/chuẩn hóa và kiểm tra đường dẫn tệp, không phải URL API. Path: Nếu lấy từ fastapi: khai báo tham số đường dẫn; nếu lấy từ pathlib: xử lý đường dẫn tệp.

**app/services/tep_anh.py, dòng 4–4:**

```python
import warnings
```

- Dòng 4: Import `warnings`. warnings: chuyển cảnh báo ảnh quá nhiều pixel thành lỗi để chặn đầu vào.

Dòng 5–5: chỉ là khoảng trống phân tách trình bày.

**app/services/tep_anh.py, dòng 6–6:**

```python
from fastapi import HTTPException, UploadFile
```

- Dòng 6: Import `HTTPException, UploadFile`. FastAPI: nhận HTTP, khai báo tham số, dependency, quyền và phản hồi; từng tên được giải thích bên dưới khi xuất hiện. HTTPException: Dừng luồng bằng lỗi HTTP với status_code/detail; không tự rollback. UploadFile: Đối tượng file upload; đọc stream bằng tep.file, phải đóng tài nguyên.

**app/services/tep_anh.py, dòng 7–7:**

```python
from PIL import Image, ImageOps, UnidentifiedImageError
```

- Dòng 7: Import `Image, ImageOps, UnidentifiedImageError`. Pillow: mở/kiểm/giải mã/biến đổi ảnh, alpha và pixel. Không chỉ tin đuôi file.

Dòng 8–8: chỉ là khoảng trống phân tách trình bày.

**app/services/tep_anh.py, dòng 9–9:**

```python
DUNG_LUONG_TOI_DA = 5 * 1024 * 1024
```

- Dòng 9: Tính vế phải rồi gán cho `DUNG_LUONG_TOI_DA`: `5 * 1024 * 1024`. 

Dòng 10–11: chỉ là khoảng trống phân tách trình bày.

### Hàm `chuan_hoa_tep_anh` — dòng 12–46

**Nhiệm vụ theo source:** Hàm phụ thực hiện các bước theo phần thân bên dưới; tên `chuan_hoa_tep_anh` không tự tạo endpoint.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- **Chú thích trả về:** `tuple[bytes, str, int, int]`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `tep` | `UploadFile` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu do bên gọi truyền; đối chiếu bảng nơi gọi và biểu thức sử dụng bên dưới. |
| `cho_webp` | `bool` | `False` | Dữ liệu do bên gọi truyền; đối chiếu bảng nơi gọi và biểu thức sử dụng bên dưới. |
| `giu_huong_goc` | `bool` | `False` | Dữ liệu do bên gọi truyền; đối chiếu bảng nơi gọi và biểu thức sử dụng bên dưới. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- Không xác định lời gọi đích nội bộ khác từ các tên import/tên gọi tường minh; lời gọi thư viện/động được đọc ngay trong khối source.

**Ai gọi/đăng ký tên này?**

- [app/api/anh_tai_len.py](14_API_ANH_TAI_LEN.md) — import ở dòng 15; gọi ở dòng 41; tham chiếu ở dòng 41.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — import ở dòng 21; gọi ở dòng 112; tham chiếu ở dòng 112.

**Model/bảng xuất hiện trực tiếp trong hàm:** Không có tên Model bảng được dùng trực tiếp. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 15 | `413` | `'Ảnh tối đa 5MB'` |
| 21 | `422` | `'Chỉ hỗ trợ JPG, JPEG, PNG' + (' và WEBP' if cho_webp else '')` |
| 43 | `422` | `'Nội dung ảnh không hợp lệ, ảnh động hoặc vượt 25 triệu điểm ảnh'` |
| 45 | `413` | `'Ảnh sau chuẩn hóa vượt 5MB'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/services/tep_anh.py, dòng 12–29:**

```python
def chuan_hoa_tep_anh(tep: UploadFile, cho_webp: bool = False, giu_huong_goc: bool = False) -> tuple[bytes, str, int, int]:
    noi_dung = tep.file.read(DUNG_LUONG_TOI_DA + 1)
    if len(noi_dung) > DUNG_LUONG_TOI_DA:
        raise HTTPException(413, "Ảnh tối đa 5MB")
    cac_duoi = {".jpg": "JPEG", ".jpeg": "JPEG", ".png": "PNG"}
    if cho_webp:
        cac_duoi[".webp"] = "WEBP"
    dinh_dang = cac_duoi.get(Path(tep.filename or "").suffix.lower())
    if dinh_dang is None:
        raise HTTPException(422, "Chỉ hỗ trợ JPG, JPEG, PNG" + (" và WEBP" if cho_webp else ""))
    try:
        with warnings.catch_warnings():
            warnings.simplefilter("error", Image.DecompressionBombWarning)
            with Image.open(BytesIO(noi_dung)) as anh:
                if anh.format != dinh_dang or anh.width * anh.height > 25_000_000:
                    raise ValueError("Sai định dạng hoặc quá nhiều điểm ảnh")
                if cho_webp and getattr(anh, "n_frames", 1) != 1:
                    raise ValueError("Chỉ nhận ảnh tĩnh")
```

- Dòng 13: Tính vế phải rồi gán cho `noi_dung`: `tep.file.read(DUNG_LUONG_TOI_DA + 1)`. 
  - `tep.file.read`: Đọc stream/byte, ở upload có giới hạn đọc để phát hiện quá dung lượng.
- Dòng 14: Kiểm điều kiện `len(noi_dung) > DUNG_LUONG_TOI_DA`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 15: Ném `HTTPException(413, 'Ảnh tối đa 5MB')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 16: Tính vế phải rồi gán cho `cac_duoi`: `{'.jpg': 'JPEG', '.jpeg': 'JPEG', '.png': 'PNG'}`. Tạo cấu trúc dữ liệu trong bộ nhớ; chưa ghi DB. 
- Dòng 17: Kiểm điều kiện `cho_webp`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 18: Tính vế phải rồi gán cho `cac_duoi['.webp']`: `'WEBP'`. 
- Dòng 19: Tính vế phải rồi gán cho `dinh_dang`: `cac_duoi.get(Path(tep.filename or '').suffix.lower())`. 
  - `cac_duoi.get`: Đọc phần tử: Session.get(Model,id) tìm theo khóa chính; dict.get lấy giá trị hoặc mặc định. Đọc đúng đối tượng đứng trước .get.
- Dòng 20: Kiểm điều kiện `dinh_dang is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 21: Ném `HTTPException(422, 'Chỉ hỗ trợ JPG, JPEG, PNG' + (' và WEBP' if cho_webp else ''))`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
  - Điều kiện rút gọn: kiểm `cho_webp`; đúng lấy `' và WEBP'`, sai lấy `''`.
- Dòng 22: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 23: Quản lý ngữ cảnh `warnings.catch_warnings()`. Khi ra khỏi with sẽ gọi cơ chế dọn tài nguyên của đối tượng; Lock nhả khóa, file đóng. Không mặc định đây là commit SQL.
- Dòng 24: Thực hiện `warnings.simplefilter('error', Image.DecompressionBombWarning)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 25: Quản lý ngữ cảnh `Image.open(BytesIO(noi_dung)) as anh`. Khi ra khỏi with sẽ gọi cơ chế dọn tài nguyên của đối tượng; Lock nhả khóa, file đóng. Không mặc định đây là commit SQL.
- Dòng 26: Kiểm điều kiện `anh.format != dinh_dang or anh.width * anh.height > 25000000`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 27: Ném `ValueError('Sai định dạng hoặc quá nhiều điểm ảnh')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 28: Kiểm điều kiện `cho_webp and getattr(anh, 'n_frames', 1) != 1`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 29: Ném `ValueError('Chỉ nhận ảnh tĩnh')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.

**app/services/tep_anh.py, dòng 30–46:**

```python
                anh.verify()
            with Image.open(BytesIO(noi_dung)) as anh:
                anh.load()
                if cho_webp and not giu_huong_goc:
                    anh = ImageOps.exif_transpose(anh)
                # Chỉ lưu điểm ảnh đã giải mã; bỏ metadata và nội dung đính kèm.
                anh_sach = anh.convert("RGB" if dinh_dang == "JPEG" else "RGBA")
                anh_sach.info.clear()
                rong, cao = anh_sach.size
                bo_dem = BytesIO()
                anh_sach.save(bo_dem, format=dinh_dang)
                noi_dung = bo_dem.getvalue()
    except (UnidentifiedImageError, OSError, ValueError, SyntaxError, EOFError, Image.DecompressionBombError, Image.DecompressionBombWarning) as loi:
        raise HTTPException(422, "Nội dung ảnh không hợp lệ, ảnh động hoặc vượt 25 triệu điểm ảnh") from loi
    if len(noi_dung) > DUNG_LUONG_TOI_DA:
        raise HTTPException(413, "Ảnh sau chuẩn hóa vượt 5MB")
    return noi_dung, dinh_dang, rong, cao
```

- Dòng 30: Thực hiện `anh.verify()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `anh.verify`: Theo đối tượng: Pillow.verify kiểm file ảnh; password_hash.verify kiểm mật khẩu so với hash. Xem đúng đối tượng trong code.
- Dòng 31: Quản lý ngữ cảnh `Image.open(BytesIO(noi_dung)) as anh`. Khi ra khỏi with sẽ gọi cơ chế dọn tài nguyên của đối tượng; Lock nhả khóa, file đóng. Không mặc định đây là commit SQL.
- Dòng 32: Thực hiện `anh.load()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `anh.load`: Pillow giải mã pixel thực sau khi mở ảnh, không chỉ đọc header.
- Dòng 33: Kiểm điều kiện `cho_webp and (not giu_huong_goc)`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 34: Tính vế phải rồi gán cho `anh`: `ImageOps.exif_transpose(anh)`. 
- Dòng 36: Tính vế phải rồi gán cho `anh_sach`: `anh.convert('RGB' if dinh_dang == 'JPEG' else 'RGBA')`. 
  - Điều kiện rút gọn: kiểm `dinh_dang == 'JPEG'`; đúng lấy `'RGB'`, sai lấy `'RGBA'`.
  - `anh.convert`: Đổi chế độ ảnh, như RGB/RGBA/L; không crop hoặc tự resize.
- Dòng 37: Thực hiện `anh_sach.info.clear()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 38: Tính vế phải rồi gán cho `(rong, cao)`: `anh_sach.size`. 
- Dòng 39: Tính vế phải rồi gán cho `bo_dem`: `BytesIO()`. 
- Dòng 40: Thực hiện `anh_sach.save(bo_dem, format=dinh_dang)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 41: Tính vế phải rồi gán cho `noi_dung`: `bo_dem.getvalue()`. 
- Dòng 42: Bắt `(UnidentifiedImageError, OSError, ValueError, SyntaxError, EOFError, Image.DecompressionBombError, Image.DecompressionBombWarning)` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 43: Ném `HTTPException(422, 'Nội dung ảnh không hợp lệ, ảnh động hoặc vượt 25 triệu điểm ảnh')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 44: Kiểm điều kiện `len(noi_dung) > DUNG_LUONG_TOI_DA`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 45: Ném `HTTPException(413, 'Ảnh sau chuẩn hóa vượt 5MB')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 46: Kết thúc nhánh hiện tại và trả `(noi_dung, dinh_dang, rong, cao)`. Trả một tuple gồm nhiều kết quả, bên gọi có thể tách thành nhiều biến.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 14 `len(noi_dung) > DUNG_LUONG_TOI_DA`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 46 trả `(noi_dung, dinh_dang, rong, cao)`
## Sơ đồ lần theo source

```mermaid
flowchart TD
    A[UploadFile] --> B[Đọc tối đa 5 MiB cộng 1 byte]
    B --> C[Kiểm dung lượng và đuôi file cho phép]
    C --> D[Pillow kiểm định dạng thực và giới hạn pixel]
    D --> E[verify rồi mở lại để load]
    E --> F[Xử lý EXIF theo tùy chọn và bỏ metadata]
    F --> G[Mã hóa lại và kiểm dung lượng]
    G --> H[Trả bytes, định dạng, rộng, cao]
```

Sơ đồ chỉ minh họa đường liên kết; thứ tự kiểm tra/nhánh lỗi cụ thể phải đọc theo khối source. Không giả định mọi dependency chạy sau kiểm body hoặc mọi hàm đều truy cập database.

## Ví dụ đọc luồng, không thực thi

**Đầu vào/tình huống:** Ảnh có đuôi.png nhưng Pillow đọc nội dung định dạng khác; hoặc byte lớn hơn5MiB.

**Kết quả theo nhánh source:** Sai nội dung/định dạng trả422; quá dung lượng trả413. Không tin tên tệp mà bỏ giải mã ảnh.

**Điểm cần giải thích:** Chỉ xét code, không tạo file ảnh giả hoặc chạy xử lý.

Các mã/giá/lượng ví dụ chỉ minh họa khi có ghi giả định, không phải dữ liệu thật vừa đọc. Không có request được gửi trong lượt viết bài.

## Năm câu vấn đáp cuối file

1. Chỉ vào `chuan_hoa_tep_anh`: nhiệm vụ và nơi được gọi/import là gì? Nếu file không có hàm, vì sao cần nhận diện đúng điều đó?
2. Chọn một tham số/trường/biến trong đoạn source trên: dữ liệu đến từ đâu, kiểu gì, mặc định hay bắt buộc?
3. Chỉ một điều kiện/validator/constraint trong file: nó chặn điều gì, bỏ đi ảnh hưởng cụ thể thế nào? Nếu file không có, trách nhiệm đó nằm ở file nào liên quan?
4. File này có trực tiếp truy vấn/commit DB hoặc ghi file không? Chỉ đúng dòng; phân biệt khai báo Model/Schema và tác động thực tế.
5. Lần theo một lời gọi sang bài đích: đầu ra được bên gọi sử dụng ra sao, lỗi lan về đâu? Với gói trống, giải thích vì sao không có response nghiệp vụ.

## Tự kiểm trước khi bảo vệ

Đọc lại bảng tham số/thuộc tính và hỏi đáp ngay sau từng hàm/lớp. Không học thuộc tên rồi bỏ qua nhánh; cần chỉ được dòng điều kiện, return và nơi chốt giao dịch cụ thể.

Tài liệu phân tích tĩnh từ source; không xác nhận đã chạy API, xử lý ảnh, kiểm DB hoặc tình huống đồng thời. Không đọc .env hoặc đưa token/hash người thật vào bài. Chưa có bằng chứng runtime không được nói là đã kiểm thử thành công.
