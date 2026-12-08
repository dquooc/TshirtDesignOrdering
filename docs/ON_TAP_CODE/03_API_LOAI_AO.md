# 03 — Đọc trực tiếp app/api/loai_ao.py

Ngày đối chiếu: **09/12/2026** — Asia/Saigon. Source [app/api/loai_ao.py](../../app/api/loai_ao.py), **197 dòng**. [Lộ trình](00_LO_TRINH.md).

## Nhiệm vụ và điều cần hiểu

CRUD cơ bản, trạng thái và danh sách công khai/quản trị.

- CRUD nghĩa là tạo/đọc/sửa/xóa, nhưng file thực tế chỉ có GET/POST/PATCH; không được bịa DELETE loại áo. Ẩn/hiện dùng PATCH trạng thái.
- GET công khai lọc TrangThai=1; GET /quan-tri/danh-sach có quyền quan_tri và đọc cả mục ẩn. Không thay bộ lọc công khai bằng danh sách quản trị.
- model_dump(exclude_unset=True) phân biệt không gửi trường với gửi null. update(...).values(**du_lieu_cap_nhat) bung từ điển thành các giá trị cột.
- Mã SQL2601/2627 nhận diện trùng unique. Kiểm trùng trước không thay ràng buộc database. Các nhánh HTTPException không được mọi hàm bắt rollback riêng; đọc đúng except tại từng hàm, Session sẽ đóng ở dependency.

Code trích nguyên văn theo từng khoảng dòng, tối đa 18 dòng mỗi khối. Một khối có thể là đoạn giữa hàm/câu lệnh nhiều dòng, không phải chương trình độc lập để copy chạy. Các đoạn lặp dùng cùng mục cú pháp; không bỏ qua nhánh có nghiệp vụ riêng. Số dòng là mốc source lúc xuất.

## Import và liên kết file

| Dòng | Import | Vai trò | Liên kết bài đích |
| --- | --- | --- | --- |
| 3 | `from collections.abc import Sequence` | Import `Sequence`. Sequence: chú thích một dãy có thứ tự; không phải câu truy vấn. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 5 | `from fastapi import APIRouter, Depends, HTTPException, status` | Import `APIRouter, Depends, HTTPException, status`. FastAPI: nhận HTTP, khai báo tham số, dependency, quyền và phản hồi; từng tên được giải thích bên dưới khi xuất hiện. APIRouter: Nhóm đường dẫn API; prefix ghép với đường dẫn của decorator. Depends: FastAPI gọi thành phần phụ thuộc để lấy dữ liệu/kiểm quyền, thay vì khách tự gửi đối tượng này. HTTPException: Dừng luồng bằng lỗi HTTP với status_code/detail; không tự rollback. status: Các hằng số mã HTTP, như HTTP_409_CONFLICT =409. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 6 | `from sqlalchemy import select, update` | Import `select, update`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. select: Tạo truy vấn đọc; where/join/order_by bổ sung điều kiện. update: Tạo câu cập nhật; cần where để giới hạn bản ghi và commit để xác nhận. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 7 | `from sqlalchemy.exc import IntegrityError, SQLAlchemyError` | Import `IntegrityError, SQLAlchemyError`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. IntegrityError: Lỗi vi phạm ràng buộc DB; có thể là trùng unique hoặc khóa ngoại. SQLAlchemyError: Lớp lỗi chung của SQLAlchemy; xử lý503 theo code, không phải mọi lỗi Python. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 8 | `from sqlalchemy.orm import Session` | Import `Session`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. Session: Phiên SQLAlchemy được truyền xuyên luồng; đóng sau request, không mở phiên khác cho từng bước. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 10 | `from app.core.phan_quyen import yeu_cau_vai_tro` | Lấy `yeu_cau_vai_tro` từ module dự án `app.core.phan_quyen`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [yeu_cau_vai_tro](05_PHAN_QUYEN.md) |
| 11 | `from app.db.database import lay_phien_csdl` | Lấy `lay_phien_csdl` từ module dự án `app.db.database`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [lay_phien_csdl](02_DATABASE.md) |
| 12 | `from app.models import LoaiAo` | Lấy `LoaiAo` từ module dự án `app.models`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [LoaiAo](34_MODELS_SAN_PHAM.md) |
| 13 | `from app.schemas.loai_ao import CapNhatLoaiAo, CapNhatTrangThaiLoaiAo, TaoLoaiAo, ThongTinLoaiAo` | Lấy `CapNhatLoaiAo, CapNhatTrangThaiLoaiAo, TaoLoaiAo, ThongTinLoaiAo` từ module dự án `app.schemas.loai_ao`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [CapNhatLoaiAo](42_SCHEMAS_LOAI_AO.md), [CapNhatTrangThaiLoaiAo](42_SCHEMAS_LOAI_AO.md), [TaoLoaiAo](42_SCHEMAS_LOAI_AO.md), [ThongTinLoaiAo](42_SCHEMAS_LOAI_AO.md) |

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

