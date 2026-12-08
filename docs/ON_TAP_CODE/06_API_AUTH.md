# 06 — Đọc trực tiếp app/api/auth.py

Ngày đối chiếu: **09/12/2026** — Asia/Saigon. Source [app/api/auth.py](../../app/api/auth.py), **136 dòng**. [Lộ trình](00_LO_TRINH.md).

## Nhiệm vụ và điều cần hiểu

Đăng ký/đăng nhập, người dùng hiện tại và response an toàn.

- Đăng ký luôn gán khach_hang ở server. Schema không cho tự gửi vai_tro; trùng email được kiểm trước và vẫn bắt IntegrityError vì hai request có thể cùng vượt kiểm trước.
- Login dùng cùng thông báo sai email/mật khẩu; tài khoản khóa trả403. Response login là từ điển chứa access_token/token_type, không có response_model riêng trong decorator hiện tại.
- HTTPBearer(auto_error=False) cho phép tự trả401 khi không có credentials. type(ma_nguoi_dung) is int loại bool vì bool là lớp con của int; sau giải mã vẫn đọc người dùng/trạng thái từ DB.
- Response Schema ThongTinNguoiDung không chứa mat_khau. JWT hiện không có cơ chế thu hồi token server bằng đăng xuất; đừng trình bày chức năng chưa có.

Code trích nguyên văn theo từng khoảng dòng, tối đa 18 dòng mỗi khối. Một khối có thể là đoạn giữa hàm/câu lệnh nhiều dòng, không phải chương trình độc lập để copy chạy. Các đoạn lặp dùng cùng mục cú pháp; không bỏ qua nhánh có nghiệp vụ riêng. Số dòng là mốc source lúc xuất.

## Import và liên kết file

| Dòng | Import | Vai trò | Liên kết bài đích |
| --- | --- | --- | --- |
| 3 | `from fastapi import APIRouter, Depends, HTTPException, status` | Import `APIRouter, Depends, HTTPException, status`. FastAPI: nhận HTTP, khai báo tham số, dependency, quyền và phản hồi; từng tên được giải thích bên dưới khi xuất hiện. APIRouter: Nhóm đường dẫn API; prefix ghép với đường dẫn của decorator. Depends: FastAPI gọi thành phần phụ thuộc để lấy dữ liệu/kiểm quyền, thay vì khách tự gửi đối tượng này. HTTPException: Dừng luồng bằng lỗi HTTP với status_code/detail; không tự rollback. status: Các hằng số mã HTTP, như HTTP_409_CONFLICT =409. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 4 | `from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer` | Import `HTTPAuthorizationCredentials, HTTPBearer`. FastAPI: nhận HTTP, khai báo tham số, dependency, quyền và phản hồi; từng tên được giải thích bên dưới khi xuất hiện. HTTPAuthorizationCredentials: Đối tượng chứa scheme và credentials, không phải một tài khoản đã xác thực. HTTPBearer: Đọc Authorization Bearer; auto_error=False cho phép code tự báo khi thiếu. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 5 | `from jwt import InvalidTokenError` | Import `InvalidTokenError`. PyJWT: ký/kiểm JWT và ngoại lệ token; chữ ký không phải mã hóa giấu nội dung. InvalidTokenError: Nhóm lỗi JWT để chuyển sang401, không coi token chưa kiểm là hợp lệ. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 6 | `from sqlalchemy import select` | Import `select`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. select: Tạo truy vấn đọc; where/join/order_by bổ sung điều kiện. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 7 | `from sqlalchemy.exc import IntegrityError, SQLAlchemyError` | Import `IntegrityError, SQLAlchemyError`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. IntegrityError: Lỗi vi phạm ràng buộc DB; có thể là trùng unique hoặc khóa ngoại. SQLAlchemyError: Lớp lỗi chung của SQLAlchemy; xử lý503 theo code, không phải mọi lỗi Python. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 8 | `from sqlalchemy.orm import Session` | Import `Session`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. Session: Phiên SQLAlchemy được truyền xuyên luồng; đóng sau request, không mở phiên khác cho từng bước. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 10 | `from app.core.security import bam_mat_khau, giai_ma_token, kiem_tra_mat_khau, tao_access_token` | Lấy `bam_mat_khau, giai_ma_token, kiem_tra_mat_khau, tao_access_token` từ module dự án `app.core.security`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [bam_mat_khau](04_SECURITY.md), [giai_ma_token](04_SECURITY.md), [kiem_tra_mat_khau](04_SECURITY.md), [tao_access_token](04_SECURITY.md) |
| 16 | `from app.db.database import lay_phien_csdl` | Lấy `lay_phien_csdl` từ module dự án `app.db.database`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [lay_phien_csdl](02_DATABASE.md) |
| 17 | `from app.models import NguoiDung` | Lấy `NguoiDung` từ module dự án `app.models`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [NguoiDung](33_MODELS_NGUOI_DUNG.md) |
| 18 | `from app.schemas.nguoi_dung import DangKyKhachHang, DangNhapNguoiDung, ThongTinNguoiDung` | Lấy `DangKyKhachHang, DangNhapNguoiDung, ThongTinNguoiDung` từ module dự án `app.schemas.nguoi_dung`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [DangKyKhachHang](44_SCHEMAS_NGUOI_DUNG.md), [DangNhapNguoiDung](44_SCHEMAS_NGUOI_DUNG.md), [ThongTinNguoiDung](44_SCHEMAS_NGUOI_DUNG.md) |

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

