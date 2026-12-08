# 27 — Đọc trực tiếp app/services/xoa_nen_anh.py

Ngày đối chiếu: **09/12/2026** — Asia/Saigon. Source [app/services/xoa_nen_anh.py](../../app/services/xoa_nen_anh.py), **94 dòng**. [Lộ trình](00_LO_TRINH.md).

## Nhiệm vụ và điều cần hiểu

Sao lưu, kiểm alpha và tách nền giữ hình học.

- Sao lưu tên SHA256 và open xb không ghi đè. Alpha hợp lệ được nhận bằng histogram/viền/bbox, là kiểm tra định lượng chứ không nhận biết hoàn hảo mọi ảnh.
- Lazy import rembg ở lần cần xử lý, khóa threading và cache phiên để tránh tạo model nhiều lần. Chạy isnet-general-use CPU chỉ lấy mask, giữ nguyên RGB/kích thước/vị trí áo.
- Nhân mask với alpha gốc, giữ mép mềm; model sai kích thước/alpha/dung lượng thì lỗi rõ. Không ghi database hoặc tạo một file cho mỗi HEX trong service này.

Code trích nguyên văn theo từng khoảng dòng, tối đa 18 dòng mỗi khối. Một khối có thể là đoạn giữa hàm/câu lệnh nhiều dòng, không phải chương trình độc lập để copy chạy. Các đoạn lặp dùng cùng mục cú pháp; không bỏ qua nhánh có nghiệp vụ riêng. Số dòng là mốc source lúc xuất.

## Import và liên kết file

| Dòng | Import | Vai trò | Liên kết bài đích |
| --- | --- | --- | --- |
| 2 | `import hashlib` | Import `hashlib`. hashlib: SHA256 đặt tên bản sao theo nội dung; không phải hash mật khẩu. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 3 | `import os` | Import `os`. os: đọc biến môi trường/cấu hình. Chỉ đọc tên cấu hình trong source, không đọc giá trị .env. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 4 | `import logging` | Import `logging`. logging: ghi lỗi máy chủ; phản hồi khách dùng thông báo nghiệp vụ riêng. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 5 | `from io import BytesIO` | Import `BytesIO`. BytesIO: bộ đệm byte trong bộ nhớ, dùng đọc/ghi ảnh mà không cần tệp trung gian. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 6 | `from pathlib import Path` | Import `Path`. Path: ghép/chuẩn hóa và kiểm tra đường dẫn tệp, không phải URL API. Path: Nếu lấy từ fastapi: khai báo tham số đường dẫn; nếu lấy từ pathlib: xử lý đường dẫn tệp. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 7 | `from threading import Lock` | Import `Lock`. Lock: tuần tự hóa xử lý model xóa nền trong tiến trình; không phải khóa dòng SQL Server. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 9 | `from fastapi import HTTPException` | Import `HTTPException`. FastAPI: nhận HTTP, khai báo tham số, dependency, quyền và phản hồi; từng tên được giải thích bên dưới khi xuất hiện. HTTPException: Dừng luồng bằng lỗi HTTP với status_code/detail; không tự rollback. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 10 | `from PIL import Image, ImageChops` | Import `Image, ImageChops`. Pillow: mở/kiểm/giải mã/biến đổi ảnh, alpha và pixel. Không chỉ tin đuôi file. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 12 | `from app.services.tep_anh import DUNG_LUONG_TOI_DA` | Lấy `DUNG_LUONG_TOI_DA` từ module dự án `app.services.tep_anh`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [DUNG_LUONG_TOI_DA](26_SERVICES_TEP_ANH.md) |
| 71 | `from rembg import new_session, remove` | Import `new_session, remove`. rembg: tạo phiên mô hình xóa nền và lấy mặt nạ; ở source được import bên trong bước xử lý ảnh. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |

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

**app/services/xoa_nen_anh.py, dòng 1–1:**

```python
"""Tách nền áo bằng mặt nạ, giữ nguyên điểm ảnh và hệ tọa độ gốc."""
```

- Dòng 1: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.