**app/api/loai_ao.py, dòng 1–1:**

```python
"""API cho danh muc loai ao."""
```

- Dòng 1: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.

Dòng 2–2: chỉ là khoảng trống phân tách trình bày.

**app/api/loai_ao.py, dòng 3–3:**

```python
from collections.abc import Sequence
```

- Dòng 3: Import `Sequence`. Sequence: chú thích một dãy có thứ tự; không phải câu truy vấn.

Dòng 4–4: chỉ là khoảng trống phân tách trình bày.

**app/api/loai_ao.py, dòng 5–5:**

```python
from fastapi import APIRouter, Depends, HTTPException, status
```

- Dòng 5: Import `APIRouter, Depends, HTTPException, status`. FastAPI: nhận HTTP, khai báo tham số, dependency, quyền và phản hồi; từng tên được giải thích bên dưới khi xuất hiện. APIRouter: Nhóm đường dẫn API; prefix ghép với đường dẫn của decorator. Depends: FastAPI gọi thành phần phụ thuộc để lấy dữ liệu/kiểm quyền, thay vì khách tự gửi đối tượng này. HTTPException: Dừng luồng bằng lỗi HTTP với status_code/detail; không tự rollback. status: Các hằng số mã HTTP, như HTTP_409_CONFLICT =409.

**app/api/loai_ao.py, dòng 6–6:**

```python
from sqlalchemy import select, update
```

- Dòng 6: Import `select, update`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. select: Tạo truy vấn đọc; where/join/order_by bổ sung điều kiện. update: Tạo câu cập nhật; cần where để giới hạn bản ghi và commit để xác nhận.

**app/api/loai_ao.py, dòng 7–7:**

```python
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
```

- Dòng 7: Import `IntegrityError, SQLAlchemyError`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. IntegrityError: Lỗi vi phạm ràng buộc DB; có thể là trùng unique hoặc khóa ngoại. SQLAlchemyError: Lớp lỗi chung của SQLAlchemy; xử lý503 theo code, không phải mọi lỗi Python.

**app/api/loai_ao.py, dòng 8–8:**

```python
from sqlalchemy.orm import Session
```

- Dòng 8: Import `Session`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. Session: Phiên SQLAlchemy được truyền xuyên luồng; đóng sau request, không mở phiên khác cho từng bước.

Dòng 9–9: chỉ là khoảng trống phân tách trình bày.

**app/api/loai_ao.py, dòng 10–10:**

```python
from app.core.phan_quyen import yeu_cau_vai_tro
```

- Dòng 10: Lấy `yeu_cau_vai_tro` từ module dự án `app.core.phan_quyen`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/api/loai_ao.py, dòng 11–11:**

```python
from app.db.database import lay_phien_csdl
```

- Dòng 11: Lấy `lay_phien_csdl` từ module dự án `app.db.database`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/api/loai_ao.py, dòng 12–12:**

```python
from app.models import LoaiAo
```

- Dòng 12: Lấy `LoaiAo` từ module dự án `app.models`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/api/loai_ao.py, dòng 13–18:**

```python
from app.schemas.loai_ao import (
    CapNhatLoaiAo,
    CapNhatTrangThaiLoaiAo,
    TaoLoaiAo,
    ThongTinLoaiAo,
)
```

- Dòng 13: Lấy `CapNhatLoaiAo, CapNhatTrangThaiLoaiAo, TaoLoaiAo, ThongTinLoaiAo` từ module dự án `app.schemas.loai_ao`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

Dòng 19–20: chỉ là khoảng trống phân tách trình bày.

**app/api/loai_ao.py, dòng 21–21:**

```python
router = APIRouter(prefix="/loai-ao", tags=["loai-ao"])
```

- Dòng 21: Tính vế phải rồi gán cho `router`: `APIRouter(prefix='/loai-ao', tags=['loai-ao'])`. 

Dòng 22–23: chỉ là khoảng trống phân tách trình bày.

### Hàm `lay_danh_sach_loai_ao` — dòng 24–40

**Nhiệm vụ theo source:** Lay cac loai ao dang hoat dong theo ma tang dan.

- **HTTP:** `GET /loai-ao`. Decorator từ dòng 24.
- **Response Schema:** `list[ThongTinLoaiAo]`; khác chú thích return Python.
- **Mã thành công cấu hình:** `200`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `Depends(lay_phien_csdl)`
- Không thấy dependency vai trò/người dùng tại khai báo này; không tự gán nhãn chỉ Admin vì tên hàm. Nếu có kiểm khác phải chỉ đúng dòng trong thân.
- **Chú thích trả về:** `Sequence[LoaiAo]`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Frontend có các chỗ gọi cùng nhóm URL: `app/static/js/dang_ao.js:30`, `app/static/js/khach_hang.js:118`, `app/static/js/thiet_ke_nen_tang.js:498`. Đây là chỉ mục theo tiền tố chuỗi; không khẳng định mọi dòng gọi đúng endpoint con này. Đối chiếu chuỗi URL và phuong_thuc.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.LoaiAo`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 37 | `503 (status.HTTP_503_SERVICE_UNAVAILABLE)` | `'Không thể đọc danh sách loại áo'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/loai_ao.py, dòng 24–40:**

