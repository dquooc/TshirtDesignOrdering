# 14 — Đọc trực tiếp app/api/anh_tai_len.py

Ngày đối chiếu: **09/12/2026** — Asia/Saigon. Source [app/api/anh_tai_len.py](../../app/api/anh_tai_len.py), **121 dòng**. [Lộ trình](00_LO_TRINH.md).

## Nhiệm vụ và điều cần hiểu

Ảnh riêng của khách, upload/đọc/xóa và tham chiếu.

- Ảnh của khách khác ảnh sản phẩm quản trị. Mọi thao tác đọc/lấy byte/xóa đều dùng quyền khách và chủ sở hữu, không trả file bất kỳ do người dùng nhập đường dẫn.
- resolve + is_relative_to kiểm file thuộc uploads/khach_hang. Response ảnh là byte/MIME, private/no-store và nosniff, không phải JSON chứa base64 ở endpoint đọc tệp.
- Xóa kiểm cả FK chi tiết và tham chiếu chuỗi cũ, chỉ xóa bản ghi, giữ file. Upload khách có nhánh unlink khi lỗi; không có cờ kết quả commit chưa rõ như uploader sản phẩm, nên không khẳng định hai luồng xử lý lỗi giống hoàn toàn.

Code trích nguyên văn theo từng khoảng dòng, tối đa 18 dòng mỗi khối. Một khối có thể là đoạn giữa hàm/câu lệnh nhiều dòng, không phải chương trình độc lập để copy chạy. Các đoạn lặp dùng cùng mục cú pháp; không bỏ qua nhánh có nghiệp vụ riêng. Số dòng là mốc source lúc xuất.

## Import và liên kết file

| Dòng | Import | Vai trò | Liên kết bài đích |
| --- | --- | --- | --- |
| 2 | `from pathlib import Path` | Import `Path`. Path: ghép/chuẩn hóa và kiểm tra đường dẫn tệp, không phải URL API. Path: Nếu lấy từ fastapi: khai báo tham số đường dẫn; nếu lấy từ pathlib: xử lý đường dẫn tệp. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 3 | `from uuid import uuid4` | Import `uuid4`. UUID/uuid4/uuid5: mã định dạng UUID, mã ngẫu nhiên hoặc mã xác định theo dữ liệu đầu vào. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 5 | `from fastapi import APIRouter, Depends, File, HTTPException, Response, UploadFile` | Import `APIRouter, Depends, File, HTTPException, Response, UploadFile`. FastAPI: nhận HTTP, khai báo tham số, dependency, quyền và phản hồi; từng tên được giải thích bên dưới khi xuất hiện. APIRouter: Nhóm đường dẫn API; prefix ghép với đường dẫn của decorator. Depends: FastAPI gọi thành phần phụ thuộc để lấy dữ liệu/kiểm quyền, thay vì khách tự gửi đối tượng này. File: Khai báo file từ multipart/form-data; File(...) yêu cầu có tệp. HTTPException: Dừng luồng bằng lỗi HTTP với status_code/detail; không tự rollback. Response: Phản hồi HTTP có thể rỗng204 hoặc byte ảnh; không bắt buộc JSON. UploadFile: Đối tượng file upload; đọc stream bằng tep.file, phải đóng tài nguyên. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 6 | `from sqlalchemy import or_, select` | Import `or_, select`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. or_: Nối các điều kiện SQL bằng OR; không thay bằng or Python. select: Tạo truy vấn đọc; where/join/order_by bổ sung điều kiện. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 7 | `from sqlalchemy.exc import SQLAlchemyError` | Import `SQLAlchemyError`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. SQLAlchemyError: Lớp lỗi chung của SQLAlchemy; xử lý503 theo code, không phải mọi lỗi Python. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 8 | `from sqlalchemy.orm import Session` | Import `Session`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. Session: Phiên SQLAlchemy được truyền xuyên luồng; đóng sau request, không mở phiên khác cho từng bước. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 10 | `from app.core.phan_quyen import yeu_cau_vai_tro` | Lấy `yeu_cau_vai_tro` từ module dự án `app.core.phan_quyen`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [yeu_cau_vai_tro](05_PHAN_QUYEN.md) |
| 11 | `from app.db.database import lay_phien_csdl` | Lấy `lay_phien_csdl` từ module dự án `app.db.database`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [lay_phien_csdl](02_DATABASE.md) |
| 12 | `from app.models import AnhTaiLen, BanThietKe, ChiTietBanThietKe, NguoiDung` | Lấy `AnhTaiLen, BanThietKe, ChiTietBanThietKe, NguoiDung` từ module dự án `app.models`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [AnhTaiLen](33_MODELS_NGUOI_DUNG.md), [BanThietKe](35_MODELS_THIET_KE.md), [ChiTietBanThietKe](35_MODELS_THIET_KE.md), [NguoiDung](33_MODELS_NGUOI_DUNG.md) |
| 13 | `from app.schemas.anh_tai_len import ThongTinAnhTaiLen` | Lấy `ThongTinAnhTaiLen` từ module dự án `app.schemas.anh_tai_len`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [ThongTinAnhTaiLen](36_SCHEMAS_ANH_TAI_LEN.md) |
| 14 | `from app.services.thiet_ke import khoa_khach_hang` | Lấy `khoa_khach_hang` từ module dự án `app.services.thiet_ke`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [khoa_khach_hang](23_SERVICES_THIET_KE.md) |
| 15 | `from app.services.tep_anh import chuan_hoa_tep_anh` | Lấy `chuan_hoa_tep_anh` từ module dự án `app.services.tep_anh`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [chuan_hoa_tep_anh](26_SERVICES_TEP_ANH.md) |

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