**app/api/auth.py, dòng 1–1:**

```python
"""Dang ky, dang nhap va thong tin tai khoan hien tai."""
```

- Dòng 1: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.

Dòng 2–2: chỉ là khoảng trống phân tách trình bày.

**app/api/auth.py, dòng 3–3:**

```python
from fastapi import APIRouter, Depends, HTTPException, status
```

- Dòng 3: Import `APIRouter, Depends, HTTPException, status`. FastAPI: nhận HTTP, khai báo tham số, dependency, quyền và phản hồi; từng tên được giải thích bên dưới khi xuất hiện. APIRouter: Nhóm đường dẫn API; prefix ghép với đường dẫn của decorator. Depends: FastAPI gọi thành phần phụ thuộc để lấy dữ liệu/kiểm quyền, thay vì khách tự gửi đối tượng này. HTTPException: Dừng luồng bằng lỗi HTTP với status_code/detail; không tự rollback. status: Các hằng số mã HTTP, như HTTP_409_CONFLICT =409.

**app/api/auth.py, dòng 4–4:**

```python
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
```

- Dòng 4: Import `HTTPAuthorizationCredentials, HTTPBearer`. FastAPI: nhận HTTP, khai báo tham số, dependency, quyền và phản hồi; từng tên được giải thích bên dưới khi xuất hiện. HTTPAuthorizationCredentials: Đối tượng chứa scheme và credentials, không phải một tài khoản đã xác thực. HTTPBearer: Đọc Authorization Bearer; auto_error=False cho phép code tự báo khi thiếu.

**app/api/auth.py, dòng 5–5:**

```python
from jwt import InvalidTokenError
```

- Dòng 5: Import `InvalidTokenError`. PyJWT: ký/kiểm JWT và ngoại lệ token; chữ ký không phải mã hóa giấu nội dung. InvalidTokenError: Nhóm lỗi JWT để chuyển sang401, không coi token chưa kiểm là hợp lệ.

**app/api/auth.py, dòng 6–6:**

```python
from sqlalchemy import select
```

- Dòng 6: Import `select`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. select: Tạo truy vấn đọc; where/join/order_by bổ sung điều kiện.

**app/api/auth.py, dòng 7–7:**

```python
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
```

