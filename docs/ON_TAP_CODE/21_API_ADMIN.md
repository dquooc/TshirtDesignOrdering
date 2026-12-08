# 21 — Đọc trực tiếp app/api/admin.py

Ngày đối chiếu: **09/12/2026** — Asia/Saigon. Source [app/api/admin.py](../../app/api/admin.py), **263 dòng**. [Lộ trình](00_LO_TRINH.md).

## Nhiệm vụ và điều cần hiểu

Quản lý khách/nhân viên và kiểm quyền.

- Router gắn Depends quan_tri ở cấp nhóm; không được suy thiếu quyền vì từng endpoint không lặp dependency đó.
- Tạo nhân viên luôn gán nhan_vien tại server và băm mật khẩu; không tạo quan_tri qua chức năng này. Chọn response không có mật khẩu/hash.
- Khóa/mở lọc cả mã và đúng vai trò đích, không cho dùng mã Admin để thay trạng thái qua endpoint khách/nhân viên.

Code trích nguyên văn theo từng khoảng dòng, tối đa 18 dòng mỗi khối. Một khối có thể là đoạn giữa hàm/câu lệnh nhiều dòng, không phải chương trình độc lập để copy chạy. Các đoạn lặp dùng cùng mục cú pháp; không bỏ qua nhánh có nghiệp vụ riêng. Số dòng là mốc source lúc xuất.

## Import và liên kết file

| Dòng | Import | Vai trò | Liên kết bài đích |
| --- | --- | --- | --- |
| 3 | `from collections.abc import Sequence` | Import `Sequence`. Sequence: chú thích một dãy có thứ tự; không phải câu truy vấn. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 5 | `from fastapi import APIRouter, Depends, HTTPException, Path, status` | Import `APIRouter, Depends, HTTPException, Path, status`. FastAPI: nhận HTTP, khai báo tham số, dependency, quyền và phản hồi; từng tên được giải thích bên dưới khi xuất hiện. APIRouter: Nhóm đường dẫn API; prefix ghép với đường dẫn của decorator. Depends: FastAPI gọi thành phần phụ thuộc để lấy dữ liệu/kiểm quyền, thay vì khách tự gửi đối tượng này. HTTPException: Dừng luồng bằng lỗi HTTP với status_code/detail; không tự rollback. Path: Nếu lấy từ fastapi: khai báo tham số đường dẫn; nếu lấy từ pathlib: xử lý đường dẫn tệp. status: Các hằng số mã HTTP, như HTTP_409_CONFLICT =409. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 6 | `from sqlalchemy import func, select, update` | Import `func, select, update`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. func: Biểu diễn hàm SQL như count/sum/sysdatetime, thực thi tại SQL Server. select: Tạo truy vấn đọc; where/join/order_by bổ sung điều kiện. update: Tạo câu cập nhật; cần where để giới hạn bản ghi và commit để xác nhận. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 7 | `from sqlalchemy.engine import RowMapping` | Import `RowMapping`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 8 | `from sqlalchemy.exc import IntegrityError, SQLAlchemyError` | Import `IntegrityError, SQLAlchemyError`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. IntegrityError: Lỗi vi phạm ràng buộc DB; có thể là trùng unique hoặc khóa ngoại. SQLAlchemyError: Lớp lỗi chung của SQLAlchemy; xử lý503 theo code, không phải mọi lỗi Python. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 9 | `from sqlalchemy.orm import Session` | Import `Session`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. Session: Phiên SQLAlchemy được truyền xuyên luồng; đóng sau request, không mở phiên khác cho từng bước. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 11 | `from app.core.phan_quyen import yeu_cau_vai_tro` | Lấy `yeu_cau_vai_tro` từ module dự án `app.core.phan_quyen`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [yeu_cau_vai_tro](05_PHAN_QUYEN.md) |
| 12 | `from app.core.security import bam_mat_khau` | Lấy `bam_mat_khau` từ module dự án `app.core.security`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [bam_mat_khau](04_SECURITY.md) |
| 13 | `from app.db.database import lay_phien_csdl` | Lấy `lay_phien_csdl` từ module dự án `app.db.database`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [lay_phien_csdl](02_DATABASE.md) |
| 14 | `from app.models import NguoiDung` | Lấy `NguoiDung` từ module dự án `app.models`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [NguoiDung](33_MODELS_NGUOI_DUNG.md) |
| 15 | `from app.schemas.nguoi_dung import CapNhatNhanVien, CapNhatTrangThaiNhanVien, CapNhatTrangThaiKhachHang, TaoNhanVien, ThongTinNguoiDung, ThongTinTaiKhoanQuanTri` | Lấy `CapNhatNhanVien, CapNhatTrangThaiNhanVien, CapNhatTrangThaiKhachHang, TaoNhanVien, ThongTinNguoiDung, ThongTinTaiKhoanQuanTri` từ module dự án `app.schemas.nguoi_dung`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [CapNhatNhanVien](44_SCHEMAS_NGUOI_DUNG.md), [CapNhatTrangThaiNhanVien](44_SCHEMAS_NGUOI_DUNG.md), [CapNhatTrangThaiKhachHang](44_SCHEMAS_NGUOI_DUNG.md), [TaoNhanVien](44_SCHEMAS_NGUOI_DUNG.md), [ThongTinNguoiDung](44_SCHEMAS_NGUOI_DUNG.md), [ThongTinTaiKhoanQuanTri](44_SCHEMAS_NGUOI_DUNG.md) |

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

**app/api/admin.py, dòng 1–1:**

```python
"""Cac chuc nang chi danh cho tai khoan quan tri."""
```

- Dòng 1: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.

Dòng 2–2: chỉ là khoảng trống phân tách trình bày.

**app/api/admin.py, dòng 3–3:**

```python
from collections.abc import Sequence
```

- Dòng 3: Import `Sequence`. Sequence: chú thích một dãy có thứ tự; không phải câu truy vấn.

Dòng 4–4: chỉ là khoảng trống phân tách trình bày.

**app/api/admin.py, dòng 5–5:**

```python
from fastapi import APIRouter, Depends, HTTPException, Path, status
```

- Dòng 5: Import `APIRouter, Depends, HTTPException, Path, status`. FastAPI: nhận HTTP, khai báo tham số, dependency, quyền và phản hồi; từng tên được giải thích bên dưới khi xuất hiện. APIRouter: Nhóm đường dẫn API; prefix ghép với đường dẫn của decorator. Depends: FastAPI gọi thành phần phụ thuộc để lấy dữ liệu/kiểm quyền, thay vì khách tự gửi đối tượng này. HTTPException: Dừng luồng bằng lỗi HTTP với status_code/detail; không tự rollback. Path: Nếu lấy từ fastapi: khai báo tham số đường dẫn; nếu lấy từ pathlib: xử lý đường dẫn tệp. status: Các hằng số mã HTTP, như HTTP_409_CONFLICT =409.