**app/api/anh_tai_len.py, dòng 1–1:**

```python
"""Ảnh riêng của khách hàng, dùng lại bảng AnhTaiLen."""
```

- Dòng 1: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.

**app/api/anh_tai_len.py, dòng 2–2:**

```python
from pathlib import Path
```

- Dòng 2: Import `Path`. Path: ghép/chuẩn hóa và kiểm tra đường dẫn tệp, không phải URL API. Path: Nếu lấy từ fastapi: khai báo tham số đường dẫn; nếu lấy từ pathlib: xử lý đường dẫn tệp.

**app/api/anh_tai_len.py, dòng 3–3:**

```python
from uuid import uuid4
```

- Dòng 3: Import `uuid4`. UUID/uuid4/uuid5: mã định dạng UUID, mã ngẫu nhiên hoặc mã xác định theo dữ liệu đầu vào.

Dòng 4–4: chỉ là khoảng trống phân tách trình bày.

**app/api/anh_tai_len.py, dòng 5–5:**

```python
from fastapi import APIRouter, Depends, File, HTTPException, Response, UploadFile
```

- Dòng 5: Import `APIRouter, Depends, File, HTTPException, Response, UploadFile`. FastAPI: nhận HTTP, khai báo tham số, dependency, quyền và phản hồi; từng tên được giải thích bên dưới khi xuất hiện. APIRouter: Nhóm đường dẫn API; prefix ghép với đường dẫn của decorator. Depends: FastAPI gọi thành phần phụ thuộc để lấy dữ liệu/kiểm quyền, thay vì khách tự gửi đối tượng này. File: Khai báo file từ multipart/form-data; File(...) yêu cầu có tệp. HTTPException: Dừng luồng bằng lỗi HTTP với status_code/detail; không tự rollback. Response: Phản hồi HTTP có thể rỗng204 hoặc byte ảnh; không bắt buộc JSON. UploadFile: Đối tượng file upload; đọc stream bằng tep.file, phải đóng tài nguyên.

**app/api/anh_tai_len.py, dòng 6–6:**

```python
from sqlalchemy import or_, select
```

- Dòng 6: Import `or_, select`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. or_: Nối các điều kiện SQL bằng OR; không thay bằng or Python. select: Tạo truy vấn đọc; where/join/order_by bổ sung điều kiện.

**app/api/anh_tai_len.py, dòng 7–7:**

```python
from sqlalchemy.exc import SQLAlchemyError
```

- Dòng 7: Import `SQLAlchemyError`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. SQLAlchemyError: Lớp lỗi chung của SQLAlchemy; xử lý503 theo code, không phải mọi lỗi Python.

**app/api/anh_tai_len.py, dòng 8–8:**

```python
from sqlalchemy.orm import Session
```

- Dòng 8: Import `Session`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. Session: Phiên SQLAlchemy được truyền xuyên luồng; đóng sau request, không mở phiên khác cho từng bước.

Dòng 9–9: chỉ là khoảng trống phân tách trình bày.

**app/api/anh_tai_len.py, dòng 10–10:**

```python
from app.core.phan_quyen import yeu_cau_vai_tro
```

- Dòng 10: Lấy `yeu_cau_vai_tro` từ module dự án `app.core.phan_quyen`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/api/anh_tai_len.py, dòng 11–11:**

```python
from app.db.database import lay_phien_csdl
```

- Dòng 11: Lấy `lay_phien_csdl` từ module dự án `app.db.database`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/api/anh_tai_len.py, dòng 12–12:**

```python
from app.models import AnhTaiLen, BanThietKe, ChiTietBanThietKe, NguoiDung
```

- Dòng 12: Lấy `AnhTaiLen, BanThietKe, ChiTietBanThietKe, NguoiDung` từ module dự án `app.models`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/api/anh_tai_len.py, dòng 13–13:**

```python
from app.schemas.anh_tai_len import ThongTinAnhTaiLen
```

- Dòng 13: Lấy `ThongTinAnhTaiLen` từ module dự án `app.schemas.anh_tai_len`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/api/anh_tai_len.py, dòng 14–14:**

```python
from app.services.thiet_ke import khoa_khach_hang
```

- Dòng 14: Lấy `khoa_khach_hang` từ module dự án `app.services.thiet_ke`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/api/anh_tai_len.py, dòng 15–15:**

```python
from app.services.tep_anh import chuan_hoa_tep_anh
```

- Dòng 15: Lấy `chuan_hoa_tep_anh` từ module dự án `app.services.tep_anh`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

Dòng 16–16: chỉ là khoảng trống phân tách trình bày.

**app/api/anh_tai_len.py, dòng 17–17:**

```python
router = APIRouter(prefix="/anh-tai-len", tags=["anh-tai-len"])
```

- Dòng 17: Tính vế phải rồi gán cho `router`: `APIRouter(prefix='/anh-tai-len', tags=['anh-tai-len'])`. 

**app/api/anh_tai_len.py, dòng 18–18:**

```python
GOC_DU_AN = Path(__file__).resolve().parents[2]
```

