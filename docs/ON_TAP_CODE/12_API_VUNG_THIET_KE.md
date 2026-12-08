# 12 — Đọc trực tiếp app/api/vung_thiet_ke.py

Ngày đối chiếu: **09/12/2026** — Asia/Saigon. Source [app/api/vung_thiet_ke.py](../../app/api/vung_thiet_ke.py), **185 dòng**. [Lộ trình](00_LO_TRINH.md).

## Nhiệm vụ và điều cần hiểu

Tọa độ/kích thước/vị trí và giá in.

- Vùng gắn sản phẩm và vị trí, X/Y/rộng/cao theo hệ pixel ảnh gốc, GiaIn là phí một vùng/một áo. Bảng/schema có đủ ngực và hai tay.
- Endpoint tạo vùng kiểm sản phẩm tồn tại, không phải mọi chỗ đều kiểm đang kinh doanh. Schema kiểm rộng/cao dương, giá không âm; không có logic ép đối tượng Canvas ở đây.
- DELETE gặp FK547 trả409 đang tham chiếu. AnhPhu vẫn được giữ trong Backend dù UI đã ẩn. Không bịa unique vị trí nếu source không có.

Code trích nguyên văn theo từng khoảng dòng, tối đa 18 dòng mỗi khối. Một khối có thể là đoạn giữa hàm/câu lệnh nhiều dòng, không phải chương trình độc lập để copy chạy. Các đoạn lặp dùng cùng mục cú pháp; không bỏ qua nhánh có nghiệp vụ riêng. Số dòng là mốc source lúc xuất.

## Import và liên kết file

| Dòng | Import | Vai trò | Liên kết bài đích |
| --- | --- | --- | --- |
| 3 | `from fastapi import APIRouter, Depends, HTTPException, Response, status` | Import `APIRouter, Depends, HTTPException, Response, status`. FastAPI: nhận HTTP, khai báo tham số, dependency, quyền và phản hồi; từng tên được giải thích bên dưới khi xuất hiện. APIRouter: Nhóm đường dẫn API; prefix ghép với đường dẫn của decorator. Depends: FastAPI gọi thành phần phụ thuộc để lấy dữ liệu/kiểm quyền, thay vì khách tự gửi đối tượng này. HTTPException: Dừng luồng bằng lỗi HTTP với status_code/detail; không tự rollback. Response: Phản hồi HTTP có thể rỗng204 hoặc byte ảnh; không bắt buộc JSON. status: Các hằng số mã HTTP, như HTTP_409_CONFLICT =409. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 4 | `from sqlalchemy import select, update` | Import `select, update`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. select: Tạo truy vấn đọc; where/join/order_by bổ sung điều kiện. update: Tạo câu cập nhật; cần where để giới hạn bản ghi và commit để xác nhận. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 5 | `from sqlalchemy.exc import IntegrityError, SQLAlchemyError` | Import `IntegrityError, SQLAlchemyError`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. IntegrityError: Lỗi vi phạm ràng buộc DB; có thể là trùng unique hoặc khóa ngoại. SQLAlchemyError: Lớp lỗi chung của SQLAlchemy; xử lý503 theo code, không phải mọi lỗi Python. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 6 | `from sqlalchemy.orm import Session` | Import `Session`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. Session: Phiên SQLAlchemy được truyền xuyên luồng; đóng sau request, không mở phiên khác cho từng bước. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 8 | `from app.core.phan_quyen import yeu_cau_vai_tro` | Lấy `yeu_cau_vai_tro` từ module dự án `app.core.phan_quyen`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [yeu_cau_vai_tro](05_PHAN_QUYEN.md) |
| 9 | `from app.db.database import lay_phien_csdl` | Lấy `lay_phien_csdl` từ module dự án `app.db.database`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [lay_phien_csdl](02_DATABASE.md) |
| 10 | `from app.models import SanPham, VungThietKe` | Lấy `SanPham, VungThietKe` từ module dự án `app.models`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [SanPham](34_MODELS_SAN_PHAM.md), [VungThietKe](34_MODELS_SAN_PHAM.md) |
| 11 | `from app.schemas.bien_the_san_pham import GIA_TRI_INT_TOI_DA` | Lấy `GIA_TRI_INT_TOI_DA` từ module dự án `app.schemas.bien_the_san_pham`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [GIA_TRI_INT_TOI_DA](37_SCHEMAS_BIEN_THE_SAN_PHAM.md) |
| 12 | `from app.schemas.vung_thiet_ke import CapNhatVungThietKe, TaoVungThietKe, ThongTinVungThietKe` | Lấy `CapNhatVungThietKe, TaoVungThietKe, ThongTinVungThietKe` từ module dự án `app.schemas.vung_thiet_ke`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [CapNhatVungThietKe](50_SCHEMAS_VUNG_THIET_KE.md), [TaoVungThietKe](50_SCHEMAS_VUNG_THIET_KE.md), [ThongTinVungThietKe](50_SCHEMAS_VUNG_THIET_KE.md) |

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