**app/services/xoa_nen_anh.py, dòng 2–2:**

```python
import hashlib
```

- Dòng 2: Import `hashlib`. hashlib: SHA256 đặt tên bản sao theo nội dung; không phải hash mật khẩu.

**app/services/xoa_nen_anh.py, dòng 3–3:**

```python
import os
```

- Dòng 3: Import `os`. os: đọc biến môi trường/cấu hình. Chỉ đọc tên cấu hình trong source, không đọc giá trị .env.

**app/services/xoa_nen_anh.py, dòng 4–4:**

```python
import logging
```

- Dòng 4: Import `logging`. logging: ghi lỗi máy chủ; phản hồi khách dùng thông báo nghiệp vụ riêng.

**app/services/xoa_nen_anh.py, dòng 5–5:**

```python
from io import BytesIO
```

- Dòng 5: Import `BytesIO`. BytesIO: bộ đệm byte trong bộ nhớ, dùng đọc/ghi ảnh mà không cần tệp trung gian.

**app/services/xoa_nen_anh.py, dòng 6–6:**

```python
from pathlib import Path
```

- Dòng 6: Import `Path`. Path: ghép/chuẩn hóa và kiểm tra đường dẫn tệp, không phải URL API. Path: Nếu lấy từ fastapi: khai báo tham số đường dẫn; nếu lấy từ pathlib: xử lý đường dẫn tệp.

**app/services/xoa_nen_anh.py, dòng 7–7:**

```python
from threading import Lock
```

- Dòng 7: Import `Lock`. Lock: tuần tự hóa xử lý model xóa nền trong tiến trình; không phải khóa dòng SQL Server.

Dòng 8–8: chỉ là khoảng trống phân tách trình bày.

**app/services/xoa_nen_anh.py, dòng 9–9:**

```python
from fastapi import HTTPException
```

- Dòng 9: Import `HTTPException`. FastAPI: nhận HTTP, khai báo tham số, dependency, quyền và phản hồi; từng tên được giải thích bên dưới khi xuất hiện. HTTPException: Dừng luồng bằng lỗi HTTP với status_code/detail; không tự rollback.

**app/services/xoa_nen_anh.py, dòng 10–10:**

```python
from PIL import Image, ImageChops
```

- Dòng 10: Import `Image, ImageChops`. Pillow: mở/kiểm/giải mã/biến đổi ảnh, alpha và pixel. Không chỉ tin đuôi file.

Dòng 11–11: chỉ là khoảng trống phân tách trình bày.

**app/services/xoa_nen_anh.py, dòng 12–12:**

```python
from app.services.tep_anh import DUNG_LUONG_TOI_DA
```

- Dòng 12: Lấy `DUNG_LUONG_TOI_DA` từ module dự án `app.services.tep_anh`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

Dòng 13–13: chỉ là khoảng trống phân tách trình bày.

**app/services/xoa_nen_anh.py, dòng 14–14:**

```python
GOC_DU_AN = Path(__file__).resolve().parents[2]
```

- Dòng 14: Tính vế phải rồi gán cho `GOC_DU_AN`: `Path(__file__).resolve().parents[2]`. 
  - `Path(__file__).resolve`: Chuẩn hóa đường dẫn để so phạm vi và tránh đi ra ngoài thư mục cho phép.

**app/services/xoa_nen_anh.py, dòng 15–15:**

```python
THU_MUC_GOC = GOC_DU_AN / "du_lieu_noi_bo/anh_san_pham_goc"
```

- Dòng 15: Tính vế phải rồi gán cho `THU_MUC_GOC`: `GOC_DU_AN / 'du_lieu_noi_bo/anh_san_pham_goc'`. 

**app/services/xoa_nen_anh.py, dòng 16–16:**

```python
THU_MUC_MO_HINH = GOC_DU_AN / ".cache/rembg"
```

- Dòng 16: Tính vế phải rồi gán cho `THU_MUC_MO_HINH`: `GOC_DU_AN / '.cache/rembg'`. 

**app/services/xoa_nen_anh.py, dòng 17–17:**

```python
KHOA_XOA_NEN = Lock()
```