```python
@router.get("", response_model=list[ThongTinLoaiAo])
def lay_danh_sach_loai_ao(
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> Sequence[LoaiAo]:
    """Lay cac loai ao dang hoat dong theo ma tang dan."""
    cau_lenh = (
        select(LoaiAo)
        .where(LoaiAo.trang_thai == 1)
        .order_by(LoaiAo.ma_loai_ao.asc())
    )
    try:
        return phien_csdl.execute(cau_lenh).scalars().all()
    except SQLAlchemyError as loi:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể đọc danh sách loại áo",
        ) from loi
```

- Dòng 28: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 29: Tính vế phải rồi gán cho `cau_lenh`: `select(LoaiAo).where(LoaiAo.trang_thai == 1).order_by(LoaiAo.ma_loai_ao.asc())`. 
  - `select(LoaiAo).where(LoaiAo.trang_thai == 1).order_by`: Sắp xếp ổn định theo cột, asc tăng/desc giảm; đặc biệt quan trọng khi chọn giỏ mới nhất hoặc thứ tự khóa.
  - `select(LoaiAo).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
- Dòng 34: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 35: Kết thúc nhánh hiện tại và trả `phien_csdl.execute(cau_lenh).scalars().all()`. 
  - `phien_csdl.execute(cau_lenh).scalars().all`: Thu hết các phần tử kết quả. Danh sách rỗng hợp lệ; không đồng nghĩa404 nếu code không chủ động báo.
  - `phien_csdl.execute(cau_lenh).scalars`: Lấy chuỗi phần tử cột/đối tượng đầu thay vì tuple hàng; Session.scalars thực hiện câu SQL, Result.scalars chuyển cách đọc kết quả.
  - `phien_csdl.execute`: Thực hiện câu SQLAlchemy trong Session; kết quả có thể là các hàng, cần scalars/mappings theo cách lấy dữ liệu.
- Dòng 36: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 37: Ném `HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail='Không thể đọc danh sách loại áo')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 35 trả `phien_csdl.execute(cau_lenh).scalars().all()`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [lay_phien_csdl](02_DATABASE.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 41–42: chỉ là khoảng trống phân tách trình bày.

### Hàm `lay_tat_ca_loai_ao_cho_quan_tri` — dòng 43–60

**Nhiệm vụ theo source:** Đọc toàn bộ loại áo, gồm cả mục đã ẩn, chỉ dành cho quản trị.

- **HTTP:** `GET /loai-ao/quan-tri/danh-sach`. Decorator từ dòng 43.
- **Response Schema:** `list[ThongTinLoaiAo]`; khác chú thích return Python.
- **Mã thành công cấu hình:** `200`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `[Depends(yeu_cau_vai_tro('quan_tri'))]`; `Depends(lay_phien_csdl)`
- **Chú thích trả về:** `Sequence[LoaiAo]`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [yeu_cau_vai_tro](05_PHAN_QUYEN.md) — source dòng 9; xem thân hàm đó để theo tiếp tác động.
- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Frontend có các chỗ gọi cùng nhóm URL: `app/static/js/dang_ao.js:30`, `app/static/js/khach_hang.js:118`, `app/static/js/thiet_ke_nen_tang.js:498`. Đây là chỉ mục theo tiền tố chuỗi; không khẳng định mọi dòng gọi đúng endpoint con này. Đối chiếu chuỗi URL và phuong_thuc.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.LoaiAo`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 57 | `503 (status.HTTP_503_SERVICE_UNAVAILABLE)` | `'Không thể đọc toàn bộ danh sách loại áo'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/loai_ao.py, dòng 43–60:**

```python
@router.get(
    "/quan-tri/danh-sach",
    response_model=list[ThongTinLoaiAo],
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def lay_tat_ca_loai_ao_cho_quan_tri(
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> Sequence[LoaiAo]:
    """Đọc toàn bộ loại áo, gồm cả mục đã ẩn, chỉ dành cho quản trị."""
    try:
        return phien_csdl.execute(
            select(LoaiAo).order_by(LoaiAo.ma_loai_ao.asc())
        ).scalars().all()
    except SQLAlchemyError as loi:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể đọc toàn bộ danh sách loại áo",
        ) from loi
```

- Dòng 51: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 52: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 53: Kết thúc nhánh hiện tại và trả `phien_csdl.execute(select(LoaiAo).order_by(LoaiAo.ma_loai_ao.asc())).scalars().all()`. 
  - `phien_csdl.execute(select(LoaiAo).order_by(LoaiAo.ma_loai_ao.asc())).scalars().all`: Thu hết các phần tử kết quả. Danh sách rỗng hợp lệ; không đồng nghĩa404 nếu code không chủ động báo.
  - `phien_csdl.execute(select(LoaiAo).order_by(LoaiAo.ma_loai_ao.asc())).scalars`: Lấy chuỗi phần tử cột/đối tượng đầu thay vì tuple hàng; Session.scalars thực hiện câu SQL, Result.scalars chuyển cách đọc kết quả.
  - `select(LoaiAo).order_by`: Sắp xếp ổn định theo cột, asc tăng/desc giảm; đặc biệt quan trọng khi chọn giỏ mới nhất hoặc thứ tự khóa.
- Dòng 56: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 57: Ném `HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail='Không thể đọc toàn bộ danh sách loại áo')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 53 trả `phien_csdl.execute(select(LoaiAo).order_by(LoaiAo.ma_loai_ao.asc())).scalars().all()`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [yeu_cau_vai_tro](05_PHAN_QUYEN.md), [lay_phien_csdl](02_DATABASE.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 61–62: chỉ là khoảng trống phân tách trình bày.

### Hàm `tao_loai_ao` — dòng 63–110

**Nhiệm vụ theo source:** Tao loai ao va de SQL Server gan cac gia tri mac dinh.

- **HTTP:** `POST /loai-ao`. Decorator từ dòng 63.
- **Response Schema:** `ThongTinLoaiAo`; khác chú thích return Python.
- **Mã thành công cấu hình:** `status.HTTP_201_CREATED`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `[Depends(yeu_cau_vai_tro('quan_tri'))]`; `Depends(lay_phien_csdl)`
- Lỗi dữ liệu yêu cầu có thể422 qua FastAPI/Pydantic; lỗi thiếu JWT401 hoặc sai vai trò403 đến từ dependency tương ứng, không cần lặp trong thân endpoint.
- **Chú thích trả về:** `LoaiAo`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `du_lieu` | `TaoLoaiAo` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu body theo Schema này; ràng buộc từng trường xem liên kết Schema. |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [yeu_cau_vai_tro](05_PHAN_QUYEN.md) — source dòng 9; xem thân hàm đó để theo tiếp tác động.
- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.
- [LoaiAo](34_MODELS_SAN_PHAM.md) — source dòng 8; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Frontend có các chỗ gọi cùng nhóm URL: `app/static/js/dang_ao.js:30`, `app/static/js/khach_hang.js:118`, `app/static/js/thiet_ke_nen_tang.js:498`. Đây là chỉ mục theo tiền tố chuỗi; không khẳng định mọi dòng gọi đúng endpoint con này. Đối chiếu chuỗi URL và phuong_thuc.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.LoaiAo`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** dòng 89 `phien_csdl.add(loai_ao)`; dòng 90 `phien_csdl.commit()`; dòng 91 `phien_csdl.refresh(loai_ao)`; dòng 93 `phien_csdl.rollback()`; dòng 104 `phien_csdl.rollback()`

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 80 | `409 (status.HTTP_409_CONFLICT)` | `thong_bao_trung_ten` |
| 96 | `409 (status.HTTP_409_CONFLICT)` | `thong_bao_trung_ten` |
| 99 | `503 (status.HTTP_503_SERVICE_UNAVAILABLE)` | `'Không thể lưu loại áo'` |
| 105 | `503 (status.HTTP_503_SERVICE_UNAVAILABLE)` | `'Không thể lưu loại áo'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/loai_ao.py, dòng 63–80:**

```python
@router.post(
    "",
    response_model=ThongTinLoaiAo,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def tao_loai_ao(
    du_lieu: TaoLoaiAo,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> LoaiAo:
    """Tao loai ao va de SQL Server gan cac gia tri mac dinh."""
    thong_bao_trung_ten = "Tên loại áo đã tồn tại"
    try:
        ma_da_ton_tai = phien_csdl.scalar(
            select(LoaiAo.ma_loai_ao).where(LoaiAo.ten_loai_ao == du_lieu.ten_loai_ao)
        )
        if ma_da_ton_tai is not None:
            raise HTTPException(
```

- Dòng 73: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 74: Tính vế phải rồi gán cho `thong_bao_trung_ten`: `'Tên loại áo đã tồn tại'`. 
- Dòng 75: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 76: Tính vế phải rồi gán cho `ma_da_ton_tai`: `phien_csdl.scalar(select(LoaiAo.ma_loai_ao).where(LoaiAo.ten_loai_ao == du_lieu.ten_loai_ao))`. 
  - `phien_csdl.scalar`: Với Session.scalar: thực hiện câu và lấy giá trị đầu của hàng đầu hoặc None. Khi func.scalar_subquery/biểu thức khác thì đọc đúng ngữ cảnh, không tự coi là chạy Session.
  - `select(LoaiAo.ma_loai_ao).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
- Dòng 79: Kiểm điều kiện `ma_da_ton_tai is not None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 80: Ném `HTTPException(status_code=status.HTTP_409_CONFLICT, detail=thong_bao_trung_ten)`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.

**app/api/loai_ao.py, dòng 81–98:**

```python
                status_code=status.HTTP_409_CONFLICT, detail=thong_bao_trung_ten
            )

        loai_ao = LoaiAo(
            ten_loai_ao=du_lieu.ten_loai_ao,
            mo_ta=du_lieu.mo_ta,
            hinh_anh=du_lieu.hinh_anh,
        )
        phien_csdl.add(loai_ao)
        phien_csdl.commit()
        phien_csdl.refresh(loai_ao)
    except IntegrityError as loi:
        phien_csdl.rollback()
        # Hai request cung ten co the deu vuot qua buoc kiem tra ban dau.
        if any(f"({ma_loi})" in str(loi.orig) for ma_loi in (2601, 2627)):
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT, detail=thong_bao_trung_ten
            ) from loi
```

- Dòng 84: Tính vế phải rồi gán cho `loai_ao`: `LoaiAo(ten_loai_ao=du_lieu.ten_loai_ao, mo_ta=du_lieu.mo_ta, hinh_anh=du_lieu.hinh_anh)`. 
- Dòng 89: Thực hiện `phien_csdl.add(loai_ao)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.add`: Đưa đối tượng ORM vào Session để theo dõi/chèn khi flush. add tự nó chưa chứng minh bản ghi đã commit.
- Dòng 90: Thực hiện `phien_csdl.commit()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.commit`: Xác nhận transaction và flush thay đổi còn chờ. Nếu lỗi, phải xét nhánh rollback; commit không tự quản lý file trên ổ cứng.
- Dòng 91: Thực hiện `phien_csdl.refresh(loai_ao)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.refresh`: Đọc lại thuộc tính đối tượng từ DB trong phiên hiện tại; thường lấy mã/ngày/default, không phải lệnh lưu.
- Dòng 92: Bắt `IntegrityError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 93: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.rollback`: Hủy thay đổi chưa commit của giao dịch hiện tại và trả Session về trạng thái dùng tiếp được. Không hoàn tác một commit đã thành công.
- Dòng 95: Kiểm điều kiện `any((f'({ma_loi})' in str(loi.orig) for ma_loi in (2601, 2627)))`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 96: Ném `HTTPException(status_code=status.HTTP_409_CONFLICT, detail=thong_bao_trung_ten)`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.

**app/api/loai_ao.py, dòng 99–110:**

```python
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể lưu loại áo",
        ) from loi
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể lưu loại áo",
        ) from loi

    return loai_ao