**app/api/vung_thiet_ke.py, dòng 1–1:**

```python
"""API cho vung thiet ke cua san pham."""
```

- Dòng 1: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.

Dòng 2–2: chỉ là khoảng trống phân tách trình bày.

**app/api/vung_thiet_ke.py, dòng 3–3:**

```python
from fastapi import APIRouter, Depends, HTTPException, Response, status
```

- Dòng 3: Import `APIRouter, Depends, HTTPException, Response, status`. FastAPI: nhận HTTP, khai báo tham số, dependency, quyền và phản hồi; từng tên được giải thích bên dưới khi xuất hiện. APIRouter: Nhóm đường dẫn API; prefix ghép với đường dẫn của decorator. Depends: FastAPI gọi thành phần phụ thuộc để lấy dữ liệu/kiểm quyền, thay vì khách tự gửi đối tượng này. HTTPException: Dừng luồng bằng lỗi HTTP với status_code/detail; không tự rollback. Response: Phản hồi HTTP có thể rỗng204 hoặc byte ảnh; không bắt buộc JSON. status: Các hằng số mã HTTP, như HTTP_409_CONFLICT =409.

**app/api/vung_thiet_ke.py, dòng 4–4:**

```python
from sqlalchemy import select, update
```

- Dòng 4: Import `select, update`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. select: Tạo truy vấn đọc; where/join/order_by bổ sung điều kiện. update: Tạo câu cập nhật; cần where để giới hạn bản ghi và commit để xác nhận.

**app/api/vung_thiet_ke.py, dòng 5–5:**

```python
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
```

- Dòng 5: Import `IntegrityError, SQLAlchemyError`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. IntegrityError: Lỗi vi phạm ràng buộc DB; có thể là trùng unique hoặc khóa ngoại. SQLAlchemyError: Lớp lỗi chung của SQLAlchemy; xử lý503 theo code, không phải mọi lỗi Python.

**app/api/vung_thiet_ke.py, dòng 6–6:**

```python
from sqlalchemy.orm import Session
```

- Dòng 6: Import `Session`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. Session: Phiên SQLAlchemy được truyền xuyên luồng; đóng sau request, không mở phiên khác cho từng bước.

Dòng 7–7: chỉ là khoảng trống phân tách trình bày.

**app/api/vung_thiet_ke.py, dòng 8–8:**

```python
from app.core.phan_quyen import yeu_cau_vai_tro
```

- Dòng 8: Lấy `yeu_cau_vai_tro` từ module dự án `app.core.phan_quyen`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/api/vung_thiet_ke.py, dòng 9–9:**

```python
from app.db.database import lay_phien_csdl
```

- Dòng 9: Lấy `lay_phien_csdl` từ module dự án `app.db.database`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/api/vung_thiet_ke.py, dòng 10–10:**

```python
from app.models import SanPham, VungThietKe
```

- Dòng 10: Lấy `SanPham, VungThietKe` từ module dự án `app.models`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/api/vung_thiet_ke.py, dòng 11–11:**

```python
from app.schemas.bien_the_san_pham import GIA_TRI_INT_TOI_DA
```

- Dòng 11: Lấy `GIA_TRI_INT_TOI_DA` từ module dự án `app.schemas.bien_the_san_pham`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/api/vung_thiet_ke.py, dòng 12–12:**

```python
from app.schemas.vung_thiet_ke import CapNhatVungThietKe, TaoVungThietKe, ThongTinVungThietKe
```

- Dòng 12: Lấy `CapNhatVungThietKe, TaoVungThietKe, ThongTinVungThietKe` từ module dự án `app.schemas.vung_thiet_ke`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

Dòng 13–14: chỉ là khoảng trống phân tách trình bày.

**app/api/vung_thiet_ke.py, dòng 15–15:**

```python
router = APIRouter(prefix="/vung-thiet-ke", tags=["vung-thiet-ke"])
```

- Dòng 15: Tính vế phải rồi gán cho `router`: `APIRouter(prefix='/vung-thiet-ke', tags=['vung-thiet-ke'])`. 

Dòng 16–17: chỉ là khoảng trống phân tách trình bày.

### Hàm `lay_chi_tiet_vung_thiet_ke` — dòng 18–47

**Nhiệm vụ theo source:** Lay vung thiet ke cua san pham dang hoat dong.