- Dòng 7: Import `IntegrityError, SQLAlchemyError`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. IntegrityError: Lỗi vi phạm ràng buộc DB; có thể là trùng unique hoặc khóa ngoại. SQLAlchemyError: Lớp lỗi chung của SQLAlchemy; xử lý503 theo code, không phải mọi lỗi Python.

**app/api/auth.py, dòng 8–8:**

```python
from sqlalchemy.orm import Session
```

- Dòng 8: Import `Session`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. Session: Phiên SQLAlchemy được truyền xuyên luồng; đóng sau request, không mở phiên khác cho từng bước.

Dòng 9–9: chỉ là khoảng trống phân tách trình bày.

**app/api/auth.py, dòng 10–15:**

```python
from app.core.security import (
    bam_mat_khau,
    giai_ma_token,
    kiem_tra_mat_khau,
    tao_access_token,
)
```

- Dòng 10: Lấy `bam_mat_khau, giai_ma_token, kiem_tra_mat_khau, tao_access_token` từ module dự án `app.core.security`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/api/auth.py, dòng 16–16:**

```python
from app.db.database import lay_phien_csdl
```

- Dòng 16: Lấy `lay_phien_csdl` từ module dự án `app.db.database`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/api/auth.py, dòng 17–17:**

```python
from app.models import NguoiDung
```

- Dòng 17: Lấy `NguoiDung` từ module dự án `app.models`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/api/auth.py, dòng 18–22:**

```python
from app.schemas.nguoi_dung import (
    DangKyKhachHang,
    DangNhapNguoiDung,
    ThongTinNguoiDung,
)
```

- Dòng 18: Lấy `DangKyKhachHang, DangNhapNguoiDung, ThongTinNguoiDung` từ module dự án `app.schemas.nguoi_dung`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

Dòng 23–24: chỉ là khoảng trống phân tách trình bày.

**app/api/auth.py, dòng 25–25:**

```python
router = APIRouter(prefix="/auth", tags=["auth"])
```

- Dòng 25: Tính vế phải rồi gán cho `router`: `APIRouter(prefix='/auth', tags=['auth'])`. 

**app/api/auth.py, dòng 26–26:**

```python
bearer_scheme = HTTPBearer(auto_error=False)
```

- Dòng 26: Tính vế phải rồi gán cho `bearer_scheme`: `HTTPBearer(auto_error=False)`. 

Dòng 27–28: chỉ là khoảng trống phân tách trình bày.

### Hàm `dang_ky_khach_hang` — dòng 29–66

**Nhiệm vụ theo source:** Hàm phụ thực hiện các bước theo phần thân bên dưới; tên `dang_ky_khach_hang` không tự tạo endpoint.

- **HTTP:** `POST /auth/register`. Decorator từ dòng 29.
- **Response Schema:** `ThongTinNguoiDung`; khác chú thích return Python.
- **Mã thành công cấu hình:** `status.HTTP_201_CREATED`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `Depends(lay_phien_csdl)`
- Không thấy dependency vai trò/người dùng tại khai báo này; không tự gán nhãn chỉ Admin vì tên hàm. Nếu có kiểm khác phải chỉ đúng dòng trong thân.
- Lỗi dữ liệu yêu cầu có thể422 qua FastAPI/Pydantic; lỗi thiếu JWT401 hoặc sai vai trò403 đến từ dependency tương ứng, không cần lặp trong thân endpoint.
- **Chú thích trả về:** `NguoiDung`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `du_lieu` | `DangKyKhachHang` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu body theo Schema này; ràng buộc từng trường xem liên kết Schema. |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.
- [NguoiDung](33_MODELS_NGUOI_DUNG.md) — source dòng 8; xem thân hàm đó để theo tiếp tác động.
- [bam_mat_khau](04_SECURITY.md) — source dòng 29; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Frontend có các chỗ gọi cùng nhóm URL: `app/static/js/khach_hang.js:206`, `app/static/js/xac_thuc.js:21`, `app/static/js/xac_thuc.js:28`. Đây là chỉ mục theo tiền tố chuỗi; không khẳng định mọi dòng gọi đúng endpoint con này. Đối chiếu chuỗi URL và phuong_thuc.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.NguoiDung`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** dòng 55 `phien_csdl.add(nguoi_dung)`; dòng 57 `phien_csdl.commit()`; dòng 58 `phien_csdl.refresh(nguoi_dung)`; dòng 60 `phien_csdl.rollback()`; dòng 63 `phien_csdl.rollback()`

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 43 | `503` | `'Không thể truy cập cơ sở dữ liệu'` |
| 46 | `409` | `'Email đã được sử dụng'` |
| 61 | `409` | `'Email đã được sử dụng'` |
| 64 | `503` | `'Không thể lưu người dùng'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/auth.py, dòng 29–46:**