- Dòng 17: Tính vế phải rồi gán cho `KHOA_XOA_NEN`: `Lock()`. 

**app/services/xoa_nen_anh.py, dòng 18–18:**

```python
phien_xoa_nen = None
```

- Dòng 18: Tính vế phải rồi gán cho `phien_xoa_nen`: `None`. 

**app/services/xoa_nen_anh.py, dòng 19–19:**

```python
nhat_ky = logging.getLogger(__name__)
```

- Dòng 19: Tính vế phải rồi gán cho `nhat_ky`: `logging.getLogger(__name__)`. 

Dòng 20–21: chỉ là khoảng trống phân tách trình bày.

### Hàm `sao_luu_anh_goc` — dòng 22–33

**Nhiệm vụ theo source:** Hàm phụ thực hiện các bước theo phần thân bên dưới; tên `sao_luu_anh_goc` không tự tạo endpoint.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- **Chú thích trả về:** `Path`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `noi_dung` | `bytes` | `Không có — bắt buộc khi gọi trực tiếp` | Nội dung chữ/biểu tượng; hình ảnh dùng MaAnhTaiLen. |
| `duoi` | `str` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu do bên gọi truyền; đối chiếu bảng nơi gọi và biểu thức sử dụng bên dưới. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- Không xác định lời gọi đích nội bộ khác từ các tên import/tên gọi tường minh; lời gọi thư viện/động được đọc ngay trong khối source.

**Ai gọi/đăng ký tên này?**

- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — import ở dòng 22; gọi ở dòng 116; tham chiếu ở dòng 116.

**Model/bảng xuất hiện trực tiếp trong hàm:** Không có tên Model bảng được dùng trực tiếp. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 32 | `409` | `'Bản sao lưu đã tồn tại với nội dung khác; không ghi đè'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/services/xoa_nen_anh.py, dòng 22–33:**

```python
def sao_luu_anh_goc(noi_dung: bytes, duoi: str) -> Path:
    if duoi not in (".png", ".jpg", ".jpeg", ".webp"):
        raise ValueError("Đuôi ảnh sao lưu không hợp lệ")
    THU_MUC_GOC.mkdir(parents=True, exist_ok=True)
    tep = THU_MUC_GOC / (hashlib.sha256(noi_dung).hexdigest() + duoi)
    try:
        with tep.open("xb") as dich:
            dich.write(noi_dung)
    except FileExistsError:
        if tep.read_bytes() != noi_dung:
            raise HTTPException(409, "Bản sao lưu đã tồn tại với nội dung khác; không ghi đè")
    return tep
