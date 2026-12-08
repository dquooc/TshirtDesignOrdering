# 11 — Đọc trực tiếp app/api/hinh_anh_san_pham.py

Ngày đối chiếu: **09/12/2026** — Asia/Saigon. Source [app/api/hinh_anh_san_pham.py](../../app/api/hinh_anh_san_pham.py), **346 dòng**. [Lộ trình](00_LO_TRINH.md).

## Nhiệm vụ và điều cần hiểu

Upload, liên kết ảnh, đại diện và thao tác quản trị.

- Phân biệt POST JSON lưu đường dẫn với POST /tai-len nhận multipart. File mới được chuẩn hóa, tùy chọn xóa nền, lưu file riêng và chỉ lưu đường dẫn trong DB.
- Mặc định tự xóa nền khi không là ảnh chính nếu khách không gửi cờ; sao lưu byte gốc trước xử lý. rembg chỉ dùng mặt nạ, không tạo một file vật lý cho mỗi màu.
- ma_luot_tai tạo tên uuid5 ổn định khi có mã, giúp đối chiếu yêu cầu gửi lại; cùng mã nhưng khác nội dung trả409. Không có mã dùng uuid4.
- Đặt đại diện khóa SanPham trước, bỏ cờ các ảnh khác rồi đặt một ảnh. MaBienThe có thể NULL cho ảnh chung; nếu có phải thuộc đúng sản phẩm.
- da_goi_commit giúp quyết định có giữ file khi kết quả commit có thể chưa rõ. Filesystem không tự rollback cùng SQL; do đó không nói upload là giao dịch nguyên tử cả file và DB.
- Không có cột trạng thái ảnh ở Schema này. DELETE xóa bản ghi ảnh, không tự xóa tệp vật lý hoặc ảnh đã nhúng trong snapshot.

Code trích nguyên văn theo từng khoảng dòng, tối đa 18 dòng mỗi khối. Một khối có thể là đoạn giữa hàm/câu lệnh nhiều dòng, không phải chương trình độc lập để copy chạy. Các đoạn lặp dùng cùng mục cú pháp; không bỏ qua nhánh có nghiệp vụ riêng. Số dòng là mốc source lúc xuất.

## Import và liên kết file

| Dòng | Import | Vai trò | Liên kết bài đích |
| --- | --- | --- | --- |
| 3 | `from pathlib import Path` | Import `Path`. Path: ghép/chuẩn hóa và kiểm tra đường dẫn tệp, không phải URL API. Path: Nếu lấy từ fastapi: khai báo tham số đường dẫn; nếu lấy từ pathlib: xử lý đường dẫn tệp. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 4 | `from uuid import UUID, NAMESPACE_URL, uuid4, uuid5` | Import `UUID, NAMESPACE_URL, uuid4, uuid5`. UUID/uuid4/uuid5: mã định dạng UUID, mã ngẫu nhiên hoặc mã xác định theo dữ liệu đầu vào. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 6 | `from fastapi import APIRouter, Depends, File, Form, HTTPException, Response, UploadFile, status` | Import `APIRouter, Depends, File, Form, HTTPException, Response, UploadFile, status`. FastAPI: nhận HTTP, khai báo tham số, dependency, quyền và phản hồi; từng tên được giải thích bên dưới khi xuất hiện. APIRouter: Nhóm đường dẫn API; prefix ghép với đường dẫn của decorator. Depends: FastAPI gọi thành phần phụ thuộc để lấy dữ liệu/kiểm quyền, thay vì khách tự gửi đối tượng này. File: Khai báo file từ multipart/form-data; File(...) yêu cầu có tệp. Form: Khai báo trường form đi cùng tệp, không đọc từ JSON body. HTTPException: Dừng luồng bằng lỗi HTTP với status_code/detail; không tự rollback. Response: Phản hồi HTTP có thể rỗng204 hoặc byte ảnh; không bắt buộc JSON. UploadFile: Đối tượng file upload; đọc stream bằng tep.file, phải đóng tài nguyên. status: Các hằng số mã HTTP, như HTTP_409_CONFLICT =409. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 7 | `from sqlalchemy import select, update` | Import `select, update`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. select: Tạo truy vấn đọc; where/join/order_by bổ sung điều kiện. update: Tạo câu cập nhật; cần where để giới hạn bản ghi và commit để xác nhận. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 8 | `from sqlalchemy.exc import SQLAlchemyError` | Import `SQLAlchemyError`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. SQLAlchemyError: Lớp lỗi chung của SQLAlchemy; xử lý503 theo code, không phải mọi lỗi Python. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 9 | `from sqlalchemy.orm import Session` | Import `Session`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. Session: Phiên SQLAlchemy được truyền xuyên luồng; đóng sau request, không mở phiên khác cho từng bước. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 11 | `from app.core.phan_quyen import yeu_cau_vai_tro` | Lấy `yeu_cau_vai_tro` từ module dự án `app.core.phan_quyen`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [yeu_cau_vai_tro](05_PHAN_QUYEN.md) |
| 12 | `from app.db.database import lay_phien_csdl` | Lấy `lay_phien_csdl` từ module dự án `app.db.database`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [lay_phien_csdl](02_DATABASE.md) |
| 13 | `from app.models import BienTheSanPham, HinhAnhSanPham, SanPham, VungThietKe` | Lấy `BienTheSanPham, HinhAnhSanPham, SanPham, VungThietKe` từ module dự án `app.models`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [BienTheSanPham](34_MODELS_SAN_PHAM.md), [HinhAnhSanPham](34_MODELS_SAN_PHAM.md), [SanPham](34_MODELS_SAN_PHAM.md), [VungThietKe](34_MODELS_SAN_PHAM.md) |
| 14 | `from app.schemas.bien_the_san_pham import GIA_TRI_INT_TOI_DA` | Lấy `GIA_TRI_INT_TOI_DA` từ module dự án `app.schemas.bien_the_san_pham`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [GIA_TRI_INT_TOI_DA](37_SCHEMAS_BIEN_THE_SAN_PHAM.md) |
| 15 | `from app.schemas.hinh_anh_san_pham import CapNhatHinhAnhSanPham, TaoHinhAnhSanPham, ThongTinHinhAnhSanPham, LoaiAnhSanPham` | Lấy `CapNhatHinhAnhSanPham, TaoHinhAnhSanPham, ThongTinHinhAnhSanPham, LoaiAnhSanPham` từ module dự án `app.schemas.hinh_anh_san_pham`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [CapNhatHinhAnhSanPham](40_SCHEMAS_HINH_ANH_SAN_PHAM.md), [TaoHinhAnhSanPham](40_SCHEMAS_HINH_ANH_SAN_PHAM.md), [ThongTinHinhAnhSanPham](40_SCHEMAS_HINH_ANH_SAN_PHAM.md), [LoaiAnhSanPham](40_SCHEMAS_HINH_ANH_SAN_PHAM.md) |
| 21 | `from app.services.tep_anh import chuan_hoa_tep_anh` | Lấy `chuan_hoa_tep_anh` từ module dự án `app.services.tep_anh`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [chuan_hoa_tep_anh](26_SERVICES_TEP_ANH.md) |
| 22 | `from app.services.xoa_nen_anh import sao_luu_anh_goc, xoa_nen_anh` | Lấy `sao_luu_anh_goc, xoa_nen_anh` từ module dự án `app.services.xoa_nen_anh`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [sao_luu_anh_goc](27_SERVICES_XOA_NEN_ANH.md), [xoa_nen_anh](27_SERVICES_XOA_NEN_ANH.md) |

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

**app/api/hinh_anh_san_pham.py, dòng 1–1:**

```python
"""API cho hinh anh san pham."""
```

- Dòng 1: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.

Dòng 2–2: chỉ là khoảng trống phân tách trình bày.

**app/api/hinh_anh_san_pham.py, dòng 3–3:**

```python
from pathlib import Path
```

- Dòng 3: Import `Path`. Path: ghép/chuẩn hóa và kiểm tra đường dẫn tệp, không phải URL API. Path: Nếu lấy từ fastapi: khai báo tham số đường dẫn; nếu lấy từ pathlib: xử lý đường dẫn tệp.

**app/api/hinh_anh_san_pham.py, dòng 4–4:**

```python
from uuid import UUID, NAMESPACE_URL, uuid4, uuid5
```

- Dòng 4: Import `UUID, NAMESPACE_URL, uuid4, uuid5`. UUID/uuid4/uuid5: mã định dạng UUID, mã ngẫu nhiên hoặc mã xác định theo dữ liệu đầu vào.

Dòng 5–5: chỉ là khoảng trống phân tách trình bày.

**app/api/hinh_anh_san_pham.py, dòng 6–6:**

```python
from fastapi import APIRouter, Depends, File, Form, HTTPException, Response, UploadFile, status
```

- Dòng 6: Import `APIRouter, Depends, File, Form, HTTPException, Response, UploadFile, status`. FastAPI: nhận HTTP, khai báo tham số, dependency, quyền và phản hồi; từng tên được giải thích bên dưới khi xuất hiện. APIRouter: Nhóm đường dẫn API; prefix ghép với đường dẫn của decorator. Depends: FastAPI gọi thành phần phụ thuộc để lấy dữ liệu/kiểm quyền, thay vì khách tự gửi đối tượng này. File: Khai báo file từ multipart/form-data; File(...) yêu cầu có tệp. Form: Khai báo trường form đi cùng tệp, không đọc từ JSON body. HTTPException: Dừng luồng bằng lỗi HTTP với status_code/detail; không tự rollback. Response: Phản hồi HTTP có thể rỗng204 hoặc byte ảnh; không bắt buộc JSON. UploadFile: Đối tượng file upload; đọc stream bằng tep.file, phải đóng tài nguyên. status: Các hằng số mã HTTP, như HTTP_409_CONFLICT =409.

**app/api/hinh_anh_san_pham.py, dòng 7–7:**

```python
from sqlalchemy import select, update
```