```python
@router.post(
    "/register",
    response_model=ThongTinNguoiDung,
    status_code=status.HTTP_201_CREATED,
)
def dang_ky_khach_hang(
    du_lieu: DangKyKhachHang,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> NguoiDung:
    try:
        da_ton_tai = phien_csdl.scalar(
            select(NguoiDung.ma_nguoi_dung).where(NguoiDung.email == du_lieu.email)
        )
    except SQLAlchemyError as loi:
        raise HTTPException(status_code=503, detail="Không thể truy cập cơ sở dữ liệu") from loi

    if da_ton_tai is not None:
        raise HTTPException(status_code=409, detail="Email đã được sử dụng")
```

- Dòng 38: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 39: Tính vế phải rồi gán cho `da_ton_tai`: `phien_csdl.scalar(select(NguoiDung.ma_nguoi_dung).where(NguoiDung.email == du_lieu.email))`. 
  - `phien_csdl.scalar`: Với Session.scalar: thực hiện câu và lấy giá trị đầu của hàng đầu hoặc None. Khi func.scalar_subquery/biểu thức khác thì đọc đúng ngữ cảnh, không tự coi là chạy Session.
  - `select(NguoiDung.ma_nguoi_dung).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
- Dòng 42: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 43: Ném `HTTPException(status_code=503, detail='Không thể truy cập cơ sở dữ liệu')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 45: Kiểm điều kiện `da_ton_tai is not None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 46: Ném `HTTPException(status_code=409, detail='Email đã được sử dụng')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.

**app/api/auth.py, dòng 47–64:**

```python

    nguoi_dung = NguoiDung(
        ho_ten=du_lieu.ho_ten,
        email=du_lieu.email,
        mat_khau=bam_mat_khau(du_lieu.mat_khau),
        so_dien_thoai=du_lieu.so_dien_thoai,
        vai_tro="khach_hang",
    )
    phien_csdl.add(nguoi_dung)
    try:
        phien_csdl.commit()
        phien_csdl.refresh(nguoi_dung)
    except IntegrityError as loi:
        phien_csdl.rollback()
        raise HTTPException(status_code=409, detail="Email đã được sử dụng") from loi
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(status_code=503, detail="Không thể lưu người dùng") from loi
```

- Dòng 48: Tính vế phải rồi gán cho `nguoi_dung`: `NguoiDung(ho_ten=du_lieu.ho_ten, email=du_lieu.email, mat_khau=bam_mat_khau(du_lieu.mat_khau), so_dien_thoai=du_lieu.so_dien_thoai, vai_tro='khach_hang')`. 
- Dòng 55: Thực hiện `phien_csdl.add(nguoi_dung)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.add`: Đưa đối tượng ORM vào Session để theo dõi/chèn khi flush. add tự nó chưa chứng minh bản ghi đã commit.
- Dòng 56: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 57: Thực hiện `phien_csdl.commit()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.commit`: Xác nhận transaction và flush thay đổi còn chờ. Nếu lỗi, phải xét nhánh rollback; commit không tự quản lý file trên ổ cứng.
- Dòng 58: Thực hiện `phien_csdl.refresh(nguoi_dung)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.refresh`: Đọc lại thuộc tính đối tượng từ DB trong phiên hiện tại; thường lấy mã/ngày/default, không phải lệnh lưu.
- Dòng 59: Bắt `IntegrityError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 60: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.rollback`: Hủy thay đổi chưa commit của giao dịch hiện tại và trả Session về trạng thái dùng tiếp được. Không hoàn tác một commit đã thành công.
- Dòng 61: Ném `HTTPException(status_code=409, detail='Email đã được sử dụng')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 62: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 63: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 64: Ném `HTTPException(status_code=503, detail='Không thể lưu người dùng')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.