- Dòng 18: Tính vế phải rồi gán cho `GOC_DU_AN`: `Path(__file__).resolve().parents[2]`. 
  - `Path(__file__).resolve`: Chuẩn hóa đường dẫn để so phạm vi và tránh đi ra ngoài thư mục cho phép.

**app/api/anh_tai_len.py, dòng 19–19:**

```python
THU_MUC_ANH = GOC_DU_AN / "uploads" / "khach_hang"
```

- Dòng 19: Tính vế phải rồi gán cho `THU_MUC_ANH`: `GOC_DU_AN / 'uploads' / 'khach_hang'`. 

Dòng 20–21: chỉ là khoảng trống phân tách trình bày.

### Hàm `_lay_anh` — dòng 22–29

**Nhiệm vụ theo source:** Hàm phụ thực hiện các bước theo phần thân bên dưới; tên `_lay_anh` không tự tạo endpoint.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- **Chú thích trả về:** `AnhTaiLen`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `phien_csdl` | `Session` | `Không có — bắt buộc khi gọi trực tiếp` | Session do bên gọi truyền, tiếp tục cùng giao dịch; không tự nhận từ khách. |
| `ma_anh` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu do bên gọi truyền; đối chiếu bảng nơi gọi và biểu thức sử dụng bên dưới. |
| `khach_hang` | `NguoiDung` | `Không có — bắt buộc khi gọi trực tiếp` | Đối tượng người dùng do bên gọi đã xác thực/kiểm quyền truyền vào; service không tự thay JWT. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- Không xác định lời gọi đích nội bộ khác từ các tên import/tên gọi tường minh; lời gọi thư viện/động được đọc ngay trong khối source.

**Ai gọi/đăng ký tên này?**

- [app/api/anh_tai_len.py](14_API_ANH_TAI_LEN.md) — gọi ở dòng 84, 100.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.AnhTaiLen`, `dbo.NguoiDung`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 28 | `404` | `'Không tìm thấy ảnh'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/anh_tai_len.py, dòng 22–29:**

```python
def _lay_anh(phien_csdl: Session, ma_anh: int, khach_hang: NguoiDung) -> AnhTaiLen:
    anh = phien_csdl.scalar(select(AnhTaiLen).where(
        AnhTaiLen.ma_anh_tai_len == ma_anh,
        AnhTaiLen.ma_nguoi_dung == khach_hang.ma_nguoi_dung,
    ))
    if anh is None:
        raise HTTPException(404, "Không tìm thấy ảnh")
    return anh
```