```

- Dòng 99: Ném `HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail='Không thể lưu loại áo')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 103: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 104: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 105: Ném `HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail='Không thể lưu loại áo')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 110: Kết thúc nhánh hiện tại và trả `loai_ao`. 


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 79 `ma_da_ton_tai is not None`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Có lệnh commit tại thân; phải chỉ đúng nhánh và đối chiếu rollback trong phần lỗi. Commit thành công trước lỗi về sau không bị rollback ngược lại.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 110 trả `loai_ao`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [yeu_cau_vai_tro](05_PHAN_QUYEN.md), [lay_phien_csdl](02_DATABASE.md), [LoaiAo](34_MODELS_SAN_PHAM.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 111–112: chỉ là khoảng trống phân tách trình bày.

### Hàm `cap_nhat_loai_ao` — dòng 113–160

**Nhiệm vụ theo source:** Cap nhat ten, mo ta hoac hinh anh cua loai ao.

- **HTTP:** `PATCH /loai-ao/{ma_loai_ao}`. Decorator từ dòng 113.
- **Response Schema:** `ThongTinLoaiAo`; khác chú thích return Python.
- **Mã thành công cấu hình:** `200`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `[Depends(yeu_cau_vai_tro('quan_tri'))]`; `Depends(lay_phien_csdl)`
- Lỗi dữ liệu yêu cầu có thể422 qua FastAPI/Pydantic; lỗi thiếu JWT401 hoặc sai vai trò403 đến từ dependency tương ứng, không cần lặp trong thân endpoint.
- **Chú thích trả về:** `ThongTinLoaiAo`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `ma_loai_ao` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Tham số đường dẫn URL, FastAPI chuyển/kiểm kiểu theo annotation. |
| `du_lieu` | `CapNhatLoaiAo` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu body theo Schema này; ràng buộc từng trường xem liên kết Schema. |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [yeu_cau_vai_tro](05_PHAN_QUYEN.md) — source dòng 9; xem thân hàm đó để theo tiếp tác động.
- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Frontend có các chỗ gọi cùng nhóm URL: `app/static/js/dang_ao.js:30`, `app/static/js/khach_hang.js:118`, `app/static/js/thiet_ke_nen_tang.js:498`. Đây là chỉ mục theo tiền tố chuỗi; không khẳng định mọi dòng gọi đúng endpoint con này. Đối chiếu chuỗi URL và phuong_thuc.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.LoaiAo`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** dòng 146 `phien_csdl.commit()`; dòng 148 `phien_csdl.rollback()`

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 126 | `422 (status.HTTP_422_UNPROCESSABLE_ENTITY)` | `'Hãy gửi tên, mô tả hoặc hình ảnh để cập nhật'` |
| 141 | `404 (status.HTTP_404_NOT_FOUND)` | `'Không tìm thấy loại áo'` |
| 152 | `409 (status.HTTP_409_CONFLICT)` | `'Tên loại áo đã tồn tại'` |
| 155 | `503 (status.HTTP_503_SERVICE_UNAVAILABLE)` | `'Không thể cập nhật loại áo'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/loai_ao.py, dòng 113–130:**

```python
@router.patch(
    "/{ma_loai_ao}",
    response_model=ThongTinLoaiAo,
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def cap_nhat_loai_ao(
    ma_loai_ao: int,
    du_lieu: CapNhatLoaiAo,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinLoaiAo:
    """Cap nhat ten, mo ta hoac hinh anh cua loai ao."""
    du_lieu_cap_nhat = du_lieu.model_dump(exclude_unset=True)
    if not du_lieu_cap_nhat:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Hãy gửi tên, mô tả hoặc hình ảnh để cập nhật",
        )

```

- Dòng 123: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 124: Tính vế phải rồi gán cho `du_lieu_cap_nhat`: `du_lieu.model_dump(exclude_unset=True)`. 
  - `du_lieu.model_dump`: Chuyển Pydantic sang dict. exclude_unset=True giữ riêng trường thật sự đã gửi, không đồng nhất bỏ trường với gửi null.
- Dòng 125: Kiểm điều kiện `not du_lieu_cap_nhat`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 126: Ném `HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail='Hãy gửi tên, mô tả hoặc hình ảnh để cập nhật')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.