```

- Dòng 23: Kiểm điều kiện `duoi not in ('.png', '.jpg', '.jpeg', '.webp')`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 24: Ném `ValueError('Đuôi ảnh sao lưu không hợp lệ')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 25: Thực hiện `THU_MUC_GOC.mkdir(parents=True, exist_ok=True)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `THU_MUC_GOC.mkdir`: Tạo thư mục nếu cần, parents tạo cha và exist_ok cho phép đã có.
- Dòng 26: Tính vế phải rồi gán cho `tep`: `THU_MUC_GOC / (hashlib.sha256(noi_dung).hexdigest() + duoi)`. 
- Dòng 27: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 28: Quản lý ngữ cảnh `tep.open('xb') as dich`. Khi ra khỏi with sẽ gọi cơ chế dọn tài nguyên của đối tượng; Lock nhả khóa, file đóng. Không mặc định đây là commit SQL.
- Dòng 29: Thực hiện `dich.write(noi_dung)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `dich.write`: Ghi byte vào file đang mở; không được rollback tự động bởi SQLAlchemy.
- Dòng 30: Bắt `FileExistsError`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 31: Kiểm điều kiện `tep.read_bytes() != noi_dung`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 32: Ném `HTTPException(409, 'Bản sao lưu đã tồn tại với nội dung khác; không ghi đè')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 33: Kết thúc nhánh hiện tại và trả `tep`. 


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 23 `duoi not in ('.png', '.jpg', '.jpeg', '.webp')`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 33 trả `tep`
Dòng 34–35: chỉ là khoảng trống phân tách trình bày.

### Hàm `nen_trong_suot_hop_le` — dòng 36–59

**Nhiệm vụ theo source:** Hàm phụ thực hiện các bước theo phần thân bên dưới; tên `nen_trong_suot_hop_le` không tự tạo endpoint.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- **Chú thích trả về:** `bool`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `anh` | `Image.Image` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu do bên gọi truyền; đối chiếu bảng nơi gọi và biểu thức sử dụng bên dưới. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- Không xác định lời gọi đích nội bộ khác từ các tên import/tên gọi tường minh; lời gọi thư viện/động được đọc ngay trong khối source.

**Ai gọi/đăng ký tên này?**

- [app/services/xoa_nen_anh.py](27_SERVICES_XOA_NEN_ANH.md) — gọi ở dòng 66, 87.

**Model/bảng xuất hiện trực tiếp trong hàm:** Không có tên Model bảng được dùng trực tiếp. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

**app/services/xoa_nen_anh.py, dòng 36–53:**

```python
def nen_trong_suot_hop_le(anh: Image.Image) -> bool:
    alpha = anh.getchannel("A")
    bieu_do = alpha.histogram()
    dien_tich = anh.width * anh.height
    if sum(bieu_do[:11]) < dien_tich * 0.01 or sum(bieu_do[240:]) < dien_tich * 0.01:
        return False
    so_vien = so_trong = 0
    for x in range(anh.width):
        for y in (0, anh.height - 1):
            so_vien += 1
            if alpha.getpixel((x, y)) <= 10:
                so_trong += 1
    for y in range(anh.height):
        for x in (0, anh.width - 1):
            so_vien += 1
            if alpha.getpixel((x, y)) <= 10:
                so_trong += 1
    khung_ao = alpha.point(lambda muc: 255 if muc > 10 else 0).getbbox()
```

- Dòng 37: Tính vế phải rồi gán cho `alpha`: `anh.getchannel('A')`. 
  - `anh.getchannel`: Lấy một kênh ảnh, ví dụ A là độ trong suốt.
- Dòng 38: Tính vế phải rồi gán cho `bieu_do`: `alpha.histogram()`. 
- Dòng 39: Tính vế phải rồi gán cho `dien_tich`: `anh.width * anh.height`. 
- Dòng 40: Kiểm điều kiện `sum(bieu_do[:11]) < dien_tich * 0.01 or sum(bieu_do[240:]) < dien_tich * 0.01`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 41: Kết thúc nhánh hiện tại và trả `False`. 
- Dòng 42: Tính vế phải rồi gán cho `so_vien, so_trong`: `0`. 
- Dòng 43: Duyệt `range(anh.width)`; mỗi lượt gán cho `x`, rồi chạy thân. Tách nhiều biến từ tuple/cặp không phải nhiều request; break/continue/return trong thân quyết định khi nào dừng.
- Dòng 44: Duyệt `(0, anh.height - 1)`; mỗi lượt gán cho `y`, rồi chạy thân. Tách nhiều biến từ tuple/cặp không phải nhiều request; break/continue/return trong thân quyết định khi nào dừng.
- Dòng 45: Cập nhật tích lũy `so_vien` bằng phép `so_vien += 1`. Nếu là thuộc tính ORM, thay đổi còn trong Session tới khi bên quản lý giao dịch flush/commit; không tự ghi bền ở phép gán.
- Dòng 46: Kiểm điều kiện `alpha.getpixel((x, y)) <= 10`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 47: Cập nhật tích lũy `so_trong` bằng phép `so_trong += 1`. Nếu là thuộc tính ORM, thay đổi còn trong Session tới khi bên quản lý giao dịch flush/commit; không tự ghi bền ở phép gán.
- Dòng 48: Duyệt `range(anh.height)`; mỗi lượt gán cho `y`, rồi chạy thân. Tách nhiều biến từ tuple/cặp không phải nhiều request; break/continue/return trong thân quyết định khi nào dừng.
- Dòng 49: Duyệt `(0, anh.width - 1)`; mỗi lượt gán cho `x`, rồi chạy thân. Tách nhiều biến từ tuple/cặp không phải nhiều request; break/continue/return trong thân quyết định khi nào dừng.
- Dòng 50: Cập nhật tích lũy `so_vien` bằng phép `so_vien += 1`. Nếu là thuộc tính ORM, thay đổi còn trong Session tới khi bên quản lý giao dịch flush/commit; không tự ghi bền ở phép gán.
- Dòng 51: Kiểm điều kiện `alpha.getpixel((x, y)) <= 10`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 52: Cập nhật tích lũy `so_trong` bằng phép `so_trong += 1`. Nếu là thuộc tính ORM, thay đổi còn trong Session tới khi bên quản lý giao dịch flush/commit; không tự ghi bền ở phép gán.
- Dòng 53: Tính vế phải rồi gán cho `khung_ao`: `alpha.point(lambda muc: 255 if muc > 10 else 0).getbbox()`. 
  - lambda nhận `muc` rồi trả `255 if muc > 10 else 0`; là hàm ngắn, chỉ chạy khi bên nhận gọi nó.
  - Điều kiện rút gọn: kiểm `muc > 10`; đúng lấy `255`, sai lấy `0`.
  - `alpha.point(lambda muc: 255 if muc > 10 else 0).getbbox`: Lấy hộp bao vùng pixel khác0; chỉ đo hộp, không crop ảnh nếu không gọi crop.
  - `alpha.point`: Áp biến đổi lên từng giá trị pixel/kênh bằng hàm nhỏ, giữ kích thước ảnh.

**app/services/xoa_nen_anh.py, dòng 54–59:**

```python
    if khung_ao is None:
        return False
    rong = khung_ao[2] - khung_ao[0]
    cao = khung_ao[3] - khung_ao[1]
    # Viền trong suốt bao quanh một hình chữ nhật đặc vẫn chưa phải nền áo đã tách.
    return so_trong >= so_vien * 0.95 and sum(bieu_do[11:]) < rong * cao * 0.98