**app/api/admin.py, dòng 6–6:**

```python
from sqlalchemy import func, select, update
```

- Dòng 6: Import `func, select, update`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. func: Biểu diễn hàm SQL như count/sum/sysdatetime, thực thi tại SQL Server. select: Tạo truy vấn đọc; where/join/order_by bổ sung điều kiện. update: Tạo câu cập nhật; cần where để giới hạn bản ghi và commit để xác nhận.

**app/api/admin.py, dòng 7–7:**

```python
from sqlalchemy.engine import RowMapping
```

- Dòng 7: Import `RowMapping`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu.

**app/api/admin.py, dòng 8–8:**

```python
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
```

- Dòng 8: Import `IntegrityError, SQLAlchemyError`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. IntegrityError: Lỗi vi phạm ràng buộc DB; có thể là trùng unique hoặc khóa ngoại. SQLAlchemyError: Lớp lỗi chung của SQLAlchemy; xử lý503 theo code, không phải mọi lỗi Python.

**app/api/admin.py, dòng 9–9:**

```python
from sqlalchemy.orm import Session
```

- Dòng 9: Import `Session`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. Session: Phiên SQLAlchemy được truyền xuyên luồng; đóng sau request, không mở phiên khác cho từng bước.

Dòng 10–10: chỉ là khoảng trống phân tách trình bày.

**app/api/admin.py, dòng 11–11:**

```python
from app.core.phan_quyen import yeu_cau_vai_tro
```

- Dòng 11: Lấy `yeu_cau_vai_tro` từ module dự án `app.core.phan_quyen`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/api/admin.py, dòng 12–12:**

```python
from app.core.security import bam_mat_khau
```

- Dòng 12: Lấy `bam_mat_khau` từ module dự án `app.core.security`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/api/admin.py, dòng 13–13:**

```python
from app.db.database import lay_phien_csdl
```

- Dòng 13: Lấy `lay_phien_csdl` từ module dự án `app.db.database`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/api/admin.py, dòng 14–14:**

```python
from app.models import NguoiDung
```

- Dòng 14: Lấy `NguoiDung` từ module dự án `app.models`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/api/admin.py, dòng 15–22:**

```python
from app.schemas.nguoi_dung import (
    CapNhatNhanVien,
    CapNhatTrangThaiNhanVien,
    CapNhatTrangThaiKhachHang,
    TaoNhanVien,
    ThongTinNguoiDung,
    ThongTinTaiKhoanQuanTri,
)
```

- Dòng 15: Lấy `CapNhatNhanVien, CapNhatTrangThaiNhanVien, CapNhatTrangThaiKhachHang, TaoNhanVien, ThongTinNguoiDung, ThongTinTaiKhoanQuanTri` từ module dự án `app.schemas.nguoi_dung`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

Dòng 23–24: chỉ là khoảng trống phân tách trình bày.

**app/api/admin.py, dòng 25–29:**

```python
router = APIRouter(
    prefix="/admin",
    tags=["admin"],
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
```

- Dòng 25: Tính vế phải rồi gán cho `router`: `APIRouter(prefix='/admin', tags=['admin'], dependencies=[Depends(yeu_cau_vai_tro('quan_tri'))])`. 
  - `Depends`: FastAPI gọi thành phần phụ thuộc để lấy dữ liệu/kiểm quyền, thay vì khách tự gửi đối tượng này.

Dòng 30–31: chỉ là khoảng trống phân tách trình bày.

### Hàm `tao_nhan_vien` — dòng 32–81

**Nhiệm vụ theo source:** Tao nhan vien voi mat khau Argon2 va vai tro do backend gan.

- **HTTP:** `POST /admin/nhan-vien`. Decorator từ dòng 32.
- **Response Schema:** `ThongTinNguoiDung`; khác chú thích return Python.
- **Mã thành công cấu hình:** `status.HTTP_201_CREATED`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `[Depends(yeu_cau_vai_tro('quan_tri'))]`; `Depends(lay_phien_csdl)`
- Lỗi dữ liệu yêu cầu có thể422 qua FastAPI/Pydantic; lỗi thiếu JWT401 hoặc sai vai trò403 đến từ dependency tương ứng, không cần lặp trong thân endpoint.
- **Chú thích trả về:** `NguoiDung`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `du_lieu` | `TaoNhanVien` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu body theo Schema này; ràng buộc từng trường xem liên kết Schema. |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.
- [NguoiDung](33_MODELS_NGUOI_DUNG.md) — source dòng 8; xem thân hàm đó để theo tiếp tác động.
- [bam_mat_khau](04_SECURITY.md) — source dòng 29; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Frontend có các chỗ gọi cùng nhóm URL: `app/static/js/quan_tri_tai_khoan.js:204`. Đây là chỉ mục theo tiền tố chuỗi; không khẳng định mọi dòng gọi đúng endpoint con này. Đối chiếu chuỗi URL và phuong_thuc.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.NguoiDung`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** dòng 61 `phien_csdl.add(nhan_vien)`; dòng 63 `phien_csdl.commit()`; dòng 64 `phien_csdl.refresh(nhan_vien)`; dòng 66 `phien_csdl.rollback()`; dòng 76 `phien_csdl.rollback()`

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 47 | `503` | `'Không thể truy cập cơ sở dữ liệu'` |
| 52 | `409` | `'Email đã được sử dụng'` |
| 69 | `409` | `'Email đã được sử dụng'` |
| 72 | `503` | `'Không thể lưu nhân viên'` |
| 77 | `503` | `'Không thể lưu nhân viên'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/admin.py, dòng 32–49:**

```python
@router.post(
    "/nhan-vien",
    response_model=ThongTinNguoiDung,
    status_code=status.HTTP_201_CREATED,
)
def tao_nhan_vien(
    du_lieu: TaoNhanVien,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> NguoiDung:
    """Tao nhan vien voi mat khau Argon2 va vai tro do backend gan."""
    try:
        da_ton_tai = phien_csdl.scalar(
            select(NguoiDung.ma_nguoi_dung).where(NguoiDung.email == du_lieu.email)
        )
    except SQLAlchemyError as loi:
        raise HTTPException(
            status_code=503, detail="Không thể truy cập cơ sở dữ liệu"
        ) from loi
```