- Dòng 7: Import `select, update`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. select: Tạo truy vấn đọc; where/join/order_by bổ sung điều kiện. update: Tạo câu cập nhật; cần where để giới hạn bản ghi và commit để xác nhận.

**app/api/hinh_anh_san_pham.py, dòng 8–8:**

```python
from sqlalchemy.exc import SQLAlchemyError
```

- Dòng 8: Import `SQLAlchemyError`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. SQLAlchemyError: Lớp lỗi chung của SQLAlchemy; xử lý503 theo code, không phải mọi lỗi Python.

**app/api/hinh_anh_san_pham.py, dòng 9–9:**

```python
from sqlalchemy.orm import Session
```

- Dòng 9: Import `Session`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. Session: Phiên SQLAlchemy được truyền xuyên luồng; đóng sau request, không mở phiên khác cho từng bước.

Dòng 10–10: chỉ là khoảng trống phân tách trình bày.

**app/api/hinh_anh_san_pham.py, dòng 11–11:**

```python
from app.core.phan_quyen import yeu_cau_vai_tro
```

- Dòng 11: Lấy `yeu_cau_vai_tro` từ module dự án `app.core.phan_quyen`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/api/hinh_anh_san_pham.py, dòng 12–12:**

```python
from app.db.database import lay_phien_csdl
```

- Dòng 12: Lấy `lay_phien_csdl` từ module dự án `app.db.database`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/api/hinh_anh_san_pham.py, dòng 13–13:**

```python
from app.models import BienTheSanPham, HinhAnhSanPham, SanPham, VungThietKe
```

- Dòng 13: Lấy `BienTheSanPham, HinhAnhSanPham, SanPham, VungThietKe` từ module dự án `app.models`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/api/hinh_anh_san_pham.py, dòng 14–14:**

```python
from app.schemas.bien_the_san_pham import GIA_TRI_INT_TOI_DA
```

- Dòng 14: Lấy `GIA_TRI_INT_TOI_DA` từ module dự án `app.schemas.bien_the_san_pham`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/api/hinh_anh_san_pham.py, dòng 15–20:**

```python
from app.schemas.hinh_anh_san_pham import (
    CapNhatHinhAnhSanPham,
    TaoHinhAnhSanPham,
    ThongTinHinhAnhSanPham,
    LoaiAnhSanPham,
)
```

- Dòng 15: Lấy `CapNhatHinhAnhSanPham, TaoHinhAnhSanPham, ThongTinHinhAnhSanPham, LoaiAnhSanPham` từ module dự án `app.schemas.hinh_anh_san_pham`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/api/hinh_anh_san_pham.py, dòng 21–21:**

```python
from app.services.tep_anh import chuan_hoa_tep_anh
```

- Dòng 21: Lấy `chuan_hoa_tep_anh` từ module dự án `app.services.tep_anh`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/api/hinh_anh_san_pham.py, dòng 22–22:**

```python
from app.services.xoa_nen_anh import sao_luu_anh_goc, xoa_nen_anh
```

- Dòng 22: Lấy `sao_luu_anh_goc, xoa_nen_anh` từ module dự án `app.services.xoa_nen_anh`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

Dòng 23–24: chỉ là khoảng trống phân tách trình bày.

**app/api/hinh_anh_san_pham.py, dòng 25–25:**

```python
router = APIRouter(prefix="/hinh-anh", tags=["hinh-anh"])
```

- Dòng 25: Tính vế phải rồi gán cho `router`: `APIRouter(prefix='/hinh-anh', tags=['hinh-anh'])`. 

**app/api/hinh_anh_san_pham.py, dòng 26–26:**

```python
GOC_DU_AN = Path(__file__).resolve().parents[2]
```

- Dòng 26: Tính vế phải rồi gán cho `GOC_DU_AN`: `Path(__file__).resolve().parents[2]`. 
  - `Path(__file__).resolve`: Chuẩn hóa đường dẫn để so phạm vi và tránh đi ra ngoài thư mục cho phép.

**app/api/hinh_anh_san_pham.py, dòng 27–27:**

```python
THU_MUC_ANH = GOC_DU_AN / "app/static/hinh_anh/san_pham"
```

- Dòng 27: Tính vế phải rồi gán cho `THU_MUC_ANH`: `GOC_DU_AN / 'app/static/hinh_anh/san_pham'`. 

Dòng 28–29: chỉ là khoảng trống phân tách trình bày.

### Hàm `_kiem_tra_bien_the_cua_san_pham` — dòng 30–45

**Nhiệm vụ theo source:** Hàm phụ thực hiện các bước theo phần thân bên dưới; tên `_kiem_tra_bien_the_cua_san_pham` không tự tạo endpoint.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- **Chú thích trả về:** `None`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `ma_bien_the` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Mã tổ hợp sản phẩm/màu/size, dùng giá và tồn riêng. |
| `ma_san_pham` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Mã sản phẩm cụ thể; khác MaLoaiAo và MaBienThe. |
| `phien_csdl` | `Session` | `Không có — bắt buộc khi gọi trực tiếp` | Session do bên gọi truyền, tiếp tục cùng giao dịch; không tự nhận từ khách. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- Không xác định lời gọi đích nội bộ khác từ các tên import/tên gọi tường minh; lời gọi thư viện/động được đọc ngay trong khối source.

**Ai gọi/đăng ký tên này?**

- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — gọi ở dòng 122, 201, 251.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.BienTheSanPham`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 42 | `422 (status.HTTP_422_UNPROCESSABLE_ENTITY)` | `'Biến thể không tồn tại hoặc không thuộc sản phẩm'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/hinh_anh_san_pham.py, dòng 30–45:**

```python
def _kiem_tra_bien_the_cua_san_pham(
    ma_bien_the: int, ma_san_pham: int, phien_csdl: Session
) -> None:
    cau_lenh = (
        select(BienTheSanPham.ma_bien_the)
        .where(
            BienTheSanPham.ma_bien_the == ma_bien_the,
            BienTheSanPham.ma_san_pham == ma_san_pham,
        )
        .with_hint(BienTheSanPham.__table__, "WITH (HOLDLOCK)", dialect_name="mssql")
    )
    if phien_csdl.scalar(cau_lenh) is None:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Biến thể không tồn tại hoặc không thuộc sản phẩm",
        )
```

- Dòng 33: Tính vế phải rồi gán cho `cau_lenh`: `select(BienTheSanPham.ma_bien_the).where(BienTheSanPham.ma_bien_the == ma_bien_the, BienTheSanPham.ma_san_pham == ma_san_pham).with_hint(BienTheSanPham.__table__, 'WITH (HOLDLOCK)', dialect_name='mssql')`. 
  - `select(BienTheSanPham.ma_bien_the).where(BienTheSanPham.ma_bien_the == ma_bien_the, BienTheSanPham.ma_san_pham == ma_san_pham).with_hint`: Gắn gợi ý SQL Server: HOLDLOCK giữ khóa đọc theo phạm vi giao dịch; UPDLOCK khóa cập nhật; ROWLOCK yêu cầu ưu tiên khóa dòng, vẫn có thể nâng cấp khóa.
  - `select(BienTheSanPham.ma_bien_the).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
- Dòng 41: Kiểm điều kiện `phien_csdl.scalar(cau_lenh) is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 42: Ném `HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail='Biến thể không tồn tại hoặc không thuộc sản phẩm')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 41 `phien_csdl.scalar(cau_lenh) is None`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: Không có return giá trị rõ ràng; nếu có yield thì bên dùng nhận giá trị qua generator, nếu đi hết thân bình thường thì trả None.
Dòng 46–47: chỉ là khoảng trống phân tách trình bày.

### Hàm `_khoa_san_pham` — dòng 48–55

**Nhiệm vụ theo source:** Hàm phụ thực hiện các bước theo phần thân bên dưới; tên `_khoa_san_pham` không tự tạo endpoint.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- **Chú thích trả về:** `bool`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `ma_san_pham` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Mã sản phẩm cụ thể; khác MaLoaiAo và MaBienThe. |
| `phien_csdl` | `Session` | `Không có — bắt buộc khi gọi trực tiếp` | Session do bên gọi truyền, tiếp tục cùng giao dịch; không tự nhận từ khách. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- Không xác định lời gọi đích nội bộ khác từ các tên import/tên gọi tường minh; lời gọi thư viện/động được đọc ngay trong khối source.

**Ai gọi/đăng ký tên này?**

- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — gọi ở dòng 119, 194, 289.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.SanPham`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

**app/api/hinh_anh_san_pham.py, dòng 48–55:**

```python
def _khoa_san_pham(ma_san_pham: int, phien_csdl: Session) -> bool:
    # Cac thao tac dat anh chinh cung khoa san pham truoc khi sua anh.
    cau_lenh = (
        select(SanPham.ma_san_pham)
        .where(SanPham.ma_san_pham == ma_san_pham)
        .with_hint(SanPham.__table__, "WITH (UPDLOCK)", dialect_name="mssql")
    )
    return phien_csdl.scalar(cau_lenh) is not None
```