```

- Dòng 54: Kiểm điều kiện `khung_ao is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 55: Kết thúc nhánh hiện tại và trả `False`. 
- Dòng 56: Tính vế phải rồi gán cho `rong`: `khung_ao[2] - khung_ao[0]`. 
- Dòng 57: Tính vế phải rồi gán cho `cao`: `khung_ao[3] - khung_ao[1]`. 
- Dòng 59: Kết thúc nhánh hiện tại và trả `so_trong >= so_vien * 0.95 and sum(bieu_do[11:]) < rong * cao * 0.98`. 
  - `sum`: Cộng các giá trị; Python sum và func.sum SQL khác nơi thực hiện. Đọc đúng đối tượng gọi.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 40 `sum(bieu_do[:11]) < dien_tich * 0.01 or sum(bieu_do[240:]) < dien_tich * 0.01`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 41 trả `False`; dòng 55 trả `False`; dòng 59 trả `so_trong >= so_vien * 0.95 and sum(bieu_do[11:]) < rong * cao * 0.98`
Dòng 60–61: chỉ là khoảng trống phân tách trình bày.

### Hàm `xoa_nen_anh` — dòng 62–94

**Nhiệm vụ theo source:** Hàm phụ thực hiện các bước theo phần thân bên dưới; tên `xoa_nen_anh` không tự tạo endpoint.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- **Chú thích trả về:** `bytes`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `noi_dung` | `bytes` | `Không có — bắt buộc khi gọi trực tiếp` | Nội dung chữ/biểu tượng; hình ảnh dùng MaAnhTaiLen. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [nen_trong_suot_hop_le](27_SERVICES_XOA_NEN_ANH.md) — source dòng 36; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — import ở dòng 22; gọi ở dòng 117; tham chiếu ở dòng 117.