- Dòng 23: Tính vế phải rồi gán cho `anh`: `phien_csdl.scalar(select(AnhTaiLen).where(AnhTaiLen.ma_anh_tai_len == ma_anh, AnhTaiLen.ma_nguoi_dung == khach_hang.ma_nguoi_dung))`. 
  - `phien_csdl.scalar`: Với Session.scalar: thực hiện câu và lấy giá trị đầu của hàng đầu hoặc None. Khi func.scalar_subquery/biểu thức khác thì đọc đúng ngữ cảnh, không tự coi là chạy Session.
  - `select(AnhTaiLen).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
- Dòng 27: Kiểm điều kiện `anh is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 28: Ném `HTTPException(404, 'Không tìm thấy ảnh')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 29: Kết thúc nhánh hiện tại và trả `anh`. 


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 27 `anh is None`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 29 trả `anh`
Dòng 30–31: chỉ là khoảng trống phân tách trình bày.

### Hàm `tai_anh_len` — dòng 32–65

**Nhiệm vụ theo source:** Hàm phụ thực hiện các bước theo phần thân bên dưới; tên `tai_anh_len` không tự tạo endpoint.

- **HTTP:** `POST /anh-tai-len`. Decorator từ dòng 32.
- **Response Schema:** `ThongTinAnhTaiLen`; khác chú thích return Python.
- **Mã thành công cấu hình:** `201`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `Depends(yeu_cau_vai_tro('khach_hang'))`; `Depends(lay_phien_csdl)`
- Lỗi dữ liệu yêu cầu có thể422 qua FastAPI/Pydantic; lỗi thiếu JWT401 hoặc sai vai trò403 đến từ dependency tương ứng, không cần lặp trong thân endpoint.
- Không ghi annotation trả về; giá trị thực tế được xác định ở từng return/yield, không đồng nghĩa luôn trả None.

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `tep` | `UploadFile` | `File(...)` | Từ tệp multipart/form-data, theo khai báo `File(...)`. |
| `khach_hang` | `NguoiDung` | `Depends(yeu_cau_vai_tro('khach_hang'))` | FastAPI giải quyết dependency `Depends(yeu_cau_vai_tro('khach_hang'))`. Không nhận đối tượng này trực tiếp từ JSON. |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [yeu_cau_vai_tro](05_PHAN_QUYEN.md) — source dòng 9; xem thân hàm đó để theo tiếp tác động.
- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.
- [chuan_hoa_tep_anh](26_SERVICES_TEP_ANH.md) — source dòng 12; xem thân hàm đó để theo tiếp tác động.
- [AnhTaiLen](33_MODELS_NGUOI_DUNG.md) — source dòng 104; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Frontend có các chỗ gọi cùng nhóm URL: `app/static/js/thiet_ke.js:73`, `app/static/js/thiet_ke.js:116`, `app/static/js/thiet_ke_art.js:31`, `app/static/js/thiet_ke_canvas.js:39`, `app/static/js/thiet_ke_tuong_tac.js:90`, `app/static/js/thiet_ke_tuong_tac.js:391`, `app/static/js/thiet_ke_tuong_tac.js:415`. Đây là chỉ mục theo tiền tố chuỗi; không khẳng định mọi dòng gọi đúng endpoint con này. Đối chiếu chuỗi URL và phuong_thuc.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.AnhTaiLen`, `dbo.NguoiDung`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** dòng 51 `phien_csdl.add(anh)`; dòng 52 `phien_csdl.flush()`; dòng 53 `phien_csdl.refresh(anh)`; dòng 55 `phien_csdl.commit()`; dòng 58 `phien_csdl.rollback()`

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 63 | `503` | `'Không thể lưu ảnh'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/anh_tai_len.py, dòng 32–49:**

```python
@router.post("", response_model=ThongTinAnhTaiLen, status_code=201)
def tai_anh_len(
    tep: UploadFile = File(...),
    khach_hang: NguoiDung = Depends(yeu_cau_vai_tro("khach_hang")),
    phien_csdl: Session = Depends(lay_phien_csdl),
):
    duong_dan = None
    da_tao_tep = False
    try:
        noi_dung, dinh_dang, _, _ = chuan_hoa_tep_anh(tep)
        THU_MUC_ANH.mkdir(parents=True, exist_ok=True)
        ten_tep = uuid4().hex + (".png" if dinh_dang == "PNG" else ".jpg")
        duong_dan = THU_MUC_ANH / ten_tep
        with duong_dan.open("xb") as dich:
            da_tao_tep = True
            dich.write(noi_dung)
        anh = AnhTaiLen(ma_nguoi_dung=khach_hang.ma_nguoi_dung, ten_tep=ten_tep,
            duong_dan_tep="uploads/khach_hang/" + ten_tep,
```

- Dòng 38: Tính vế phải rồi gán cho `duong_dan`: `None`. 
- Dòng 39: Tính vế phải rồi gán cho `da_tao_tep`: `False`. 
- Dòng 40: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 41: Tính vế phải rồi gán cho `(noi_dung, dinh_dang, _, _)`: `chuan_hoa_tep_anh(tep)`. 
- Dòng 42: Thực hiện `THU_MUC_ANH.mkdir(parents=True, exist_ok=True)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `THU_MUC_ANH.mkdir`: Tạo thư mục nếu cần, parents tạo cha và exist_ok cho phép đã có.
- Dòng 43: Tính vế phải rồi gán cho `ten_tep`: `uuid4().hex + ('.png' if dinh_dang == 'PNG' else '.jpg')`. 
  - Điều kiện rút gọn: kiểm `dinh_dang == 'PNG'`; đúng lấy `'.png'`, sai lấy `'.jpg'`.
- Dòng 44: Tính vế phải rồi gán cho `duong_dan`: `THU_MUC_ANH / ten_tep`. 
- Dòng 45: Quản lý ngữ cảnh `duong_dan.open('xb') as dich`. Khi ra khỏi with sẽ gọi cơ chế dọn tài nguyên của đối tượng; Lock nhả khóa, file đóng. Không mặc định đây là commit SQL.
- Dòng 46: Tính vế phải rồi gán cho `da_tao_tep`: `True`. 
- Dòng 47: Thực hiện `dich.write(noi_dung)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `dich.write`: Ghi byte vào file đang mở; không được rollback tự động bởi SQLAlchemy.
- Dòng 48: Tính vế phải rồi gán cho `anh`: `AnhTaiLen(ma_nguoi_dung=khach_hang.ma_nguoi_dung, ten_tep=ten_tep, duong_dan_tep='uploads/khach_hang/' + ten_tep, loai_tep='image/png' if dinh_dang == 'PNG' else 'image/jpeg', kich_thuoc_tep=len(noi_dung))`. 
  - Điều kiện rút gọn: kiểm `dinh_dang == 'PNG'`; đúng lấy `'image/png'`, sai lấy `'image/jpeg'`.

**app/api/anh_tai_len.py, dòng 50–65:**

```python
            loai_tep="image/png" if dinh_dang == "PNG" else "image/jpeg", kich_thuoc_tep=len(noi_dung))
        phien_csdl.add(anh)
        phien_csdl.flush()
        phien_csdl.refresh(anh)
        ket_qua = ThongTinAnhTaiLen.model_validate(anh)
        phien_csdl.commit()
        return ket_qua
    except Exception as loi:
        phien_csdl.rollback()
        if da_tao_tep:
            duong_dan.unlink(missing_ok=True)
        if isinstance(loi, HTTPException):
            raise
        raise HTTPException(503, "Không thể lưu ảnh") from loi
    finally:
        tep.file.close()