**app/api/loai_ao.py, dòng 131–148:**

```python
    cau_lenh = (
        update(LoaiAo)
        .where(LoaiAo.ma_loai_ao == ma_loai_ao)
        .values(**du_lieu_cap_nhat)
        .execution_options(synchronize_session=False)
    )
    try:
        ket_qua_cap_nhat = phien_csdl.execute(cau_lenh)
        loai_ao = phien_csdl.get(LoaiAo, ma_loai_ao)
        if ket_qua_cap_nhat.rowcount == 0 or loai_ao is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy loại áo"
            )

        thong_tin = ThongTinLoaiAo.model_validate(loai_ao)
        phien_csdl.commit()
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
```

- Dòng 131: Tính vế phải rồi gán cho `cau_lenh`: `update(LoaiAo).where(LoaiAo.ma_loai_ao == ma_loai_ao).values(**du_lieu_cap_nhat).execution_options(synchronize_session=False)`. 
  - `update(LoaiAo).where(LoaiAo.ma_loai_ao == ma_loai_ao).values(**du_lieu_cap_nhat).execution_options`: Ở synchronize_session=False, không đồng bộ tự động mọi đối tượng ORM đã nằm trong Session; không tắt ràng buộc DB và không bỏ commit.
  - `update(LoaiAo).where(LoaiAo.ma_loai_ao == ma_loai_ao).values`: Gán các cột cho UPDATE/INSERT bằng đối số tên hoặc **dict, không phải lọc hàng.
  - `update(LoaiAo).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
- Dòng 137: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 138: Tính vế phải rồi gán cho `ket_qua_cap_nhat`: `phien_csdl.execute(cau_lenh)`. 
- Dòng 139: Tính vế phải rồi gán cho `loai_ao`: `phien_csdl.get(LoaiAo, ma_loai_ao)`. 
  - `phien_csdl.get`: Đọc phần tử: Session.get(Model,id) tìm theo khóa chính; dict.get lấy giá trị hoặc mặc định. Đọc đúng đối tượng đứng trước .get.
- Dòng 140: Kiểm điều kiện `ket_qua_cap_nhat.rowcount == 0 or loai_ao is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 141: Ném `HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Không tìm thấy loại áo')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 145: Tính vế phải rồi gán cho `thong_tin`: `ThongTinLoaiAo.model_validate(loai_ao)`. 
  - `ThongTinLoaiAo.model_validate`: Kiểm/tạo đối tượng Pydantic từ dữ liệu hoặc thuộc tính ORM khi from_attributes được bật; không tự ghi DB.
- Dòng 146: Thực hiện `phien_csdl.commit()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 147: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 148: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.