- **HTTP:** `GET /vung-thiet-ke/{ma_vung_thiet_ke}`. Decorator từ dòng 18.
- **Response Schema:** `ThongTinVungThietKe`; khác chú thích return Python.
- **Mã thành công cấu hình:** `200`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `Depends(lay_phien_csdl)`
- Không thấy dependency vai trò/người dùng tại khai báo này; không tự gán nhãn chỉ Admin vì tên hàm. Nếu có kiểm khác phải chỉ đúng dòng trong thân.
- **Chú thích trả về:** `VungThietKe`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `ma_vung_thiet_ke` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Tham số đường dẫn URL, FastAPI chuyển/kiểm kiểu theo annotation. |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Frontend có các chỗ gọi cùng nhóm URL: `app/static/js/quan_tri_vung_thiet_ke.js:103`, `app/static/js/thiet_ke.js:95`, `app/static/js/thiet_ke_nen_tang.js:430`, `app/static/js/thiet_ke_nen_tang.js:830`. Đây là chỉ mục theo tiền tố chuỗi; không khẳng định mọi dòng gọi đúng endpoint con này. Đối chiếu chuỗi URL và phuong_thuc.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.SanPham`, `dbo.VungThietKe`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 37 | `503 (status.HTTP_503_SERVICE_UNAVAILABLE)` | `'Không thể đọc thông tin vùng thiết kế'` |
| 43 | `404 (status.HTTP_404_NOT_FOUND)` | `'Không tìm thấy vùng thiết kế'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/vung_thiet_ke.py, dòng 18–35:**

```python
@router.get("/{ma_vung_thiet_ke}", response_model=ThongTinVungThietKe)
def lay_chi_tiet_vung_thiet_ke(
    ma_vung_thiet_ke: int,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> VungThietKe:
    """Lay vung thiet ke cua san pham dang hoat dong."""
    cau_lenh = (
        select(VungThietKe)
        .join(VungThietKe.san_pham)
        .where(
            VungThietKe.ma_vung_thiet_ke == ma_vung_thiet_ke,
            SanPham.trang_thai == 1,
        )
    )
    try:
        vung_thiet_ke = None
        if -GIA_TRI_INT_TOI_DA - 1 <= ma_vung_thiet_ke <= GIA_TRI_INT_TOI_DA:
            vung_thiet_ke = phien_csdl.scalar(cau_lenh)
```

- Dòng 23: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 24: Tính vế phải rồi gán cho `cau_lenh`: `select(VungThietKe).join(VungThietKe.san_pham).where(VungThietKe.ma_vung_thiet_ke == ma_vung_thiet_ke, SanPham.trang_thai == 1)`. 
  - `select(VungThietKe).join(VungThietKe.san_pham).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
  - `select(VungThietKe).join`: Nối bảng bằng quan hệ/điều kiện để chỉ lấy các bản ghi khớp liên kết.
- Dòng 32: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 33: Tính vế phải rồi gán cho `vung_thiet_ke`: `None`. 
- Dòng 34: Kiểm điều kiện `-GIA_TRI_INT_TOI_DA - 1 <= ma_vung_thiet_ke <= GIA_TRI_INT_TOI_DA`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 35: Tính vế phải rồi gán cho `vung_thiet_ke`: `phien_csdl.scalar(cau_lenh)`. 
  - `phien_csdl.scalar`: Với Session.scalar: thực hiện câu và lấy giá trị đầu của hàng đầu hoặc None. Khi func.scalar_subquery/biểu thức khác thì đọc đúng ngữ cảnh, không tự coi là chạy Session.

**app/api/vung_thiet_ke.py, dòng 36–47:**

```python
    except SQLAlchemyError as loi:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể đọc thông tin vùng thiết kế",
        ) from loi

    if vung_thiet_ke is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy vùng thiết kế"
        )

    return vung_thiet_ke