**Model/bảng xuất hiện trực tiếp trong hàm:** Không có tên Model bảng được dùng trực tiếp. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 77 | `503` | `'Chưa cài bộ xóa nền. Cài requirements.txt và khởi động lại Backend'` |
| 80 | `503` | `'Không xử lý được nền ảnh. Kiểm tra mô hình isnet-general-use trong .cache/rembg và kết nối tải mô hình; ảnh gốc được giữ'` |
| 82 | `422` | `'Bộ xóa nền trả mặt nạ sai kích thước; ảnh gốc được giữ, không tự co hoặc dời áo'` |
| 88 | `422` | `'Không nhận diện được nền áo phù hợp. Hãy dùng ảnh rõ toàn bộ áo, có khoảng trống xung quanh; ảnh gốc được giữ'` |
| 93 | `413` | `'PNG sau xóa nền vượt 5MB; ảnh gốc được giữ'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/services/xoa_nen_anh.py, dòng 62–79:**

```python
def xoa_nen_anh(noi_dung: bytes) -> bytes:
    global phien_xoa_nen
    with Image.open(BytesIO(noi_dung)) as nguon:
        anh = nguon.convert("RGBA")
    if not nen_trong_suot_hop_le(anh):
        try:
            # Chạy cục bộ; chỉ dùng mask của AI, không dùng ảnh RGB do AI tạo lại.
            os.environ["REMBG_HOME"] = str(THU_MUC_MO_HINH)
            os.environ["U2NET_HOME"] = str(THU_MUC_MO_HINH)
            from rembg import new_session, remove
            with KHOA_XOA_NEN:
                if phien_xoa_nen is None:
                    phien_xoa_nen = new_session("isnet-general-use", providers=["CPUExecutionProvider"])
                mat_na = remove(anh.convert("RGB"), session=phien_xoa_nen, only_mask=True)
        except ImportError as loi:
            raise HTTPException(503, "Chưa cài bộ xóa nền. Cài requirements.txt và khởi động lại Backend") from loi
        except Exception as loi:
            nhat_ky.exception("Bộ xử lý nền ảnh sản phẩm không chạy được")
```

- Dòng 63: global cho phép gán lại tên cấp module `phien_xoa_nen`; cache phiên mô hình được chia sẻ trong tiến trình này, không phải giữa mọi máy/worker.
- Dòng 64: Quản lý ngữ cảnh `Image.open(BytesIO(noi_dung)) as nguon`. Khi ra khỏi with sẽ gọi cơ chế dọn tài nguyên của đối tượng; Lock nhả khóa, file đóng. Không mặc định đây là commit SQL.
- Dòng 65: Tính vế phải rồi gán cho `anh`: `nguon.convert('RGBA')`. 
  - `nguon.convert`: Đổi chế độ ảnh, như RGB/RGBA/L; không crop hoặc tự resize.
- Dòng 66: Kiểm điều kiện `not nen_trong_suot_hop_le(anh)`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 67: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 69: Tính vế phải rồi gán cho `os.environ['REMBG_HOME']`: `str(THU_MUC_MO_HINH)`. 
- Dòng 70: Tính vế phải rồi gán cho `os.environ['U2NET_HOME']`: `str(THU_MUC_MO_HINH)`. 
- Dòng 71: Import `new_session, remove`. rembg: tạo phiên mô hình xóa nền và lấy mặt nạ; ở source được import bên trong bước xử lý ảnh.
- Dòng 72: Quản lý ngữ cảnh `KHOA_XOA_NEN`. Khi ra khỏi with sẽ gọi cơ chế dọn tài nguyên của đối tượng; Lock nhả khóa, file đóng. Không mặc định đây là commit SQL.
- Dòng 73: Kiểm điều kiện `phien_xoa_nen is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 74: Tính vế phải rồi gán cho `phien_xoa_nen`: `new_session('isnet-general-use', providers=['CPUExecutionProvider'])`. 
  - `new_session`: Tạo phiên mô hình rembg, code chỉ làm khi chưa có cache phiên.
- Dòng 75: Tính vế phải rồi gán cho `mat_na`: `remove(anh.convert('RGB'), session=phien_xoa_nen, only_mask=True)`. 
  - `remove`: rembg với only_mask=True trả mặt nạ, không lấy RGB tái tạo từ mô hình.
  - `anh.convert`: Đổi chế độ ảnh, như RGB/RGBA/L; không crop hoặc tự resize.