**app/api/loai_ao.py, dòng 149–160:**

```python
        if isinstance(loi, IntegrityError) and any(
            f"({ma_loi})" in str(loi.orig) for ma_loi in (2601, 2627)
        ):
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT, detail="Tên loại áo đã tồn tại"
            ) from loi
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể cập nhật loại áo",
        ) from loi

    return thong_tin
```

- Dòng 149: Kiểm điều kiện `isinstance(loi, IntegrityError) and any((f'({ma_loi})' in str(loi.orig) for ma_loi in (2601, 2627)))`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 152: Ném `HTTPException(status_code=status.HTTP_409_CONFLICT, detail='Tên loại áo đã tồn tại')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 155: Ném `HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail='Không thể cập nhật loại áo')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 160: Kết thúc nhánh hiện tại và trả `thong_tin`. 


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 125 `not du_lieu_cap_nhat`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Có lệnh commit tại thân; phải chỉ đúng nhánh và đối chiếu rollback trong phần lỗi. Commit thành công trước lỗi về sau không bị rollback ngược lại.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 160 trả `thong_tin`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [yeu_cau_vai_tro](05_PHAN_QUYEN.md), [lay_phien_csdl](02_DATABASE.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 161–162: chỉ là khoảng trống phân tách trình bày.

### Hàm `cap_nhat_trang_thai_loai_ao` — dòng 163–197

**Nhiệm vụ theo source:** An hoac hien loai ao theo ma.

- **HTTP:** `PATCH /loai-ao/{ma_loai_ao}/trang-thai`. Decorator từ dòng 163.
- **Response Schema:** `ThongTinLoaiAo`; khác chú thích return Python.
- **Mã thành công cấu hình:** `200`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `[Depends(yeu_cau_vai_tro('quan_tri'))]`; `Depends(lay_phien_csdl)`
- Lỗi dữ liệu yêu cầu có thể422 qua FastAPI/Pydantic; lỗi thiếu JWT401 hoặc sai vai trò403 đến từ dependency tương ứng, không cần lặp trong thân endpoint.
- **Chú thích trả về:** `ThongTinLoaiAo`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `ma_loai_ao` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Tham số đường dẫn URL, FastAPI chuyển/kiểm kiểu theo annotation. |
| `du_lieu` | `CapNhatTrangThaiLoaiAo` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu body theo Schema này; ràng buộc từng trường xem liên kết Schema. |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [yeu_cau_vai_tro](05_PHAN_QUYEN.md) — source dòng 9; xem thân hàm đó để theo tiếp tác động.
- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Frontend có các chỗ gọi cùng nhóm URL: `app/static/js/dang_ao.js:30`, `app/static/js/khach_hang.js:118`, `app/static/js/thiet_ke_nen_tang.js:498`. Đây là chỉ mục theo tiền tố chuỗi; không khẳng định mọi dòng gọi đúng endpoint con này. Đối chiếu chuỗi URL và phuong_thuc.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.LoaiAo`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** dòng 189 `phien_csdl.commit()`; dòng 191 `phien_csdl.rollback()`

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 184 | `404 (status.HTTP_404_NOT_FOUND)` | `'Không tìm thấy loại áo'` |
| 192 | `503 (status.HTTP_503_SERVICE_UNAVAILABLE)` | `'Không thể cập nhật trạng thái loại áo'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/loai_ao.py, dòng 163–180:**

```python
@router.patch(
    "/{ma_loai_ao}/trang-thai",
    response_model=ThongTinLoaiAo,
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def cap_nhat_trang_thai_loai_ao(
    ma_loai_ao: int,
    du_lieu: CapNhatTrangThaiLoaiAo,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinLoaiAo:
    """An hoac hien loai ao theo ma."""
    cau_lenh = (
        update(LoaiAo)
        .where(LoaiAo.ma_loai_ao == ma_loai_ao)
        .values(trang_thai=du_lieu.trang_thai)
        .execution_options(synchronize_session=False)
    )
    try:
```

- Dòng 173: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 174: Tính vế phải rồi gán cho `cau_lenh`: `update(LoaiAo).where(LoaiAo.ma_loai_ao == ma_loai_ao).values(trang_thai=du_lieu.trang_thai).execution_options(synchronize_session=False)`. 
  - `update(LoaiAo).where(LoaiAo.ma_loai_ao == ma_loai_ao).values(trang_thai=du_lieu.trang_thai).execution_options`: Ở synchronize_session=False, không đồng bộ tự động mọi đối tượng ORM đã nằm trong Session; không tắt ràng buộc DB và không bỏ commit.
- Dòng 180: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.

**app/api/loai_ao.py, dòng 181–197:**

```python
        ket_qua_cap_nhat = phien_csdl.execute(cau_lenh)
        loai_ao = phien_csdl.get(LoaiAo, ma_loai_ao)
        if ket_qua_cap_nhat.rowcount == 0 or loai_ao is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy loại áo"
            )

        thong_tin = ThongTinLoaiAo.model_validate(loai_ao)
        phien_csdl.commit()
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể cập nhật trạng thái loại áo",
        ) from loi

    return thong_tin
```

- Dòng 181: Tính vế phải rồi gán cho `ket_qua_cap_nhat`: `phien_csdl.execute(cau_lenh)`. 
- Dòng 182: Tính vế phải rồi gán cho `loai_ao`: `phien_csdl.get(LoaiAo, ma_loai_ao)`. 
- Dòng 183: Kiểm điều kiện `ket_qua_cap_nhat.rowcount == 0 or loai_ao is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 184: Ném `HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Không tìm thấy loại áo')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 188: Tính vế phải rồi gán cho `thong_tin`: `ThongTinLoaiAo.model_validate(loai_ao)`. 
- Dòng 189: Thực hiện `phien_csdl.commit()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 190: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 191: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 192: Ném `HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail='Không thể cập nhật trạng thái loại áo')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 197: Kết thúc nhánh hiện tại và trả `thong_tin`. 


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 183 `ket_qua_cap_nhat.rowcount == 0 or loai_ao is None`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Có lệnh commit tại thân; phải chỉ đúng nhánh và đối chiếu rollback trong phần lỗi. Commit thành công trước lỗi về sau không bị rollback ngược lại.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 197 trả `thong_tin`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [yeu_cau_vai_tro](05_PHAN_QUYEN.md), [lay_phien_csdl](02_DATABASE.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
## Sơ đồ lần theo source

```mermaid
flowchart TD
    A[HTTP /loai-ao] --> B{Đọc công khai hay quản trị?}
    B -- GET công khai --> C[SELECT loại đang hoạt động]
    B -- Thao tác quản trị --> D[JWT và vai trò quan_tri]
    D --> E{Thao tác}
    E -- GET quản trị --> F[SELECT cả hiện và ẩn]
    E -- POST --> G[Kiểm trùng tên rồi tạo LoaiAo]
    E -- PATCH --> H[UPDATE thông tin hoặc trạng thái theo mã]
    G --> I[commit và lấy dữ liệu trả về]
    H --> I
    C --> J[Response Schema]
    F --> J
    I --> J
```

Sơ đồ chỉ minh họa đường liên kết; thứ tự kiểm tra/nhánh lỗi cụ thể phải đọc theo khối source. Không giả định mọi dependency chạy sau kiểm body hoặc mọi hàm đều truy cập database.

## Ví dụ đọc luồng, không thực thi

**Đầu vào/tình huống:** PATCH /loai-ao/{ma_loai_ao} với JSON{} và quyền quản trị hợp lệ.

**Kết quả theo nhánh source:** Nhánh payload rỗng trả422: Hãy gửi tên, mô tả hoặc hình ảnh để cập nhật. Không UPDATE rỗng.

**Điểm cần giải thích:** Nếu bỏ exclude_unset, PATCH có thể vô tình đưa các giá trị mặc định không được gửi vào cập nhật.

Các mã/giá/lượng ví dụ chỉ minh họa khi có ghi giả định, không phải dữ liệu thật vừa đọc. Không có request được gửi trong lượt viết bài.

## Năm câu vấn đáp cuối file

1. Chỉ vào `lay_danh_sach_loai_ao`: nhiệm vụ và nơi được gọi/import là gì? Nếu file không có hàm, vì sao cần nhận diện đúng điều đó?
2. Chọn một tham số/trường/biến trong đoạn source trên: dữ liệu đến từ đâu, kiểu gì, mặc định hay bắt buộc?
3. Chỉ một điều kiện/validator/constraint trong file: nó chặn điều gì, bỏ đi ảnh hưởng cụ thể thế nào? Nếu file không có, trách nhiệm đó nằm ở file nào liên quan?
4. File này có trực tiếp truy vấn/commit DB hoặc ghi file không? Chỉ đúng dòng; phân biệt khai báo Model/Schema và tác động thực tế.
5. Lần theo một lời gọi sang bài đích: đầu ra được bên gọi sử dụng ra sao, lỗi lan về đâu? Với gói trống, giải thích vì sao không có response nghiệp vụ.

## Tự kiểm trước khi bảo vệ

Đọc lại bảng tham số/thuộc tính và hỏi đáp ngay sau từng hàm/lớp. Không học thuộc tên rồi bỏ qua nhánh; cần chỉ được dòng điều kiện, return và nơi chốt giao dịch cụ thể.

Tài liệu phân tích tĩnh từ source; không xác nhận đã chạy API, xử lý ảnh, kiểm DB hoặc tình huống đồng thời. Không đọc .env hoặc đưa token/hash người thật vào bài. Chưa có bằng chứng runtime không được nói là đã kiểm thử thành công.