- Dòng 41: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 42: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 43: Tính vế phải rồi gán cho `da_ton_tai`: `phien_csdl.scalar(select(NguoiDung.ma_nguoi_dung).where(NguoiDung.email == du_lieu.email))`. 
  - `phien_csdl.scalar`: Với Session.scalar: thực hiện câu và lấy giá trị đầu của hàng đầu hoặc None. Khi func.scalar_subquery/biểu thức khác thì đọc đúng ngữ cảnh, không tự coi là chạy Session.
  - `select(NguoiDung.ma_nguoi_dung).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
- Dòng 46: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 47: Ném `HTTPException(status_code=503, detail='Không thể truy cập cơ sở dữ liệu')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.

**app/api/admin.py, dòng 50–67:**

```python

    if da_ton_tai is not None:
        raise HTTPException(status_code=409, detail="Email đã được sử dụng")

    nhan_vien = NguoiDung(
        ho_ten=du_lieu.ho_ten,
        email=du_lieu.email,
        mat_khau=bam_mat_khau(du_lieu.mat_khau),
        so_dien_thoai=du_lieu.so_dien_thoai,
        vai_tro="nhan_vien",
    )
    phien_csdl.add(nhan_vien)
    try:
        phien_csdl.commit()
        phien_csdl.refresh(nhan_vien)
    except IntegrityError as loi:
        phien_csdl.rollback()
        # Email co the bi trung sau buoc kiem tra neu hai request cung tao.
```

- Dòng 51: Kiểm điều kiện `da_ton_tai is not None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 52: Ném `HTTPException(status_code=409, detail='Email đã được sử dụng')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 54: Tính vế phải rồi gán cho `nhan_vien`: `NguoiDung(ho_ten=du_lieu.ho_ten, email=du_lieu.email, mat_khau=bam_mat_khau(du_lieu.mat_khau), so_dien_thoai=du_lieu.so_dien_thoai, vai_tro='nhan_vien')`. 
- Dòng 61: Thực hiện `phien_csdl.add(nhan_vien)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.add`: Đưa đối tượng ORM vào Session để theo dõi/chèn khi flush. add tự nó chưa chứng minh bản ghi đã commit.
- Dòng 62: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 63: Thực hiện `phien_csdl.commit()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.commit`: Xác nhận transaction và flush thay đổi còn chờ. Nếu lỗi, phải xét nhánh rollback; commit không tự quản lý file trên ổ cứng.
- Dòng 64: Thực hiện `phien_csdl.refresh(nhan_vien)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.refresh`: Đọc lại thuộc tính đối tượng từ DB trong phiên hiện tại; thường lấy mã/ngày/default, không phải lệnh lưu.
- Dòng 65: Bắt `IntegrityError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 66: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.rollback`: Hủy thay đổi chưa commit của giao dịch hiện tại và trả Session về trạng thái dùng tiếp được. Không hoàn tác một commit đã thành công.

**app/api/admin.py, dòng 68–81:**

```python
        if any(f"({ma_loi})" in str(loi.orig) for ma_loi in (2601, 2627)):
            raise HTTPException(
                status_code=409, detail="Email đã được sử dụng"
            ) from loi
        raise HTTPException(
            status_code=503, detail="Không thể lưu nhân viên"
        ) from loi
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=503, detail="Không thể lưu nhân viên"
        ) from loi

    return nhan_vien
```