- Dòng 50: Tính vế phải rồi gán cho `cau_lenh`: `select(SanPham.ma_san_pham).where(SanPham.ma_san_pham == ma_san_pham).with_hint(SanPham.__table__, 'WITH (UPDLOCK)', dialect_name='mssql')`. 
  - `select(SanPham.ma_san_pham).where(SanPham.ma_san_pham == ma_san_pham).with_hint`: Gắn gợi ý SQL Server: HOLDLOCK giữ khóa đọc theo phạm vi giao dịch; UPDLOCK khóa cập nhật; ROWLOCK yêu cầu ưu tiên khóa dòng, vẫn có thể nâng cấp khóa.
  - `select(SanPham.ma_san_pham).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
- Dòng 55: Kết thúc nhánh hiện tại và trả `phien_csdl.scalar(cau_lenh) is not None`. 
  - `phien_csdl.scalar`: Với Session.scalar: thực hiện câu và lấy giá trị đầu của hàng đầu hoặc None. Khi func.scalar_subquery/biểu thức khác thì đọc đúng ngữ cảnh, không tự coi là chạy Session.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 55 trả `phien_csdl.scalar(cau_lenh) is not None`
Dòng 56–57: chỉ là khoảng trống phân tách trình bày.

### Hàm `_bo_co_anh_chinh` — dòng 58–72

**Nhiệm vụ theo source:** Hàm phụ thực hiện các bước theo phần thân bên dưới; tên `_bo_co_anh_chinh` không tự tạo endpoint.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- **Chú thích trả về:** `None`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `ma_san_pham` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Mã sản phẩm cụ thể; khác MaLoaiAo và MaBienThe. |
| `phien_csdl` | `Session` | `Không có — bắt buộc khi gọi trực tiếp` | Session do bên gọi truyền, tiếp tục cùng giao dịch; không tự nhận từ khách. |
| `ma_anh_giu_lai` | `int \| None` | `None` | Dữ liệu do bên gọi truyền; đối chiếu bảng nơi gọi và biểu thức sử dụng bên dưới. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- Không xác định lời gọi đích nội bộ khác từ các tên import/tên gọi tường minh; lời gọi thư viện/động được đọc ngay trong khối source.

**Ai gọi/đăng ký tên này?**

- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — gọi ở dòng 160, 206, 308.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.HinhAnhSanPham`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

**app/api/hinh_anh_san_pham.py, dòng 58–72:**

```python
def _bo_co_anh_chinh(
    ma_san_pham: int, phien_csdl: Session, ma_anh_giu_lai: int | None = None
) -> None:
    cau_lenh = (
        update(HinhAnhSanPham)
        .where(
            HinhAnhSanPham.ma_san_pham == ma_san_pham,
            HinhAnhSanPham.la_anh_chinh == 1,
        )
        .values(la_anh_chinh=False)
        .execution_options(synchronize_session=False)
    )
    if ma_anh_giu_lai is not None:
        cau_lenh = cau_lenh.where(HinhAnhSanPham.ma_hinh_anh != ma_anh_giu_lai)
    phien_csdl.execute(cau_lenh)
```

- Dòng 61: Tính vế phải rồi gán cho `cau_lenh`: `update(HinhAnhSanPham).where(HinhAnhSanPham.ma_san_pham == ma_san_pham, HinhAnhSanPham.la_anh_chinh == 1).values(la_anh_chinh=False).execution_options(synchronize_session=False)`. 
  - `update(HinhAnhSanPham).where(HinhAnhSanPham.ma_san_pham == ma_san_pham, HinhAnhSanPham.la_anh_chinh == 1).values(la_anh_chinh=False).execution_options`: Ở synchronize_session=False, không đồng bộ tự động mọi đối tượng ORM đã nằm trong Session; không tắt ràng buộc DB và không bỏ commit.
  - `update(HinhAnhSanPham).where(HinhAnhSanPham.ma_san_pham == ma_san_pham, HinhAnhSanPham.la_anh_chinh == 1).values`: Gán các cột cho UPDATE/INSERT bằng đối số tên hoặc **dict, không phải lọc hàng.
  - `update(HinhAnhSanPham).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
- Dòng 70: Kiểm điều kiện `ma_anh_giu_lai is not None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 71: Tính vế phải rồi gán cho `cau_lenh`: `cau_lenh.where(HinhAnhSanPham.ma_hinh_anh != ma_anh_giu_lai)`. 
  - `cau_lenh.where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
- Dòng 72: Thực hiện `phien_csdl.execute(cau_lenh)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.execute`: Thực hiện câu SQLAlchemy trong Session; kết quả có thể là các hàng, cần scalars/mappings theo cách lấy dữ liệu.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 70 `ma_anh_giu_lai is not None`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Bỏ hoặc đảo điều kiện làm phần xử lý chỉ dành cho trường hợp đó chạy sai/không chạy.
- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: Không có return giá trị rõ ràng; nếu có yield thì bên dùng nhận giá trị qua generator, nếu đi hết thân bình thường thì trả None.
Dòng 73–74: chỉ là khoảng trống phân tách trình bày.

### Hàm `_lay_hinh_anh_de_cap_nhat` — dòng 75–88

**Nhiệm vụ theo source:** Hàm phụ thực hiện các bước theo phần thân bên dưới; tên `_lay_hinh_anh_de_cap_nhat` không tự tạo endpoint.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- **Chú thích trả về:** `HinhAnhSanPham`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `ma_hinh_anh` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Mã ảnh nền/đại diện của sản phẩm. |
| `phien_csdl` | `Session` | `Không có — bắt buộc khi gọi trực tiếp` | Session do bên gọi truyền, tiếp tục cùng giao dịch; không tự nhận từ khách. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- Không xác định lời gọi đích nội bộ khác từ các tên import/tên gọi tường minh; lời gọi thư viện/động được đọc ngay trong khối source.

**Ai gọi/đăng ký tên này?**

- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — gọi ở dòng 249, 336.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.HinhAnhSanPham`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 85 | `404 (status.HTTP_404_NOT_FOUND)` | `'Không tìm thấy hình ảnh sản phẩm'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/hinh_anh_san_pham.py, dòng 75–88:**

```python
def _lay_hinh_anh_de_cap_nhat(ma_hinh_anh: int, phien_csdl: Session) -> HinhAnhSanPham:
    cau_lenh = (
        select(HinhAnhSanPham)
        .where(HinhAnhSanPham.ma_hinh_anh == ma_hinh_anh)
        .with_hint(HinhAnhSanPham.__table__, "WITH (UPDLOCK)", dialect_name="mssql")
    )
    hinh_anh = None
    if -GIA_TRI_INT_TOI_DA - 1 <= ma_hinh_anh <= GIA_TRI_INT_TOI_DA:
        hinh_anh = phien_csdl.scalar(cau_lenh)
    if hinh_anh is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy hình ảnh sản phẩm"
        )
    return hinh_anh
```

- Dòng 76: Tính vế phải rồi gán cho `cau_lenh`: `select(HinhAnhSanPham).where(HinhAnhSanPham.ma_hinh_anh == ma_hinh_anh).with_hint(HinhAnhSanPham.__table__, 'WITH (UPDLOCK)', dialect_name='mssql')`. 
  - `select(HinhAnhSanPham).where(HinhAnhSanPham.ma_hinh_anh == ma_hinh_anh).with_hint`: Gắn gợi ý SQL Server: HOLDLOCK giữ khóa đọc theo phạm vi giao dịch; UPDLOCK khóa cập nhật; ROWLOCK yêu cầu ưu tiên khóa dòng, vẫn có thể nâng cấp khóa.
  - `select(HinhAnhSanPham).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
- Dòng 81: Tính vế phải rồi gán cho `hinh_anh`: `None`. 
- Dòng 82: Kiểm điều kiện `-GIA_TRI_INT_TOI_DA - 1 <= ma_hinh_anh <= GIA_TRI_INT_TOI_DA`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 83: Tính vế phải rồi gán cho `hinh_anh`: `phien_csdl.scalar(cau_lenh)`. 
- Dòng 84: Kiểm điều kiện `hinh_anh is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 85: Ném `HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Không tìm thấy hình ảnh sản phẩm')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 88: Kết thúc nhánh hiện tại và trả `hinh_anh`. 


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 82 `-GIA_TRI_INT_TOI_DA - 1 <= ma_hinh_anh <= GIA_TRI_INT_TOI_DA`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Bỏ hoặc đảo điều kiện làm phần xử lý chỉ dành cho trường hợp đó chạy sai/không chạy.
- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 88 trả `hinh_anh`
Dòng 89–90: chỉ là khoảng trống phân tách trình bày.

### Hàm `tai_anh_san_pham` — dòng 91–179

**Nhiệm vụ theo source:** Hàm phụ thực hiện các bước theo phần thân bên dưới; tên `tai_anh_san_pham` không tự tạo endpoint.