- Dòng 76: Bắt `ImportError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 77: Ném `HTTPException(503, 'Chưa cài bộ xóa nền. Cài requirements.txt và khởi động lại Backend')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 78: Bắt `Exception` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 79: Thực hiện `nhat_ky.exception('Bộ xử lý nền ảnh sản phẩm không chạy được')`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.

**app/services/xoa_nen_anh.py, dòng 80–94:**

```python
            raise HTTPException(503, "Không xử lý được nền ảnh. Kiểm tra mô hình isnet-general-use trong .cache/rembg và kết nối tải mô hình; ảnh gốc được giữ") from loi
        if mat_na.size != anh.size:
            raise HTTPException(422, "Bộ xóa nền trả mặt nạ sai kích thước; ảnh gốc được giữ, không tự co hoặc dời áo")
        mat_na = mat_na.convert("L")
        # Bỏ nhiễu nền rất mờ, giữ mép mềm và alpha cũ của ảnh đầu vào.
        mat_na = mat_na.point(lambda muc: 0 if muc < 16 else 255 if muc > 239 else muc)
        anh.putalpha(ImageChops.multiply(anh.getchannel("A"), mat_na))
        if not nen_trong_suot_hop_le(anh):
            raise HTTPException(422, "Không nhận diện được nền áo phù hợp. Hãy dùng ảnh rõ toàn bộ áo, có khoảng trống xung quanh; ảnh gốc được giữ")
    bo_dem = BytesIO()
    anh.save(bo_dem, format="PNG")
    ket_qua = bo_dem.getvalue()
    if len(ket_qua) > DUNG_LUONG_TOI_DA:
        raise HTTPException(413, "PNG sau xóa nền vượt 5MB; ảnh gốc được giữ")
    return ket_qua
```

- Dòng 80: Ném `HTTPException(503, 'Không xử lý được nền ảnh. Kiểm tra mô hình isnet-general-use trong .cache/rembg và kết nối tải mô hình; ảnh gốc được giữ')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 81: Kiểm điều kiện `mat_na.size != anh.size`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 82: Ném `HTTPException(422, 'Bộ xóa nền trả mặt nạ sai kích thước; ảnh gốc được giữ, không tự co hoặc dời áo')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 83: Tính vế phải rồi gán cho `mat_na`: `mat_na.convert('L')`. 
  - `mat_na.convert`: Đổi chế độ ảnh, như RGB/RGBA/L; không crop hoặc tự resize.
- Dòng 85: Tính vế phải rồi gán cho `mat_na`: `mat_na.point(lambda muc: 0 if muc < 16 else 255 if muc > 239 else muc)`. 
  - lambda nhận `muc` rồi trả `0 if muc < 16 else 255 if muc > 239 else muc`; là hàm ngắn, chỉ chạy khi bên nhận gọi nó.
  - Điều kiện rút gọn: kiểm `muc < 16`; đúng lấy `0`, sai lấy `255 if muc > 239 else muc`.
  - Điều kiện rút gọn: kiểm `muc > 239`; đúng lấy `255`, sai lấy `muc`.
  - `mat_na.point`: Áp biến đổi lên từng giá trị pixel/kênh bằng hàm nhỏ, giữ kích thước ảnh.