```

- Dòng 36: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 37: Ném `HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail='Không thể đọc thông tin vùng thiết kế')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 42: Kiểm điều kiện `vung_thiet_ke is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 43: Ném `HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Không tìm thấy vùng thiết kế')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 47: Kết thúc nhánh hiện tại và trả `vung_thiet_ke`. 


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 34 `-GIA_TRI_INT_TOI_DA - 1 <= ma_vung_thiet_ke <= GIA_TRI_INT_TOI_DA`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Bỏ hoặc đảo điều kiện làm phần xử lý chỉ dành cho trường hợp đó chạy sai/không chạy.
- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 47 trả `vung_thiet_ke`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [lay_phien_csdl](02_DATABASE.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 48–49: chỉ là khoảng trống phân tách trình bày.

### Hàm `tao_vung_thiet_ke` — dòng 50–96

**Nhiệm vụ theo source:** Tao vung thiet ke cho san pham da ton tai.

- **HTTP:** `POST /vung-thiet-ke`. Decorator từ dòng 50.
- **Response Schema:** `ThongTinVungThietKe`; khác chú thích return Python.
- **Mã thành công cấu hình:** `status.HTTP_201_CREATED`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `[Depends(yeu_cau_vai_tro('quan_tri'))]`; `Depends(lay_phien_csdl)`
- Lỗi dữ liệu yêu cầu có thể422 qua FastAPI/Pydantic; lỗi thiếu JWT401 hoặc sai vai trò403 đến từ dependency tương ứng, không cần lặp trong thân endpoint.
- **Chú thích trả về:** `ThongTinVungThietKe`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `du_lieu` | `TaoVungThietKe` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu body theo Schema này; ràng buộc từng trường xem liên kết Schema. |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [yeu_cau_vai_tro](05_PHAN_QUYEN.md) — source dòng 9; xem thân hàm đó để theo tiếp tác động.
- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.
- [VungThietKe](34_MODELS_SAN_PHAM.md) — source dòng 235; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Frontend có các chỗ gọi cùng nhóm URL: `app/static/js/quan_tri_vung_thiet_ke.js:103`, `app/static/js/thiet_ke.js:95`, `app/static/js/thiet_ke_nen_tang.js:430`, `app/static/js/thiet_ke_nen_tang.js:830`. Đây là chỉ mục theo tiền tố chuỗi; không khẳng định mọi dòng gọi đúng endpoint con này. Đối chiếu chuỗi URL và phuong_thuc.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.SanPham`, `dbo.VungThietKe`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** dòng 84 `phien_csdl.add(vung_thiet_ke)`; dòng 85 `phien_csdl.flush()`; dòng 86 `phien_csdl.refresh(vung_thiet_ke)`; dòng 88 `phien_csdl.commit()`; dòng 90 `phien_csdl.rollback()`

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 69 | `422 (status.HTTP_422_UNPROCESSABLE_ENTITY)` | `'Sản phẩm không tồn tại'` |
| 91 | `503 (status.HTTP_503_SERVICE_UNAVAILABLE)` | `'Không thể lưu vùng thiết kế'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/vung_thiet_ke.py, dòng 50–67:**

```python
@router.post(
    "",
    response_model=ThongTinVungThietKe,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def tao_vung_thiet_ke(
    du_lieu: TaoVungThietKe,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinVungThietKe:
    """Tao vung thiet ke cho san pham da ton tai."""
    # Giu khoa doc san pham den khi luu xong vung thiet ke.
    cau_lenh_san_pham = (
        select(SanPham.ma_san_pham)
        .where(SanPham.ma_san_pham == du_lieu.ma_san_pham)
        .with_hint(SanPham.__table__, "WITH (HOLDLOCK)", dialect_name="mssql")
    )
    try:
```

- Dòng 60: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 62: Tính vế phải rồi gán cho `cau_lenh_san_pham`: `select(SanPham.ma_san_pham).where(SanPham.ma_san_pham == du_lieu.ma_san_pham).with_hint(SanPham.__table__, 'WITH (HOLDLOCK)', dialect_name='mssql')`. 
  - `select(SanPham.ma_san_pham).where(SanPham.ma_san_pham == du_lieu.ma_san_pham).with_hint`: Gắn gợi ý SQL Server: HOLDLOCK giữ khóa đọc theo phạm vi giao dịch; UPDLOCK khóa cập nhật; ROWLOCK yêu cầu ưu tiên khóa dòng, vẫn có thể nâng cấp khóa.
  - `select(SanPham.ma_san_pham).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
- Dòng 67: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.

**app/api/vung_thiet_ke.py, dòng 68–85:**

```python
        if phien_csdl.scalar(cau_lenh_san_pham) is None:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Sản phẩm không tồn tại",
            )

        vung_thiet_ke = VungThietKe(
            ma_san_pham=du_lieu.ma_san_pham,
            vi_tri=du_lieu.vi_tri,
            gia_in=du_lieu.gia_in,
            toa_do_x=du_lieu.toa_do_x,
            toa_do_y=du_lieu.toa_do_y,
            chieu_rong=du_lieu.chieu_rong,
            chieu_cao=du_lieu.chieu_cao,
            anh_phu=du_lieu.anh_phu,
        )
        phien_csdl.add(vung_thiet_ke)
        phien_csdl.flush()