- Dòng 68: Kiểm điều kiện `any((f'({ma_loi})' in str(loi.orig) for ma_loi in (2601, 2627)))`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 69: Ném `HTTPException(status_code=409, detail='Email đã được sử dụng')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 72: Ném `HTTPException(status_code=503, detail='Không thể lưu nhân viên')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 75: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 76: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 77: Ném `HTTPException(status_code=503, detail='Không thể lưu nhân viên')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 81: Kết thúc nhánh hiện tại và trả `nhan_vien`. 


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 51 `da_ton_tai is not None`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Có lệnh commit tại thân; phải chỉ đúng nhánh và đối chiếu rollback trong phần lỗi. Commit thành công trước lỗi về sau không bị rollback ngược lại.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 81 trả `nhan_vien`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [lay_phien_csdl](02_DATABASE.md), [NguoiDung](33_MODELS_NGUOI_DUNG.md), [bam_mat_khau](04_SECURITY.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 82–83: chỉ là khoảng trống phân tách trình bày.

### Hàm `lay_danh_sach_nhan_vien` — dòng 84–108

**Nhiệm vụ theo source:** Lay danh sach nhan vien theo ma nguoi dung tang dan.

- **HTTP:** `GET /admin/nhan-vien`. Decorator từ dòng 84.
- **Response Schema:** `list[ThongTinTaiKhoanQuanTri]`; khác chú thích return Python.
- **Mã thành công cấu hình:** `200`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `[Depends(yeu_cau_vai_tro('quan_tri'))]`; `Depends(lay_phien_csdl)`
- **Chú thích trả về:** `Sequence[RowMapping]`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Frontend có các chỗ gọi cùng nhóm URL: `app/static/js/quan_tri_tai_khoan.js:204`. Đây là chỉ mục theo tiền tố chuỗi; không khẳng định mọi dòng gọi đúng endpoint con này. Đối chiếu chuỗi URL và phuong_thuc.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.NguoiDung`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 106 | `503` | `'Không thể truy cập cơ sở dữ liệu'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/admin.py, dòng 84–101:**

```python
@router.get("/nhan-vien", response_model=list[ThongTinTaiKhoanQuanTri])
def lay_danh_sach_nhan_vien(
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> Sequence[RowMapping]:
    """Lay danh sach nhan vien theo ma nguoi dung tang dan."""
    cau_lenh = (
        select(
            NguoiDung.ma_nguoi_dung,
            NguoiDung.ho_ten,
            NguoiDung.email,
            NguoiDung.so_dien_thoai,
            NguoiDung.vai_tro,
            NguoiDung.trang_thai,
            NguoiDung.ngay_tao,
            NguoiDung.ngay_cap_nhat,
        )
        .where(NguoiDung.vai_tro == "nhan_vien")
        .order_by(NguoiDung.ma_nguoi_dung.asc())
```

- Dòng 88: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 89: Tính vế phải rồi gán cho `cau_lenh`: `select(NguoiDung.ma_nguoi_dung, NguoiDung.ho_ten, NguoiDung.email, NguoiDung.so_dien_thoai, NguoiDung.vai_tro, NguoiDung.trang_thai, NguoiDung.ngay_tao, NguoiDung.ngay_cap_nhat).where(NguoiDung.vai_tro == 'nhan_vien').or… (xem đầy đủ trong khối source)`. 
  - `select(NguoiDung.ma_nguoi_dung, NguoiDung.ho_ten, NguoiDung.email, NguoiDung.so_dien_thoai, NguoiDung.vai_tro, NguoiDung.trang_thai, NguoiDung.ngay_tao, NguoiDung.ngay_cap_nhat).where(NguoiDung.vai_tro == 'nhan_vien').order_by`: Sắp xếp ổn định theo cột, asc tăng/desc giảm; đặc biệt quan trọng khi chọn giỏ mới nhất hoặc thứ tự khóa.
  - `select(NguoiDung.ma_nguoi_dung, NguoiDung.ho_ten, NguoiDung.email, NguoiDung.so_dien_thoai, NguoiDung.vai_tro, NguoiDung.trang_thai, NguoiDung.ngay_tao, NguoiDung.ngay_cap_nhat).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.

**app/api/admin.py, dòng 102–108:**

```python
    )
    try:
        return phien_csdl.execute(cau_lenh).mappings().all()
    except SQLAlchemyError as loi:
        raise HTTPException(
            status_code=503, detail="Không thể truy cập cơ sở dữ liệu"
        ) from loi
```

- Dòng 103: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 104: Kết thúc nhánh hiện tại và trả `phien_csdl.execute(cau_lenh).mappings().all()`. 
  - `phien_csdl.execute(cau_lenh).mappings().all`: Thu hết các phần tử kết quả. Danh sách rỗng hợp lệ; không đồng nghĩa404 nếu code không chủ động báo.
  - `phien_csdl.execute(cau_lenh).mappings`: Lấy hàng theo ánh xạ tên trường→giá trị, tiện cho Schema tổng hợp thay vì đối tượng ORM đầy đủ.
  - `phien_csdl.execute`: Thực hiện câu SQLAlchemy trong Session; kết quả có thể là các hàng, cần scalars/mappings theo cách lấy dữ liệu.
- Dòng 105: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 106: Ném `HTTPException(status_code=503, detail='Không thể truy cập cơ sở dữ liệu')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 104 trả `phien_csdl.execute(cau_lenh).mappings().all()`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [lay_phien_csdl](02_DATABASE.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 109–110: chỉ là khoảng trống phân tách trình bày.

### Hàm `cap_nhat_nhan_vien` — dòng 111–148

**Nhiệm vụ theo source:** Cap nhat ho ten va so dien thoai cua nhan vien.

- **HTTP:** `PATCH /admin/nhan-vien/{ma_nhan_vien}`. Decorator từ dòng 111.
- **Response Schema:** `ThongTinNguoiDung`; khác chú thích return Python.
- **Mã thành công cấu hình:** `200`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `[Depends(yeu_cau_vai_tro('quan_tri'))]`; `Depends(lay_phien_csdl)`
- Lỗi dữ liệu yêu cầu có thể422 qua FastAPI/Pydantic; lỗi thiếu JWT401 hoặc sai vai trò403 đến từ dependency tương ứng, không cần lặp trong thân endpoint.
- **Chú thích trả về:** `ThongTinNguoiDung`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `ma_nhan_vien` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Tham số đường dẫn URL, FastAPI chuyển/kiểm kiểu theo annotation. |
| `du_lieu` | `CapNhatNhanVien` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu body theo Schema này; ràng buộc từng trường xem liên kết Schema. |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Frontend có các chỗ gọi cùng nhóm URL: `app/static/js/quan_tri_tai_khoan.js:204`. Đây là chỉ mục theo tiền tố chuỗi; không khẳng định mọi dòng gọi đúng endpoint con này. Đối chiếu chuỗi URL và phuong_thuc.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.NguoiDung`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** dòng 141 `phien_csdl.commit()`; dòng 143 `phien_csdl.rollback()`

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 120 | `422` | `'Hãy gửi họ tên hoặc số điện thoại để cập nhật'` |
| 138 | `404` | `'Không tìm thấy nhân viên'` |
| 144 | `503` | `'Không thể cập nhật nhân viên'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/admin.py, dòng 111–128:**

```python
@router.patch("/nhan-vien/{ma_nhan_vien}", response_model=ThongTinNguoiDung)
def cap_nhat_nhan_vien(
    ma_nhan_vien: int,
    du_lieu: CapNhatNhanVien,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinNguoiDung:
    """Cap nhat ho ten va so dien thoai cua nhan vien."""
    du_lieu_cap_nhat = du_lieu.model_dump(exclude_unset=True)
    if not du_lieu_cap_nhat:
        raise HTTPException(
            status_code=422, detail="Hãy gửi họ tên hoặc số điện thoại để cập nhật"
        )

    dieu_kien = (
        NguoiDung.ma_nguoi_dung == ma_nhan_vien,
        NguoiDung.vai_tro == "nhan_vien",
    )
    cau_lenh = (
```

- Dòng 117: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 118: Tính vế phải rồi gán cho `du_lieu_cap_nhat`: `du_lieu.model_dump(exclude_unset=True)`. 
  - `du_lieu.model_dump`: Chuyển Pydantic sang dict. exclude_unset=True giữ riêng trường thật sự đã gửi, không đồng nhất bỏ trường với gửi null.
- Dòng 119: Kiểm điều kiện `not du_lieu_cap_nhat`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 120: Ném `HTTPException(status_code=422, detail='Hãy gửi họ tên hoặc số điện thoại để cập nhật')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 124: Tính vế phải rồi gán cho `dieu_kien`: `(NguoiDung.ma_nguoi_dung == ma_nhan_vien, NguoiDung.vai_tro == 'nhan_vien')`. Tạo cấu trúc dữ liệu trong bộ nhớ; chưa ghi DB. 
- Dòng 128: Tính vế phải rồi gán cho `cau_lenh`: `update(NguoiDung).where(*dieu_kien).values(**du_lieu_cap_nhat, ngay_cap_nhat=func.sysdatetime()).execution_options(synchronize_session=False)`. 
  - `update(NguoiDung).where(*dieu_kien).values(**du_lieu_cap_nhat, ngay_cap_nhat=func.sysdatetime()).execution_options`: Ở synchronize_session=False, không đồng bộ tự động mọi đối tượng ORM đã nằm trong Session; không tắt ràng buộc DB và không bỏ commit.
  - `update(NguoiDung).where(*dieu_kien).values`: Gán các cột cho UPDATE/INSERT bằng đối số tên hoặc **dict, không phải lọc hàng.
  - `update(NguoiDung).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
  - `func.sysdatetime`: Hàm SQL lấy giờ tại SQL Server, không phải đồng hồ trình duyệt.

**app/api/admin.py, dòng 129–146:**

```python
        update(NguoiDung)
        .where(*dieu_kien)
        .values(**du_lieu_cap_nhat, ngay_cap_nhat=func.sysdatetime())
        .execution_options(synchronize_session=False)
    )
    try:
        ket_qua_cap_nhat = phien_csdl.execute(cau_lenh)
        nhan_vien = phien_csdl.scalar(select(NguoiDung).where(*dieu_kien))
        if ket_qua_cap_nhat.rowcount == 0 or nhan_vien is None:
            raise HTTPException(status_code=404, detail="Không tìm thấy nhân viên")

        thong_tin = ThongTinNguoiDung.model_validate(nhan_vien)
        phien_csdl.commit()
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=503, detail="Không thể cập nhật nhân viên"
        ) from loi
```

- Dòng 134: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 135: Tính vế phải rồi gán cho `ket_qua_cap_nhat`: `phien_csdl.execute(cau_lenh)`. 
- Dòng 136: Tính vế phải rồi gán cho `nhan_vien`: `phien_csdl.scalar(select(NguoiDung).where(*dieu_kien))`. 
  - `select(NguoiDung).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
- Dòng 137: Kiểm điều kiện `ket_qua_cap_nhat.rowcount == 0 or nhan_vien is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 138: Ném `HTTPException(status_code=404, detail='Không tìm thấy nhân viên')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 140: Tính vế phải rồi gán cho `thong_tin`: `ThongTinNguoiDung.model_validate(nhan_vien)`. 
  - `ThongTinNguoiDung.model_validate`: Kiểm/tạo đối tượng Pydantic từ dữ liệu hoặc thuộc tính ORM khi from_attributes được bật; không tự ghi DB.
- Dòng 141: Thực hiện `phien_csdl.commit()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 142: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 143: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 144: Ném `HTTPException(status_code=503, detail='Không thể cập nhật nhân viên')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.

**app/api/admin.py, dòng 147–148:**

```python

    return thong_tin
```

- Dòng 148: Kết thúc nhánh hiện tại và trả `thong_tin`. 


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 119 `not du_lieu_cap_nhat`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Có lệnh commit tại thân; phải chỉ đúng nhánh và đối chiếu rollback trong phần lỗi. Commit thành công trước lỗi về sau không bị rollback ngược lại.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 148 trả `thong_tin`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [lay_phien_csdl](02_DATABASE.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 149–150: chỉ là khoảng trống phân tách trình bày.

### Hàm `lay_danh_sach_khach_hang` — dòng 151–164

**Nhiệm vụ theo source:** Đọc khách hàng cả hoạt động/đã khóa, chỉ chọn trường được phép công bố.

- **HTTP:** `GET /admin/khach-hang`. Decorator từ dòng 151.
- **Response Schema:** `list[ThongTinTaiKhoanQuanTri]`; khác chú thích return Python.
- **Mã thành công cấu hình:** `200`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `[Depends(yeu_cau_vai_tro('quan_tri'))]`; `Depends(lay_phien_csdl)`
- **Chú thích trả về:** `Sequence[RowMapping]`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Frontend có các chỗ gọi cùng nhóm URL: `app/static/js/quan_tri_tai_khoan.js:204`. Đây là chỉ mục theo tiền tố chuỗi; không khẳng định mọi dòng gọi đúng endpoint con này. Đối chiếu chuỗi URL và phuong_thuc.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.NguoiDung`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 164 | `503` | `'Không thể đọc danh sách khách hàng'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/admin.py, dòng 151–164:**

```python
@router.get("/khach-hang", response_model=list[ThongTinTaiKhoanQuanTri])
def lay_danh_sach_khach_hang(
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> Sequence[RowMapping]:
    """Đọc khách hàng cả hoạt động/đã khóa, chỉ chọn trường được phép công bố."""
    cau_lenh = select(
        NguoiDung.ma_nguoi_dung, NguoiDung.ho_ten, NguoiDung.email,
        NguoiDung.so_dien_thoai, NguoiDung.vai_tro, NguoiDung.trang_thai,
        NguoiDung.ngay_tao, NguoiDung.ngay_cap_nhat,
    ).where(NguoiDung.vai_tro == "khach_hang").order_by(NguoiDung.ma_nguoi_dung)
    try:
        return phien_csdl.execute(cau_lenh).mappings().all()
    except SQLAlchemyError as loi:
        raise HTTPException(503, "Không thể đọc danh sách khách hàng") from loi
```

- Dòng 155: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 156: Tính vế phải rồi gán cho `cau_lenh`: `select(NguoiDung.ma_nguoi_dung, NguoiDung.ho_ten, NguoiDung.email, NguoiDung.so_dien_thoai, NguoiDung.vai_tro, NguoiDung.trang_thai, NguoiDung.ngay_tao, NguoiDung.ngay_cap_nhat).where(NguoiDung.vai_tro == 'khach_hang').o… (xem đầy đủ trong khối source)`. 
  - `select(NguoiDung.ma_nguoi_dung, NguoiDung.ho_ten, NguoiDung.email, NguoiDung.so_dien_thoai, NguoiDung.vai_tro, NguoiDung.trang_thai, NguoiDung.ngay_tao, NguoiDung.ngay_cap_nhat).where(NguoiDung.vai_tro == 'khach_hang').order_by`: Sắp xếp ổn định theo cột, asc tăng/desc giảm; đặc biệt quan trọng khi chọn giỏ mới nhất hoặc thứ tự khóa.
- Dòng 161: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 162: Kết thúc nhánh hiện tại và trả `phien_csdl.execute(cau_lenh).mappings().all()`. 
- Dòng 163: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 164: Ném `HTTPException(503, 'Không thể đọc danh sách khách hàng')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 162 trả `phien_csdl.execute(cau_lenh).mappings().all()`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [lay_phien_csdl](02_DATABASE.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 165–166: chỉ là khoảng trống phân tách trình bày.

### Hàm `doc_chi_tiet_khach_hang` — dòng 167–181

**Nhiệm vụ theo source:** Hàm phụ thực hiện các bước theo phần thân bên dưới; tên `doc_chi_tiet_khach_hang` không tự tạo endpoint.

- **HTTP:** `GET /admin/khach-hang/{ma_khach_hang}`. Decorator từ dòng 167.
- **Response Schema:** `ThongTinTaiKhoanQuanTri`; khác chú thích return Python.
- **Mã thành công cấu hình:** `200`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `[Depends(yeu_cau_vai_tro('quan_tri'))]`; `Depends(lay_phien_csdl)`
- **Chú thích trả về:** `NguoiDung`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `ma_khach_hang` | `int` | `Path(gt=0, le=2147483647)` | Từ phần biến trong URL, theo khai báo `Path(gt=0, le=2147483647)`. |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Frontend có các chỗ gọi cùng nhóm URL: `app/static/js/quan_tri_tai_khoan.js:204`. Đây là chỉ mục theo tiền tố chuỗi; không khẳng định mọi dòng gọi đúng endpoint con này. Đối chiếu chuỗi URL và phuong_thuc.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.NguoiDung`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 178 | `404` | `'Không tìm thấy khách hàng'` |
| 181 | `503` | `'Không thể đọc thông tin khách hàng'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/admin.py, dòng 167–181:**

```python
@router.get("/khach-hang/{ma_khach_hang}", response_model=ThongTinTaiKhoanQuanTri)
def doc_chi_tiet_khach_hang(
    ma_khach_hang: int = Path(gt=0, le=2147483647),
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> NguoiDung:
    try:
        khach_hang = phien_csdl.scalar(select(NguoiDung).where(
            NguoiDung.ma_nguoi_dung == ma_khach_hang,
            NguoiDung.vai_tro == "khach_hang",
        ))
        if khach_hang is None:
            raise HTTPException(404, "Không tìm thấy khách hàng")
        return khach_hang
    except SQLAlchemyError as loi:
        raise HTTPException(503, "Không thể đọc thông tin khách hàng") from loi
```

- Dòng 172: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 173: Tính vế phải rồi gán cho `khach_hang`: `phien_csdl.scalar(select(NguoiDung).where(NguoiDung.ma_nguoi_dung == ma_khach_hang, NguoiDung.vai_tro == 'khach_hang'))`. 
- Dòng 177: Kiểm điều kiện `khach_hang is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 178: Ném `HTTPException(404, 'Không tìm thấy khách hàng')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 179: Kết thúc nhánh hiện tại và trả `khach_hang`. 
- Dòng 180: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 181: Ném `HTTPException(503, 'Không thể đọc thông tin khách hàng')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 177 `khach_hang is None`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 179 trả `khach_hang`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [lay_phien_csdl](02_DATABASE.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 182–183: chỉ là khoảng trống phân tách trình bày.

### Hàm `doc_chi_tiet_nhan_vien` — dòng 184–198

**Nhiệm vụ theo source:** Hàm phụ thực hiện các bước theo phần thân bên dưới; tên `doc_chi_tiet_nhan_vien` không tự tạo endpoint.

- **HTTP:** `GET /admin/nhan-vien/{ma_nhan_vien}`. Decorator từ dòng 184.
- **Response Schema:** `ThongTinTaiKhoanQuanTri`; khác chú thích return Python.
- **Mã thành công cấu hình:** `200`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `[Depends(yeu_cau_vai_tro('quan_tri'))]`; `Depends(lay_phien_csdl)`
- **Chú thích trả về:** `NguoiDung`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `ma_nhan_vien` | `int` | `Path(gt=0, le=2147483647)` | Từ phần biến trong URL, theo khai báo `Path(gt=0, le=2147483647)`. |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Frontend có các chỗ gọi cùng nhóm URL: `app/static/js/quan_tri_tai_khoan.js:204`. Đây là chỉ mục theo tiền tố chuỗi; không khẳng định mọi dòng gọi đúng endpoint con này. Đối chiếu chuỗi URL và phuong_thuc.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.NguoiDung`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 195 | `404` | `'Không tìm thấy nhân viên'` |
| 198 | `503` | `'Không thể đọc thông tin nhân viên'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/admin.py, dòng 184–198:**

```python
@router.get("/nhan-vien/{ma_nhan_vien}", response_model=ThongTinTaiKhoanQuanTri)
def doc_chi_tiet_nhan_vien(
    ma_nhan_vien: int = Path(gt=0, le=2147483647),
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> NguoiDung:
    try:
        nhan_vien = phien_csdl.scalar(select(NguoiDung).where(
            NguoiDung.ma_nguoi_dung == ma_nhan_vien,
            NguoiDung.vai_tro == "nhan_vien",
        ))
        if nhan_vien is None:
            raise HTTPException(404, "Không tìm thấy nhân viên")
        return nhan_vien
    except SQLAlchemyError as loi:
        raise HTTPException(503, "Không thể đọc thông tin nhân viên") from loi
```

- Dòng 189: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 190: Tính vế phải rồi gán cho `nhan_vien`: `phien_csdl.scalar(select(NguoiDung).where(NguoiDung.ma_nguoi_dung == ma_nhan_vien, NguoiDung.vai_tro == 'nhan_vien'))`. 
- Dòng 194: Kiểm điều kiện `nhan_vien is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 195: Ném `HTTPException(404, 'Không tìm thấy nhân viên')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 196: Kết thúc nhánh hiện tại và trả `nhan_vien`. 
- Dòng 197: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 198: Ném `HTTPException(503, 'Không thể đọc thông tin nhân viên')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 194 `nhan_vien is None`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 196 trả `nhan_vien`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [lay_phien_csdl](02_DATABASE.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 199–200: chỉ là khoảng trống phân tách trình bày.

### Hàm `cap_nhat_trang_thai_khach_hang` — dòng 201–229

**Nhiệm vụ theo source:** Hàm phụ thực hiện các bước theo phần thân bên dưới; tên `cap_nhat_trang_thai_khach_hang` không tự tạo endpoint.

- **HTTP:** `PATCH /admin/khach-hang/{ma_khach_hang}/trang-thai`. Decorator từ dòng 201.
- **Response Schema:** `ThongTinTaiKhoanQuanTri`; khác chú thích return Python.
- **Mã thành công cấu hình:** `200`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `[Depends(yeu_cau_vai_tro('quan_tri'))]`; `Depends(lay_phien_csdl)`
- Lỗi dữ liệu yêu cầu có thể422 qua FastAPI/Pydantic; lỗi thiếu JWT401 hoặc sai vai trò403 đến từ dependency tương ứng, không cần lặp trong thân endpoint.
- **Chú thích trả về:** `ThongTinTaiKhoanQuanTri`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `du_lieu` | `CapNhatTrangThaiKhachHang` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu body theo Schema này; ràng buộc từng trường xem liên kết Schema. |
| `ma_khach_hang` | `int` | `Path(gt=0, le=2147483647)` | Từ phần biến trong URL, theo khai báo `Path(gt=0, le=2147483647)`. |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Frontend có các chỗ gọi cùng nhóm URL: `app/static/js/quan_tri_tai_khoan.js:204`. Đây là chỉ mục theo tiền tố chuỗi; không khẳng định mọi dòng gọi đúng endpoint con này. Đối chiếu chuỗi URL và phuong_thuc.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.NguoiDung`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** dòng 219 `phien_csdl.flush()`; dòng 220 `phien_csdl.refresh(khach_hang)`; dòng 222 `phien_csdl.commit()`; dòng 225 `phien_csdl.rollback()`; dòng 228 `phien_csdl.rollback()`

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 215 | `404` | `'Không tìm thấy khách hàng'` |
| 229 | `503` | `'Không thể cập nhật trạng thái khách hàng'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/admin.py, dòng 201–218:**

```python
@router.patch("/khach-hang/{ma_khach_hang}/trang-thai", response_model=ThongTinTaiKhoanQuanTri)
def cap_nhat_trang_thai_khach_hang(
    du_lieu: CapNhatTrangThaiKhachHang,
    ma_khach_hang: int = Path(gt=0, le=2147483647),
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinTaiKhoanQuanTri:
    # Khóa/mở chỉ tác động khách hàng, không thể dùng mã quản trị hoặc nhân viên.
    cau_lenh = select(NguoiDung).where(
        NguoiDung.ma_nguoi_dung == ma_khach_hang,
        NguoiDung.vai_tro == "khach_hang",
    ).with_hint(NguoiDung.__table__, "WITH (UPDLOCK, HOLDLOCK)", dialect_name="mssql")
    try:
        khach_hang = phien_csdl.scalar(cau_lenh)
        if khach_hang is None:
            raise HTTPException(404, "Không tìm thấy khách hàng")
        if khach_hang.trang_thai != du_lieu.trang_thai:
            khach_hang.trang_thai = du_lieu.trang_thai
            khach_hang.ngay_cap_nhat = func.sysdatetime()
```

- Dòng 208: Tính vế phải rồi gán cho `cau_lenh`: `select(NguoiDung).where(NguoiDung.ma_nguoi_dung == ma_khach_hang, NguoiDung.vai_tro == 'khach_hang').with_hint(NguoiDung.__table__, 'WITH (UPDLOCK, HOLDLOCK)', dialect_name='mssql')`. 
  - `select(NguoiDung).where(NguoiDung.ma_nguoi_dung == ma_khach_hang, NguoiDung.vai_tro == 'khach_hang').with_hint`: Gắn gợi ý SQL Server: HOLDLOCK giữ khóa đọc theo phạm vi giao dịch; UPDLOCK khóa cập nhật; ROWLOCK yêu cầu ưu tiên khóa dòng, vẫn có thể nâng cấp khóa.
- Dòng 212: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 213: Tính vế phải rồi gán cho `khach_hang`: `phien_csdl.scalar(cau_lenh)`. 
- Dòng 214: Kiểm điều kiện `khach_hang is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 215: Ném `HTTPException(404, 'Không tìm thấy khách hàng')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 216: Kiểm điều kiện `khach_hang.trang_thai != du_lieu.trang_thai`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 217: Tính vế phải rồi gán cho `khach_hang.trang_thai`: `du_lieu.trang_thai`. 
- Dòng 218: Tính vế phải rồi gán cho `khach_hang.ngay_cap_nhat`: `func.sysdatetime()`. 

**app/api/admin.py, dòng 219–229:**

```python
            phien_csdl.flush()
            phien_csdl.refresh(khach_hang)
        ket_qua = ThongTinTaiKhoanQuanTri.model_validate(khach_hang)
        phien_csdl.commit()
        return ket_qua
    except HTTPException:
        phien_csdl.rollback()
        raise
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(503, "Không thể cập nhật trạng thái khách hàng") from loi
```

- Dòng 219: Thực hiện `phien_csdl.flush()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.flush`: Đẩy thay đổi đang chờ xuống DB trong transaction, lấy ID/default khi cần; chưa xác nhận vĩnh viễn như commit.
- Dòng 220: Thực hiện `phien_csdl.refresh(khach_hang)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 221: Tính vế phải rồi gán cho `ket_qua`: `ThongTinTaiKhoanQuanTri.model_validate(khach_hang)`. 
  - `ThongTinTaiKhoanQuanTri.model_validate`: Kiểm/tạo đối tượng Pydantic từ dữ liệu hoặc thuộc tính ORM khi from_attributes được bật; không tự ghi DB.
- Dòng 222: Thực hiện `phien_csdl.commit()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 223: Kết thúc nhánh hiện tại và trả `ket_qua`. 
- Dòng 224: Bắt `HTTPException`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 225: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 226: Ném `lại ngoại lệ đang xử lý`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 227: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 228: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 229: Ném `HTTPException(503, 'Không thể cập nhật trạng thái khách hàng')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 214 `khach_hang is None`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Có lệnh commit tại thân; phải chỉ đúng nhánh và đối chiếu rollback trong phần lỗi. Commit thành công trước lỗi về sau không bị rollback ngược lại.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 223 trả `ket_qua`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [lay_phien_csdl](02_DATABASE.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 230–231: chỉ là khoảng trống phân tách trình bày.

### Hàm `cap_nhat_trang_thai_nhan_vien` — dòng 232–263

**Nhiệm vụ theo source:** Khoa hoac mo khoa tai khoan nhan vien.

- **HTTP:** `PATCH /admin/nhan-vien/{ma_nhan_vien}/trang-thai`. Decorator từ dòng 232.
- **Response Schema:** `ThongTinNguoiDung`; khác chú thích return Python.
- **Mã thành công cấu hình:** `200`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `[Depends(yeu_cau_vai_tro('quan_tri'))]`; `Depends(lay_phien_csdl)`
- Lỗi dữ liệu yêu cầu có thể422 qua FastAPI/Pydantic; lỗi thiếu JWT401 hoặc sai vai trò403 đến từ dependency tương ứng, không cần lặp trong thân endpoint.
- **Chú thích trả về:** `ThongTinNguoiDung`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `ma_nhan_vien` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Tham số đường dẫn URL, FastAPI chuyển/kiểm kiểu theo annotation. |
| `du_lieu` | `CapNhatTrangThaiNhanVien` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu body theo Schema này; ràng buộc từng trường xem liên kết Schema. |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Frontend có các chỗ gọi cùng nhóm URL: `app/static/js/quan_tri_tai_khoan.js:204`. Đây là chỉ mục theo tiền tố chuỗi; không khẳng định mọi dòng gọi đúng endpoint con này. Đối chiếu chuỗi URL và phuong_thuc.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.NguoiDung`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** dòng 256 `phien_csdl.commit()`; dòng 258 `phien_csdl.rollback()`

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 253 | `404` | `'Không tìm thấy nhân viên'` |
| 259 | `503` | `'Không thể cập nhật trạng thái nhân viên'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/admin.py, dòng 232–249:**

```python
@router.patch("/nhan-vien/{ma_nhan_vien}/trang-thai", response_model=ThongTinNguoiDung)
def cap_nhat_trang_thai_nhan_vien(
    ma_nhan_vien: int,
    du_lieu: CapNhatTrangThaiNhanVien,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinNguoiDung:
    """Khoa hoac mo khoa tai khoan nhan vien."""
    dieu_kien = (
        NguoiDung.ma_nguoi_dung == ma_nhan_vien,
        NguoiDung.vai_tro == "nhan_vien",
    )
    cau_lenh = (
        update(NguoiDung)
        .where(*dieu_kien)
        .values(trang_thai=du_lieu.trang_thai, ngay_cap_nhat=func.sysdatetime())
        .execution_options(synchronize_session=False)
    )
    try:
```

- Dòng 238: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 239: Tính vế phải rồi gán cho `dieu_kien`: `(NguoiDung.ma_nguoi_dung == ma_nhan_vien, NguoiDung.vai_tro == 'nhan_vien')`. Tạo cấu trúc dữ liệu trong bộ nhớ; chưa ghi DB. 
- Dòng 243: Tính vế phải rồi gán cho `cau_lenh`: `update(NguoiDung).where(*dieu_kien).values(trang_thai=du_lieu.trang_thai, ngay_cap_nhat=func.sysdatetime()).execution_options(synchronize_session=False)`. 
  - `update(NguoiDung).where(*dieu_kien).values(trang_thai=du_lieu.trang_thai, ngay_cap_nhat=func.sysdatetime()).execution_options`: Ở synchronize_session=False, không đồng bộ tự động mọi đối tượng ORM đã nằm trong Session; không tắt ràng buộc DB và không bỏ commit.
- Dòng 249: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.

**app/api/admin.py, dòng 250–263:**

```python
        ket_qua_cap_nhat = phien_csdl.execute(cau_lenh)
        nhan_vien = phien_csdl.scalar(select(NguoiDung).where(*dieu_kien))
        if ket_qua_cap_nhat.rowcount == 0 or nhan_vien is None:
            raise HTTPException(status_code=404, detail="Không tìm thấy nhân viên")

        thong_tin = ThongTinNguoiDung.model_validate(nhan_vien)
        phien_csdl.commit()
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=503, detail="Không thể cập nhật trạng thái nhân viên"
        ) from loi

    return thong_tin
```

- Dòng 250: Tính vế phải rồi gán cho `ket_qua_cap_nhat`: `phien_csdl.execute(cau_lenh)`. 
- Dòng 251: Tính vế phải rồi gán cho `nhan_vien`: `phien_csdl.scalar(select(NguoiDung).where(*dieu_kien))`. 
- Dòng 252: Kiểm điều kiện `ket_qua_cap_nhat.rowcount == 0 or nhan_vien is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 253: Ném `HTTPException(status_code=404, detail='Không tìm thấy nhân viên')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 255: Tính vế phải rồi gán cho `thong_tin`: `ThongTinNguoiDung.model_validate(nhan_vien)`. 
- Dòng 256: Thực hiện `phien_csdl.commit()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 257: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 258: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 259: Ném `HTTPException(status_code=503, detail='Không thể cập nhật trạng thái nhân viên')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 263: Kết thúc nhánh hiện tại và trả `thong_tin`. 


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 252 `ket_qua_cap_nhat.rowcount == 0 or nhan_vien is None`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Có lệnh commit tại thân; phải chỉ đúng nhánh và đối chiếu rollback trong phần lỗi. Commit thành công trước lỗi về sau không bị rollback ngược lại.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 263 trả `thong_tin`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [lay_phien_csdl](02_DATABASE.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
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

**Đầu vào/tình huống:** Dùng mã một tài khoản quan_tri cho endpoint khóa khách hàng.

**Kết quả theo nhánh source:** where có điều kiện vai_tro khach_hang nên không khớp, trả404; không khóa Admin qua chức năng này.

**Điểm cần giải thích:** Tạo nhân viên luôn gán nhan_vien, response không mật khẩu/hash.

Các mã/giá/lượng ví dụ chỉ minh họa khi có ghi giả định, không phải dữ liệu thật vừa đọc. Không có request được gửi trong lượt viết bài.

## Năm câu vấn đáp cuối file

1. Chỉ vào `tao_nhan_vien`: nhiệm vụ và nơi được gọi/import là gì? Nếu file không có hàm, vì sao cần nhận diện đúng điều đó?
2. Chọn một tham số/trường/biến trong đoạn source trên: dữ liệu đến từ đâu, kiểu gì, mặc định hay bắt buộc?
3. Chỉ một điều kiện/validator/constraint trong file: nó chặn điều gì, bỏ đi ảnh hưởng cụ thể thế nào? Nếu file không có, trách nhiệm đó nằm ở file nào liên quan?
4. File này có trực tiếp truy vấn/commit DB hoặc ghi file không? Chỉ đúng dòng; phân biệt khai báo Model/Schema và tác động thực tế.
5. Lần theo một lời gọi sang bài đích: đầu ra được bên gọi sử dụng ra sao, lỗi lan về đâu? Với gói trống, giải thích vì sao không có response nghiệp vụ.

## Tự kiểm trước khi bảo vệ

Đọc lại bảng tham số/thuộc tính và hỏi đáp ngay sau từng hàm/lớp. Không học thuộc tên rồi bỏ qua nhánh; cần chỉ được dòng điều kiện, return và nơi chốt giao dịch cụ thể.

Tài liệu phân tích tĩnh từ source; không xác nhận đã chạy API, xử lý ảnh, kiểm DB hoặc tình huống đồng thời. Không đọc .env hoặc đưa token/hash người thật vào bài. Chưa có bằng chứng runtime không được nói là đã kiểm thử thành công.