```

- Dòng 51: Thực hiện `phien_csdl.add(anh)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.add`: Đưa đối tượng ORM vào Session để theo dõi/chèn khi flush. add tự nó chưa chứng minh bản ghi đã commit.
- Dòng 52: Thực hiện `phien_csdl.flush()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.flush`: Đẩy thay đổi đang chờ xuống DB trong transaction, lấy ID/default khi cần; chưa xác nhận vĩnh viễn như commit.
- Dòng 53: Thực hiện `phien_csdl.refresh(anh)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.refresh`: Đọc lại thuộc tính đối tượng từ DB trong phiên hiện tại; thường lấy mã/ngày/default, không phải lệnh lưu.
- Dòng 54: Tính vế phải rồi gán cho `ket_qua`: `ThongTinAnhTaiLen.model_validate(anh)`. 
  - `ThongTinAnhTaiLen.model_validate`: Kiểm/tạo đối tượng Pydantic từ dữ liệu hoặc thuộc tính ORM khi from_attributes được bật; không tự ghi DB.
- Dòng 55: Thực hiện `phien_csdl.commit()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.commit`: Xác nhận transaction và flush thay đổi còn chờ. Nếu lỗi, phải xét nhánh rollback; commit không tự quản lý file trên ổ cứng.
- Dòng 56: Kết thúc nhánh hiện tại và trả `ket_qua`. 
- Dòng 57: Bắt `Exception` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 58: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.rollback`: Hủy thay đổi chưa commit của giao dịch hiện tại và trả Session về trạng thái dùng tiếp được. Không hoàn tác một commit đã thành công.
- Dòng 59: Kiểm điều kiện `da_tao_tep`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 60: Thực hiện `duong_dan.unlink(missing_ok=True)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `duong_dan.unlink`: Xóa tệp theo nhánh dọn lỗi; code cần chỉ xóa file do lượt này tạo và xét kết quả commit chưa rõ.
- Dòng 61: Kiểm điều kiện `isinstance(loi, HTTPException)`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 62: Ném `lại ngoại lệ đang xử lý`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 63: Ném `HTTPException(503, 'Không thể lưu ảnh')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 65: Thực hiện `tep.file.close()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `tep.file.close`: Đóng tài nguyên phiên/file sau sử dụng. Đóng Session không thay commit nghiệp vụ thành công.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 59 `da_tao_tep`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Bỏ hoặc đảo điều kiện làm phần xử lý chỉ dành cho trường hợp đó chạy sai/không chạy.
- Hỏi: Hàm có tự commit không?
  - Đáp: Có lệnh commit tại thân; phải chỉ đúng nhánh và đối chiếu rollback trong phần lỗi. Commit thành công trước lỗi về sau không bị rollback ngược lại.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 56 trả `ket_qua`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [yeu_cau_vai_tro](05_PHAN_QUYEN.md), [lay_phien_csdl](02_DATABASE.md), [chuan_hoa_tep_anh](26_SERVICES_TEP_ANH.md), [AnhTaiLen](33_MODELS_NGUOI_DUNG.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 66–67: chỉ là khoảng trống phân tách trình bày.

### Hàm `lay_anh_cua_toi` — dòng 68–75

**Nhiệm vụ theo source:** Hàm phụ thực hiện các bước theo phần thân bên dưới; tên `lay_anh_cua_toi` không tự tạo endpoint.

- **HTTP:** `GET /anh-tai-len`. Decorator từ dòng 68.
- **Response Schema:** `list[ThongTinAnhTaiLen]`; khác chú thích return Python.
- **Mã thành công cấu hình:** `200`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `Depends(yeu_cau_vai_tro('khach_hang'))`; `Depends(lay_phien_csdl)`
- Không ghi annotation trả về; giá trị thực tế được xác định ở từng return/yield, không đồng nghĩa luôn trả None.

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `khach_hang` | `NguoiDung` | `Depends(yeu_cau_vai_tro('khach_hang'))` | FastAPI giải quyết dependency `Depends(yeu_cau_vai_tro('khach_hang'))`. Không nhận đối tượng này trực tiếp từ JSON. |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [yeu_cau_vai_tro](05_PHAN_QUYEN.md) — source dòng 9; xem thân hàm đó để theo tiếp tác động.
- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Frontend có các chỗ gọi cùng nhóm URL: `app/static/js/thiet_ke.js:73`, `app/static/js/thiet_ke.js:116`, `app/static/js/thiet_ke_art.js:31`, `app/static/js/thiet_ke_canvas.js:39`, `app/static/js/thiet_ke_tuong_tac.js:90`, `app/static/js/thiet_ke_tuong_tac.js:391`, `app/static/js/thiet_ke_tuong_tac.js:415`. Đây là chỉ mục theo tiền tố chuỗi; không khẳng định mọi dòng gọi đúng endpoint con này. Đối chiếu chuỗi URL và phuong_thuc.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.AnhTaiLen`, `dbo.NguoiDung`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

**app/api/anh_tai_len.py, dòng 68–75:**

```python
@router.get("", response_model=list[ThongTinAnhTaiLen])
def lay_anh_cua_toi(
    khach_hang: NguoiDung = Depends(yeu_cau_vai_tro("khach_hang")),
    phien_csdl: Session = Depends(lay_phien_csdl),
):
    return list(phien_csdl.scalars(select(AnhTaiLen).where(
        AnhTaiLen.ma_nguoi_dung == khach_hang.ma_nguoi_dung,
    ).order_by(AnhTaiLen.ma_anh_tai_len.desc())).all())
```