```

- Dòng 68: Kiểm điều kiện `phien_csdl.scalar(cau_lenh_san_pham) is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 69: Ném `HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail='Sản phẩm không tồn tại')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 74: Tính vế phải rồi gán cho `vung_thiet_ke`: `VungThietKe(ma_san_pham=du_lieu.ma_san_pham, vi_tri=du_lieu.vi_tri, gia_in=du_lieu.gia_in, toa_do_x=du_lieu.toa_do_x, toa_do_y=du_lieu.toa_do_y, chieu_rong=du_lieu.chieu_rong, chieu_cao=du_lieu.chieu_cao, anh_phu=du_lieu… (xem đầy đủ trong khối source)`. 
- Dòng 84: Thực hiện `phien_csdl.add(vung_thiet_ke)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.add`: Đưa đối tượng ORM vào Session để theo dõi/chèn khi flush. add tự nó chưa chứng minh bản ghi đã commit.
- Dòng 85: Thực hiện `phien_csdl.flush()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.flush`: Đẩy thay đổi đang chờ xuống DB trong transaction, lấy ID/default khi cần; chưa xác nhận vĩnh viễn như commit.

**app/api/vung_thiet_ke.py, dòng 86–96:**

```python
        phien_csdl.refresh(vung_thiet_ke)
        thong_tin = ThongTinVungThietKe.model_validate(vung_thiet_ke)
        phien_csdl.commit()
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể lưu vùng thiết kế",
        ) from loi

    return thong_tin
```

- Dòng 86: Thực hiện `phien_csdl.refresh(vung_thiet_ke)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.refresh`: Đọc lại thuộc tính đối tượng từ DB trong phiên hiện tại; thường lấy mã/ngày/default, không phải lệnh lưu.
- Dòng 87: Tính vế phải rồi gán cho `thong_tin`: `ThongTinVungThietKe.model_validate(vung_thiet_ke)`. 
  - `ThongTinVungThietKe.model_validate`: Kiểm/tạo đối tượng Pydantic từ dữ liệu hoặc thuộc tính ORM khi from_attributes được bật; không tự ghi DB.
- Dòng 88: Thực hiện `phien_csdl.commit()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.commit`: Xác nhận transaction và flush thay đổi còn chờ. Nếu lỗi, phải xét nhánh rollback; commit không tự quản lý file trên ổ cứng.
- Dòng 89: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 90: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.rollback`: Hủy thay đổi chưa commit của giao dịch hiện tại và trả Session về trạng thái dùng tiếp được. Không hoàn tác một commit đã thành công.
- Dòng 91: Ném `HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail='Không thể lưu vùng thiết kế')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 96: Kết thúc nhánh hiện tại và trả `thong_tin`. 


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 68 `phien_csdl.scalar(cau_lenh_san_pham) is None`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Có lệnh commit tại thân; phải chỉ đúng nhánh và đối chiếu rollback trong phần lỗi. Commit thành công trước lỗi về sau không bị rollback ngược lại.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 96 trả `thong_tin`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [yeu_cau_vai_tro](05_PHAN_QUYEN.md), [lay_phien_csdl](02_DATABASE.md), [VungThietKe](34_MODELS_SAN_PHAM.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 97–98: chỉ là khoảng trống phân tách trình bày.

### Hàm `cap_nhat_vung_thiet_ke` — dòng 99–143

**Nhiệm vụ theo source:** Cap nhat cac truong duoc gui cua mot vung thiet ke.

- **HTTP:** `PATCH /vung-thiet-ke/{ma_vung_thiet_ke}`. Decorator từ dòng 99.
- **Response Schema:** `ThongTinVungThietKe`; khác chú thích return Python.
- **Mã thành công cấu hình:** `200`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `[Depends(yeu_cau_vai_tro('quan_tri'))]`; `Depends(lay_phien_csdl)`
- Lỗi dữ liệu yêu cầu có thể422 qua FastAPI/Pydantic; lỗi thiếu JWT401 hoặc sai vai trò403 đến từ dependency tương ứng, không cần lặp trong thân endpoint.
- **Chú thích trả về:** `ThongTinVungThietKe`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `ma_vung_thiet_ke` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Tham số đường dẫn URL, FastAPI chuyển/kiểm kiểu theo annotation. |
| `du_lieu` | `CapNhatVungThietKe` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu body theo Schema này; ràng buộc từng trường xem liên kết Schema. |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [yeu_cau_vai_tro](05_PHAN_QUYEN.md) — source dòng 9; xem thân hàm đó để theo tiếp tác động.
- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Frontend có các chỗ gọi cùng nhóm URL: `app/static/js/quan_tri_vung_thiet_ke.js:103`, `app/static/js/thiet_ke.js:95`, `app/static/js/thiet_ke_nen_tang.js:430`, `app/static/js/thiet_ke_nen_tang.js:830`. Đây là chỉ mục theo tiền tố chuỗi; không khẳng định mọi dòng gọi đúng endpoint con này. Đối chiếu chuỗi URL và phuong_thuc.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.VungThietKe`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** dòng 135 `phien_csdl.commit()`; dòng 137 `phien_csdl.rollback()`

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 112 | `422 (status.HTTP_422_UNPROCESSABLE_ENTITY)` | `'Hãy gửi ít nhất một trường để cập nhật vùng thiết kế'` |
| 130 | `404 (status.HTTP_404_NOT_FOUND)` | `'Không tìm thấy vùng thiết kế'` |
| 138 | `503 (status.HTTP_503_SERVICE_UNAVAILABLE)` | `'Không thể cập nhật vùng thiết kế'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/vung_thiet_ke.py, dòng 99–116:**

```python
@router.patch(
    "/{ma_vung_thiet_ke}",
    response_model=ThongTinVungThietKe,
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def cap_nhat_vung_thiet_ke(
    ma_vung_thiet_ke: int,
    du_lieu: CapNhatVungThietKe,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinVungThietKe:
    """Cap nhat cac truong duoc gui cua mot vung thiet ke."""
    du_lieu_cap_nhat = du_lieu.model_dump(exclude_unset=True)
    if not du_lieu_cap_nhat:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Hãy gửi ít nhất một trường để cập nhật vùng thiết kế",
        )

```

- Dòng 109: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 110: Tính vế phải rồi gán cho `du_lieu_cap_nhat`: `du_lieu.model_dump(exclude_unset=True)`. 
  - `du_lieu.model_dump`: Chuyển Pydantic sang dict. exclude_unset=True giữ riêng trường thật sự đã gửi, không đồng nhất bỏ trường với gửi null.
- Dòng 111: Kiểm điều kiện `not du_lieu_cap_nhat`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 112: Ném `HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail='Hãy gửi ít nhất một trường để cập nhật vùng thiết kế')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.

