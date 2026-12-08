# 13 — Đọc trực tiếp app/api/thiet_ke.py

Ngày đối chiếu: **09/12/2026** — Asia/Saigon. Source [app/api/thiet_ke.py](../../app/api/thiet_ke.py), **431 dòng**. [Lộ trình](00_LO_TRINH.md).

## Nhiệm vụ và điều cần hiểu

Bản/chi tiết, sở hữu, lưu/copy/xóa và khóa bản đã đặt.

- API bản và chi tiết là các request độc lập; không có endpoint lưu nguyên tử cả bản. Bản thuộc khách được lọc bằng ma_nguoi_dung, không nhận chủ sở hữu tùy ý trong body.
- Mã vùng được kiểm đúng sản phẩm/góc; ngực thuộc mặt trước. PATCH chi tiết ghép dữ liệu cũ+mới rồi validate lại bằng TaoChiTietBanThietKe, tránh kiểm riêng payload thiếu trường.
- Thiết kế từng đặt (kể cả đơn hủy) bị khóa sửa; muốn thiết kế tiếp gọi sao-chep. DELETE bản chặn giỏ/đơn/snapshot, không xóa AnhTaiLen. DaLuu không phải cờ ẩn bản.
- Giá và trạng thái khóa không phải dữ liệu khách tự quyết. API gọi kiem_tra_phan_giao để chấp nhận phần giao theo quy tắc metadata, không chỉ tin clipPath Frontend.

Code trích nguyên văn theo từng khoảng dòng, tối đa 18 dòng mỗi khối. Một khối có thể là đoạn giữa hàm/câu lệnh nhiều dòng, không phải chương trình độc lập để copy chạy. Các đoạn lặp dùng cùng mục cú pháp; không bỏ qua nhánh có nghiệp vụ riêng. Số dòng là mốc source lúc xuất.

## Import và liên kết file

| Dòng | Import | Vai trò | Liên kết bài đích |
| --- | --- | --- | --- |
| 3 | `from fastapi import APIRouter, Depends, HTTPException, Response, status` | Import `APIRouter, Depends, HTTPException, Response, status`. FastAPI: nhận HTTP, khai báo tham số, dependency, quyền và phản hồi; từng tên được giải thích bên dưới khi xuất hiện. APIRouter: Nhóm đường dẫn API; prefix ghép với đường dẫn của decorator. Depends: FastAPI gọi thành phần phụ thuộc để lấy dữ liệu/kiểm quyền, thay vì khách tự gửi đối tượng này. HTTPException: Dừng luồng bằng lỗi HTTP với status_code/detail; không tự rollback. Response: Phản hồi HTTP có thể rỗng204 hoặc byte ảnh; không bắt buộc JSON. status: Các hằng số mã HTTP, như HTTP_409_CONFLICT =409. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 4 | `from pydantic import ValidationError` | Import `ValidationError`. Pydantic: khai báo/kiểm dữ liệu; BaseModel, Field, ConfigDict và validator không phải bảng database. ValidationError: Lỗi Pydantic khi validate thủ công; khác RequestValidationError của FastAPI. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 5 | `from sqlalchemy import func, select` | Import `func, select`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. func: Biểu diễn hàm SQL như count/sum/sysdatetime, thực thi tại SQL Server. select: Tạo truy vấn đọc; where/join/order_by bổ sung điều kiện. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 6 | `from sqlalchemy.exc import IntegrityError, SQLAlchemyError` | Import `IntegrityError, SQLAlchemyError`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. IntegrityError: Lỗi vi phạm ràng buộc DB; có thể là trùng unique hoặc khóa ngoại. SQLAlchemyError: Lớp lỗi chung của SQLAlchemy; xử lý503 theo code, không phải mọi lỗi Python. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 7 | `from sqlalchemy.orm import Session` | Import `Session`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. Session: Phiên SQLAlchemy được truyền xuyên luồng; đóng sau request, không mở phiên khác cho từng bước. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 9 | `from app.core.phan_quyen import yeu_cau_vai_tro` | Lấy `yeu_cau_vai_tro` từ module dự án `app.core.phan_quyen`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [yeu_cau_vai_tro](05_PHAN_QUYEN.md) |
| 10 | `from app.db.database import lay_phien_csdl` | Lấy `lay_phien_csdl` từ module dự án `app.db.database`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [lay_phien_csdl](02_DATABASE.md) |
| 11 | `from app.models import AnhTaiLen, BanThietKe, ChiTietBanThietKe, NguoiDung, SanPham, VungThietKe` | Lấy `AnhTaiLen, BanThietKe, ChiTietBanThietKe, NguoiDung, SanPham, VungThietKe` từ module dự án `app.models`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [AnhTaiLen](33_MODELS_NGUOI_DUNG.md), [BanThietKe](35_MODELS_THIET_KE.md), [ChiTietBanThietKe](35_MODELS_THIET_KE.md), [NguoiDung](33_MODELS_NGUOI_DUNG.md), [SanPham](34_MODELS_SAN_PHAM.md), [VungThietKe](34_MODELS_SAN_PHAM.md) |
| 12 | `from app.schemas.thiet_ke import CapNhatBanThietKe, SaoChepBanThietKe, CapNhatChiTietBanThietKe, ChiTietDayDuBanThietKe, TaoBanThietKe, TaoChiTietBanThietKe, ThongTinBanThietKe, ThongTinChiTietBanThietKe` | Lấy `CapNhatBanThietKe, SaoChepBanThietKe, CapNhatChiTietBanThietKe, ChiTietDayDuBanThietKe, TaoBanThietKe, TaoChiTietBanThietKe, ThongTinBanThietKe, ThongTinChiTietBanThietKe` từ module dự án `app.schemas.thiet_ke`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [CapNhatBanThietKe](47_SCHEMAS_THIET_KE.md), [SaoChepBanThietKe](47_SCHEMAS_THIET_KE.md), [CapNhatChiTietBanThietKe](47_SCHEMAS_THIET_KE.md), [ChiTietDayDuBanThietKe](47_SCHEMAS_THIET_KE.md), [TaoBanThietKe](47_SCHEMAS_THIET_KE.md), [TaoChiTietBanThietKe](47_SCHEMAS_THIET_KE.md), [ThongTinBanThietKe](47_SCHEMAS_THIET_KE.md), [ThongTinChiTietBanThietKe](47_SCHEMAS_THIET_KE.md) |
| 23 | `from app.services import thiet_ke as dich_vu_thiet_ke` | Lấy `thiet_ke as dich_vu_thiet_ke` từ module dự án `app.services`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [thiet_ke](23_SERVICES_THIET_KE.md) |
| 24 | `from app.services.vung_in import kiem_tra_phan_giao` | Lấy `kiem_tra_phan_giao` từ module dự án `app.services.vung_in`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [kiem_tra_phan_giao](25_SERVICES_VUNG_IN.md) |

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

**app/api/thiet_ke.py, dòng 1–1:**

```python
"""API cho ban thiet ke cua khach hang."""
```

- Dòng 1: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.

Dòng 2–2: chỉ là khoảng trống phân tách trình bày.

**app/api/thiet_ke.py, dòng 3–3:**

```python
from fastapi import APIRouter, Depends, HTTPException, Response, status
```

- Dòng 3: Import `APIRouter, Depends, HTTPException, Response, status`. FastAPI: nhận HTTP, khai báo tham số, dependency, quyền và phản hồi; từng tên được giải thích bên dưới khi xuất hiện. APIRouter: Nhóm đường dẫn API; prefix ghép với đường dẫn của decorator. Depends: FastAPI gọi thành phần phụ thuộc để lấy dữ liệu/kiểm quyền, thay vì khách tự gửi đối tượng này. HTTPException: Dừng luồng bằng lỗi HTTP với status_code/detail; không tự rollback. Response: Phản hồi HTTP có thể rỗng204 hoặc byte ảnh; không bắt buộc JSON. status: Các hằng số mã HTTP, như HTTP_409_CONFLICT =409.

**app/api/thiet_ke.py, dòng 4–4:**

```python
from pydantic import ValidationError
```

- Dòng 4: Import `ValidationError`. Pydantic: khai báo/kiểm dữ liệu; BaseModel, Field, ConfigDict và validator không phải bảng database. ValidationError: Lỗi Pydantic khi validate thủ công; khác RequestValidationError của FastAPI.

**app/api/thiet_ke.py, dòng 5–5:**

```python
from sqlalchemy import func, select
```

- Dòng 5: Import `func, select`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. func: Biểu diễn hàm SQL như count/sum/sysdatetime, thực thi tại SQL Server. select: Tạo truy vấn đọc; where/join/order_by bổ sung điều kiện.

**app/api/thiet_ke.py, dòng 6–6:**

```python
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
```

- Dòng 6: Import `IntegrityError, SQLAlchemyError`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. IntegrityError: Lỗi vi phạm ràng buộc DB; có thể là trùng unique hoặc khóa ngoại. SQLAlchemyError: Lớp lỗi chung của SQLAlchemy; xử lý503 theo code, không phải mọi lỗi Python.

**app/api/thiet_ke.py, dòng 7–7:**

```python
from sqlalchemy.orm import Session
```

- Dòng 7: Import `Session`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. Session: Phiên SQLAlchemy được truyền xuyên luồng; đóng sau request, không mở phiên khác cho từng bước.

Dòng 8–8: chỉ là khoảng trống phân tách trình bày.

**app/api/thiet_ke.py, dòng 9–9:**

```python
from app.core.phan_quyen import yeu_cau_vai_tro
```

- Dòng 9: Lấy `yeu_cau_vai_tro` từ module dự án `app.core.phan_quyen`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/api/thiet_ke.py, dòng 10–10:**

```python
from app.db.database import lay_phien_csdl
```

- Dòng 10: Lấy `lay_phien_csdl` từ module dự án `app.db.database`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/api/thiet_ke.py, dòng 11–11:**

```python
from app.models import AnhTaiLen, BanThietKe, ChiTietBanThietKe, NguoiDung, SanPham, VungThietKe
```

- Dòng 11: Lấy `AnhTaiLen, BanThietKe, ChiTietBanThietKe, NguoiDung, SanPham, VungThietKe` từ module dự án `app.models`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/api/thiet_ke.py, dòng 12–21:**

```python
from app.schemas.thiet_ke import (
    CapNhatBanThietKe,
    SaoChepBanThietKe,
    CapNhatChiTietBanThietKe,
    ChiTietDayDuBanThietKe,
    TaoBanThietKe,
    TaoChiTietBanThietKe,
    ThongTinBanThietKe,
    ThongTinChiTietBanThietKe,
)
```

- Dòng 12: Lấy `CapNhatBanThietKe, SaoChepBanThietKe, CapNhatChiTietBanThietKe, ChiTietDayDuBanThietKe, TaoBanThietKe, TaoChiTietBanThietKe, ThongTinBanThietKe, ThongTinChiTietBanThietKe` từ module dự án `app.schemas.thiet_ke`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

Dòng 22–22: chỉ là khoảng trống phân tách trình bày.

**app/api/thiet_ke.py, dòng 23–23:**

```python
from app.services import thiet_ke as dich_vu_thiet_ke
```

- Dòng 23: Lấy `thiet_ke as dich_vu_thiet_ke` từ module dự án `app.services`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/api/thiet_ke.py, dòng 24–24:**

```python
from app.services.vung_in import kiem_tra_phan_giao
```

- Dòng 24: Lấy `kiem_tra_phan_giao` từ module dự án `app.services.vung_in`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

Dòng 25–26: chỉ là khoảng trống phân tách trình bày.

**app/api/thiet_ke.py, dòng 27–27:**

```python
router = APIRouter(prefix="/thiet-ke", tags=["thiet-ke"])
```

- Dòng 27: Tính vế phải rồi gán cho `router`: `APIRouter(prefix='/thiet-ke', tags=['thiet-ke'])`. 

Dòng 28–29: chỉ là khoảng trống phân tách trình bày.