- Dòng 86: Thực hiện `anh.putalpha(ImageChops.multiply(anh.getchannel('A'), mat_na))`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `anh.putalpha`: Thay alpha của ảnh, giữ kênh RGB; trong service nền nhân với alpha cũ.
- Dòng 87: Kiểm điều kiện `not nen_trong_suot_hop_le(anh)`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 88: Ném `HTTPException(422, 'Không nhận diện được nền áo phù hợp. Hãy dùng ảnh rõ toàn bộ áo, có khoảng trống xung quanh; ảnh gốc được giữ')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 89: Tính vế phải rồi gán cho `bo_dem`: `BytesIO()`. 
- Dòng 90: Thực hiện `anh.save(bo_dem, format='PNG')`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 91: Tính vế phải rồi gán cho `ket_qua`: `bo_dem.getvalue()`. 
- Dòng 92: Kiểm điều kiện `len(ket_qua) > DUNG_LUONG_TOI_DA`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 93: Ném `HTTPException(413, 'PNG sau xóa nền vượt 5MB; ảnh gốc được giữ')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 94: Kết thúc nhánh hiện tại và trả `ket_qua`. 


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 66 `not nen_trong_suot_hop_le(anh)`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Bỏ hoặc đảo điều kiện làm phần xử lý chỉ dành cho trường hợp đó chạy sai/không chạy.
- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 94 trả `ket_qua`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [nen_trong_suot_hop_le](27_SERVICES_XOA_NEN_ANH.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
## Sơ đồ lần theo source

```mermaid
flowchart TD
    A[Byte ảnh sản phẩm] --> B[Sao lưu ảnh gốc theo SHA256 khi bên gọi yêu cầu]
    C[Hàm xóa nền nhận byte ảnh] --> D{Alpha đã đạt kiểm tra?}
    D -- Có --> E[Giữ ảnh và mã hóa PNG]
    D -- Chưa --> F[Khởi tạo phiên rembg khi cần]
    F --> G[Lấy mặt nạ giữ nguyên kích thước]
    G --> H[Nhân mặt nạ với alpha gốc và giữ RGB]
    H --> I[Kiểm alpha và dung lượng]
    I --> J[Trả byte PNG hoặc báo lỗi]
    E --> J
```

Sơ đồ chỉ minh họa đường liên kết; thứ tự kiểm tra/nhánh lỗi cụ thể phải đọc theo khối source. Không giả định mọi dependency chạy sau kiểm body hoặc mọi hàm đều truy cập database.

## Ví dụ đọc luồng, không thực thi

**Đầu vào/tình huống:** PNG RGBA đã có alpha phù hợp theo kiểm tra hiện tại.

**Kết quả theo nhánh source:** Bỏ bước chạy model, mã hóa PNG và kiểm dung lượng đầu ra. Nếu phải xử lý nhưng mask sai kích thước thì422, không resize.

**Điểm cần giải thích:** Service trả bytes; API gọi bên ngoài mới quản lý file/bản ghi.

Các mã/giá/lượng ví dụ chỉ minh họa khi có ghi giả định, không phải dữ liệu thật vừa đọc. Không có request được gửi trong lượt viết bài.

## Năm câu vấn đáp cuối file

1. Chỉ vào `sao_luu_anh_goc`: nhiệm vụ và nơi được gọi/import là gì? Nếu file không có hàm, vì sao cần nhận diện đúng điều đó?
2. Chọn một tham số/trường/biến trong đoạn source trên: dữ liệu đến từ đâu, kiểu gì, mặc định hay bắt buộc?
3. Chỉ một điều kiện/validator/constraint trong file: nó chặn điều gì, bỏ đi ảnh hưởng cụ thể thế nào? Nếu file không có, trách nhiệm đó nằm ở file nào liên quan?
4. File này có trực tiếp truy vấn/commit DB hoặc ghi file không? Chỉ đúng dòng; phân biệt khai báo Model/Schema và tác động thực tế.
5. Lần theo một lời gọi sang bài đích: đầu ra được bên gọi sử dụng ra sao, lỗi lan về đâu? Với gói trống, giải thích vì sao không có response nghiệp vụ.

## Tự kiểm trước khi bảo vệ

Đọc lại bảng tham số/thuộc tính và hỏi đáp ngay sau từng hàm/lớp. Không học thuộc tên rồi bỏ qua nhánh; cần chỉ được dòng điều kiện, return và nơi chốt giao dịch cụ thể.

Tài liệu phân tích tĩnh từ source; không xác nhận đã chạy API, xử lý ảnh, kiểm DB hoặc tình huống đồng thời. Không đọc .env hoặc đưa token/hash người thật vào bài. Chưa có bằng chứng runtime không được nói là đã kiểm thử thành công.