**app/api/vung_thiet_ke.py, dòng 117–134:**

```python
    cau_lenh = (
        update(VungThietKe)
        .where(VungThietKe.ma_vung_thiet_ke == ma_vung_thiet_ke)
        .values(**du_lieu_cap_nhat)
        .execution_options(synchronize_session=False)
    )
    try:
        vung_thiet_ke = None
        if -GIA_TRI_INT_TOI_DA - 1 <= ma_vung_thiet_ke <= GIA_TRI_INT_TOI_DA:
            ket_qua_cap_nhat = phien_csdl.execute(cau_lenh)
            if ket_qua_cap_nhat.rowcount != 0:
                vung_thiet_ke = phien_csdl.get(VungThietKe, ma_vung_thiet_ke)
        if vung_thiet_ke is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy vùng thiết kế"
            )

        thong_tin = ThongTinVungThietKe.model_validate(vung_thiet_ke)
```

- Dòng 117: Tính vế phải rồi gán cho `cau_lenh`: `update(VungThietKe).where(VungThietKe.ma_vung_thiet_ke == ma_vung_thiet_ke).values(**du_lieu_cap_nhat).execution_options(synchronize_session=False)`. 
  - `update(VungThietKe).where(VungThietKe.ma_vung_thiet_ke == ma_vung_thiet_ke).values(**du_lieu_cap_nhat).execution_options`: Ở synchronize_session=False, không đồng bộ tự động mọi đối tượng ORM đã nằm trong Session; không tắt ràng buộc DB và không bỏ commit.
  - `update(VungThietKe).where(VungThietKe.ma_vung_thiet_ke == ma_vung_thiet_ke).values`: Gán các cột cho UPDATE/INSERT bằng đối số tên hoặc **dict, không phải lọc hàng.
  - `update(VungThietKe).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
- Dòng 123: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 124: Tính vế phải rồi gán cho `vung_thiet_ke`: `None`. 
- Dòng 125: Kiểm điều kiện `-GIA_TRI_INT_TOI_DA - 1 <= ma_vung_thiet_ke <= GIA_TRI_INT_TOI_DA`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 126: Tính vế phải rồi gán cho `ket_qua_cap_nhat`: `phien_csdl.execute(cau_lenh)`. 
  - `phien_csdl.execute`: Thực hiện câu SQLAlchemy trong Session; kết quả có thể là các hàng, cần scalars/mappings theo cách lấy dữ liệu.
- Dòng 127: Kiểm điều kiện `ket_qua_cap_nhat.rowcount != 0`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 128: Tính vế phải rồi gán cho `vung_thiet_ke`: `phien_csdl.get(VungThietKe, ma_vung_thiet_ke)`. 
  - `phien_csdl.get`: Đọc phần tử: Session.get(Model,id) tìm theo khóa chính; dict.get lấy giá trị hoặc mặc định. Đọc đúng đối tượng đứng trước .get.
- Dòng 129: Kiểm điều kiện `vung_thiet_ke is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 130: Ném `HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Không tìm thấy vùng thiết kế')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 134: Tính vế phải rồi gán cho `thong_tin`: `ThongTinVungThietKe.model_validate(vung_thiet_ke)`. 

**app/api/vung_thiet_ke.py, dòng 135–143:**

```python
        phien_csdl.commit()
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể cập nhật vùng thiết kế",
        ) from loi

    return thong_tin