### Hàm `sao_chep_ban_thiet_ke` — dòng 30–43

**Nhiệm vụ theo source:** Sao chép cả bản đã đặt hàng thành bản mới có thể chỉnh sửa.

- **HTTP:** `POST /thiet-ke/{ma_ban_thiet_ke}/sao-chep`. Decorator từ dòng 30.
- **Response Schema:** `ChiTietDayDuBanThietKe`; khác chú thích return Python.
- **Mã thành công cấu hình:** `status.HTTP_201_CREATED`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `Depends(yeu_cau_vai_tro('khach_hang'))`; `Depends(lay_phien_csdl)`
- Lỗi dữ liệu yêu cầu có thể422 qua FastAPI/Pydantic; lỗi thiếu JWT401 hoặc sai vai trò403 đến từ dependency tương ứng, không cần lặp trong thân endpoint.
- **Chú thích trả về:** `ChiTietDayDuBanThietKe`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `ma_ban_thiet_ke` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Tham số đường dẫn URL, FastAPI chuyển/kiểm kiểu theo annotation. |
| `du_lieu` | `SaoChepBanThietKe` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu body theo Schema này; ràng buộc từng trường xem liên kết Schema. |
| `khach_hang` | `NguoiDung` | `Depends(yeu_cau_vai_tro('khach_hang'))` | FastAPI giải quyết dependency `Depends(yeu_cau_vai_tro('khach_hang'))`. Không nhận đối tượng này trực tiếp từ JSON. |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [yeu_cau_vai_tro](05_PHAN_QUYEN.md) — source dòng 9; xem thân hàm đó để theo tiếp tác động.
- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.
- [sao_chep_ban_thiet_ke](23_SERVICES_THIET_KE.md) — source dòng 45; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Frontend có các chỗ gọi cùng nhóm URL: `app/static/js/ban_thiet_ke_chung.js:18`, `app/static/js/khach_hang.js:169`, `app/static/js/thiet_ke.js:82`, `app/static/js/thiet_ke.js:136`, `app/static/js/thiet_ke_bo_cuc.js:19`, `app/static/js/thiet_ke_du_lieu.js:66`, `app/static/js/thiet_ke_du_lieu.js:70`, `app/static/js/thiet_ke_du_lieu.js:73`, `app/static/js/thiet_ke_du_lieu.js:80`, `app/static/js/thiet_ke_du_lieu.js:85`, `app/static/js/thiet_ke_du_lieu.js:86`, `app/static/js/thiet_ke_nen_tang.js:856`, `app/static/js/thiet_ke_nen_tang.js:931`, `app/static/js/thiet_ke_nen_tang.js:1001`. Đây là chỉ mục theo tiền tố chuỗi; không khẳng định mọi dòng gọi đúng endpoint con này. Đối chiếu chuỗi URL và phuong_thuc.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.NguoiDung`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

**app/api/thiet_ke.py, dòng 30–43:**

```python
@router.post(
    "/{ma_ban_thiet_ke}/sao-chep", response_model=ChiTietDayDuBanThietKe,
    status_code=status.HTTP_201_CREATED,
)
def sao_chep_ban_thiet_ke(
    ma_ban_thiet_ke: int,
    du_lieu: SaoChepBanThietKe,
    khach_hang: NguoiDung = Depends(yeu_cau_vai_tro("khach_hang")),
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ChiTietDayDuBanThietKe:
    """Sao chép cả bản đã đặt hàng thành bản mới có thể chỉnh sửa."""
    return dich_vu_thiet_ke.sao_chep_ban_thiet_ke(
        ma_ban_thiet_ke, du_lieu, khach_hang, phien_csdl
    )
```

- Dòng 40: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 41: Kết thúc nhánh hiện tại và trả `dich_vu_thiet_ke.sao_chep_ban_thiet_ke(ma_ban_thiet_ke, du_lieu, khach_hang, phien_csdl)`. 


**Hỏi đáp ngay sau hàm:**

- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 41 trả `dich_vu_thiet_ke.sao_chep_ban_thiet_ke(ma_ban_thiet_ke, du_lieu, khach_hang, phien_csdl)`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [yeu_cau_vai_tro](05_PHAN_QUYEN.md), [lay_phien_csdl](02_DATABASE.md), [sao_chep_ban_thiet_ke](23_SERVICES_THIET_KE.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 44–45: chỉ là khoảng trống phân tách trình bày.

### Hàm `_kiem_tra_vung_cua_san_pham` — dòng 46–60

**Nhiệm vụ theo source:** Giữ tham chiếu vùng hợp lệ đến khi lưu thành phần.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- **Chú thích trả về:** `VungThietKe`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `phien_csdl` | `Session` | `Không có — bắt buộc khi gọi trực tiếp` | Session do bên gọi truyền, tiếp tục cùng giao dịch; không tự nhận từ khách. |
| `ma_vung_thiet_ke` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Mã vùng gắn với thành phần để kiểm phần in và tính phí. |
| `ma_san_pham` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Mã sản phẩm cụ thể; khác MaLoaiAo và MaBienThe. |
| `mat_thiet_ke` | `str` | `Không có — bắt buộc khi gọi trực tiếp` | Một trong4mặt; ngực là vị trí thuộc mat_truoc. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [dung_goc_nhin](23_SERVICES_THIET_KE.md) — source dòng 21; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- [app/api/thiet_ke.py](13_API_THIET_KE.md) — gọi ở dòng 311, 406.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.VungThietKe`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 57 | `422` | `'Vùng in không tồn tại hoặc không thuộc sản phẩm'` |
| 59 | `422` | `'Vùng in không thuộc góc nhìn của thành phần'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/thiet_ke.py, dòng 46–60:**

```python
def _kiem_tra_vung_cua_san_pham(
    phien_csdl: Session, ma_vung_thiet_ke: int, ma_san_pham: int, mat_thiet_ke: str,
) -> VungThietKe:
    """Giữ tham chiếu vùng hợp lệ đến khi lưu thành phần."""
    vung = phien_csdl.scalar(
        select(VungThietKe).where(
            VungThietKe.ma_vung_thiet_ke == ma_vung_thiet_ke,
            VungThietKe.ma_san_pham == ma_san_pham,
        ).with_hint(VungThietKe.__table__, "WITH (HOLDLOCK)", dialect_name="mssql")
    )
    if vung is None:
        raise HTTPException(status_code=422, detail="Vùng in không tồn tại hoặc không thuộc sản phẩm")
    if not dich_vu_thiet_ke.dung_goc_nhin(mat_thiet_ke, vung.vi_tri):
        raise HTTPException(status_code=422, detail="Vùng in không thuộc góc nhìn của thành phần")
    return vung
```

- Dòng 49: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 50: Tính vế phải rồi gán cho `vung`: `phien_csdl.scalar(select(VungThietKe).where(VungThietKe.ma_vung_thiet_ke == ma_vung_thiet_ke, VungThietKe.ma_san_pham == ma_san_pham).with_hint(VungThietKe.__table__, 'WITH (HOLDLOCK)', dialect_name='mssql'))`. 
  - `phien_csdl.scalar`: Với Session.scalar: thực hiện câu và lấy giá trị đầu của hàng đầu hoặc None. Khi func.scalar_subquery/biểu thức khác thì đọc đúng ngữ cảnh, không tự coi là chạy Session.
  - `select(VungThietKe).where(VungThietKe.ma_vung_thiet_ke == ma_vung_thiet_ke, VungThietKe.ma_san_pham == ma_san_pham).with_hint`: Gắn gợi ý SQL Server: HOLDLOCK giữ khóa đọc theo phạm vi giao dịch; UPDLOCK khóa cập nhật; ROWLOCK yêu cầu ưu tiên khóa dòng, vẫn có thể nâng cấp khóa.
  - `select(VungThietKe).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
- Dòng 56: Kiểm điều kiện `vung is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 57: Ném `HTTPException(status_code=422, detail='Vùng in không tồn tại hoặc không thuộc sản phẩm')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 58: Kiểm điều kiện `not dich_vu_thiet_ke.dung_goc_nhin(mat_thiet_ke, vung.vi_tri)`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 59: Ném `HTTPException(status_code=422, detail='Vùng in không thuộc góc nhìn của thành phần')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 60: Kết thúc nhánh hiện tại và trả `vung`. 


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 56 `vung is None`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 60 trả `vung`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [dung_goc_nhin](23_SERVICES_THIET_KE.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 61–62: chỉ là khoảng trống phân tách trình bày.

### Hàm `lay_danh_sach_ban_thiet_ke_cua_toi` — dòng 63–80

**Nhiệm vụ theo source:** Lay cac ban thiet ke thuoc khach hang dang dang nhap.

- **HTTP:** `GET /thiet-ke/cua-toi`. Decorator từ dòng 63.
- **Response Schema:** `list[ThongTinBanThietKe]`; khác chú thích return Python.
- **Mã thành công cấu hình:** `200`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `Depends(yeu_cau_vai_tro('khach_hang'))`; `Depends(lay_phien_csdl)`
- **Chú thích trả về:** `list[BanThietKe]`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `khach_hang` | `NguoiDung` | `Depends(yeu_cau_vai_tro('khach_hang'))` | FastAPI giải quyết dependency `Depends(yeu_cau_vai_tro('khach_hang'))`. Không nhận đối tượng này trực tiếp từ JSON. |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [yeu_cau_vai_tro](05_PHAN_QUYEN.md) — source dòng 9; xem thân hàm đó để theo tiếp tác động.
- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Frontend có các chỗ gọi cùng nhóm URL: `app/static/js/ban_thiet_ke_chung.js:18`, `app/static/js/khach_hang.js:169`, `app/static/js/thiet_ke.js:82`, `app/static/js/thiet_ke.js:136`, `app/static/js/thiet_ke_bo_cuc.js:19`, `app/static/js/thiet_ke_du_lieu.js:66`, `app/static/js/thiet_ke_du_lieu.js:70`, `app/static/js/thiet_ke_du_lieu.js:73`, `app/static/js/thiet_ke_du_lieu.js:80`, `app/static/js/thiet_ke_du_lieu.js:85`, `app/static/js/thiet_ke_du_lieu.js:86`, `app/static/js/thiet_ke_nen_tang.js:856`, `app/static/js/thiet_ke_nen_tang.js:931`, `app/static/js/thiet_ke_nen_tang.js:1001`. Đây là chỉ mục theo tiền tố chuỗi; không khẳng định mọi dòng gọi đúng endpoint con này. Đối chiếu chuỗi URL và phuong_thuc.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.BanThietKe`, `dbo.NguoiDung`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 77 | `503 (status.HTTP_503_SERVICE_UNAVAILABLE)` | `'Không thể lấy danh sách bản thiết kế'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/thiet_ke.py, dòng 63–80:**

```python
@router.get("/cua-toi", response_model=list[ThongTinBanThietKe])
def lay_danh_sach_ban_thiet_ke_cua_toi(
    khach_hang: NguoiDung = Depends(yeu_cau_vai_tro("khach_hang")),
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> list[BanThietKe]:
    """Lay cac ban thiet ke thuoc khach hang dang dang nhap."""
    cau_lenh = (
        select(BanThietKe)
        .where(BanThietKe.ma_nguoi_dung == khach_hang.ma_nguoi_dung)
        .order_by(BanThietKe.ngay_cap_nhat.desc(), BanThietKe.ma_ban_thiet_ke.desc())
    )
    try:
        return list(phien_csdl.scalars(cau_lenh).all())
    except SQLAlchemyError as loi:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể lấy danh sách bản thiết kế",
        ) from loi
```

- Dòng 68: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 69: Tính vế phải rồi gán cho `cau_lenh`: `select(BanThietKe).where(BanThietKe.ma_nguoi_dung == khach_hang.ma_nguoi_dung).order_by(BanThietKe.ngay_cap_nhat.desc(), BanThietKe.ma_ban_thiet_ke.desc())`. 
  - `select(BanThietKe).where(BanThietKe.ma_nguoi_dung == khach_hang.ma_nguoi_dung).order_by`: Sắp xếp ổn định theo cột, asc tăng/desc giảm; đặc biệt quan trọng khi chọn giỏ mới nhất hoặc thứ tự khóa.
  - `select(BanThietKe).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
- Dòng 74: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 75: Kết thúc nhánh hiện tại và trả `list(phien_csdl.scalars(cau_lenh).all())`. 
  - `phien_csdl.scalars(cau_lenh).all`: Thu hết các phần tử kết quả. Danh sách rỗng hợp lệ; không đồng nghĩa404 nếu code không chủ động báo.
  - `phien_csdl.scalars`: Lấy chuỗi phần tử cột/đối tượng đầu thay vì tuple hàng; Session.scalars thực hiện câu SQL, Result.scalars chuyển cách đọc kết quả.
- Dòng 76: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 77: Ném `HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail='Không thể lấy danh sách bản thiết kế')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 75 trả `list(phien_csdl.scalars(cau_lenh).all())`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [yeu_cau_vai_tro](05_PHAN_QUYEN.md), [lay_phien_csdl](02_DATABASE.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 81–82: chỉ là khoảng trống phân tách trình bày.

### Hàm `lay_chi_tiet_ban_thiet_ke` — dòng 83–120

**Nhiệm vụ theo source:** Lay ban thiet ke va cac thanh phan cua khach hang dang dang nhap.

- **HTTP:** `GET /thiet-ke/{ma_ban_thiet_ke}`. Decorator từ dòng 83.
- **Response Schema:** `ChiTietDayDuBanThietKe`; khác chú thích return Python.
- **Mã thành công cấu hình:** `200`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `Depends(yeu_cau_vai_tro('khach_hang'))`; `Depends(lay_phien_csdl)`
- **Chú thích trả về:** `ChiTietDayDuBanThietKe`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `ma_ban_thiet_ke` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Tham số đường dẫn URL, FastAPI chuyển/kiểm kiểu theo annotation. |
| `khach_hang` | `NguoiDung` | `Depends(yeu_cau_vai_tro('khach_hang'))` | FastAPI giải quyết dependency `Depends(yeu_cau_vai_tro('khach_hang'))`. Không nhận đối tượng này trực tiếp từ JSON. |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [yeu_cau_vai_tro](05_PHAN_QUYEN.md) — source dòng 9; xem thân hàm đó để theo tiếp tác động.
- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.
- [ChiTietDayDuBanThietKe](47_SCHEMAS_THIET_KE.md) — source dòng 160; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Frontend có các chỗ gọi cùng nhóm URL: `app/static/js/ban_thiet_ke_chung.js:18`, `app/static/js/khach_hang.js:169`, `app/static/js/thiet_ke.js:82`, `app/static/js/thiet_ke.js:136`, `app/static/js/thiet_ke_bo_cuc.js:19`, `app/static/js/thiet_ke_du_lieu.js:66`, `app/static/js/thiet_ke_du_lieu.js:70`, `app/static/js/thiet_ke_du_lieu.js:73`, `app/static/js/thiet_ke_du_lieu.js:80`, `app/static/js/thiet_ke_du_lieu.js:85`, `app/static/js/thiet_ke_du_lieu.js:86`, `app/static/js/thiet_ke_nen_tang.js:856`, `app/static/js/thiet_ke_nen_tang.js:931`, `app/static/js/thiet_ke_nen_tang.js:1001`. Đây là chỉ mục theo tiền tố chuỗi; không khẳng định mọi dòng gọi đúng endpoint con này. Đối chiếu chuỗi URL và phuong_thuc.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.BanThietKe`, `dbo.ChiTietBanThietKe`, `dbo.NguoiDung`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 98 | `404 (status.HTTP_404_NOT_FOUND)` | `'Không tìm thấy bản thiết kế'` |
| 117 | `503 (status.HTTP_503_SERVICE_UNAVAILABLE)` | `'Không thể lấy chi tiết bản thiết kế'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/thiet_ke.py, dòng 83–100:**

```python
@router.get("/{ma_ban_thiet_ke}", response_model=ChiTietDayDuBanThietKe)
def lay_chi_tiet_ban_thiet_ke(
    ma_ban_thiet_ke: int,
    khach_hang: NguoiDung = Depends(yeu_cau_vai_tro("khach_hang")),
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ChiTietDayDuBanThietKe:
    """Lay ban thiet ke va cac thanh phan cua khach hang dang dang nhap."""
    try:
        ban_thiet_ke = phien_csdl.scalar(
            select(BanThietKe).where(
                BanThietKe.ma_ban_thiet_ke == ma_ban_thiet_ke,
                BanThietKe.ma_nguoi_dung == khach_hang.ma_nguoi_dung,
            )
        )
        if ban_thiet_ke is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Không tìm thấy bản thiết kế",
```

- Dòng 89: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 90: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 91: Tính vế phải rồi gán cho `ban_thiet_ke`: `phien_csdl.scalar(select(BanThietKe).where(BanThietKe.ma_ban_thiet_ke == ma_ban_thiet_ke, BanThietKe.ma_nguoi_dung == khach_hang.ma_nguoi_dung))`. 
- Dòng 97: Kiểm điều kiện `ban_thiet_ke is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 98: Ném `HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Không tìm thấy bản thiết kế')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.

**app/api/thiet_ke.py, dòng 101–118:**

```python
            )

        cau_lenh = (
            select(ChiTietBanThietKe)
            .where(ChiTietBanThietKe.ma_ban_thiet_ke == ban_thiet_ke.ma_ban_thiet_ke)
            .order_by(ChiTietBanThietKe.thu_tu_lop.asc(), ChiTietBanThietKe.ma_chi_tiet.asc())
        )
        cac_chi_tiet = phien_csdl.scalars(cau_lenh).all()
        return ChiTietDayDuBanThietKe(
            ban_thiet_ke=ThongTinBanThietKe.model_validate(ban_thiet_ke),
            chi_tiet=[
                ThongTinChiTietBanThietKe.model_validate(chi_tiet)
                for chi_tiet in cac_chi_tiet
            ],
        )
    except SQLAlchemyError as loi:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
```

- Dòng 103: Tính vế phải rồi gán cho `cau_lenh`: `select(ChiTietBanThietKe).where(ChiTietBanThietKe.ma_ban_thiet_ke == ban_thiet_ke.ma_ban_thiet_ke).order_by(ChiTietBanThietKe.thu_tu_lop.asc(), ChiTietBanThietKe.ma_chi_tiet.asc())`. 
  - `select(ChiTietBanThietKe).where(ChiTietBanThietKe.ma_ban_thiet_ke == ban_thiet_ke.ma_ban_thiet_ke).order_by`: Sắp xếp ổn định theo cột, asc tăng/desc giảm; đặc biệt quan trọng khi chọn giỏ mới nhất hoặc thứ tự khóa.
  - `select(ChiTietBanThietKe).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
- Dòng 108: Tính vế phải rồi gán cho `cac_chi_tiet`: `phien_csdl.scalars(cau_lenh).all()`. 
- Dòng 109: Kết thúc nhánh hiện tại và trả `ChiTietDayDuBanThietKe(ban_thiet_ke=ThongTinBanThietKe.model_validate(ban_thiet_ke), chi_tiet=[ThongTinChiTietBanThietKe.model_validate(chi_tiet) for chi_tiet in cac_chi_tiet])`. 
  - Biểu thức tạo list bằng cách duyệt `cac_chi_tiet` với tên `chi_tiet`. Generator cho từng phần tử khi được tiêu thụ; list/dict/set tạo tập kết quả trong bộ nhớ.
  - `ThongTinBanThietKe.model_validate`: Kiểm/tạo đối tượng Pydantic từ dữ liệu hoặc thuộc tính ORM khi from_attributes được bật; không tự ghi DB.
  - `ThongTinChiTietBanThietKe.model_validate`: Kiểm/tạo đối tượng Pydantic từ dữ liệu hoặc thuộc tính ORM khi from_attributes được bật; không tự ghi DB.
- Dòng 116: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 117: Ném `HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail='Không thể lấy chi tiết bản thiết kế')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.

**app/api/thiet_ke.py, dòng 119–120:**

```python
            detail="Không thể lấy chi tiết bản thiết kế",
        ) from loi