- Dòng 73: Kết thúc nhánh hiện tại và trả `list(phien_csdl.scalars(select(AnhTaiLen).where(AnhTaiLen.ma_nguoi_dung == khach_hang.ma_nguoi_dung).order_by(AnhTaiLen.ma_anh_tai_len.desc())).all())`. 
  - `phien_csdl.scalars(select(AnhTaiLen).where(AnhTaiLen.ma_nguoi_dung == khach_hang.ma_nguoi_dung).order_by(AnhTaiLen.ma_anh_tai_len.desc())).all`: Thu hết các phần tử kết quả. Danh sách rỗng hợp lệ; không đồng nghĩa404 nếu code không chủ động báo.
  - `phien_csdl.scalars`: Lấy chuỗi phần tử cột/đối tượng đầu thay vì tuple hàng; Session.scalars thực hiện câu SQL, Result.scalars chuyển cách đọc kết quả.
  - `select(AnhTaiLen).where(AnhTaiLen.ma_nguoi_dung == khach_hang.ma_nguoi_dung).order_by`: Sắp xếp ổn định theo cột, asc tăng/desc giảm; đặc biệt quan trọng khi chọn giỏ mới nhất hoặc thứ tự khóa.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 73 trả `list(phien_csdl.scalars(select(AnhTaiLen).where(AnhTaiLen.ma_nguoi_dung == khach_hang.ma_nguoi_dung)… (xem đầy đủ trong khối source)`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [yeu_cau_vai_tro](05_PHAN_QUYEN.md), [lay_phien_csdl](02_DATABASE.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 76–77: chỉ là khoảng trống phân tách trình bày.

### Hàm `doc_tep_anh` — dòng 78–89

**Nhiệm vụ theo source:** Hàm phụ thực hiện các bước theo phần thân bên dưới; tên `doc_tep_anh` không tự tạo endpoint.

- **HTTP:** `GET /anh-tai-len/{ma_anh}/tep`. Decorator từ dòng 78.
- **Response Schema:** decorator không khai báo response_model; xem đối tượng/từ điển/Response được return, không bịa một Schema khác.
- **Mã thành công cấu hình:** `200`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `Depends(yeu_cau_vai_tro('khach_hang'))`; `Depends(lay_phien_csdl)`
- Không ghi annotation trả về; giá trị thực tế được xác định ở từng return/yield, không đồng nghĩa luôn trả None.

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `ma_anh` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Tham số đường dẫn URL, FastAPI chuyển/kiểm kiểu theo annotation. |
| `khach_hang` | `NguoiDung` | `Depends(yeu_cau_vai_tro('khach_hang'))` | FastAPI giải quyết dependency `Depends(yeu_cau_vai_tro('khach_hang'))`. Không nhận đối tượng này trực tiếp từ JSON. |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [yeu_cau_vai_tro](05_PHAN_QUYEN.md) — source dòng 9; xem thân hàm đó để theo tiếp tác động.
- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.
- [_lay_anh](14_API_ANH_TAI_LEN.md) — source dòng 22; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Frontend có các chỗ gọi cùng nhóm URL: `app/static/js/thiet_ke.js:73`, `app/static/js/thiet_ke.js:116`, `app/static/js/thiet_ke_art.js:31`, `app/static/js/thiet_ke_canvas.js:39`, `app/static/js/thiet_ke_tuong_tac.js:90`, `app/static/js/thiet_ke_tuong_tac.js:391`, `app/static/js/thiet_ke_tuong_tac.js:415`. Đây là chỉ mục theo tiền tố chuỗi; không khẳng định mọi dòng gọi đúng endpoint con này. Đối chiếu chuỗi URL và phuong_thuc.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.NguoiDung`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 87 | `404` | `'Không tìm thấy tệp ảnh được quản lý'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/anh_tai_len.py, dòng 78–89:**

```python
@router.get("/{ma_anh}/tep")
def doc_tep_anh(
    ma_anh: int,
    khach_hang: NguoiDung = Depends(yeu_cau_vai_tro("khach_hang")),
    phien_csdl: Session = Depends(lay_phien_csdl),
):
    anh = _lay_anh(phien_csdl, ma_anh, khach_hang)
    duong_dan = (GOC_DU_AN / anh.duong_dan_tep).resolve()
    if not duong_dan.is_relative_to(THU_MUC_ANH.resolve()) or not duong_dan.is_file():
        raise HTTPException(404, "Không tìm thấy tệp ảnh được quản lý")
    return Response(duong_dan.read_bytes(), media_type=anh.loai_tep,
                    headers={"Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff"})
```

- Dòng 84: Tính vế phải rồi gán cho `anh`: `_lay_anh(phien_csdl, ma_anh, khach_hang)`. 
- Dòng 85: Tính vế phải rồi gán cho `duong_dan`: `(GOC_DU_AN / anh.duong_dan_tep).resolve()`. 
  - `(GOC_DU_AN / anh.duong_dan_tep).resolve`: Chuẩn hóa đường dẫn để so phạm vi và tránh đi ra ngoài thư mục cho phép.
- Dòng 86: Kiểm điều kiện `not duong_dan.is_relative_to(THU_MUC_ANH.resolve()) or not duong_dan.is_file()`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 87: Ném `HTTPException(404, 'Không tìm thấy tệp ảnh được quản lý')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 88: Kết thúc nhánh hiện tại và trả `Response(duong_dan.read_bytes(), media_type=anh.loai_tep, headers={'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff'})`. 
  - `duong_dan.read_bytes`: Đọc byte file; không tự chứng minh đây là ảnh an toàn hoặc thuộc quyền người gọi.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 86 `not duong_dan.is_relative_to(THU_MUC_ANH.resolve()) or not duong_dan.is_file()`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 88 trả `Response(duong_dan.read_bytes(), media_type=anh.loai_tep, headers={'Cache-Control': 'private, no-sto… (xem đầy đủ trong khối source)`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [yeu_cau_vai_tro](05_PHAN_QUYEN.md), [lay_phien_csdl](02_DATABASE.md), [_lay_anh](14_API_ANH_TAI_LEN.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 90–91: chỉ là khoảng trống phân tách trình bày.

### Hàm `xoa_anh` — dòng 92–121

**Nhiệm vụ theo source:** Hàm phụ thực hiện các bước theo phần thân bên dưới; tên `xoa_anh` không tự tạo endpoint.

- **HTTP:** `DELETE /anh-tai-len/{ma_anh}`. Decorator từ dòng 92.
- **Response Schema:** decorator không khai báo response_model; xem đối tượng/từ điển/Response được return, không bịa một Schema khác.
- **Mã thành công cấu hình:** `204`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `Depends(yeu_cau_vai_tro('khach_hang'))`; `Depends(lay_phien_csdl)`
- Không ghi annotation trả về; giá trị thực tế được xác định ở từng return/yield, không đồng nghĩa luôn trả None.

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `ma_anh` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Tham số đường dẫn URL, FastAPI chuyển/kiểm kiểu theo annotation. |
| `khach_hang` | `NguoiDung` | `Depends(yeu_cau_vai_tro('khach_hang'))` | FastAPI giải quyết dependency `Depends(yeu_cau_vai_tro('khach_hang'))`. Không nhận đối tượng này trực tiếp từ JSON. |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [yeu_cau_vai_tro](05_PHAN_QUYEN.md) — source dòng 9; xem thân hàm đó để theo tiếp tác động.
- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.
- [khoa_khach_hang](23_SERVICES_THIET_KE.md) — source dòng 26; xem thân hàm đó để theo tiếp tác động.
- [_lay_anh](14_API_ANH_TAI_LEN.md) — source dòng 22; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Frontend có các chỗ gọi cùng nhóm URL: `app/static/js/thiet_ke.js:73`, `app/static/js/thiet_ke.js:116`, `app/static/js/thiet_ke_art.js:31`, `app/static/js/thiet_ke_canvas.js:39`, `app/static/js/thiet_ke_tuong_tac.js:90`, `app/static/js/thiet_ke_tuong_tac.js:391`, `app/static/js/thiet_ke_tuong_tac.js:415`. Đây là chỉ mục theo tiền tố chuỗi; không khẳng định mọi dòng gọi đúng endpoint con này. Đối chiếu chuỗi URL và phuong_thuc.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.BanThietKe`, `dbo.ChiTietBanThietKe`, `dbo.NguoiDung`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** dòng 111 `phien_csdl.delete(anh)`; dòng 112 `phien_csdl.commit()`; dòng 117 `phien_csdl.rollback()`; dòng 120 `phien_csdl.rollback()`

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 110 | `409` | `'Ảnh đang được bản thiết kế sử dụng, không thể xóa'` |
| 121 | `503` | `'Không thể xóa ảnh'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/anh_tai_len.py, dòng 92–109:**

```python
@router.delete("/{ma_anh}", status_code=204, response_class=Response)
def xoa_anh(
    ma_anh: int,
    khach_hang: NguoiDung = Depends(yeu_cau_vai_tro("khach_hang")),
    phien_csdl: Session = Depends(lay_phien_csdl),
):
    try:
        khoa_khach_hang(phien_csdl, khach_hang.ma_nguoi_dung)
        anh = _lay_anh(phien_csdl, ma_anh, khach_hang)
        dang_dung = phien_csdl.scalar(select(ChiTietBanThietKe.ma_chi_tiet).where(
            ChiTietBanThietKe.ma_anh_tai_len == ma_anh).limit(1))
        # Kiểm tra cả dữ liệu chuỗi và ảnh xem trước của các bản thiết kế cũ.
        tham_chieu = phien_csdl.scalar(select(BanThietKe.ma_ban_thiet_ke).where(or_(
            *[cot.contains(anh.ten_tep, autoescape=True) for cot in (
                BanThietKe.du_lieu_mat_truoc, BanThietKe.du_lieu_mat_sau,
                BanThietKe.anh_xem_truoc, BanThietKe.du_lieu_san_xuat)]
        )).limit(1))
        if dang_dung is not None or tham_chieu is not None:
```

- Dòng 98: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 99: Thực hiện `khoa_khach_hang(phien_csdl, khach_hang.ma_nguoi_dung)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 100: Tính vế phải rồi gán cho `anh`: `_lay_anh(phien_csdl, ma_anh, khach_hang)`. 
- Dòng 101: Tính vế phải rồi gán cho `dang_dung`: `phien_csdl.scalar(select(ChiTietBanThietKe.ma_chi_tiet).where(ChiTietBanThietKe.ma_anh_tai_len == ma_anh).limit(1))`. 
  - `select(ChiTietBanThietKe.ma_chi_tiet).where(ChiTietBanThietKe.ma_anh_tai_len == ma_anh).limit`: Giới hạn số hàng; trên SQL Server được SQLAlchemy biên dịch theo dialect phù hợp.
  - `select(ChiTietBanThietKe.ma_chi_tiet).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
- Dòng 104: Tính vế phải rồi gán cho `tham_chieu`: `phien_csdl.scalar(select(BanThietKe.ma_ban_thiet_ke).where(or_(*[cot.contains(anh.ten_tep, autoescape=True) for cot in (BanThietKe.du_lieu_mat_truoc, BanThietKe.du_lieu_mat_sau, BanThietKe.anh_xem_truoc, BanThietKe.du_li… (xem đầy đủ trong khối source)`. 
  - Biểu thức tạo list bằng cách duyệt `(BanThietKe.du_lieu_mat_truoc, BanThietKe.du_lieu_mat_sau, BanThietKe.anh_xem_truoc, BanThietKe.du_lieu_san_xuat)` với tên `cot`. Generator cho từng phần tử khi được tiêu thụ; list/dict/set tạo tập kết quả trong bộ nhớ.
  - `select(BanThietKe.ma_ban_thiet_ke).where(or_(*[cot.contains(anh.ten_tep, autoescape=True) for cot in (BanThietKe.du_lieu_mat_truoc, BanThietKe.du_lieu_mat_sau, BanThietKe.anh_xem_truoc, BanThietKe.du_lieu_san_xuat)])).limit`: Giới hạn số hàng; trên SQL Server được SQLAlchemy biên dịch theo dialect phù hợp.
  - `select(BanThietKe.ma_ban_thiet_ke).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
  - `cot.contains`: Tạo điều kiện tìm chuỗi SQL, autoescape giúp xử lý ký tự LIKE khi code bật.
- Dòng 109: Kiểm điều kiện `dang_dung is not None or tham_chieu is not None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.

**app/api/anh_tai_len.py, dòng 110–121:**

```python
            raise HTTPException(409, "Ảnh đang được bản thiết kế sử dụng, không thể xóa")
        phien_csdl.delete(anh)
        phien_csdl.commit()
        # Giữ tệp vật lý để không phá tham chiếu chuỗi cũ ngoài khóa ngoại.
        # Dọn tệp rời là thao tác bảo trì riêng, không thực hiện trong request.
        return Response(status_code=204)
    except HTTPException:
        phien_csdl.rollback()
        raise
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(503, "Không thể xóa ảnh") from loi
```

- Dòng 110: Ném `HTTPException(409, 'Ảnh đang được bản thiết kế sử dụng, không thể xóa')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 111: Thực hiện `phien_csdl.delete(anh)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.delete`: Session.delete đánh dấu xóa đối tượng ORM; delete(Model) dựng câu SQL. Chỉ xóa theo đúng đối tượng/where và cần transaction.
- Dòng 112: Thực hiện `phien_csdl.commit()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 115: Kết thúc nhánh hiện tại và trả `Response(status_code=204)`. 
- Dòng 116: Bắt `HTTPException`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 117: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 118: Ném `lại ngoại lệ đang xử lý`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 119: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 120: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 121: Ném `HTTPException(503, 'Không thể xóa ảnh')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 109 `dang_dung is not None or tham_chieu is not None`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Có lệnh commit tại thân; phải chỉ đúng nhánh và đối chiếu rollback trong phần lỗi. Commit thành công trước lỗi về sau không bị rollback ngược lại.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 115 trả `Response(status_code=204)`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [yeu_cau_vai_tro](05_PHAN_QUYEN.md), [lay_phien_csdl](02_DATABASE.md), [khoa_khach_hang](23_SERVICES_THIET_KE.md), [_lay_anh](14_API_ANH_TAI_LEN.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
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

**Đầu vào/tình huống:** Khách A gọi GET /anh-tai-len/{ma_anh}/tep với mã ảnh thuộc B.

**Kết quả theo nhánh source:** Helper _lay_anh lọc chủ và trả404 trước khi đọc file. Nếu đường dẫn vượt thư mục, doc_tep_anh cũng trả404.

**Điểm cần giải thích:** Không dùng endpoint này để đọc đường dẫn do khách tùy ý nhập.

Các mã/giá/lượng ví dụ chỉ minh họa khi có ghi giả định, không phải dữ liệu thật vừa đọc. Không có request được gửi trong lượt viết bài.

## Năm câu vấn đáp cuối file

1. Chỉ vào `_lay_anh`: nhiệm vụ và nơi được gọi/import là gì? Nếu file không có hàm, vì sao cần nhận diện đúng điều đó?
2. Chọn một tham số/trường/biến trong đoạn source trên: dữ liệu đến từ đâu, kiểu gì, mặc định hay bắt buộc?
3. Chỉ một điều kiện/validator/constraint trong file: nó chặn điều gì, bỏ đi ảnh hưởng cụ thể thế nào? Nếu file không có, trách nhiệm đó nằm ở file nào liên quan?
4. File này có trực tiếp truy vấn/commit DB hoặc ghi file không? Chỉ đúng dòng; phân biệt khai báo Model/Schema và tác động thực tế.
5. Lần theo một lời gọi sang bài đích: đầu ra được bên gọi sử dụng ra sao, lỗi lan về đâu? Với gói trống, giải thích vì sao không có response nghiệp vụ.

## Tự kiểm trước khi bảo vệ

Đọc lại bảng tham số/thuộc tính và hỏi đáp ngay sau từng hàm/lớp. Không học thuộc tên rồi bỏ qua nhánh; cần chỉ được dòng điều kiện, return và nơi chốt giao dịch cụ thể.

Tài liệu phân tích tĩnh từ source; không xác nhận đã chạy API, xử lý ảnh, kiểm DB hoặc tình huống đồng thời. Không đọc .env hoặc đưa token/hash người thật vào bài. Chưa có bằng chứng runtime không được nói là đã kiểm thử thành công.