```

- Dòng 135: Thực hiện `phien_csdl.commit()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 136: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 137: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 138: Ném `HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail='Không thể cập nhật vùng thiết kế')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 143: Kết thúc nhánh hiện tại và trả `thong_tin`. 


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 111 `not du_lieu_cap_nhat`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Có lệnh commit tại thân; phải chỉ đúng nhánh và đối chiếu rollback trong phần lỗi. Commit thành công trước lỗi về sau không bị rollback ngược lại.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 143 trả `thong_tin`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [yeu_cau_vai_tro](05_PHAN_QUYEN.md), [lay_phien_csdl](02_DATABASE.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 144–145: chỉ là khoảng trống phân tách trình bày.

### Hàm `xoa_vung_thiet_ke` — dòng 146–185

**Nhiệm vụ theo source:** Xoa mot vung thiet ke theo ma.

- **HTTP:** `DELETE /vung-thiet-ke/{ma_vung_thiet_ke}`. Decorator từ dòng 146.
- **Response Schema:** decorator không khai báo response_model; xem đối tượng/từ điển/Response được return, không bịa một Schema khác.
- **Mã thành công cấu hình:** `status.HTTP_204_NO_CONTENT`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `[Depends(yeu_cau_vai_tro('quan_tri'))]`; `Depends(lay_phien_csdl)`
- **Chú thích trả về:** `Response`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `ma_vung_thiet_ke` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Tham số đường dẫn URL, FastAPI chuyển/kiểm kiểu theo annotation. |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [yeu_cau_vai_tro](05_PHAN_QUYEN.md) — source dòng 9; xem thân hàm đó để theo tiếp tác động.
- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Frontend có các chỗ gọi cùng nhóm URL: `app/static/js/quan_tri_vung_thiet_ke.js:103`, `app/static/js/thiet_ke.js:95`, `app/static/js/thiet_ke_nen_tang.js:430`, `app/static/js/thiet_ke_nen_tang.js:830`. Đây là chỉ mục theo tiền tố chuỗi; không khẳng định mọi dòng gọi đúng endpoint con này. Đối chiếu chuỗi URL và phuong_thuc.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.VungThietKe`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** dòng 171 `phien_csdl.delete(vung_thiet_ke)`; dòng 172 `phien_csdl.commit()`; dòng 174 `phien_csdl.rollback()`

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 167 | `404 (status.HTTP_404_NOT_FOUND)` | `'Không tìm thấy vùng thiết kế'` |
| 176 | `409 (status.HTTP_409_CONFLICT)` | `'Không thể xóa vùng thiết kế đang được tham chiếu'` |
| 180 | `503 (status.HTTP_503_SERVICE_UNAVAILABLE)` | `'Không thể xóa vùng thiết kế'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/vung_thiet_ke.py, dòng 146–163:**

```python
@router.delete(
    "/{ma_vung_thiet_ke}",
    status_code=status.HTTP_204_NO_CONTENT,
    response_class=Response,
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def xoa_vung_thiet_ke(
    ma_vung_thiet_ke: int,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> Response:
    """Xoa mot vung thiet ke theo ma."""
    cau_lenh = (
        select(VungThietKe)
        .where(VungThietKe.ma_vung_thiet_ke == ma_vung_thiet_ke)
        .with_hint(VungThietKe.__table__, "WITH (UPDLOCK)", dialect_name="mssql")
    )
    try:
        vung_thiet_ke = None
```

- Dòng 156: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 157: Tính vế phải rồi gán cho `cau_lenh`: `select(VungThietKe).where(VungThietKe.ma_vung_thiet_ke == ma_vung_thiet_ke).with_hint(VungThietKe.__table__, 'WITH (UPDLOCK)', dialect_name='mssql')`. 
  - `select(VungThietKe).where(VungThietKe.ma_vung_thiet_ke == ma_vung_thiet_ke).with_hint`: Gắn gợi ý SQL Server: HOLDLOCK giữ khóa đọc theo phạm vi giao dịch; UPDLOCK khóa cập nhật; ROWLOCK yêu cầu ưu tiên khóa dòng, vẫn có thể nâng cấp khóa.
  - `select(VungThietKe).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
- Dòng 162: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 163: Tính vế phải rồi gán cho `vung_thiet_ke`: `None`. 

**app/api/vung_thiet_ke.py, dòng 164–181:**

```python
        if -GIA_TRI_INT_TOI_DA - 1 <= ma_vung_thiet_ke <= GIA_TRI_INT_TOI_DA:
            vung_thiet_ke = phien_csdl.scalar(cau_lenh)
        if vung_thiet_ke is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy vùng thiết kế"
            )

        phien_csdl.delete(vung_thiet_ke)
        phien_csdl.commit()
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        if isinstance(loi, IntegrityError) and "(547)" in str(loi.orig):
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Không thể xóa vùng thiết kế đang được tham chiếu",
            ) from loi
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
```

- Dòng 164: Kiểm điều kiện `-GIA_TRI_INT_TOI_DA - 1 <= ma_vung_thiet_ke <= GIA_TRI_INT_TOI_DA`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 165: Tính vế phải rồi gán cho `vung_thiet_ke`: `phien_csdl.scalar(cau_lenh)`. 
- Dòng 166: Kiểm điều kiện `vung_thiet_ke is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 167: Ném `HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Không tìm thấy vùng thiết kế')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 171: Thực hiện `phien_csdl.delete(vung_thiet_ke)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.delete`: Session.delete đánh dấu xóa đối tượng ORM; delete(Model) dựng câu SQL. Chỉ xóa theo đúng đối tượng/where và cần transaction.
- Dòng 172: Thực hiện `phien_csdl.commit()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 173: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 174: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 175: Kiểm điều kiện `isinstance(loi, IntegrityError) and '(547)' in str(loi.orig)`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 176: Ném `HTTPException(status_code=status.HTTP_409_CONFLICT, detail='Không thể xóa vùng thiết kế đang được tham chiếu')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 180: Ném `HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail='Không thể xóa vùng thiết kế')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.

**app/api/vung_thiet_ke.py, dòng 182–185:**

```python
            detail="Không thể xóa vùng thiết kế",
        ) from loi

    return Response(status_code=status.HTTP_204_NO_CONTENT)
```

- Dòng 185: Kết thúc nhánh hiện tại và trả `Response(status_code=status.HTTP_204_NO_CONTENT)`. 


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 164 `-GIA_TRI_INT_TOI_DA - 1 <= ma_vung_thiet_ke <= GIA_TRI_INT_TOI_DA`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Bỏ hoặc đảo điều kiện làm phần xử lý chỉ dành cho trường hợp đó chạy sai/không chạy.
- Hỏi: Hàm có tự commit không?
  - Đáp: Có lệnh commit tại thân; phải chỉ đúng nhánh và đối chiếu rollback trong phần lỗi. Commit thành công trước lỗi về sau không bị rollback ngược lại.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 185 trả `Response(status_code=status.HTTP_204_NO_CONTENT)`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [yeu_cau_vai_tro](05_PHAN_QUYEN.md), [lay_phien_csdl](02_DATABASE.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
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

**Đầu vào/tình huống:** Tạo vùng với chieu_rong=0, các trường khác hợp lệ.

**Kết quả theo nhánh source:** Schema Field(gt=0) từ chối đầu vào bằng422 trước thân API. Nếu xóa vùng đã có FK thì nhánh547 trả409.

**Điểm cần giải thích:** Không sửa DB/toạ độ thật để làm ví dụ.

Các mã/giá/lượng ví dụ chỉ minh họa khi có ghi giả định, không phải dữ liệu thật vừa đọc. Không có request được gửi trong lượt viết bài.

## Năm câu vấn đáp cuối file

1. Chỉ vào `lay_chi_tiet_vung_thiet_ke`: nhiệm vụ và nơi được gọi/import là gì? Nếu file không có hàm, vì sao cần nhận diện đúng điều đó?
2. Chọn một tham số/trường/biến trong đoạn source trên: dữ liệu đến từ đâu, kiểu gì, mặc định hay bắt buộc?
3. Chỉ một điều kiện/validator/constraint trong file: nó chặn điều gì, bỏ đi ảnh hưởng cụ thể thế nào? Nếu file không có, trách nhiệm đó nằm ở file nào liên quan?
4. File này có trực tiếp truy vấn/commit DB hoặc ghi file không? Chỉ đúng dòng; phân biệt khai báo Model/Schema và tác động thực tế.
5. Lần theo một lời gọi sang bài đích: đầu ra được bên gọi sử dụng ra sao, lỗi lan về đâu? Với gói trống, giải thích vì sao không có response nghiệp vụ.

## Tự kiểm trước khi bảo vệ

Đọc lại bảng tham số/thuộc tính và hỏi đáp ngay sau từng hàm/lớp. Không học thuộc tên rồi bỏ qua nhánh; cần chỉ được dòng điều kiện, return và nơi chốt giao dịch cụ thể.

Tài liệu phân tích tĩnh từ source; không xác nhận đã chạy API, xử lý ảnh, kiểm DB hoặc tình huống đồng thời. Không đọc .env hoặc đưa token/hash người thật vào bài. Chưa có bằng chứng runtime không được nói là đã kiểm thử thành công.