```



**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 97 `ban_thiet_ke is None`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 109 trả `ChiTietDayDuBanThietKe(ban_thiet_ke=ThongTinBanThietKe.model_validate(ban_thiet_ke), chi_tiet=[Thong… (xem đầy đủ trong khối source)`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [yeu_cau_vai_tro](05_PHAN_QUYEN.md), [lay_phien_csdl](02_DATABASE.md), [ChiTietDayDuBanThietKe](47_SCHEMAS_THIET_KE.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 121–122: chỉ là khoảng trống phân tách trình bày.

### Hàm `tao_ban_thiet_ke` — dòng 123–163

**Nhiệm vụ theo source:** Tao ban thiet ke cua khach hang cho san pham dang hoat dong.

- **HTTP:** `POST /thiet-ke`. Decorator từ dòng 123.
- **Response Schema:** `ThongTinBanThietKe`; khác chú thích return Python.
- **Mã thành công cấu hình:** `status.HTTP_201_CREATED`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `Depends(yeu_cau_vai_tro('khach_hang'))`; `Depends(lay_phien_csdl)`
- Lỗi dữ liệu yêu cầu có thể422 qua FastAPI/Pydantic; lỗi thiếu JWT401 hoặc sai vai trò403 đến từ dependency tương ứng, không cần lặp trong thân endpoint.
- **Chú thích trả về:** `ThongTinBanThietKe`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `du_lieu` | `TaoBanThietKe` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu body theo Schema này; ràng buộc từng trường xem liên kết Schema. |
| `khach_hang` | `NguoiDung` | `Depends(yeu_cau_vai_tro('khach_hang'))` | FastAPI giải quyết dependency `Depends(yeu_cau_vai_tro('khach_hang'))`. Không nhận đối tượng này trực tiếp từ JSON. |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [yeu_cau_vai_tro](05_PHAN_QUYEN.md) — source dòng 9; xem thân hàm đó để theo tiếp tác động.
- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.
- [BanThietKe](35_MODELS_THIET_KE.md) — source dòng 8; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Frontend có các chỗ gọi cùng nhóm URL: `app/static/js/ban_thiet_ke_chung.js:18`, `app/static/js/khach_hang.js:169`, `app/static/js/thiet_ke.js:82`, `app/static/js/thiet_ke.js:136`, `app/static/js/thiet_ke_bo_cuc.js:19`, `app/static/js/thiet_ke_du_lieu.js:66`, `app/static/js/thiet_ke_du_lieu.js:70`, `app/static/js/thiet_ke_du_lieu.js:73`, `app/static/js/thiet_ke_du_lieu.js:80`, `app/static/js/thiet_ke_du_lieu.js:85`, `app/static/js/thiet_ke_du_lieu.js:86`, `app/static/js/thiet_ke_nen_tang.js:856`, `app/static/js/thiet_ke_nen_tang.js:931`, `app/static/js/thiet_ke_nen_tang.js:1001`. Đây là chỉ mục theo tiền tố chuỗi; không khẳng định mọi dòng gọi đúng endpoint con này. Đối chiếu chuỗi URL và phuong_thuc.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.BanThietKe`, `dbo.NguoiDung`, `dbo.SanPham`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** dòng 151 `phien_csdl.add(ban_thiet_ke)`; dòng 152 `phien_csdl.flush()`; dòng 153 `phien_csdl.refresh(ban_thiet_ke)`; dòng 155 `phien_csdl.commit()`; dòng 157 `phien_csdl.rollback()`

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 142 | `422 (status.HTTP_422_UNPROCESSABLE_ENTITY)` | `'Sản phẩm không tồn tại hoặc đang ẩn'` |
| 158 | `503 (status.HTTP_503_SERVICE_UNAVAILABLE)` | `'Không thể lưu bản thiết kế'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/thiet_ke.py, dòng 123–140:**

```python
@router.post(
    "",
    response_model=ThongTinBanThietKe,
    status_code=status.HTTP_201_CREATED,
)
def tao_ban_thiet_ke(
    du_lieu: TaoBanThietKe,
    khach_hang: NguoiDung = Depends(yeu_cau_vai_tro("khach_hang")),
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinBanThietKe:
    """Tao ban thiet ke cua khach hang cho san pham dang hoat dong."""
    # Giu khoa doc san pham den khi luu xong ban thiet ke.
    cau_lenh_san_pham = (
        select(SanPham.ma_san_pham)
        .where(SanPham.ma_san_pham == du_lieu.ma_san_pham, SanPham.trang_thai == 1)
        .with_hint(SanPham.__table__, "WITH (HOLDLOCK)", dialect_name="mssql")
    )
    try:
```

- Dòng 133: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 135: Tính vế phải rồi gán cho `cau_lenh_san_pham`: `select(SanPham.ma_san_pham).where(SanPham.ma_san_pham == du_lieu.ma_san_pham, SanPham.trang_thai == 1).with_hint(SanPham.__table__, 'WITH (HOLDLOCK)', dialect_name='mssql')`. 
  - `select(SanPham.ma_san_pham).where(SanPham.ma_san_pham == du_lieu.ma_san_pham, SanPham.trang_thai == 1).with_hint`: Gắn gợi ý SQL Server: HOLDLOCK giữ khóa đọc theo phạm vi giao dịch; UPDLOCK khóa cập nhật; ROWLOCK yêu cầu ưu tiên khóa dòng, vẫn có thể nâng cấp khóa.
  - `select(SanPham.ma_san_pham).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
- Dòng 140: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.

**app/api/thiet_ke.py, dòng 141–158:**

```python
        if phien_csdl.scalar(cau_lenh_san_pham) is None:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Sản phẩm không tồn tại hoặc đang ẩn",
            )

        ban_thiet_ke = BanThietKe(
            ma_nguoi_dung=khach_hang.ma_nguoi_dung,
            **du_lieu.model_dump(exclude_unset=True),
        )
        phien_csdl.add(ban_thiet_ke)
        phien_csdl.flush()
        phien_csdl.refresh(ban_thiet_ke)
        thong_tin = ThongTinBanThietKe.model_validate(ban_thiet_ke)
        phien_csdl.commit()
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
```

- Dòng 141: Kiểm điều kiện `phien_csdl.scalar(cau_lenh_san_pham) is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 142: Ném `HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail='Sản phẩm không tồn tại hoặc đang ẩn')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 147: Tính vế phải rồi gán cho `ban_thiet_ke`: `BanThietKe(ma_nguoi_dung=khach_hang.ma_nguoi_dung, **du_lieu.model_dump(exclude_unset=True))`. 
  - `du_lieu.model_dump`: Chuyển Pydantic sang dict. exclude_unset=True giữ riêng trường thật sự đã gửi, không đồng nhất bỏ trường với gửi null.
- Dòng 151: Thực hiện `phien_csdl.add(ban_thiet_ke)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.add`: Đưa đối tượng ORM vào Session để theo dõi/chèn khi flush. add tự nó chưa chứng minh bản ghi đã commit.
- Dòng 152: Thực hiện `phien_csdl.flush()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.flush`: Đẩy thay đổi đang chờ xuống DB trong transaction, lấy ID/default khi cần; chưa xác nhận vĩnh viễn như commit.
- Dòng 153: Thực hiện `phien_csdl.refresh(ban_thiet_ke)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.refresh`: Đọc lại thuộc tính đối tượng từ DB trong phiên hiện tại; thường lấy mã/ngày/default, không phải lệnh lưu.
- Dòng 154: Tính vế phải rồi gán cho `thong_tin`: `ThongTinBanThietKe.model_validate(ban_thiet_ke)`. 
- Dòng 155: Thực hiện `phien_csdl.commit()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.commit`: Xác nhận transaction và flush thay đổi còn chờ. Nếu lỗi, phải xét nhánh rollback; commit không tự quản lý file trên ổ cứng.
- Dòng 156: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 157: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.rollback`: Hủy thay đổi chưa commit của giao dịch hiện tại và trả Session về trạng thái dùng tiếp được. Không hoàn tác một commit đã thành công.
- Dòng 158: Ném `HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail='Không thể lưu bản thiết kế')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.

**app/api/thiet_ke.py, dòng 159–163:**

```python
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể lưu bản thiết kế",
        ) from loi

    return thong_tin
```

- Dòng 163: Kết thúc nhánh hiện tại và trả `thong_tin`. 


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 141 `phien_csdl.scalar(cau_lenh_san_pham) is None`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Có lệnh commit tại thân; phải chỉ đúng nhánh và đối chiếu rollback trong phần lỗi. Commit thành công trước lỗi về sau không bị rollback ngược lại.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 163 trả `thong_tin`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [yeu_cau_vai_tro](05_PHAN_QUYEN.md), [lay_phien_csdl](02_DATABASE.md), [BanThietKe](35_MODELS_THIET_KE.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 164–165: chỉ là khoảng trống phân tách trình bày.

### Hàm `xoa_ban_thiet_ke` — dòng 166–176

**Nhiệm vụ theo source:** Xóa bản chưa sử dụng của chính khách hàng đang đăng nhập.

- **HTTP:** `DELETE /thiet-ke/{ma_ban_thiet_ke}`. Decorator từ dòng 166.
- **Response Schema:** decorator không khai báo response_model; xem đối tượng/từ điển/Response được return, không bịa một Schema khác.
- **Mã thành công cấu hình:** `status.HTTP_204_NO_CONTENT`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `Depends(yeu_cau_vai_tro('khach_hang'))`; `Depends(lay_phien_csdl)`
- **Chú thích trả về:** `Response`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `ma_ban_thiet_ke` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Tham số đường dẫn URL, FastAPI chuyển/kiểm kiểu theo annotation. |
| `khach_hang` | `NguoiDung` | `Depends(yeu_cau_vai_tro('khach_hang'))` | FastAPI giải quyết dependency `Depends(yeu_cau_vai_tro('khach_hang'))`. Không nhận đối tượng này trực tiếp từ JSON. |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [yeu_cau_vai_tro](05_PHAN_QUYEN.md) — source dòng 9; xem thân hàm đó để theo tiếp tác động.
- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.
- [xoa_ban_thiet_ke](23_SERVICES_THIET_KE.md) — source dòng 101; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Frontend có các chỗ gọi cùng nhóm URL: `app/static/js/ban_thiet_ke_chung.js:18`, `app/static/js/khach_hang.js:169`, `app/static/js/thiet_ke.js:82`, `app/static/js/thiet_ke.js:136`, `app/static/js/thiet_ke_bo_cuc.js:19`, `app/static/js/thiet_ke_du_lieu.js:66`, `app/static/js/thiet_ke_du_lieu.js:70`, `app/static/js/thiet_ke_du_lieu.js:73`, `app/static/js/thiet_ke_du_lieu.js:80`, `app/static/js/thiet_ke_du_lieu.js:85`, `app/static/js/thiet_ke_du_lieu.js:86`, `app/static/js/thiet_ke_nen_tang.js:856`, `app/static/js/thiet_ke_nen_tang.js:931`, `app/static/js/thiet_ke_nen_tang.js:1001`. Đây là chỉ mục theo tiền tố chuỗi; không khẳng định mọi dòng gọi đúng endpoint con này. Đối chiếu chuỗi URL và phuong_thuc.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.NguoiDung`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

**app/api/thiet_ke.py, dòng 166–176:**

```python
@router.delete(
    "/{ma_ban_thiet_ke}", status_code=status.HTTP_204_NO_CONTENT, response_class=Response,
)
def xoa_ban_thiet_ke(
    ma_ban_thiet_ke: int,
    khach_hang: NguoiDung = Depends(yeu_cau_vai_tro("khach_hang")),
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> Response:
    """Xóa bản chưa sử dụng của chính khách hàng đang đăng nhập."""
    dich_vu_thiet_ke.xoa_ban_thiet_ke(ma_ban_thiet_ke, khach_hang, phien_csdl)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
```

- Dòng 174: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 175: Thực hiện `dich_vu_thiet_ke.xoa_ban_thiet_ke(ma_ban_thiet_ke, khach_hang, phien_csdl)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 176: Kết thúc nhánh hiện tại và trả `Response(status_code=status.HTTP_204_NO_CONTENT)`. 


**Hỏi đáp ngay sau hàm:**

- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 176 trả `Response(status_code=status.HTTP_204_NO_CONTENT)`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [yeu_cau_vai_tro](05_PHAN_QUYEN.md), [lay_phien_csdl](02_DATABASE.md), [xoa_ban_thiet_ke](23_SERVICES_THIET_KE.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 177–178: chỉ là khoảng trống phân tách trình bày.

### Hàm `cap_nhat_ban_thiet_ke` — dòng 179–219

**Nhiệm vụ theo source:** Cap nhat thong tin ban thiet ke thuoc khach hang hien tai.

- **HTTP:** `PATCH /thiet-ke/{ma_ban_thiet_ke}`. Decorator từ dòng 179.
- **Response Schema:** `ThongTinBanThietKe`; khác chú thích return Python.
- **Mã thành công cấu hình:** `200`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `Depends(yeu_cau_vai_tro('khach_hang'))`; `Depends(lay_phien_csdl)`
- Lỗi dữ liệu yêu cầu có thể422 qua FastAPI/Pydantic; lỗi thiếu JWT401 hoặc sai vai trò403 đến từ dependency tương ứng, không cần lặp trong thân endpoint.
- **Chú thích trả về:** `ThongTinBanThietKe`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `ma_ban_thiet_ke` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Tham số đường dẫn URL, FastAPI chuyển/kiểm kiểu theo annotation. |
| `du_lieu` | `CapNhatBanThietKe` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu body theo Schema này; ràng buộc từng trường xem liên kết Schema. |
| `khach_hang` | `NguoiDung` | `Depends(yeu_cau_vai_tro('khach_hang'))` | FastAPI giải quyết dependency `Depends(yeu_cau_vai_tro('khach_hang'))`. Không nhận đối tượng này trực tiếp từ JSON. |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [yeu_cau_vai_tro](05_PHAN_QUYEN.md) — source dòng 9; xem thân hàm đó để theo tiếp tác động.
- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.
- [khoa_khach_hang](23_SERVICES_THIET_KE.md) — source dòng 26; xem thân hàm đó để theo tiếp tác động.
- [kiem_tra_duoc_sua](23_SERVICES_THIET_KE.md) — source dòng 34; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Frontend có các chỗ gọi cùng nhóm URL: `app/static/js/ban_thiet_ke_chung.js:18`, `app/static/js/khach_hang.js:169`, `app/static/js/thiet_ke.js:82`, `app/static/js/thiet_ke.js:136`, `app/static/js/thiet_ke_bo_cuc.js:19`, `app/static/js/thiet_ke_du_lieu.js:66`, `app/static/js/thiet_ke_du_lieu.js:70`, `app/static/js/thiet_ke_du_lieu.js:73`, `app/static/js/thiet_ke_du_lieu.js:80`, `app/static/js/thiet_ke_du_lieu.js:85`, `app/static/js/thiet_ke_du_lieu.js:86`, `app/static/js/thiet_ke_nen_tang.js:856`, `app/static/js/thiet_ke_nen_tang.js:931`, `app/static/js/thiet_ke_nen_tang.js:1001`. Đây là chỉ mục theo tiền tố chuỗi; không khẳng định mọi dòng gọi đúng endpoint con này. Đối chiếu chuỗi URL và phuong_thuc.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.BanThietKe`, `dbo.NguoiDung`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** dòng 208 `phien_csdl.commit()`; dòng 209 `phien_csdl.refresh(ban_thiet_ke)`; dòng 212 `phien_csdl.rollback()`; dòng 215 `phien_csdl.rollback()`

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 196 | `404` | `'Không tìm thấy bản thiết kế'` |
| 202 | `422` | `'Cần gửi ít nhất một trường cập nhật'` |
| 216 | `503 (status.HTTP_503_SERVICE_UNAVAILABLE)` | `'Không thể cập nhật bản thiết kế'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/thiet_ke.py, dòng 179–196:**

```python
@router.patch("/{ma_ban_thiet_ke}", response_model=ThongTinBanThietKe)
def cap_nhat_ban_thiet_ke(
    ma_ban_thiet_ke: int,
    du_lieu: CapNhatBanThietKe,
    khach_hang: NguoiDung = Depends(yeu_cau_vai_tro("khach_hang")),
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinBanThietKe:
    """Cap nhat thong tin ban thiet ke thuoc khach hang hien tai."""
    try:
        dich_vu_thiet_ke.khoa_khach_hang(phien_csdl, khach_hang.ma_nguoi_dung)
        ban_thiet_ke = phien_csdl.scalar(
            select(BanThietKe).where(
                BanThietKe.ma_ban_thiet_ke == ma_ban_thiet_ke,
                BanThietKe.ma_nguoi_dung == khach_hang.ma_nguoi_dung,
            ).with_hint(BanThietKe.__table__, "WITH (UPDLOCK, HOLDLOCK)", dialect_name="mssql")
        )
        if ban_thiet_ke is None:
            raise HTTPException(status_code=404, detail="Không tìm thấy bản thiết kế")
```

- Dòng 186: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 187: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 188: Thực hiện `dich_vu_thiet_ke.khoa_khach_hang(phien_csdl, khach_hang.ma_nguoi_dung)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 189: Tính vế phải rồi gán cho `ban_thiet_ke`: `phien_csdl.scalar(select(BanThietKe).where(BanThietKe.ma_ban_thiet_ke == ma_ban_thiet_ke, BanThietKe.ma_nguoi_dung == khach_hang.ma_nguoi_dung).with_hint(BanThietKe.__table__, 'WITH (UPDLOCK, HOLDLOCK)', dialect_name='ms… (xem đầy đủ trong khối source)`. 
  - `select(BanThietKe).where(BanThietKe.ma_ban_thiet_ke == ma_ban_thiet_ke, BanThietKe.ma_nguoi_dung == khach_hang.ma_nguoi_dung).with_hint`: Gắn gợi ý SQL Server: HOLDLOCK giữ khóa đọc theo phạm vi giao dịch; UPDLOCK khóa cập nhật; ROWLOCK yêu cầu ưu tiên khóa dòng, vẫn có thể nâng cấp khóa.
- Dòng 195: Kiểm điều kiện `ban_thiet_ke is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 196: Ném `HTTPException(status_code=404, detail='Không tìm thấy bản thiết kế')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.

**app/api/thiet_ke.py, dòng 197–214:**

```python

        dich_vu_thiet_ke.kiem_tra_duoc_sua(phien_csdl, ban_thiet_ke)

        du_lieu_cap_nhat = du_lieu.model_dump(exclude_unset=True)
        if not du_lieu_cap_nhat:
            raise HTTPException(status_code=422, detail="Cần gửi ít nhất một trường cập nhật")

        # Hai truong du lieu mat ao la chuoi, chua dong bo voi ChiTietBanThietKe.
        for ten_truong, gia_tri in du_lieu_cap_nhat.items():
            setattr(ban_thiet_ke, ten_truong, gia_tri)
        ban_thiet_ke.ngay_cap_nhat = func.sysdatetime()
        phien_csdl.commit()
        phien_csdl.refresh(ban_thiet_ke)
        return ThongTinBanThietKe.model_validate(ban_thiet_ke)
    except HTTPException:
        phien_csdl.rollback()
        raise
    except SQLAlchemyError as loi:
```

- Dòng 198: Thực hiện `dich_vu_thiet_ke.kiem_tra_duoc_sua(phien_csdl, ban_thiet_ke)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 200: Tính vế phải rồi gán cho `du_lieu_cap_nhat`: `du_lieu.model_dump(exclude_unset=True)`. 
- Dòng 201: Kiểm điều kiện `not du_lieu_cap_nhat`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 202: Ném `HTTPException(status_code=422, detail='Cần gửi ít nhất một trường cập nhật')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 205: Duyệt `du_lieu_cap_nhat.items()`; mỗi lượt gán cho `(ten_truong, gia_tri)`, rồi chạy thân. Tách nhiều biến từ tuple/cặp không phải nhiều request; break/continue/return trong thân quyết định khi nào dừng.
- Dòng 206: Thực hiện `setattr(ban_thiet_ke, ten_truong, gia_tri)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `setattr`: Gán thuộc tính theo tên trường; ở ORM làm đối tượng thay đổi để Session flush sau đó.
- Dòng 207: Tính vế phải rồi gán cho `ban_thiet_ke.ngay_cap_nhat`: `func.sysdatetime()`. 
  - `func.sysdatetime`: Hàm SQL lấy giờ tại SQL Server, không phải đồng hồ trình duyệt.
- Dòng 208: Thực hiện `phien_csdl.commit()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 209: Thực hiện `phien_csdl.refresh(ban_thiet_ke)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 210: Kết thúc nhánh hiện tại và trả `ThongTinBanThietKe.model_validate(ban_thiet_ke)`. 
- Dòng 211: Bắt `HTTPException`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 212: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 213: Ném `lại ngoại lệ đang xử lý`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 214: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.

**app/api/thiet_ke.py, dòng 215–219:**

```python
        phien_csdl.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể cập nhật bản thiết kế",
        ) from loi
```

- Dòng 215: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 216: Ném `HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail='Không thể cập nhật bản thiết kế')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 195 `ban_thiet_ke is None`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Có lệnh commit tại thân; phải chỉ đúng nhánh và đối chiếu rollback trong phần lỗi. Commit thành công trước lỗi về sau không bị rollback ngược lại.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 210 trả `ThongTinBanThietKe.model_validate(ban_thiet_ke)`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [yeu_cau_vai_tro](05_PHAN_QUYEN.md), [lay_phien_csdl](02_DATABASE.md), [khoa_khach_hang](23_SERVICES_THIET_KE.md), [kiem_tra_duoc_sua](23_SERVICES_THIET_KE.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 220–221: chỉ là khoảng trống phân tách trình bày.

### Hàm `xoa_chi_tiet_ban_thiet_ke` — dòng 222–267

**Nhiệm vụ theo source:** Xoa mot thanh phan thuoc ban thiet ke cua khach hang hien tai.

- **HTTP:** `DELETE /thiet-ke/chi-tiet/{ma_chi_tiet}`. Decorator từ dòng 222.
- **Response Schema:** decorator không khai báo response_model; xem đối tượng/từ điển/Response được return, không bịa một Schema khác.
- **Mã thành công cấu hình:** `status.HTTP_204_NO_CONTENT`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `Depends(yeu_cau_vai_tro('khach_hang'))`; `Depends(lay_phien_csdl)`
- **Chú thích trả về:** `Response`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `ma_chi_tiet` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Tham số đường dẫn URL, FastAPI chuyển/kiểm kiểu theo annotation. |
| `khach_hang` | `NguoiDung` | `Depends(yeu_cau_vai_tro('khach_hang'))` | FastAPI giải quyết dependency `Depends(yeu_cau_vai_tro('khach_hang'))`. Không nhận đối tượng này trực tiếp từ JSON. |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [yeu_cau_vai_tro](05_PHAN_QUYEN.md) — source dòng 9; xem thân hàm đó để theo tiếp tác động.
- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.
- [khoa_khach_hang](23_SERVICES_THIET_KE.md) — source dòng 26; xem thân hàm đó để theo tiếp tác động.
- [kiem_tra_duoc_sua](23_SERVICES_THIET_KE.md) — source dòng 34; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Frontend có các chỗ gọi cùng nhóm URL: `app/static/js/ban_thiet_ke_chung.js:18`, `app/static/js/khach_hang.js:169`, `app/static/js/thiet_ke.js:82`, `app/static/js/thiet_ke.js:136`, `app/static/js/thiet_ke_bo_cuc.js:19`, `app/static/js/thiet_ke_du_lieu.js:66`, `app/static/js/thiet_ke_du_lieu.js:70`, `app/static/js/thiet_ke_du_lieu.js:73`, `app/static/js/thiet_ke_du_lieu.js:80`, `app/static/js/thiet_ke_du_lieu.js:85`, `app/static/js/thiet_ke_du_lieu.js:86`, `app/static/js/thiet_ke_nen_tang.js:856`, `app/static/js/thiet_ke_nen_tang.js:931`, `app/static/js/thiet_ke_nen_tang.js:1001`. Đây là chỉ mục theo tiền tố chuỗi; không khẳng định mọi dòng gọi đúng endpoint con này. Đối chiếu chuỗi URL và phuong_thuc.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.BanThietKe`, `dbo.ChiTietBanThietKe`, `dbo.NguoiDung`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** dòng 249 `phien_csdl.delete(chi_tiet)`; dòng 251 `phien_csdl.commit()`; dòng 253 `phien_csdl.rollback()`; dòng 256 `phien_csdl.rollback()`

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 245 | `404` | `'Không tìm thấy thành phần thiết kế'` |
| 258 | `409 (status.HTTP_409_CONFLICT)` | `'Không thể xóa thành phần thiết kế do ràng buộc dữ liệu'` |
| 262 | `503 (status.HTTP_503_SERVICE_UNAVAILABLE)` | `'Không thể xóa thành phần thiết kế'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/thiet_ke.py, dòng 222–239:**

```python
@router.delete(
    "/chi-tiet/{ma_chi_tiet}",
    status_code=status.HTTP_204_NO_CONTENT,
    response_class=Response,
)
def xoa_chi_tiet_ban_thiet_ke(
    ma_chi_tiet: int,
    khach_hang: NguoiDung = Depends(yeu_cau_vai_tro("khach_hang")),
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> Response:
    """Xoa mot thanh phan thuoc ban thiet ke cua khach hang hien tai."""
    try:
        dich_vu_thiet_ke.khoa_khach_hang(phien_csdl, khach_hang.ma_nguoi_dung)
        ket_qua = phien_csdl.execute(
            select(ChiTietBanThietKe, BanThietKe)
            .join(BanThietKe, ChiTietBanThietKe.ma_ban_thiet_ke == BanThietKe.ma_ban_thiet_ke)
            .where(
                ChiTietBanThietKe.ma_chi_tiet == ma_chi_tiet,
```

- Dòng 232: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 233: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 234: Thực hiện `dich_vu_thiet_ke.khoa_khach_hang(phien_csdl, khach_hang.ma_nguoi_dung)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 235: Tính vế phải rồi gán cho `ket_qua`: `phien_csdl.execute(select(ChiTietBanThietKe, BanThietKe).join(BanThietKe, ChiTietBanThietKe.ma_ban_thiet_ke == BanThietKe.ma_ban_thiet_ke).where(ChiTietBanThietKe.ma_chi_tiet == ma_chi_tiet, BanThietKe.ma_nguoi_dung == k… (xem đầy đủ trong khối source)`. 
  - `phien_csdl.execute(select(ChiTietBanThietKe, BanThietKe).join(BanThietKe, ChiTietBanThietKe.ma_ban_thiet_ke == BanThietKe.ma_ban_thiet_ke).where(ChiTietBanThietKe.ma_chi_tiet == ma_chi_tiet, BanThietKe.ma_nguoi_dung == khach_hang.ma_nguoi_dung).with_hint(BanThietKe.__table__, 'WITH (UPDLOCK, HOLDLOCK)', dialect_name='mssql')).first`: Lấy hàng đầu hoặc None; code cần kiểm None trước khi tách bộ giá trị.
  - `phien_csdl.execute`: Thực hiện câu SQLAlchemy trong Session; kết quả có thể là các hàng, cần scalars/mappings theo cách lấy dữ liệu.
  - `select(ChiTietBanThietKe, BanThietKe).join(BanThietKe, ChiTietBanThietKe.ma_ban_thiet_ke == BanThietKe.ma_ban_thiet_ke).where(ChiTietBanThietKe.ma_chi_tiet == ma_chi_tiet, BanThietKe.ma_nguoi_dung == khach_hang.ma_nguoi_dung).with_hint`: Gắn gợi ý SQL Server: HOLDLOCK giữ khóa đọc theo phạm vi giao dịch; UPDLOCK khóa cập nhật; ROWLOCK yêu cầu ưu tiên khóa dòng, vẫn có thể nâng cấp khóa.
  - `select(ChiTietBanThietKe, BanThietKe).join(BanThietKe, ChiTietBanThietKe.ma_ban_thiet_ke == BanThietKe.ma_ban_thiet_ke).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
  - `select(ChiTietBanThietKe, BanThietKe).join`: Nối bảng bằng quan hệ/điều kiện để chỉ lấy các bản ghi khớp liên kết.

**app/api/thiet_ke.py, dòng 240–257:**

```python
                BanThietKe.ma_nguoi_dung == khach_hang.ma_nguoi_dung,
            )
            .with_hint(BanThietKe.__table__, "WITH (UPDLOCK, HOLDLOCK)", dialect_name="mssql")
        ).first()
        if ket_qua is None:
            raise HTTPException(status_code=404, detail="Không tìm thấy thành phần thiết kế")
        chi_tiet, ban_thiet_ke = ket_qua
        dich_vu_thiet_ke.kiem_tra_duoc_sua(phien_csdl, ban_thiet_ke)

        phien_csdl.delete(chi_tiet)
        ban_thiet_ke.ngay_cap_nhat = func.sysdatetime()
        phien_csdl.commit()
    except HTTPException:
        phien_csdl.rollback()
        raise
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        if isinstance(loi, IntegrityError) and "(547)" in str(loi.orig):
```

- Dòng 244: Kiểm điều kiện `ket_qua is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 245: Ném `HTTPException(status_code=404, detail='Không tìm thấy thành phần thiết kế')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 246: Tính vế phải rồi gán cho `(chi_tiet, ban_thiet_ke)`: `ket_qua`. 
- Dòng 247: Thực hiện `dich_vu_thiet_ke.kiem_tra_duoc_sua(phien_csdl, ban_thiet_ke)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 249: Thực hiện `phien_csdl.delete(chi_tiet)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.delete`: Session.delete đánh dấu xóa đối tượng ORM; delete(Model) dựng câu SQL. Chỉ xóa theo đúng đối tượng/where và cần transaction.
- Dòng 250: Tính vế phải rồi gán cho `ban_thiet_ke.ngay_cap_nhat`: `func.sysdatetime()`. 
- Dòng 251: Thực hiện `phien_csdl.commit()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 252: Bắt `HTTPException`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 253: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 254: Ném `lại ngoại lệ đang xử lý`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 255: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 256: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 257: Kiểm điều kiện `isinstance(loi, IntegrityError) and '(547)' in str(loi.orig)`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.

**app/api/thiet_ke.py, dòng 258–267:**

```python
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Không thể xóa thành phần thiết kế do ràng buộc dữ liệu",
            ) from loi
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể xóa thành phần thiết kế",
        ) from loi

    return Response(status_code=status.HTTP_204_NO_CONTENT)
```

- Dòng 258: Ném `HTTPException(status_code=status.HTTP_409_CONFLICT, detail='Không thể xóa thành phần thiết kế do ràng buộc dữ liệu')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 262: Ném `HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail='Không thể xóa thành phần thiết kế')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 267: Kết thúc nhánh hiện tại và trả `Response(status_code=status.HTTP_204_NO_CONTENT)`. 


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 244 `ket_qua is None`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Có lệnh commit tại thân; phải chỉ đúng nhánh và đối chiếu rollback trong phần lỗi. Commit thành công trước lỗi về sau không bị rollback ngược lại.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 267 trả `Response(status_code=status.HTTP_204_NO_CONTENT)`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [yeu_cau_vai_tro](05_PHAN_QUYEN.md), [lay_phien_csdl](02_DATABASE.md), [khoa_khach_hang](23_SERVICES_THIET_KE.md), [kiem_tra_duoc_sua](23_SERVICES_THIET_KE.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 268–269: chỉ là khoảng trống phân tách trình bày.

### Hàm `cap_nhat_chi_tiet_ban_thiet_ke` — dòng 270–354

**Nhiệm vụ theo source:** Cap nhat thanh phan thuoc ban thiet ke cua khach hang hien tai.

- **HTTP:** `PATCH /thiet-ke/chi-tiet/{ma_chi_tiet}`. Decorator từ dòng 270.
- **Response Schema:** `ThongTinChiTietBanThietKe`; khác chú thích return Python.
- **Mã thành công cấu hình:** `200`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `Depends(yeu_cau_vai_tro('khach_hang'))`; `Depends(lay_phien_csdl)`
- Lỗi dữ liệu yêu cầu có thể422 qua FastAPI/Pydantic; lỗi thiếu JWT401 hoặc sai vai trò403 đến từ dependency tương ứng, không cần lặp trong thân endpoint.
- **Chú thích trả về:** `ThongTinChiTietBanThietKe`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `ma_chi_tiet` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Tham số đường dẫn URL, FastAPI chuyển/kiểm kiểu theo annotation. |
| `du_lieu` | `CapNhatChiTietBanThietKe` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu body theo Schema này; ràng buộc từng trường xem liên kết Schema. |
| `khach_hang` | `NguoiDung` | `Depends(yeu_cau_vai_tro('khach_hang'))` | FastAPI giải quyết dependency `Depends(yeu_cau_vai_tro('khach_hang'))`. Không nhận đối tượng này trực tiếp từ JSON. |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [yeu_cau_vai_tro](05_PHAN_QUYEN.md) — source dòng 9; xem thân hàm đó để theo tiếp tác động.
- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.
- [khoa_khach_hang](23_SERVICES_THIET_KE.md) — source dòng 26; xem thân hàm đó để theo tiếp tác động.
- [kiem_tra_duoc_sua](23_SERVICES_THIET_KE.md) — source dòng 34; xem thân hàm đó để theo tiếp tác động.
- [_kiem_tra_vung_cua_san_pham](13_API_THIET_KE.md) — source dòng 46; xem thân hàm đó để theo tiếp tác động.
- [kiem_tra_phan_giao](25_SERVICES_VUNG_IN.md) — source dòng 73; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Frontend có các chỗ gọi cùng nhóm URL: `app/static/js/ban_thiet_ke_chung.js:18`, `app/static/js/khach_hang.js:169`, `app/static/js/thiet_ke.js:82`, `app/static/js/thiet_ke.js:136`, `app/static/js/thiet_ke_bo_cuc.js:19`, `app/static/js/thiet_ke_du_lieu.js:66`, `app/static/js/thiet_ke_du_lieu.js:70`, `app/static/js/thiet_ke_du_lieu.js:73`, `app/static/js/thiet_ke_du_lieu.js:80`, `app/static/js/thiet_ke_du_lieu.js:85`, `app/static/js/thiet_ke_du_lieu.js:86`, `app/static/js/thiet_ke_nen_tang.js:856`, `app/static/js/thiet_ke_nen_tang.js:931`, `app/static/js/thiet_ke_nen_tang.js:1001`. Đây là chỉ mục theo tiền tố chuỗi; không khẳng định mọi dòng gọi đúng endpoint con này. Đối chiếu chuỗi URL và phuong_thuc.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.AnhTaiLen`, `dbo.BanThietKe`, `dbo.ChiTietBanThietKe`, `dbo.NguoiDung`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** dòng 343 `phien_csdl.commit()`; dòng 344 `phien_csdl.refresh(chi_tiet)`; dòng 347 `phien_csdl.rollback()`; dòng 350 `phien_csdl.rollback()`

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 290 | `404` | `'Không tìm thấy thành phần thiết kế'` |
| 296 | `422` | `'Cần gửi ít nhất một trường cập nhật'` |
| 307 | `422` | `'Dữ liệu thành phần sau cập nhật không hợp lệ'` |
| 317 | `422` | `'Nội dung chữ hoặc biểu tượng không được rỗng'` |
| 321 | `422` | `'Thành phần hình ảnh phải có mã ảnh tải lên'` |
| 331 | `422` | `'Ảnh không tồn tại hoặc không thuộc tài khoản của bạn'` |
| 337 | `422` | `'Chiều rộng và chiều cao phải lớn hơn 0'` |
| 351 | `503 (status.HTTP_503_SERVICE_UNAVAILABLE)` | `'Không thể cập nhật thành phần thiết kế'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/thiet_ke.py, dòng 270–287:**

```python
@router.patch("/chi-tiet/{ma_chi_tiet}", response_model=ThongTinChiTietBanThietKe)
def cap_nhat_chi_tiet_ban_thiet_ke(
    ma_chi_tiet: int,
    du_lieu: CapNhatChiTietBanThietKe,
    khach_hang: NguoiDung = Depends(yeu_cau_vai_tro("khach_hang")),
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinChiTietBanThietKe:
    """Cap nhat thanh phan thuoc ban thiet ke cua khach hang hien tai."""
    try:
        dich_vu_thiet_ke.khoa_khach_hang(phien_csdl, khach_hang.ma_nguoi_dung)
        ket_qua = phien_csdl.execute(
            select(ChiTietBanThietKe, BanThietKe)
            .join(BanThietKe, ChiTietBanThietKe.ma_ban_thiet_ke == BanThietKe.ma_ban_thiet_ke)
            .where(
                ChiTietBanThietKe.ma_chi_tiet == ma_chi_tiet,
                BanThietKe.ma_nguoi_dung == khach_hang.ma_nguoi_dung,
            )
            .with_hint(BanThietKe.__table__, "WITH (UPDLOCK, HOLDLOCK)", dialect_name="mssql")
```

- Dòng 277: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 278: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 279: Thực hiện `dich_vu_thiet_ke.khoa_khach_hang(phien_csdl, khach_hang.ma_nguoi_dung)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 280: Tính vế phải rồi gán cho `ket_qua`: `phien_csdl.execute(select(ChiTietBanThietKe, BanThietKe).join(BanThietKe, ChiTietBanThietKe.ma_ban_thiet_ke == BanThietKe.ma_ban_thiet_ke).where(ChiTietBanThietKe.ma_chi_tiet == ma_chi_tiet, BanThietKe.ma_nguoi_dung == k… (xem đầy đủ trong khối source)`. 

**app/api/thiet_ke.py, dòng 288–305:**

```python
        ).first()
        if ket_qua is None:
            raise HTTPException(status_code=404, detail="Không tìm thấy thành phần thiết kế")
        chi_tiet, ban_thiet_ke = ket_qua
        dich_vu_thiet_ke.kiem_tra_duoc_sua(phien_csdl, ban_thiet_ke)

        du_lieu_cap_nhat = du_lieu.model_dump(exclude_unset=True)
        if not du_lieu_cap_nhat:
            raise HTTPException(status_code=422, detail="Cần gửi ít nhất một trường cập nhật")

        # Kiem tra du lieu cu ket hop du lieu moi truoc khi sua doi ORM.
        du_lieu_sau_cap_nhat = {
            ten_truong: getattr(chi_tiet, ten_truong)
            for ten_truong in TaoChiTietBanThietKe.model_fields
        }
        du_lieu_sau_cap_nhat.update(du_lieu_cap_nhat)
        try:
            thanh_phan = TaoChiTietBanThietKe.model_validate(du_lieu_sau_cap_nhat)
```

- Dòng 289: Kiểm điều kiện `ket_qua is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 290: Ném `HTTPException(status_code=404, detail='Không tìm thấy thành phần thiết kế')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 291: Tính vế phải rồi gán cho `(chi_tiet, ban_thiet_ke)`: `ket_qua`. 
- Dòng 292: Thực hiện `dich_vu_thiet_ke.kiem_tra_duoc_sua(phien_csdl, ban_thiet_ke)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 294: Tính vế phải rồi gán cho `du_lieu_cap_nhat`: `du_lieu.model_dump(exclude_unset=True)`. 
- Dòng 295: Kiểm điều kiện `not du_lieu_cap_nhat`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 296: Ném `HTTPException(status_code=422, detail='Cần gửi ít nhất một trường cập nhật')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 299: Tính vế phải rồi gán cho `du_lieu_sau_cap_nhat`: `{ten_truong: getattr(chi_tiet, ten_truong) for ten_truong in TaoChiTietBanThietKe.model_fields}`. 
  - Biểu thức tạo dict bằng cách duyệt `TaoChiTietBanThietKe.model_fields` với tên `ten_truong`. Generator cho từng phần tử khi được tiêu thụ; list/dict/set tạo tập kết quả trong bộ nhớ.
  - `getattr`: Đọc thuộc tính theo tên động, ví dụ đọc dữ liệu cũ trước khi ghép PATCH; khác dict.get.
- Dòng 303: Thực hiện `du_lieu_sau_cap_nhat.update(du_lieu_cap_nhat)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 304: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 305: Tính vế phải rồi gán cho `thanh_phan`: `TaoChiTietBanThietKe.model_validate(du_lieu_sau_cap_nhat)`. 
  - `TaoChiTietBanThietKe.model_validate`: Kiểm/tạo đối tượng Pydantic từ dữ liệu hoặc thuộc tính ORM khi from_attributes được bật; không tự ghi DB.

**app/api/thiet_ke.py, dòng 306–323:**

```python
        except ValidationError as loi:
            raise HTTPException(
                status_code=422, detail="Dữ liệu thành phần sau cập nhật không hợp lệ"
            ) from loi

        vung = _kiem_tra_vung_cua_san_pham(
            phien_csdl, thanh_phan.ma_vung_thiet_ke, ban_thiet_ke.ma_san_pham, thanh_phan.mat_thiet_ke
        )

        if thanh_phan.loai_thanh_phan in ("chu", "bieu_tuong"):
            if thanh_phan.noi_dung is None or not thanh_phan.noi_dung.strip():
                raise HTTPException(
                    status_code=422, detail="Nội dung chữ hoặc biểu tượng không được rỗng"
                )
        if thanh_phan.loai_thanh_phan == "hinh_anh" and thanh_phan.ma_anh_tai_len is None:
            raise HTTPException(status_code=422, detail="Thành phần hình ảnh phải có mã ảnh tải lên")

        if thanh_phan.ma_anh_tai_len is not None:
```

- Dòng 306: Bắt `ValidationError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 307: Ném `HTTPException(status_code=422, detail='Dữ liệu thành phần sau cập nhật không hợp lệ')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 311: Tính vế phải rồi gán cho `vung`: `_kiem_tra_vung_cua_san_pham(phien_csdl, thanh_phan.ma_vung_thiet_ke, ban_thiet_ke.ma_san_pham, thanh_phan.mat_thiet_ke)`. 
- Dòng 315: Kiểm điều kiện `thanh_phan.loai_thanh_phan in ('chu', 'bieu_tuong')`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 316: Kiểm điều kiện `thanh_phan.noi_dung is None or not thanh_phan.noi_dung.strip()`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 317: Ném `HTTPException(status_code=422, detail='Nội dung chữ hoặc biểu tượng không được rỗng')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 320: Kiểm điều kiện `thanh_phan.loai_thanh_phan == 'hinh_anh' and thanh_phan.ma_anh_tai_len is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 321: Ném `HTTPException(status_code=422, detail='Thành phần hình ảnh phải có mã ảnh tải lên')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 323: Kiểm điều kiện `thanh_phan.ma_anh_tai_len is not None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.

**app/api/thiet_ke.py, dòng 324–341:**

```python
            ma_anh_hop_le = phien_csdl.scalar(
                select(AnhTaiLen.ma_anh_tai_len).where(
                    AnhTaiLen.ma_anh_tai_len == thanh_phan.ma_anh_tai_len,
                    AnhTaiLen.ma_nguoi_dung == khach_hang.ma_nguoi_dung,
                )
            )
            if ma_anh_hop_le is None:
                raise HTTPException(
                    status_code=422, detail="Ảnh không tồn tại hoặc không thuộc tài khoản của bạn"
                )

        for kich_thuoc in (thanh_phan.chieu_rong, thanh_phan.chieu_cao):
            if kich_thuoc is not None and kich_thuoc <= 0:
                raise HTTPException(status_code=422, detail="Chiều rộng và chiều cao phải lớn hơn 0")

        kiem_tra_phan_giao(ban_thiet_ke, thanh_phan, vung)
        for ten_truong, gia_tri in du_lieu_cap_nhat.items():
            setattr(chi_tiet, ten_truong, gia_tri)
```

- Dòng 324: Tính vế phải rồi gán cho `ma_anh_hop_le`: `phien_csdl.scalar(select(AnhTaiLen.ma_anh_tai_len).where(AnhTaiLen.ma_anh_tai_len == thanh_phan.ma_anh_tai_len, AnhTaiLen.ma_nguoi_dung == khach_hang.ma_nguoi_dung))`. 
  - `select(AnhTaiLen.ma_anh_tai_len).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
- Dòng 330: Kiểm điều kiện `ma_anh_hop_le is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 331: Ném `HTTPException(status_code=422, detail='Ảnh không tồn tại hoặc không thuộc tài khoản của bạn')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 335: Duyệt `(thanh_phan.chieu_rong, thanh_phan.chieu_cao)`; mỗi lượt gán cho `kich_thuoc`, rồi chạy thân. Tách nhiều biến từ tuple/cặp không phải nhiều request; break/continue/return trong thân quyết định khi nào dừng.
- Dòng 336: Kiểm điều kiện `kich_thuoc is not None and kich_thuoc <= 0`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 337: Ném `HTTPException(status_code=422, detail='Chiều rộng và chiều cao phải lớn hơn 0')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 339: Thực hiện `kiem_tra_phan_giao(ban_thiet_ke, thanh_phan, vung)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 340: Duyệt `du_lieu_cap_nhat.items()`; mỗi lượt gán cho `(ten_truong, gia_tri)`, rồi chạy thân. Tách nhiều biến từ tuple/cặp không phải nhiều request; break/continue/return trong thân quyết định khi nào dừng.
- Dòng 341: Thực hiện `setattr(chi_tiet, ten_truong, gia_tri)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.

**app/api/thiet_ke.py, dòng 342–354:**

```python
        ban_thiet_ke.ngay_cap_nhat = func.sysdatetime()
        phien_csdl.commit()
        phien_csdl.refresh(chi_tiet)
        return ThongTinChiTietBanThietKe.model_validate(chi_tiet)
    except HTTPException:
        phien_csdl.rollback()
        raise
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể cập nhật thành phần thiết kế",
        ) from loi
```

- Dòng 342: Tính vế phải rồi gán cho `ban_thiet_ke.ngay_cap_nhat`: `func.sysdatetime()`. 
- Dòng 343: Thực hiện `phien_csdl.commit()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 344: Thực hiện `phien_csdl.refresh(chi_tiet)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 345: Kết thúc nhánh hiện tại và trả `ThongTinChiTietBanThietKe.model_validate(chi_tiet)`. 
- Dòng 346: Bắt `HTTPException`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 347: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 348: Ném `lại ngoại lệ đang xử lý`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 349: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 350: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 351: Ném `HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail='Không thể cập nhật thành phần thiết kế')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 289 `ket_qua is None`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Có lệnh commit tại thân; phải chỉ đúng nhánh và đối chiếu rollback trong phần lỗi. Commit thành công trước lỗi về sau không bị rollback ngược lại.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 345 trả `ThongTinChiTietBanThietKe.model_validate(chi_tiet)`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [yeu_cau_vai_tro](05_PHAN_QUYEN.md), [lay_phien_csdl](02_DATABASE.md), [khoa_khach_hang](23_SERVICES_THIET_KE.md), [kiem_tra_duoc_sua](23_SERVICES_THIET_KE.md), [_kiem_tra_vung_cua_san_pham](13_API_THIET_KE.md), [kiem_tra_phan_giao](25_SERVICES_VUNG_IN.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 355–356: chỉ là khoảng trống phân tách trình bày.

### Hàm `tao_chi_tiet_ban_thiet_ke` — dòng 357–431

**Nhiệm vụ theo source:** Them thanh phan vao ban thiet ke thuoc khach hang dang dang nhap.

- **HTTP:** `POST /thiet-ke/{ma_ban_thiet_ke}/chi-tiet`. Decorator từ dòng 357.
- **Response Schema:** `ThongTinChiTietBanThietKe`; khác chú thích return Python.
- **Mã thành công cấu hình:** `status.HTTP_201_CREATED`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `Depends(yeu_cau_vai_tro('khach_hang'))`; `Depends(lay_phien_csdl)`
- Lỗi dữ liệu yêu cầu có thể422 qua FastAPI/Pydantic; lỗi thiếu JWT401 hoặc sai vai trò403 đến từ dependency tương ứng, không cần lặp trong thân endpoint.
- **Chú thích trả về:** `ThongTinChiTietBanThietKe`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `ma_ban_thiet_ke` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Tham số đường dẫn URL, FastAPI chuyển/kiểm kiểu theo annotation. |
| `du_lieu` | `TaoChiTietBanThietKe` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu body theo Schema này; ràng buộc từng trường xem liên kết Schema. |
| `khach_hang` | `NguoiDung` | `Depends(yeu_cau_vai_tro('khach_hang'))` | FastAPI giải quyết dependency `Depends(yeu_cau_vai_tro('khach_hang'))`. Không nhận đối tượng này trực tiếp từ JSON. |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [yeu_cau_vai_tro](05_PHAN_QUYEN.md) — source dòng 9; xem thân hàm đó để theo tiếp tác động.
- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.
- [khoa_khach_hang](23_SERVICES_THIET_KE.md) — source dòng 26; xem thân hàm đó để theo tiếp tác động.
- [kiem_tra_duoc_sua](23_SERVICES_THIET_KE.md) — source dòng 34; xem thân hàm đó để theo tiếp tác động.
- [_kiem_tra_vung_cua_san_pham](13_API_THIET_KE.md) — source dòng 46; xem thân hàm đó để theo tiếp tác động.
- [kiem_tra_phan_giao](25_SERVICES_VUNG_IN.md) — source dòng 73; xem thân hàm đó để theo tiếp tác động.
- [ChiTietBanThietKe](35_MODELS_THIET_KE.md) — source dòng 69; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Frontend có các chỗ gọi cùng nhóm URL: `app/static/js/ban_thiet_ke_chung.js:18`, `app/static/js/khach_hang.js:169`, `app/static/js/thiet_ke.js:82`, `app/static/js/thiet_ke.js:136`, `app/static/js/thiet_ke_bo_cuc.js:19`, `app/static/js/thiet_ke_du_lieu.js:66`, `app/static/js/thiet_ke_du_lieu.js:70`, `app/static/js/thiet_ke_du_lieu.js:73`, `app/static/js/thiet_ke_du_lieu.js:80`, `app/static/js/thiet_ke_du_lieu.js:85`, `app/static/js/thiet_ke_du_lieu.js:86`, `app/static/js/thiet_ke_nen_tang.js:856`, `app/static/js/thiet_ke_nen_tang.js:931`, `app/static/js/thiet_ke_nen_tang.js:1001`. Đây là chỉ mục theo tiền tố chuỗi; không khẳng định mọi dòng gọi đúng endpoint con này. Đối chiếu chuỗi URL và phuong_thuc.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.AnhTaiLen`, `dbo.BanThietKe`, `dbo.ChiTietBanThietKe`, `dbo.NguoiDung`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** dòng 415 `phien_csdl.add(chi_tiet)`; dòng 417 `phien_csdl.flush()`; dòng 418 `phien_csdl.refresh(chi_tiet)`; dòng 420 `phien_csdl.commit()`; dòng 422 `phien_csdl.rollback()`; dòng 425 `phien_csdl.rollback()`

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 378 | `404` | `'Không tìm thấy bản thiết kế'` |
| 384 | `422` | `'Nội dung chữ hoặc biểu tượng không được rỗng'` |
| 388 | `422` | `'Thành phần hình ảnh phải có mã ảnh tải lên'` |
| 398 | `422` | `'Ảnh không tồn tại hoặc không thuộc tài khoản của bạn'` |
| 404 | `422` | `'Chiều rộng và chiều cao phải lớn hơn 0'` |
| 426 | `503 (status.HTTP_503_SERVICE_UNAVAILABLE)` | `'Không thể lưu thành phần thiết kế'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/thiet_ke.py, dòng 357–374:**

```python
@router.post(
    "/{ma_ban_thiet_ke}/chi-tiet",
    response_model=ThongTinChiTietBanThietKe,
    status_code=status.HTTP_201_CREATED,
)
def tao_chi_tiet_ban_thiet_ke(
    ma_ban_thiet_ke: int,
    du_lieu: TaoChiTietBanThietKe,
    khach_hang: NguoiDung = Depends(yeu_cau_vai_tro("khach_hang")),
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinChiTietBanThietKe:
    """Them thanh phan vao ban thiet ke thuoc khach hang dang dang nhap."""
    try:
        dich_vu_thiet_ke.khoa_khach_hang(phien_csdl, khach_hang.ma_nguoi_dung)
        ban_thiet_ke = phien_csdl.scalar(
            select(BanThietKe).where(
                BanThietKe.ma_ban_thiet_ke == ma_ban_thiet_ke,
                BanThietKe.ma_nguoi_dung == khach_hang.ma_nguoi_dung,
```

- Dòng 368: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 369: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 370: Thực hiện `dich_vu_thiet_ke.khoa_khach_hang(phien_csdl, khach_hang.ma_nguoi_dung)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 371: Tính vế phải rồi gán cho `ban_thiet_ke`: `phien_csdl.scalar(select(BanThietKe).where(BanThietKe.ma_ban_thiet_ke == ma_ban_thiet_ke, BanThietKe.ma_nguoi_dung == khach_hang.ma_nguoi_dung).with_hint(BanThietKe.__table__, 'WITH (UPDLOCK, HOLDLOCK)', dialect_name='ms… (xem đầy đủ trong khối source)`. 

**app/api/thiet_ke.py, dòng 375–392:**

```python
            ).with_hint(BanThietKe.__table__, "WITH (UPDLOCK, HOLDLOCK)", dialect_name="mssql")
        )
        if ban_thiet_ke is None:
            raise HTTPException(status_code=404, detail="Không tìm thấy bản thiết kế")

        dich_vu_thiet_ke.kiem_tra_duoc_sua(phien_csdl, ban_thiet_ke)

        if du_lieu.loai_thanh_phan in ("chu", "bieu_tuong"):
            if du_lieu.noi_dung is None or not du_lieu.noi_dung.strip():
                raise HTTPException(
                    status_code=422, detail="Nội dung chữ hoặc biểu tượng không được rỗng"
                )
        if du_lieu.loai_thanh_phan == "hinh_anh" and du_lieu.ma_anh_tai_len is None:
            raise HTTPException(status_code=422, detail="Thành phần hình ảnh phải có mã ảnh tải lên")

        if du_lieu.ma_anh_tai_len is not None:
            ma_anh_hop_le = phien_csdl.scalar(
                select(AnhTaiLen.ma_anh_tai_len).where(
```

- Dòng 377: Kiểm điều kiện `ban_thiet_ke is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 378: Ném `HTTPException(status_code=404, detail='Không tìm thấy bản thiết kế')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 380: Thực hiện `dich_vu_thiet_ke.kiem_tra_duoc_sua(phien_csdl, ban_thiet_ke)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 382: Kiểm điều kiện `du_lieu.loai_thanh_phan in ('chu', 'bieu_tuong')`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 383: Kiểm điều kiện `du_lieu.noi_dung is None or not du_lieu.noi_dung.strip()`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 384: Ném `HTTPException(status_code=422, detail='Nội dung chữ hoặc biểu tượng không được rỗng')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 387: Kiểm điều kiện `du_lieu.loai_thanh_phan == 'hinh_anh' and du_lieu.ma_anh_tai_len is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 388: Ném `HTTPException(status_code=422, detail='Thành phần hình ảnh phải có mã ảnh tải lên')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 390: Kiểm điều kiện `du_lieu.ma_anh_tai_len is not None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 391: Tính vế phải rồi gán cho `ma_anh_hop_le`: `phien_csdl.scalar(select(AnhTaiLen.ma_anh_tai_len).where(AnhTaiLen.ma_anh_tai_len == du_lieu.ma_anh_tai_len, AnhTaiLen.ma_nguoi_dung == khach_hang.ma_nguoi_dung))`. 

**app/api/thiet_ke.py, dòng 393–410:**

```python
                    AnhTaiLen.ma_anh_tai_len == du_lieu.ma_anh_tai_len,
                    AnhTaiLen.ma_nguoi_dung == khach_hang.ma_nguoi_dung,
                )
            )
            if ma_anh_hop_le is None:
                raise HTTPException(
                    status_code=422, detail="Ảnh không tồn tại hoặc không thuộc tài khoản của bạn"
                )

        for kich_thuoc in (du_lieu.chieu_rong, du_lieu.chieu_cao):
            if kich_thuoc is not None and kich_thuoc <= 0:
                raise HTTPException(status_code=422, detail="Chiều rộng và chiều cao phải lớn hơn 0")

        vung = _kiem_tra_vung_cua_san_pham(
            phien_csdl, du_lieu.ma_vung_thiet_ke, ban_thiet_ke.ma_san_pham, du_lieu.mat_thiet_ke
        )
        kiem_tra_phan_giao(ban_thiet_ke, du_lieu, vung)

```

- Dòng 397: Kiểm điều kiện `ma_anh_hop_le is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 398: Ném `HTTPException(status_code=422, detail='Ảnh không tồn tại hoặc không thuộc tài khoản của bạn')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 402: Duyệt `(du_lieu.chieu_rong, du_lieu.chieu_cao)`; mỗi lượt gán cho `kich_thuoc`, rồi chạy thân. Tách nhiều biến từ tuple/cặp không phải nhiều request; break/continue/return trong thân quyết định khi nào dừng.
- Dòng 403: Kiểm điều kiện `kich_thuoc is not None and kich_thuoc <= 0`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 404: Ném `HTTPException(status_code=422, detail='Chiều rộng và chiều cao phải lớn hơn 0')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 406: Tính vế phải rồi gán cho `vung`: `_kiem_tra_vung_cua_san_pham(phien_csdl, du_lieu.ma_vung_thiet_ke, ban_thiet_ke.ma_san_pham, du_lieu.mat_thiet_ke)`. 
- Dòng 409: Thực hiện `kiem_tra_phan_giao(ban_thiet_ke, du_lieu, vung)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.

**app/api/thiet_ke.py, dòng 411–428:**

```python
        chi_tiet = ChiTietBanThietKe(
            ma_ban_thiet_ke=ban_thiet_ke.ma_ban_thiet_ke,
            **du_lieu.model_dump(exclude_unset=True),
        )
        phien_csdl.add(chi_tiet)
        ban_thiet_ke.ngay_cap_nhat = func.sysdatetime()
        phien_csdl.flush()
        phien_csdl.refresh(chi_tiet)
        thong_tin = ThongTinChiTietBanThietKe.model_validate(chi_tiet)
        phien_csdl.commit()
    except HTTPException:
        phien_csdl.rollback()
        raise
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể lưu thành phần thiết kế",
```

- Dòng 411: Tính vế phải rồi gán cho `chi_tiet`: `ChiTietBanThietKe(ma_ban_thiet_ke=ban_thiet_ke.ma_ban_thiet_ke, **du_lieu.model_dump(exclude_unset=True))`. 
- Dòng 415: Thực hiện `phien_csdl.add(chi_tiet)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 416: Tính vế phải rồi gán cho `ban_thiet_ke.ngay_cap_nhat`: `func.sysdatetime()`. 
- Dòng 417: Thực hiện `phien_csdl.flush()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 418: Thực hiện `phien_csdl.refresh(chi_tiet)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 419: Tính vế phải rồi gán cho `thong_tin`: `ThongTinChiTietBanThietKe.model_validate(chi_tiet)`. 
- Dòng 420: Thực hiện `phien_csdl.commit()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 421: Bắt `HTTPException`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 422: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 423: Ném `lại ngoại lệ đang xử lý`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 424: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 425: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 426: Ném `HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail='Không thể lưu thành phần thiết kế')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.

**app/api/thiet_ke.py, dòng 429–431:**

```python
        ) from loi

    return thong_tin
```

- Dòng 431: Kết thúc nhánh hiện tại và trả `thong_tin`. 


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 377 `ban_thiet_ke is None`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Có lệnh commit tại thân; phải chỉ đúng nhánh và đối chiếu rollback trong phần lỗi. Commit thành công trước lỗi về sau không bị rollback ngược lại.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 431 trả `thong_tin`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [yeu_cau_vai_tro](05_PHAN_QUYEN.md), [lay_phien_csdl](02_DATABASE.md), [khoa_khach_hang](23_SERVICES_THIET_KE.md), [kiem_tra_duoc_sua](23_SERVICES_THIET_KE.md), [_kiem_tra_vung_cua_san_pham](13_API_THIET_KE.md), [kiem_tra_phan_giao](25_SERVICES_VUNG_IN.md), [ChiTietBanThietKe](35_MODELS_THIET_KE.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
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

**Đầu vào/tình huống:** Khách A đọc mã thiết kế thuộc khách B.

**Kết quả theo nhánh source:** Truy vấn có cả mã và ma_nguoi_dung nên không tìm thấy, trả404. A không được biết/lấy nội dung B chỉ vì đoán đúng mã.

**Điểm cần giải thích:** Ví dụ lưu nhiều request phải phân biệt bản và chi tiết; không mô tả thành một endpoint nguyên tử không có thật.

Các mã/giá/lượng ví dụ chỉ minh họa khi có ghi giả định, không phải dữ liệu thật vừa đọc. Không có request được gửi trong lượt viết bài.

## Năm câu vấn đáp cuối file

1. Chỉ vào `sao_chep_ban_thiet_ke`: nhiệm vụ và nơi được gọi/import là gì? Nếu file không có hàm, vì sao cần nhận diện đúng điều đó?
2. Chọn một tham số/trường/biến trong đoạn source trên: dữ liệu đến từ đâu, kiểu gì, mặc định hay bắt buộc?
3. Chỉ một điều kiện/validator/constraint trong file: nó chặn điều gì, bỏ đi ảnh hưởng cụ thể thế nào? Nếu file không có, trách nhiệm đó nằm ở file nào liên quan?
4. File này có trực tiếp truy vấn/commit DB hoặc ghi file không? Chỉ đúng dòng; phân biệt khai báo Model/Schema và tác động thực tế.
5. Lần theo một lời gọi sang bài đích: đầu ra được bên gọi sử dụng ra sao, lỗi lan về đâu? Với gói trống, giải thích vì sao không có response nghiệp vụ.

## Tự kiểm trước khi bảo vệ

Đọc lại bảng tham số/thuộc tính và hỏi đáp ngay sau từng hàm/lớp. Không học thuộc tên rồi bỏ qua nhánh; cần chỉ được dòng điều kiện, return và nơi chốt giao dịch cụ thể.

Tài liệu phân tích tĩnh từ source; không xác nhận đã chạy API, xử lý ảnh, kiểm DB hoặc tình huống đồng thời. Không đọc .env hoặc đưa token/hash người thật vào bài. Chưa có bằng chứng runtime không được nói là đã kiểm thử thành công.