**app/api/auth.py, dòng 65–66:**

```python

    return nguoi_dung
```

- Dòng 66: Kết thúc nhánh hiện tại và trả `nguoi_dung`. 


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 45 `da_ton_tai is not None`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Có lệnh commit tại thân; phải chỉ đúng nhánh và đối chiếu rollback trong phần lỗi. Commit thành công trước lỗi về sau không bị rollback ngược lại.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 66 trả `nguoi_dung`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [lay_phien_csdl](02_DATABASE.md), [NguoiDung](33_MODELS_NGUOI_DUNG.md), [bam_mat_khau](04_SECURITY.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 67–68: chỉ là khoảng trống phân tách trình bày.

### Hàm `dang_nhap` — dòng 69–96

**Nhiệm vụ theo source:** Hàm phụ thực hiện các bước theo phần thân bên dưới; tên `dang_nhap` không tự tạo endpoint.

- **HTTP:** `POST /auth/login`. Decorator từ dòng 69.
- **Response Schema:** decorator không khai báo response_model; xem đối tượng/từ điển/Response được return, không bịa một Schema khác.
- **Mã thành công cấu hình:** `200`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `Depends(lay_phien_csdl)`
- Không thấy dependency vai trò/người dùng tại khai báo này; không tự gán nhãn chỉ Admin vì tên hàm. Nếu có kiểm khác phải chỉ đúng dòng trong thân.
- Lỗi dữ liệu yêu cầu có thể422 qua FastAPI/Pydantic; lỗi thiếu JWT401 hoặc sai vai trò403 đến từ dependency tương ứng, không cần lặp trong thân endpoint.
- **Chú thích trả về:** `dict[str, str]`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `du_lieu` | `DangNhapNguoiDung` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu body theo Schema này; ràng buộc từng trường xem liên kết Schema. |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.
- [kiem_tra_mat_khau](04_SECURITY.md) — source dòng 33; xem thân hàm đó để theo tiếp tác động.
- [tao_access_token](04_SECURITY.md) — source dòng 40; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Frontend có các chỗ gọi cùng nhóm URL: `app/static/js/khach_hang.js:206`, `app/static/js/xac_thuc.js:21`, `app/static/js/xac_thuc.js:28`. Đây là chỉ mục theo tiền tố chuỗi; không khẳng định mọi dòng gọi đúng endpoint con này. Đối chiếu chuỗi URL và phuong_thuc.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.NguoiDung`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 79 | `503` | `'Không thể truy cập cơ sở dữ liệu'` |
| 84 | `401 (status.HTTP_401_UNAUTHORIZED)` | `'Email hoặc mật khẩu không đúng'` |
| 89 | `403` | `'Tài khoản đã bị khóa'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/auth.py, dòng 69–86:**

```python
@router.post("/login")
def dang_nhap(
    du_lieu: DangNhapNguoiDung,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> dict[str, str]:
    try:
        nguoi_dung = phien_csdl.scalar(
            select(NguoiDung).where(NguoiDung.email == du_lieu.email)
        )
    except SQLAlchemyError as loi:
        raise HTTPException(status_code=503, detail="Không thể truy cập cơ sở dữ liệu") from loi

    if nguoi_dung is None or not kiem_tra_mat_khau(
        du_lieu.mat_khau, nguoi_dung.mat_khau
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email hoặc mật khẩu không đúng",
```

- Dòng 74: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 75: Tính vế phải rồi gán cho `nguoi_dung`: `phien_csdl.scalar(select(NguoiDung).where(NguoiDung.email == du_lieu.email))`. 
  - `select(NguoiDung).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
- Dòng 78: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 79: Ném `HTTPException(status_code=503, detail='Không thể truy cập cơ sở dữ liệu')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 81: Kiểm điều kiện `nguoi_dung is None or not kiem_tra_mat_khau(du_lieu.mat_khau, nguoi_dung.mat_khau)`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 84: Ném `HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Email hoặc mật khẩu không đúng')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.

**app/api/auth.py, dòng 87–96:**

```python
        )
    if not nguoi_dung.trang_thai:
        raise HTTPException(status_code=403, detail="Tài khoản đã bị khóa")

    return {
        "access_token": tao_access_token(
            nguoi_dung.ma_nguoi_dung, nguoi_dung.vai_tro
        ),
        "token_type": "bearer",
    }