- **HTTP:** `POST /hinh-anh/tai-len`. Decorator từ dòng 91.
- **Response Schema:** `ThongTinHinhAnhSanPham`; khác chú thích return Python.
- **Mã thành công cấu hình:** `201`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `[Depends(yeu_cau_vai_tro('quan_tri'))]`; `Depends(lay_phien_csdl)`
- Lỗi dữ liệu yêu cầu có thể422 qua FastAPI/Pydantic; lỗi thiếu JWT401 hoặc sai vai trò403 đến từ dependency tương ứng, không cần lặp trong thân endpoint.
- **Chú thích trả về:** `ThongTinHinhAnhSanPham`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `tep` | `UploadFile` | `File(...)` | Từ tệp multipart/form-data, theo khai báo `File(...)`. |
| `ma_san_pham` | `int` | `Form(..., gt=0, le=GIA_TRI_INT_TOI_DA)` | Từ trường form multipart, theo khai báo `Form(..., gt=0, le=GIA_TRI_INT_TOI_DA)`. |
| `loai_anh` | `LoaiAnhSanPham` | `Form('mat_truoc')` | Từ trường form multipart, theo khai báo `Form('mat_truoc')`. |
| `ma_bien_the` | `int \| None` | `Form(None, gt=0, le=GIA_TRI_INT_TOI_DA)` | Từ trường form multipart, theo khai báo `Form(None, gt=0, le=GIA_TRI_INT_TOI_DA)`. |
| `la_anh_chinh` | `bool` | `Form(False)` | Từ trường form multipart, theo khai báo `Form(False)`. |
| `ma_luot_tai` | `UUID \| None` | `Form(None)` | Từ trường form multipart, theo khai báo `Form(None)`. |
| `tu_dong_xoa_nen` | `bool \| None` | `Form(None)` | Từ trường form multipart, theo khai báo `Form(None)`. |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [yeu_cau_vai_tro](05_PHAN_QUYEN.md) — source dòng 9; xem thân hàm đó để theo tiếp tác động.
- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.
- [chuan_hoa_tep_anh](26_SERVICES_TEP_ANH.md) — source dòng 12; xem thân hàm đó để theo tiếp tác động.
- [sao_luu_anh_goc](27_SERVICES_XOA_NEN_ANH.md) — source dòng 22; xem thân hàm đó để theo tiếp tác động.
- [xoa_nen_anh](27_SERVICES_XOA_NEN_ANH.md) — source dòng 62; xem thân hàm đó để theo tiếp tác động.
- [_khoa_san_pham](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 48; xem thân hàm đó để theo tiếp tác động.
- [_kiem_tra_bien_the_cua_san_pham](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 30; xem thân hàm đó để theo tiếp tác động.
- [_bo_co_anh_chinh](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.
- [HinhAnhSanPham](34_MODELS_SAN_PHAM.md) — source dòng 187; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Frontend có các chỗ gọi cùng nhóm URL: `app/static/js/gio_hang.js:44`, `app/static/js/khach_hang.js:126`, `app/static/js/quan_tri_san_pham.js:108`, `app/static/js/quan_tri_tai_anh.js:115`, `app/static/js/quan_tri_tai_anh.js:152`, `app/static/js/quan_tri_vung_thiet_ke.js:95`, `app/static/js/quan_tri_vung_thiet_ke.js:513`, `app/static/js/san_pham.js:53`, `app/static/js/thiet_ke.js:95`, `app/static/js/thiet_ke_nen_tang.js:430`. Đây là chỉ mục theo tiền tố chuỗi; không khẳng định mọi dòng gọi đúng endpoint con này. Đối chiếu chuỗi URL và phuong_thuc.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.HinhAnhSanPham`, `dbo.VungThietKe`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** dòng 138 `phien_csdl.commit()`; dòng 163 `phien_csdl.add(anh)`; dòng 164 `phien_csdl.flush()`; dòng 165 `phien_csdl.refresh(anh)`; dòng 168 `phien_csdl.commit()`; dòng 171 `phien_csdl.rollback()`

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 120 | `422` | `'Sản phẩm không tồn tại'` |
| 136 | `409` | `'Mã lượt tải đã dùng cho nội dung khác. Hãy đối chiếu danh sách ảnh.'` |
| 149 | `422` | `'Ảnh nhỏ hơn vùng in hiện tại; hãy chọn ảnh đúng hệ tọa độ.'` |
| 154 | `409` | `'Tên tệp đã tồn tại với nội dung khác; không ghi đè ảnh'` |
| 177 | `503` | `'Không thể lưu ảnh sản phẩm; hãy đối chiếu danh sách trước khi thử lại'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/hinh_anh_san_pham.py, dòng 91–108:**

```python
@router.post(
    "/tai-len",
    response_model=ThongTinHinhAnhSanPham,
    status_code=201,
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def tai_anh_san_pham(
    tep: UploadFile = File(...),
    ma_san_pham: int = Form(..., gt=0, le=GIA_TRI_INT_TOI_DA),
    loai_anh: LoaiAnhSanPham = Form("mat_truoc"),
    ma_bien_the: int | None = Form(None, gt=0, le=GIA_TRI_INT_TOI_DA),
    la_anh_chinh: bool = Form(False),
    ma_luot_tai: UUID | None = Form(None),
    tu_dong_xoa_nen: bool | None = Form(None),
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinHinhAnhSanPham:
    duong_dan = None
    da_tao_tep = False
```

- Dòng 107: Tính vế phải rồi gán cho `duong_dan`: `None`. 
- Dòng 108: Tính vế phải rồi gán cho `da_tao_tep`: `False`. 

**app/api/hinh_anh_san_pham.py, dòng 109–126:**

```python
    da_goi_commit = False
    try:
        xoa_nen = tu_dong_xoa_nen if tu_dong_xoa_nen is not None else not la_anh_chinh
        noi_dung, dinh_dang, rong, cao = chuan_hoa_tep_anh(tep, cho_webp=True, giu_huong_goc=xoa_nen)
        if xoa_nen:
            # Sao lưu bản tải lên trước xử lý; không ghi đè tệp gốc hoặc ảnh đang dùng.
            tep.file.seek(0)
            sao_luu_anh_goc(tep.file.read(), Path(tep.filename).suffix.lower())
            noi_dung = xoa_nen_anh(noi_dung)
            dinh_dang = "PNG"
        if not _khoa_san_pham(ma_san_pham, phien_csdl):
            raise HTTPException(422, "Sản phẩm không tồn tại")
        if ma_bien_the is not None:
            _kiem_tra_bien_the_cua_san_pham(ma_bien_the, ma_san_pham, phien_csdl)
        # Cùng mã lượt tải có thể gửi lại khi mất phản hồi, không tạo ảnh trùng.
        ma_tep = uuid5(NAMESPACE_URL, f"tdo/san-pham/{ma_san_pham}/{ma_luot_tai}") if ma_luot_tai else uuid4()
        duoi = {"JPEG": ".jpg", "PNG": ".png", "WEBP": ".webp"}[dinh_dang]
        ten_tep = ma_tep.hex + duoi
```

- Dòng 109: Tính vế phải rồi gán cho `da_goi_commit`: `False`. 
- Dòng 110: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 111: Tính vế phải rồi gán cho `xoa_nen`: `tu_dong_xoa_nen if tu_dong_xoa_nen is not None else not la_anh_chinh`. 
  - Điều kiện rút gọn: kiểm `tu_dong_xoa_nen is not None`; đúng lấy `tu_dong_xoa_nen`, sai lấy `not la_anh_chinh`.
- Dòng 112: Tính vế phải rồi gán cho `(noi_dung, dinh_dang, rong, cao)`: `chuan_hoa_tep_anh(tep, cho_webp=True, giu_huong_goc=xoa_nen)`. 
- Dòng 113: Kiểm điều kiện `xoa_nen`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 115: Thực hiện `tep.file.seek(0)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 116: Thực hiện `sao_luu_anh_goc(tep.file.read(), Path(tep.filename).suffix.lower())`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `tep.file.read`: Đọc stream/byte, ở upload có giới hạn đọc để phát hiện quá dung lượng.
- Dòng 117: Tính vế phải rồi gán cho `noi_dung`: `xoa_nen_anh(noi_dung)`. 
- Dòng 118: Tính vế phải rồi gán cho `dinh_dang`: `'PNG'`. 
- Dòng 119: Kiểm điều kiện `not _khoa_san_pham(ma_san_pham, phien_csdl)`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 120: Ném `HTTPException(422, 'Sản phẩm không tồn tại')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 121: Kiểm điều kiện `ma_bien_the is not None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 122: Thực hiện `_kiem_tra_bien_the_cua_san_pham(ma_bien_the, ma_san_pham, phien_csdl)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 124: Tính vế phải rồi gán cho `ma_tep`: `uuid5(NAMESPACE_URL, f'tdo/san-pham/{ma_san_pham}/{ma_luot_tai}') if ma_luot_tai else uuid4()`. 
  - Điều kiện rút gọn: kiểm `ma_luot_tai`; đúng lấy `uuid5(NAMESPACE_URL, f'tdo/san-pham/{ma_san_pham}/{ma_luot_tai}')`, sai lấy `uuid4()`.
- Dòng 125: Tính vế phải rồi gán cho `duoi`: `{'JPEG': '.jpg', 'PNG': '.png', 'WEBP': '.webp'}[dinh_dang]`. 
- Dòng 126: Tính vế phải rồi gán cho `ten_tep`: `ma_tep.hex + duoi`. 

**app/api/hinh_anh_san_pham.py, dòng 127–144:**

```python
        duong_dan_luu = "app/static/hinh_anh/san_pham/" + ten_tep
        duong_dan = THU_MUC_ANH / ten_tep
        anh_cu = phien_csdl.scalar(select(HinhAnhSanPham).where(
            HinhAnhSanPham.ma_san_pham == ma_san_pham,
            HinhAnhSanPham.duong_dan_anh == duong_dan_luu,
        ))
        if anh_cu is not None:
            if (anh_cu.loai_anh != loai_anh or anh_cu.ma_bien_the != ma_bien_the
                    or not duong_dan.is_file() or duong_dan.read_bytes() != noi_dung):
                raise HTTPException(409, "Mã lượt tải đã dùng cho nội dung khác. Hãy đối chiếu danh sách ảnh.")
            ket_qua = ThongTinHinhAnhSanPham.model_validate(anh_cu)
            phien_csdl.commit()
            return ket_qua
        # Không tự co vùng đã cấu hình khi ảnh mới có kích thước nhỏ hơn.
        cac_vung = phien_csdl.scalars(select(VungThietKe).where(
            VungThietKe.ma_san_pham == ma_san_pham,
        ).with_hint(VungThietKe.__table__, "WITH (HOLDLOCK)", dialect_name="mssql")).all()
        for vung in cac_vung:
```

- Dòng 127: Tính vế phải rồi gán cho `duong_dan_luu`: `'app/static/hinh_anh/san_pham/' + ten_tep`. 
- Dòng 128: Tính vế phải rồi gán cho `duong_dan`: `THU_MUC_ANH / ten_tep`. 
- Dòng 129: Tính vế phải rồi gán cho `anh_cu`: `phien_csdl.scalar(select(HinhAnhSanPham).where(HinhAnhSanPham.ma_san_pham == ma_san_pham, HinhAnhSanPham.duong_dan_anh == duong_dan_luu))`. 
- Dòng 133: Kiểm điều kiện `anh_cu is not None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 134: Kiểm điều kiện `anh_cu.loai_anh != loai_anh or anh_cu.ma_bien_the != ma_bien_the or (not duong_dan.is_file()) or (duong_dan.read_bytes() != noi_dung)`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 136: Ném `HTTPException(409, 'Mã lượt tải đã dùng cho nội dung khác. Hãy đối chiếu danh sách ảnh.')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 137: Tính vế phải rồi gán cho `ket_qua`: `ThongTinHinhAnhSanPham.model_validate(anh_cu)`. 
  - `ThongTinHinhAnhSanPham.model_validate`: Kiểm/tạo đối tượng Pydantic từ dữ liệu hoặc thuộc tính ORM khi from_attributes được bật; không tự ghi DB.
- Dòng 138: Thực hiện `phien_csdl.commit()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.commit`: Xác nhận transaction và flush thay đổi còn chờ. Nếu lỗi, phải xét nhánh rollback; commit không tự quản lý file trên ổ cứng.
- Dòng 139: Kết thúc nhánh hiện tại và trả `ket_qua`. 
- Dòng 141: Tính vế phải rồi gán cho `cac_vung`: `phien_csdl.scalars(select(VungThietKe).where(VungThietKe.ma_san_pham == ma_san_pham).with_hint(VungThietKe.__table__, 'WITH (HOLDLOCK)', dialect_name='mssql')).all()`. 
  - `phien_csdl.scalars(select(VungThietKe).where(VungThietKe.ma_san_pham == ma_san_pham).with_hint(VungThietKe.__table__, 'WITH (HOLDLOCK)', dialect_name='mssql')).all`: Thu hết các phần tử kết quả. Danh sách rỗng hợp lệ; không đồng nghĩa404 nếu code không chủ động báo.
  - `phien_csdl.scalars`: Lấy chuỗi phần tử cột/đối tượng đầu thay vì tuple hàng; Session.scalars thực hiện câu SQL, Result.scalars chuyển cách đọc kết quả.
  - `select(VungThietKe).where(VungThietKe.ma_san_pham == ma_san_pham).with_hint`: Gắn gợi ý SQL Server: HOLDLOCK giữ khóa đọc theo phạm vi giao dịch; UPDLOCK khóa cập nhật; ROWLOCK yêu cầu ưu tiên khóa dòng, vẫn có thể nâng cấp khóa.
  - `select(VungThietKe).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
- Dòng 144: Duyệt `cac_vung`; mỗi lượt gán cho `vung`, rồi chạy thân. Tách nhiều biến từ tuple/cặp không phải nhiều request; break/continue/return trong thân quyết định khi nào dừng.

**app/api/hinh_anh_san_pham.py, dòng 145–162:**

```python
            goc = "mat_truoc" if vung.vi_tri in ("nguc_trai", "nguc_phai") else vung.vi_tri
            if goc == loai_anh and (vung.toa_do_x < 0 or vung.toa_do_y < 0
                    or vung.chieu_rong <= 0 or vung.chieu_cao <= 0
                    or vung.toa_do_x + vung.chieu_rong > rong or vung.toa_do_y + vung.chieu_cao > cao):
                raise HTTPException(422, "Ảnh nhỏ hơn vùng in hiện tại; hãy chọn ảnh đúng hệ tọa độ.")
        THU_MUC_ANH.mkdir(parents=True, exist_ok=True)
        if duong_dan.is_file():
            # Khôi phục lượt tải bị ngắt sau khi ghi tệp nhưng chưa lưu được bản ghi.
            if duong_dan.read_bytes() != noi_dung:
                raise HTTPException(409, "Tên tệp đã tồn tại với nội dung khác; không ghi đè ảnh")
        else:
            with duong_dan.open("xb") as dich:
                da_tao_tep = True
                dich.write(noi_dung)
        if la_anh_chinh:
            _bo_co_anh_chinh(ma_san_pham, phien_csdl)
        anh = HinhAnhSanPham(ma_san_pham=ma_san_pham, ma_bien_the=ma_bien_the,
            duong_dan_anh=duong_dan_luu, loai_anh=loai_anh, la_anh_chinh=la_anh_chinh)
```

- Dòng 145: Tính vế phải rồi gán cho `goc`: `'mat_truoc' if vung.vi_tri in ('nguc_trai', 'nguc_phai') else vung.vi_tri`. 
  - Điều kiện rút gọn: kiểm `vung.vi_tri in ('nguc_trai', 'nguc_phai')`; đúng lấy `'mat_truoc'`, sai lấy `vung.vi_tri`.
- Dòng 146: Kiểm điều kiện `goc == loai_anh and (vung.toa_do_x < 0 or vung.toa_do_y < 0 or vung.chieu_rong <= 0 or (vung.chieu_cao <= 0) or (vung.toa_do_x + vung.chieu_rong > rong) or (vung.toa_do_y + vung.chieu_cao > cao))`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 149: Ném `HTTPException(422, 'Ảnh nhỏ hơn vùng in hiện tại; hãy chọn ảnh đúng hệ tọa độ.')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 150: Thực hiện `THU_MUC_ANH.mkdir(parents=True, exist_ok=True)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `THU_MUC_ANH.mkdir`: Tạo thư mục nếu cần, parents tạo cha và exist_ok cho phép đã có.
- Dòng 151: Kiểm điều kiện `duong_dan.is_file()`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 153: Kiểm điều kiện `duong_dan.read_bytes() != noi_dung`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 154: Ném `HTTPException(409, 'Tên tệp đã tồn tại với nội dung khác; không ghi đè ảnh')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 156: Quản lý ngữ cảnh `duong_dan.open('xb') as dich`. Khi ra khỏi with sẽ gọi cơ chế dọn tài nguyên của đối tượng; Lock nhả khóa, file đóng. Không mặc định đây là commit SQL.
- Dòng 157: Tính vế phải rồi gán cho `da_tao_tep`: `True`. 
- Dòng 158: Thực hiện `dich.write(noi_dung)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `dich.write`: Ghi byte vào file đang mở; không được rollback tự động bởi SQLAlchemy.
- Dòng 159: Kiểm điều kiện `la_anh_chinh`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 160: Thực hiện `_bo_co_anh_chinh(ma_san_pham, phien_csdl)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 161: Tính vế phải rồi gán cho `anh`: `HinhAnhSanPham(ma_san_pham=ma_san_pham, ma_bien_the=ma_bien_the, duong_dan_anh=duong_dan_luu, loai_anh=loai_anh, la_anh_chinh=la_anh_chinh)`. 

**app/api/hinh_anh_san_pham.py, dòng 163–179:**

```python
        phien_csdl.add(anh)
        phien_csdl.flush()
        phien_csdl.refresh(anh)
        ket_qua = ThongTinHinhAnhSanPham.model_validate(anh)
        da_goi_commit = True
        phien_csdl.commit()
        return ket_qua
    except Exception as loi:
        phien_csdl.rollback()
        # Nếu mất kết nối đúng lúc commit, giữ tệp để không làm hỏng bản ghi có thể đã lưu.
        if da_tao_tep and not da_goi_commit:
            duong_dan.unlink(missing_ok=True)
        if isinstance(loi, HTTPException):
            raise
        raise HTTPException(503, "Không thể lưu ảnh sản phẩm; hãy đối chiếu danh sách trước khi thử lại") from loi
    finally:
        tep.file.close()
```

- Dòng 163: Thực hiện `phien_csdl.add(anh)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.add`: Đưa đối tượng ORM vào Session để theo dõi/chèn khi flush. add tự nó chưa chứng minh bản ghi đã commit.
- Dòng 164: Thực hiện `phien_csdl.flush()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.flush`: Đẩy thay đổi đang chờ xuống DB trong transaction, lấy ID/default khi cần; chưa xác nhận vĩnh viễn như commit.
- Dòng 165: Thực hiện `phien_csdl.refresh(anh)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.refresh`: Đọc lại thuộc tính đối tượng từ DB trong phiên hiện tại; thường lấy mã/ngày/default, không phải lệnh lưu.
- Dòng 166: Tính vế phải rồi gán cho `ket_qua`: `ThongTinHinhAnhSanPham.model_validate(anh)`. 
- Dòng 167: Tính vế phải rồi gán cho `da_goi_commit`: `True`. 
- Dòng 168: Thực hiện `phien_csdl.commit()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 169: Kết thúc nhánh hiện tại và trả `ket_qua`. 
- Dòng 170: Bắt `Exception` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 171: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.rollback`: Hủy thay đổi chưa commit của giao dịch hiện tại và trả Session về trạng thái dùng tiếp được. Không hoàn tác một commit đã thành công.
- Dòng 173: Kiểm điều kiện `da_tao_tep and (not da_goi_commit)`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 174: Thực hiện `duong_dan.unlink(missing_ok=True)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `duong_dan.unlink`: Xóa tệp theo nhánh dọn lỗi; code cần chỉ xóa file do lượt này tạo và xét kết quả commit chưa rõ.
- Dòng 175: Kiểm điều kiện `isinstance(loi, HTTPException)`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 176: Ném `lại ngoại lệ đang xử lý`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 177: Ném `HTTPException(503, 'Không thể lưu ảnh sản phẩm; hãy đối chiếu danh sách trước khi thử lại')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 179: Thực hiện `tep.file.close()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `tep.file.close`: Đóng tài nguyên phiên/file sau sử dụng. Đóng Session không thay commit nghiệp vụ thành công.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 113 `xoa_nen`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Bỏ hoặc đảo điều kiện làm phần xử lý chỉ dành cho trường hợp đó chạy sai/không chạy.
- Hỏi: Hàm có tự commit không?
  - Đáp: Có lệnh commit tại thân; phải chỉ đúng nhánh và đối chiếu rollback trong phần lỗi. Commit thành công trước lỗi về sau không bị rollback ngược lại.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 139 trả `ket_qua`; dòng 169 trả `ket_qua`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [yeu_cau_vai_tro](05_PHAN_QUYEN.md), [lay_phien_csdl](02_DATABASE.md), [chuan_hoa_tep_anh](26_SERVICES_TEP_ANH.md), [sao_luu_anh_goc](27_SERVICES_XOA_NEN_ANH.md), [xoa_nen_anh](27_SERVICES_XOA_NEN_ANH.md), [_khoa_san_pham](11_API_HINH_ANH_SAN_PHAM.md), [_kiem_tra_bien_the_cua_san_pham](11_API_HINH_ANH_SAN_PHAM.md), [_bo_co_anh_chinh](11_API_HINH_ANH_SAN_PHAM.md), [HinhAnhSanPham](34_MODELS_SAN_PHAM.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 180–181: chỉ là khoảng trống phân tách trình bày.

### Hàm `tao_hinh_anh_san_pham` — dòng 182–227

**Nhiệm vụ theo source:** Luu duong dan anh va cap nhat anh chinh neu duoc yeu cau.

- **HTTP:** `POST /hinh-anh`. Decorator từ dòng 182.
- **Response Schema:** `ThongTinHinhAnhSanPham`; khác chú thích return Python.
- **Mã thành công cấu hình:** `status.HTTP_201_CREATED`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `[Depends(yeu_cau_vai_tro('quan_tri'))]`; `Depends(lay_phien_csdl)`
- Lỗi dữ liệu yêu cầu có thể422 qua FastAPI/Pydantic; lỗi thiếu JWT401 hoặc sai vai trò403 đến từ dependency tương ứng, không cần lặp trong thân endpoint.
- **Chú thích trả về:** `ThongTinHinhAnhSanPham`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `du_lieu` | `TaoHinhAnhSanPham` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu body theo Schema này; ràng buộc từng trường xem liên kết Schema. |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [yeu_cau_vai_tro](05_PHAN_QUYEN.md) — source dòng 9; xem thân hàm đó để theo tiếp tác động.
- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.
- [_khoa_san_pham](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 48; xem thân hàm đó để theo tiếp tác động.
- [_kiem_tra_bien_the_cua_san_pham](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 30; xem thân hàm đó để theo tiếp tác động.
- [_bo_co_anh_chinh](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.
- [HinhAnhSanPham](34_MODELS_SAN_PHAM.md) — source dòng 187; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Frontend có các chỗ gọi cùng nhóm URL: `app/static/js/gio_hang.js:44`, `app/static/js/khach_hang.js:126`, `app/static/js/quan_tri_san_pham.js:108`, `app/static/js/quan_tri_tai_anh.js:115`, `app/static/js/quan_tri_tai_anh.js:152`, `app/static/js/quan_tri_vung_thiet_ke.js:95`, `app/static/js/quan_tri_vung_thiet_ke.js:513`, `app/static/js/san_pham.js:53`, `app/static/js/thiet_ke.js:95`, `app/static/js/thiet_ke_nen_tang.js:430`. Đây là chỉ mục theo tiền tố chuỗi; không khẳng định mọi dòng gọi đúng endpoint con này. Đối chiếu chuỗi URL và phuong_thuc.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.HinhAnhSanPham`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** dòng 215 `phien_csdl.add(hinh_anh)`; dòng 216 `phien_csdl.flush()`; dòng 217 `phien_csdl.refresh(hinh_anh)`; dòng 219 `phien_csdl.commit()`; dòng 221 `phien_csdl.rollback()`

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 195 | `422 (status.HTTP_422_UNPROCESSABLE_ENTITY)` | `'Sản phẩm không tồn tại'` |
| 222 | `503 (status.HTTP_503_SERVICE_UNAVAILABLE)` | `'Không thể lưu hình ảnh sản phẩm'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/hinh_anh_san_pham.py, dòng 182–199:**

```python
@router.post(
    "",
    response_model=ThongTinHinhAnhSanPham,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def tao_hinh_anh_san_pham(
    du_lieu: TaoHinhAnhSanPham,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinHinhAnhSanPham:
    """Luu duong dan anh va cap nhat anh chinh neu duoc yeu cau."""
    try:
        if not _khoa_san_pham(du_lieu.ma_san_pham, phien_csdl):
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Sản phẩm không tồn tại",
            )

```

- Dòng 192: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 193: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 194: Kiểm điều kiện `not _khoa_san_pham(du_lieu.ma_san_pham, phien_csdl)`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 195: Ném `HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail='Sản phẩm không tồn tại')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.

**app/api/hinh_anh_san_pham.py, dòng 200–217:**

```python
        if du_lieu.ma_bien_the is not None:
            _kiem_tra_bien_the_cua_san_pham(
                du_lieu.ma_bien_the, du_lieu.ma_san_pham, phien_csdl
            )

        if du_lieu.la_anh_chinh:
            _bo_co_anh_chinh(du_lieu.ma_san_pham, phien_csdl)

        hinh_anh = HinhAnhSanPham(
            ma_san_pham=du_lieu.ma_san_pham,
            ma_bien_the=du_lieu.ma_bien_the,
            duong_dan_anh=du_lieu.duong_dan_anh,
            loai_anh=du_lieu.loai_anh,
            la_anh_chinh=du_lieu.la_anh_chinh,
        )
        phien_csdl.add(hinh_anh)
        phien_csdl.flush()
        phien_csdl.refresh(hinh_anh)
```

- Dòng 200: Kiểm điều kiện `du_lieu.ma_bien_the is not None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 201: Thực hiện `_kiem_tra_bien_the_cua_san_pham(du_lieu.ma_bien_the, du_lieu.ma_san_pham, phien_csdl)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 205: Kiểm điều kiện `du_lieu.la_anh_chinh`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 206: Thực hiện `_bo_co_anh_chinh(du_lieu.ma_san_pham, phien_csdl)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 208: Tính vế phải rồi gán cho `hinh_anh`: `HinhAnhSanPham(ma_san_pham=du_lieu.ma_san_pham, ma_bien_the=du_lieu.ma_bien_the, duong_dan_anh=du_lieu.duong_dan_anh, loai_anh=du_lieu.loai_anh, la_anh_chinh=du_lieu.la_anh_chinh)`. 
- Dòng 215: Thực hiện `phien_csdl.add(hinh_anh)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 216: Thực hiện `phien_csdl.flush()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 217: Thực hiện `phien_csdl.refresh(hinh_anh)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.

**app/api/hinh_anh_san_pham.py, dòng 218–227:**

```python
        thong_tin = ThongTinHinhAnhSanPham.model_validate(hinh_anh)
        phien_csdl.commit()
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể lưu hình ảnh sản phẩm",
        ) from loi

    return thong_tin
```

- Dòng 218: Tính vế phải rồi gán cho `thong_tin`: `ThongTinHinhAnhSanPham.model_validate(hinh_anh)`. 
- Dòng 219: Thực hiện `phien_csdl.commit()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 220: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 221: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 222: Ném `HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail='Không thể lưu hình ảnh sản phẩm')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 227: Kết thúc nhánh hiện tại và trả `thong_tin`. 


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 194 `not _khoa_san_pham(du_lieu.ma_san_pham, phien_csdl)`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Có lệnh commit tại thân; phải chỉ đúng nhánh và đối chiếu rollback trong phần lỗi. Commit thành công trước lỗi về sau không bị rollback ngược lại.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 227 trả `thong_tin`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [yeu_cau_vai_tro](05_PHAN_QUYEN.md), [lay_phien_csdl](02_DATABASE.md), [_khoa_san_pham](11_API_HINH_ANH_SAN_PHAM.md), [_kiem_tra_bien_the_cua_san_pham](11_API_HINH_ANH_SAN_PHAM.md), [_bo_co_anh_chinh](11_API_HINH_ANH_SAN_PHAM.md), [HinhAnhSanPham](34_MODELS_SAN_PHAM.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 228–229: chỉ là khoảng trống phân tách trình bày.

### Hàm `cap_nhat_hinh_anh_san_pham` — dòng 230–268

**Nhiệm vụ theo source:** Cap nhat duong dan, loai anh hoac bien the gan voi anh.

- **HTTP:** `PATCH /hinh-anh/{ma_hinh_anh}`. Decorator từ dòng 230.
- **Response Schema:** `ThongTinHinhAnhSanPham`; khác chú thích return Python.
- **Mã thành công cấu hình:** `200`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `[Depends(yeu_cau_vai_tro('quan_tri'))]`; `Depends(lay_phien_csdl)`
- Lỗi dữ liệu yêu cầu có thể422 qua FastAPI/Pydantic; lỗi thiếu JWT401 hoặc sai vai trò403 đến từ dependency tương ứng, không cần lặp trong thân endpoint.
- **Chú thích trả về:** `ThongTinHinhAnhSanPham`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `ma_hinh_anh` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Tham số đường dẫn URL, FastAPI chuyển/kiểm kiểu theo annotation. |
| `du_lieu` | `CapNhatHinhAnhSanPham` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu body theo Schema này; ràng buộc từng trường xem liên kết Schema. |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [yeu_cau_vai_tro](05_PHAN_QUYEN.md) — source dòng 9; xem thân hàm đó để theo tiếp tác động.
- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.
- [_lay_hinh_anh_de_cap_nhat](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 75; xem thân hàm đó để theo tiếp tác động.
- [_kiem_tra_bien_the_cua_san_pham](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 30; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Frontend có các chỗ gọi cùng nhóm URL: `app/static/js/gio_hang.js:44`, `app/static/js/khach_hang.js:126`, `app/static/js/quan_tri_san_pham.js:108`, `app/static/js/quan_tri_tai_anh.js:115`, `app/static/js/quan_tri_tai_anh.js:152`, `app/static/js/quan_tri_vung_thiet_ke.js:95`, `app/static/js/quan_tri_vung_thiet_ke.js:513`, `app/static/js/san_pham.js:53`, `app/static/js/thiet_ke.js:95`, `app/static/js/thiet_ke_nen_tang.js:430`. Đây là chỉ mục theo tiền tố chuỗi; không khẳng định mọi dòng gọi đúng endpoint con này. Đối chiếu chuỗi URL và phuong_thuc.

**Model/bảng xuất hiện trực tiếp trong hàm:** Không có tên Model bảng được dùng trực tiếp. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** dòng 257 `phien_csdl.flush()`; dòng 258 `phien_csdl.refresh(hinh_anh)`; dòng 260 `phien_csdl.commit()`; dòng 262 `phien_csdl.rollback()`

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 243 | `422 (status.HTTP_422_UNPROCESSABLE_ENTITY)` | `'Hãy gửi ít nhất một trường để cập nhật hình ảnh'` |
| 263 | `503 (status.HTTP_503_SERVICE_UNAVAILABLE)` | `'Không thể cập nhật hình ảnh sản phẩm'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/hinh_anh_san_pham.py, dòng 230–247:**

```python
@router.patch(
    "/{ma_hinh_anh}",
    response_model=ThongTinHinhAnhSanPham,
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def cap_nhat_hinh_anh_san_pham(
    ma_hinh_anh: int,
    du_lieu: CapNhatHinhAnhSanPham,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinHinhAnhSanPham:
    """Cap nhat duong dan, loai anh hoac bien the gan voi anh."""
    du_lieu_cap_nhat = du_lieu.model_dump(exclude_unset=True)
    if not du_lieu_cap_nhat:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Hãy gửi ít nhất một trường để cập nhật hình ảnh",
        )

```

- Dòng 240: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 241: Tính vế phải rồi gán cho `du_lieu_cap_nhat`: `du_lieu.model_dump(exclude_unset=True)`. 
  - `du_lieu.model_dump`: Chuyển Pydantic sang dict. exclude_unset=True giữ riêng trường thật sự đã gửi, không đồng nhất bỏ trường với gửi null.
- Dòng 242: Kiểm điều kiện `not du_lieu_cap_nhat`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 243: Ném `HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail='Hãy gửi ít nhất một trường để cập nhật hình ảnh')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.

**app/api/hinh_anh_san_pham.py, dòng 248–265:**

```python
    try:
        hinh_anh = _lay_hinh_anh_de_cap_nhat(ma_hinh_anh, phien_csdl)
        if du_lieu.ma_bien_the is not None:
            _kiem_tra_bien_the_cua_san_pham(
                du_lieu.ma_bien_the, hinh_anh.ma_san_pham, phien_csdl
            )

        for ten_truong, gia_tri in du_lieu_cap_nhat.items():
            setattr(hinh_anh, ten_truong, gia_tri)
        phien_csdl.flush()
        phien_csdl.refresh(hinh_anh)
        thong_tin = ThongTinHinhAnhSanPham.model_validate(hinh_anh)
        phien_csdl.commit()
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể cập nhật hình ảnh sản phẩm",
```

- Dòng 248: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 249: Tính vế phải rồi gán cho `hinh_anh`: `_lay_hinh_anh_de_cap_nhat(ma_hinh_anh, phien_csdl)`. 
- Dòng 250: Kiểm điều kiện `du_lieu.ma_bien_the is not None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 251: Thực hiện `_kiem_tra_bien_the_cua_san_pham(du_lieu.ma_bien_the, hinh_anh.ma_san_pham, phien_csdl)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 255: Duyệt `du_lieu_cap_nhat.items()`; mỗi lượt gán cho `(ten_truong, gia_tri)`, rồi chạy thân. Tách nhiều biến từ tuple/cặp không phải nhiều request; break/continue/return trong thân quyết định khi nào dừng.
- Dòng 256: Thực hiện `setattr(hinh_anh, ten_truong, gia_tri)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `setattr`: Gán thuộc tính theo tên trường; ở ORM làm đối tượng thay đổi để Session flush sau đó.
- Dòng 257: Thực hiện `phien_csdl.flush()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 258: Thực hiện `phien_csdl.refresh(hinh_anh)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 259: Tính vế phải rồi gán cho `thong_tin`: `ThongTinHinhAnhSanPham.model_validate(hinh_anh)`. 
- Dòng 260: Thực hiện `phien_csdl.commit()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 261: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 262: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 263: Ném `HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail='Không thể cập nhật hình ảnh sản phẩm')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.

**app/api/hinh_anh_san_pham.py, dòng 266–268:**

```python
        ) from loi

    return thong_tin
```

- Dòng 268: Kết thúc nhánh hiện tại và trả `thong_tin`. 


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 242 `not du_lieu_cap_nhat`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Có lệnh commit tại thân; phải chỉ đúng nhánh và đối chiếu rollback trong phần lỗi. Commit thành công trước lỗi về sau không bị rollback ngược lại.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 268 trả `thong_tin`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [yeu_cau_vai_tro](05_PHAN_QUYEN.md), [lay_phien_csdl](02_DATABASE.md), [_lay_hinh_anh_de_cap_nhat](11_API_HINH_ANH_SAN_PHAM.md), [_kiem_tra_bien_the_cua_san_pham](11_API_HINH_ANH_SAN_PHAM.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 269–270: chỉ là khoảng trống phân tách trình bày.

### Hàm `dat_anh_chinh` — dòng 271–321

**Nhiệm vụ theo source:** Dat anh chinh cho san pham chua anh duoc chon.

- **HTTP:** `PATCH /hinh-anh/{ma_hinh_anh}/anh-chinh`. Decorator từ dòng 271.
- **Response Schema:** `ThongTinHinhAnhSanPham`; khác chú thích return Python.
- **Mã thành công cấu hình:** `200`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `[Depends(yeu_cau_vai_tro('quan_tri'))]`; `Depends(lay_phien_csdl)`
- Lỗi dữ liệu yêu cầu có thể422 qua FastAPI/Pydantic; lỗi thiếu JWT401 hoặc sai vai trò403 đến từ dependency tương ứng, không cần lặp trong thân endpoint.
- **Chú thích trả về:** `ThongTinHinhAnhSanPham`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `ma_hinh_anh` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Tham số đường dẫn URL, FastAPI chuyển/kiểm kiểu theo annotation. |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [yeu_cau_vai_tro](05_PHAN_QUYEN.md) — source dòng 9; xem thân hàm đó để theo tiếp tác động.
- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.
- [_khoa_san_pham](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 48; xem thân hàm đó để theo tiếp tác động.
- [_bo_co_anh_chinh](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Frontend có các chỗ gọi cùng nhóm URL: `app/static/js/gio_hang.js:44`, `app/static/js/khach_hang.js:126`, `app/static/js/quan_tri_san_pham.js:108`, `app/static/js/quan_tri_tai_anh.js:115`, `app/static/js/quan_tri_tai_anh.js:152`, `app/static/js/quan_tri_vung_thiet_ke.js:95`, `app/static/js/quan_tri_vung_thiet_ke.js:513`, `app/static/js/san_pham.js:53`, `app/static/js/thiet_ke.js:95`, `app/static/js/thiet_ke_nen_tang.js:430`. Đây là chỉ mục theo tiền tố chuỗi; không khẳng định mọi dòng gọi đúng endpoint con này. Đối chiếu chuỗi URL và phuong_thuc.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.HinhAnhSanPham`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** dòng 310 `phien_csdl.flush()`; dòng 311 `phien_csdl.refresh(hinh_anh)`; dòng 313 `phien_csdl.commit()`; dòng 315 `phien_csdl.rollback()`

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 290 | `404 (status.HTTP_404_NOT_FOUND)` | `'Không tìm thấy hình ảnh sản phẩm'` |
| 304 | `404 (status.HTTP_404_NOT_FOUND)` | `'Không tìm thấy hình ảnh sản phẩm'` |
| 316 | `503 (status.HTTP_503_SERVICE_UNAVAILABLE)` | `'Không thể đặt ảnh chính cho sản phẩm'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/hinh_anh_san_pham.py, dòng 271–288:**

```python
@router.patch(
    "/{ma_hinh_anh}/anh-chinh",
    response_model=ThongTinHinhAnhSanPham,
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def dat_anh_chinh(
    ma_hinh_anh: int,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinHinhAnhSanPham:
    """Dat anh chinh cho san pham chua anh duoc chon."""
    try:
        ma_san_pham = None
        if -GIA_TRI_INT_TOI_DA - 1 <= ma_hinh_anh <= GIA_TRI_INT_TOI_DA:
            ma_san_pham = phien_csdl.scalar(
                select(HinhAnhSanPham.ma_san_pham).where(
                    HinhAnhSanPham.ma_hinh_anh == ma_hinh_anh
                )
            )
```

- Dòng 280: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 281: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 282: Tính vế phải rồi gán cho `ma_san_pham`: `None`. 
- Dòng 283: Kiểm điều kiện `-GIA_TRI_INT_TOI_DA - 1 <= ma_hinh_anh <= GIA_TRI_INT_TOI_DA`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 284: Tính vế phải rồi gán cho `ma_san_pham`: `phien_csdl.scalar(select(HinhAnhSanPham.ma_san_pham).where(HinhAnhSanPham.ma_hinh_anh == ma_hinh_anh))`. 
  - `select(HinhAnhSanPham.ma_san_pham).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.

**app/api/hinh_anh_san_pham.py, dòng 289–306:**

```python
        if ma_san_pham is None or not _khoa_san_pham(ma_san_pham, phien_csdl):
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy hình ảnh sản phẩm"
            )

        cau_lenh = (
            select(HinhAnhSanPham)
            .where(
                HinhAnhSanPham.ma_hinh_anh == ma_hinh_anh,
                HinhAnhSanPham.ma_san_pham == ma_san_pham,
            )
            .with_hint(HinhAnhSanPham.__table__, "WITH (UPDLOCK)", dialect_name="mssql")
        )
        hinh_anh = phien_csdl.scalar(cau_lenh)
        if hinh_anh is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy hình ảnh sản phẩm"
            )
```

- Dòng 289: Kiểm điều kiện `ma_san_pham is None or not _khoa_san_pham(ma_san_pham, phien_csdl)`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 290: Ném `HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Không tìm thấy hình ảnh sản phẩm')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 294: Tính vế phải rồi gán cho `cau_lenh`: `select(HinhAnhSanPham).where(HinhAnhSanPham.ma_hinh_anh == ma_hinh_anh, HinhAnhSanPham.ma_san_pham == ma_san_pham).with_hint(HinhAnhSanPham.__table__, 'WITH (UPDLOCK)', dialect_name='mssql')`. 
  - `select(HinhAnhSanPham).where(HinhAnhSanPham.ma_hinh_anh == ma_hinh_anh, HinhAnhSanPham.ma_san_pham == ma_san_pham).with_hint`: Gắn gợi ý SQL Server: HOLDLOCK giữ khóa đọc theo phạm vi giao dịch; UPDLOCK khóa cập nhật; ROWLOCK yêu cầu ưu tiên khóa dòng, vẫn có thể nâng cấp khóa.
- Dòng 302: Tính vế phải rồi gán cho `hinh_anh`: `phien_csdl.scalar(cau_lenh)`. 
- Dòng 303: Kiểm điều kiện `hinh_anh is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 304: Ném `HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Không tìm thấy hình ảnh sản phẩm')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.

**app/api/hinh_anh_san_pham.py, dòng 307–321:**

```python

        _bo_co_anh_chinh(ma_san_pham, phien_csdl, ma_anh_giu_lai=ma_hinh_anh)
        hinh_anh.la_anh_chinh = True
        phien_csdl.flush()
        phien_csdl.refresh(hinh_anh)
        thong_tin = ThongTinHinhAnhSanPham.model_validate(hinh_anh)
        phien_csdl.commit()
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể đặt ảnh chính cho sản phẩm",
        ) from loi

    return thong_tin
```

- Dòng 308: Thực hiện `_bo_co_anh_chinh(ma_san_pham, phien_csdl, ma_anh_giu_lai=ma_hinh_anh)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 309: Tính vế phải rồi gán cho `hinh_anh.la_anh_chinh`: `True`. 
- Dòng 310: Thực hiện `phien_csdl.flush()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 311: Thực hiện `phien_csdl.refresh(hinh_anh)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 312: Tính vế phải rồi gán cho `thong_tin`: `ThongTinHinhAnhSanPham.model_validate(hinh_anh)`. 
- Dòng 313: Thực hiện `phien_csdl.commit()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 314: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 315: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 316: Ném `HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail='Không thể đặt ảnh chính cho sản phẩm')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 321: Kết thúc nhánh hiện tại và trả `thong_tin`. 


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 283 `-GIA_TRI_INT_TOI_DA - 1 <= ma_hinh_anh <= GIA_TRI_INT_TOI_DA`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Bỏ hoặc đảo điều kiện làm phần xử lý chỉ dành cho trường hợp đó chạy sai/không chạy.
- Hỏi: Hàm có tự commit không?
  - Đáp: Có lệnh commit tại thân; phải chỉ đúng nhánh và đối chiếu rollback trong phần lỗi. Commit thành công trước lỗi về sau không bị rollback ngược lại.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 321 trả `thong_tin`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [yeu_cau_vai_tro](05_PHAN_QUYEN.md), [lay_phien_csdl](02_DATABASE.md), [_khoa_san_pham](11_API_HINH_ANH_SAN_PHAM.md), [_bo_co_anh_chinh](11_API_HINH_ANH_SAN_PHAM.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 322–323: chỉ là khoảng trống phân tách trình bày.

### Hàm `xoa_hinh_anh_san_pham` — dòng 324–346

**Nhiệm vụ theo source:** Xoa ban ghi hinh anh theo ma.

- **HTTP:** `DELETE /hinh-anh/{ma_hinh_anh}`. Decorator từ dòng 324.
- **Response Schema:** decorator không khai báo response_model; xem đối tượng/từ điển/Response được return, không bịa một Schema khác.
- **Mã thành công cấu hình:** `status.HTTP_204_NO_CONTENT`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `[Depends(yeu_cau_vai_tro('quan_tri'))]`; `Depends(lay_phien_csdl)`
- **Chú thích trả về:** `Response`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `ma_hinh_anh` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Tham số đường dẫn URL, FastAPI chuyển/kiểm kiểu theo annotation. |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [yeu_cau_vai_tro](05_PHAN_QUYEN.md) — source dòng 9; xem thân hàm đó để theo tiếp tác động.
- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.
- [_lay_hinh_anh_de_cap_nhat](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 75; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Frontend có các chỗ gọi cùng nhóm URL: `app/static/js/gio_hang.js:44`, `app/static/js/khach_hang.js:126`, `app/static/js/quan_tri_san_pham.js:108`, `app/static/js/quan_tri_tai_anh.js:115`, `app/static/js/quan_tri_tai_anh.js:152`, `app/static/js/quan_tri_vung_thiet_ke.js:95`, `app/static/js/quan_tri_vung_thiet_ke.js:513`, `app/static/js/san_pham.js:53`, `app/static/js/thiet_ke.js:95`, `app/static/js/thiet_ke_nen_tang.js:430`. Đây là chỉ mục theo tiền tố chuỗi; không khẳng định mọi dòng gọi đúng endpoint con này. Đối chiếu chuỗi URL và phuong_thuc.

**Model/bảng xuất hiện trực tiếp trong hàm:** Không có tên Model bảng được dùng trực tiếp. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** dòng 337 `phien_csdl.delete(hinh_anh)`; dòng 338 `phien_csdl.commit()`; dòng 340 `phien_csdl.rollback()`

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 341 | `503 (status.HTTP_503_SERVICE_UNAVAILABLE)` | `'Không thể xóa hình ảnh sản phẩm'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/hinh_anh_san_pham.py, dòng 324–341:**

```python
@router.delete(
    "/{ma_hinh_anh}",
    status_code=status.HTTP_204_NO_CONTENT,
    response_class=Response,
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def xoa_hinh_anh_san_pham(
    ma_hinh_anh: int,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> Response:
    """Xoa ban ghi hinh anh theo ma."""
    try:
        hinh_anh = _lay_hinh_anh_de_cap_nhat(ma_hinh_anh, phien_csdl)
        phien_csdl.delete(hinh_anh)
        phien_csdl.commit()
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
```

- Dòng 334: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 335: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 336: Tính vế phải rồi gán cho `hinh_anh`: `_lay_hinh_anh_de_cap_nhat(ma_hinh_anh, phien_csdl)`. 
- Dòng 337: Thực hiện `phien_csdl.delete(hinh_anh)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.delete`: Session.delete đánh dấu xóa đối tượng ORM; delete(Model) dựng câu SQL. Chỉ xóa theo đúng đối tượng/where và cần transaction.
- Dòng 338: Thực hiện `phien_csdl.commit()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 339: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 340: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 341: Ném `HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail='Không thể xóa hình ảnh sản phẩm')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.

**app/api/hinh_anh_san_pham.py, dòng 342–346:**

```python
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể xóa hình ảnh sản phẩm",
        ) from loi

    return Response(status_code=status.HTTP_204_NO_CONTENT)
```

- Dòng 346: Kết thúc nhánh hiện tại và trả `Response(status_code=status.HTTP_204_NO_CONTENT)`. 


**Hỏi đáp ngay sau hàm:**

- Hỏi: Hàm có tự commit không?
  - Đáp: Có lệnh commit tại thân; phải chỉ đúng nhánh và đối chiếu rollback trong phần lỗi. Commit thành công trước lỗi về sau không bị rollback ngược lại.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 346 trả `Response(status_code=status.HTTP_204_NO_CONTENT)`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [yeu_cau_vai_tro](05_PHAN_QUYEN.md), [lay_phien_csdl](02_DATABASE.md), [_lay_hinh_anh_de_cap_nhat](11_API_HINH_ANH_SAN_PHAM.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
## Sơ đồ lần theo source

```mermaid
flowchart TD
    A[Frontend goi_api gửi HTTP] --> B[Router đã include trong main]
    B --> C[Dependencies / kiểm dữ liệu tương ứng]
    C --> D[Hàm endpoint trong bài]
    D --> E[Query trực tiếp hoặc Services được chỉ ở bảng gọi]
    E --> F[Return Schema / Response hoặc lỗi]
    F --> A
```

Sơ đồ chỉ minh họa đường liên kết; thứ tự kiểm tra/nhánh lỗi cụ thể phải đọc theo khối source. Không giả định mọi dependency chạy sau kiểm body hoặc mọi hàm đều truy cập database.

## Ví dụ đọc luồng, không thực thi

**Đầu vào/tình huống:** Gửi lại upload cùng ma_luot_tai, cùng sản phẩm/góc/biến thể và đúng byte đã lưu.

**Kết quả theo nhánh source:** Nếu bản ghi và file khớp, trả thông tin ảnh cũ sau commit để nhả khóa; không tạo mã ảnh mới. Khác nội dung trả409.

**Điểm cần giải thích:** Không thử upload để học; phân tích nhánh anh_cu trong source. File/SQL không có cùng một cơ chế rollback.

Các mã/giá/lượng ví dụ chỉ minh họa khi có ghi giả định, không phải dữ liệu thật vừa đọc. Không có request được gửi trong lượt viết bài.

## Năm câu vấn đáp cuối file

1. Chỉ vào `_kiem_tra_bien_the_cua_san_pham`: nhiệm vụ và nơi được gọi/import là gì? Nếu file không có hàm, vì sao cần nhận diện đúng điều đó?
2. Chọn một tham số/trường/biến trong đoạn source trên: dữ liệu đến từ đâu, kiểu gì, mặc định hay bắt buộc?
3. Chỉ một điều kiện/validator/constraint trong file: nó chặn điều gì, bỏ đi ảnh hưởng cụ thể thế nào? Nếu file không có, trách nhiệm đó nằm ở file nào liên quan?
4. File này có trực tiếp truy vấn/commit DB hoặc ghi file không? Chỉ đúng dòng; phân biệt khai báo Model/Schema và tác động thực tế.
5. Lần theo một lời gọi sang bài đích: đầu ra được bên gọi sử dụng ra sao, lỗi lan về đâu? Với gói trống, giải thích vì sao không có response nghiệp vụ.

## Tự kiểm trước khi bảo vệ

Đọc lại bảng tham số/thuộc tính và hỏi đáp ngay sau từng hàm/lớp. Không học thuộc tên rồi bỏ qua nhánh; cần chỉ được dòng điều kiện, return và nơi chốt giao dịch cụ thể.

Tài liệu phân tích tĩnh từ source; không xác nhận đã chạy API, xử lý ảnh, kiểm DB hoặc tình huống đồng thời. Không đọc .env hoặc đưa token/hash người thật vào bài. Chưa có bằng chứng runtime không được nói là đã kiểm thử thành công.