```

- Dòng 88: Kiểm điều kiện `not nguoi_dung.trang_thai`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 89: Ném `HTTPException(status_code=403, detail='Tài khoản đã bị khóa')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 91: Kết thúc nhánh hiện tại và trả `{'access_token': tao_access_token(nguoi_dung.ma_nguoi_dung, nguoi_dung.vai_tro), 'token_type': 'bearer'}`. 


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 81 `nguoi_dung is None or not kiem_tra_mat_khau(du_lieu.mat_khau, nguoi_dung.mat_khau)`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 91 trả `{'access_token': tao_access_token(nguoi_dung.ma_nguoi_dung, nguoi_dung.vai_tro), 'token_type': 'bear… (xem đầy đủ trong khối source)`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [lay_phien_csdl](02_DATABASE.md), [kiem_tra_mat_khau](04_SECURITY.md), [tao_access_token](04_SECURITY.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 97–98: chỉ là khoảng trống phân tách trình bày.

### Hàm `lay_nguoi_dung_hien_tai` — dòng 99–129

**Nhiệm vụ theo source:** Hàm phụ thực hiện các bước theo phần thân bên dưới; tên `lay_nguoi_dung_hien_tai` không tự tạo endpoint.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- **Chú thích trả về:** `NguoiDung`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `credentials` | `HTTPAuthorizationCredentials \| None` | `Depends(bearer_scheme)` | FastAPI giải quyết dependency `Depends(bearer_scheme)`. Không nhận đối tượng này trực tiếp từ JSON. |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.
- [giai_ma_token](04_SECURITY.md) — source dòng 52; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- [app/api/auth.py](06_API_AUTH.md) — dependency ở dòng 134.
- [app/core/phan_quyen.py](05_PHAN_QUYEN.md) — import ở dòng 5; tham chiếu ở dòng 13; dependency ở dòng 13.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.NguoiDung`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 103 | `401 (status.HTTP_401_UNAUTHORIZED)` | `'Token không hợp lệ hoặc đã hết hạn'` |
| 123 | `503` | `'Không thể truy cập cơ sở dữ liệu'` |
| 128 | `403` | `'Tài khoản đã bị khóa'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/auth.py, dòng 99–116:**

```python
def lay_nguoi_dung_hien_tai(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> NguoiDung:
    loi_xac_thuc = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Token không hợp lệ hoặc đã hết hạn",
        headers={"WWW-Authenticate": "Bearer"},
    )
    if credentials is None:
        raise loi_xac_thuc

    try:
        du_lieu = giai_ma_token(credentials.credentials)
    except InvalidTokenError as loi:
        raise loi_xac_thuc from loi

    ma_nguoi_dung = du_lieu.get("ma_nguoi_dung")
```

- Dòng 103: Tính vế phải rồi gán cho `loi_xac_thuc`: `HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Token không hợp lệ hoặc đã hết hạn', headers={'WWW-Authenticate': 'Bearer'})`. 
- Dòng 108: Kiểm điều kiện `credentials is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 109: Ném `loi_xac_thuc`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 111: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 112: Tính vế phải rồi gán cho `du_lieu`: `giai_ma_token(credentials.credentials)`. 
- Dòng 113: Bắt `InvalidTokenError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 114: Ném `loi_xac_thuc`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 116: Tính vế phải rồi gán cho `ma_nguoi_dung`: `du_lieu.get('ma_nguoi_dung')`. 
  - `du_lieu.get`: Đọc phần tử: Session.get(Model,id) tìm theo khóa chính; dict.get lấy giá trị hoặc mặc định. Đọc đúng đối tượng đứng trước .get.

**app/api/auth.py, dòng 117–129:**

```python
    if type(ma_nguoi_dung) is not int or ma_nguoi_dung <= 0:
        raise loi_xac_thuc

    try:
        nguoi_dung = phien_csdl.get(NguoiDung, ma_nguoi_dung)
    except SQLAlchemyError as loi:
        raise HTTPException(status_code=503, detail="Không thể truy cập cơ sở dữ liệu") from loi

    if nguoi_dung is None:
        raise loi_xac_thuc
    if not nguoi_dung.trang_thai:
        raise HTTPException(status_code=403, detail="Tài khoản đã bị khóa")
    return nguoi_dung
```

- Dòng 117: Kiểm điều kiện `type(ma_nguoi_dung) is not int or ma_nguoi_dung <= 0`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 118: Ném `loi_xac_thuc`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 120: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 121: Tính vế phải rồi gán cho `nguoi_dung`: `phien_csdl.get(NguoiDung, ma_nguoi_dung)`. 
  - `phien_csdl.get`: Đọc phần tử: Session.get(Model,id) tìm theo khóa chính; dict.get lấy giá trị hoặc mặc định. Đọc đúng đối tượng đứng trước .get.
- Dòng 122: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 123: Ném `HTTPException(status_code=503, detail='Không thể truy cập cơ sở dữ liệu')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 125: Kiểm điều kiện `nguoi_dung is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 126: Ném `loi_xac_thuc`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 127: Kiểm điều kiện `not nguoi_dung.trang_thai`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 128: Ném `HTTPException(status_code=403, detail='Tài khoản đã bị khóa')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 129: Kết thúc nhánh hiện tại và trả `nguoi_dung`. 


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 108 `credentials is None`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 129 trả `nguoi_dung`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [lay_phien_csdl](02_DATABASE.md), [giai_ma_token](04_SECURITY.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 130–131: chỉ là khoảng trống phân tách trình bày.

### Hàm `doc_nguoi_dung_hien_tai` — dòng 132–136

**Nhiệm vụ theo source:** Hàm phụ thực hiện các bước theo phần thân bên dưới; tên `doc_nguoi_dung_hien_tai` không tự tạo endpoint.

- **HTTP:** `GET /auth/me`. Decorator từ dòng 132.
- **Response Schema:** `ThongTinNguoiDung`; khác chú thích return Python.
- **Mã thành công cấu hình:** `200`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `Depends(lay_nguoi_dung_hien_tai)`
- **Chú thích trả về:** `NguoiDung`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `nguoi_dung` | `NguoiDung` | `Depends(lay_nguoi_dung_hien_tai)` | FastAPI giải quyết dependency `Depends(lay_nguoi_dung_hien_tai)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [lay_nguoi_dung_hien_tai](06_API_AUTH.md) — source dòng 99; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Frontend có các chỗ gọi cùng nhóm URL: `app/static/js/khach_hang.js:206`, `app/static/js/xac_thuc.js:21`, `app/static/js/xac_thuc.js:28`. Đây là chỉ mục theo tiền tố chuỗi; không khẳng định mọi dòng gọi đúng endpoint con này. Đối chiếu chuỗi URL và phuong_thuc.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.NguoiDung`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

**app/api/auth.py, dòng 132–136:**

```python
@router.get("/me", response_model=ThongTinNguoiDung)
def doc_nguoi_dung_hien_tai(
    nguoi_dung: NguoiDung = Depends(lay_nguoi_dung_hien_tai),
) -> NguoiDung:
    return nguoi_dung
```

- Dòng 136: Kết thúc nhánh hiện tại và trả `nguoi_dung`. 


**Hỏi đáp ngay sau hàm:**

- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 136 trả `nguoi_dung`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [lay_nguoi_dung_hien_tai](06_API_AUTH.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
## Sơ đồ lần theo source

```mermaid
flowchart TD
    A[Đăng ký] --> B[Kiểm trùng email]
    B --> C[Băm mật khẩu và gán khach_hang]
    C --> D[INSERT NguoiDung và commit]
    E[Đăng nhập] --> F[Tìm email và kiểm hash mật khẩu]
    F --> G[Kiểm tài khoản hoạt động]
    G --> H[Trả access_token]
    I[Request cần người dùng hiện tại] --> J[Đọc Bearer và giải mã token]
    J --> K[Đọc NguoiDung từ DB và kiểm trạng thái]
    K --> L[Trả người dùng cho dependency hoặc /auth/me]
```

Sơ đồ chỉ minh họa đường liên kết; thứ tự kiểm tra/nhánh lỗi cụ thể phải đọc theo khối source. Không giả định mọi dependency chạy sau kiểm body hoặc mọi hàm đều truy cập database.

## Ví dụ đọc luồng, không thực thi

**Đầu vào/tình huống:** GET /auth/me thiếu Authorization Bearer.

**Kết quả theo nhánh source:** HTTP401, detail Token không hợp lệ hoặc đã hết hạn; header WWW-Authenticate: Bearer. Đây là kết luận từ nhánh source, chưa gọi HTTP.

**Điểm cần giải thích:** Với token hợp lệ nhưng tài khoản bị khóa, nhánh trả403 sau đọc database; role không được lấy từ body.

Các mã/giá/lượng ví dụ chỉ minh họa khi có ghi giả định, không phải dữ liệu thật vừa đọc. Không có request được gửi trong lượt viết bài.

## Năm câu vấn đáp cuối file

1. Chỉ vào `dang_ky_khach_hang`: nhiệm vụ và nơi được gọi/import là gì? Nếu file không có hàm, vì sao cần nhận diện đúng điều đó?
2. Chọn một tham số/trường/biến trong đoạn source trên: dữ liệu đến từ đâu, kiểu gì, mặc định hay bắt buộc?
3. Chỉ một điều kiện/validator/constraint trong file: nó chặn điều gì, bỏ đi ảnh hưởng cụ thể thế nào? Nếu file không có, trách nhiệm đó nằm ở file nào liên quan?
4. File này có trực tiếp truy vấn/commit DB hoặc ghi file không? Chỉ đúng dòng; phân biệt khai báo Model/Schema và tác động thực tế.
5. Lần theo một lời gọi sang bài đích: đầu ra được bên gọi sử dụng ra sao, lỗi lan về đâu? Với gói trống, giải thích vì sao không có response nghiệp vụ.

## Tự kiểm trước khi bảo vệ

Đọc lại bảng tham số/thuộc tính và hỏi đáp ngay sau từng hàm/lớp. Không học thuộc tên rồi bỏ qua nhánh; cần chỉ được dòng điều kiện, return và nơi chốt giao dịch cụ thể.

Tài liệu phân tích tĩnh từ source; không xác nhận đã chạy API, xử lý ảnh, kiểm DB hoặc tình huống đồng thời. Không đọc .env hoặc đưa token/hash người thật vào bài. Chưa có bằng chứng runtime không được nói là đã kiểm thử thành công.
