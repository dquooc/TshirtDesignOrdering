# 09 — Đọc trực tiếp app/api/san_pham.py

Ngày đối chiếu: **09/12/2026** — Asia/Saigon. Source [app/api/san_pham.py](../../app/api/san_pham.py), **363 dòng**. [Lộ trình](00_LO_TRINH.md).

## Nhiệm vụ và điều cần hiểu

Sản phẩm, dữ liệu liên quan và đọc riêng cho quản trị.

- SanPham là mẫu hàng thuộc LoaiAo; màu/size/giá bán/tồn nằm ở BienTheSanPham. GiaCoBan không được cộng lần nữa vào GiaBan khi đặt hàng.
- API ảnh công khai trả ảnh chung MaBienThe=NULL hoặc ảnh có biến thể đang hoạt động đúng sản phẩm; không bắt một ảnh mới cho từng size. Bộ lọc cùng màu dùng chung còn do Frontend xử lý.
- GET quản trị được thấy cả hàng ngừng kinh doanh. Không có DELETE sản phẩm trong file; ngừng/khôi phục dùng PATCH trạng thái. Không hardcode ba mã sản phẩm.
- PHAM_VI_INT_SQL_SERVER là range có đầu trên không bao gồm. Một số hàm kiểm phạm vi trước SQL; lay_chi_tiet_san_pham không có kiểm range riêng giống helper, nên không khẳng định mọi endpoint đều kiểm giống hệt.

Code trích nguyên văn theo từng khoảng dòng, tối đa 18 dòng mỗi khối. Một khối có thể là đoạn giữa hàm/câu lệnh nhiều dòng, không phải chương trình độc lập để copy chạy. Các đoạn lặp dùng cùng mục cú pháp; không bỏ qua nhánh có nghiệp vụ riêng. Số dòng là mốc source lúc xuất.

## Import và liên kết file

| Dòng | Import | Vai trò | Liên kết bài đích |
| --- | --- | --- | --- |
| 3 | `from collections.abc import Sequence` | Import `Sequence`. Sequence: chú thích một dãy có thứ tự; không phải câu truy vấn. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 5 | `from fastapi import APIRouter, Depends, HTTPException, status` | Import `APIRouter, Depends, HTTPException, status`. FastAPI: nhận HTTP, khai báo tham số, dependency, quyền và phản hồi; từng tên được giải thích bên dưới khi xuất hiện. APIRouter: Nhóm đường dẫn API; prefix ghép với đường dẫn của decorator. Depends: FastAPI gọi thành phần phụ thuộc để lấy dữ liệu/kiểm quyền, thay vì khách tự gửi đối tượng này. HTTPException: Dừng luồng bằng lỗi HTTP với status_code/detail; không tự rollback. status: Các hằng số mã HTTP, như HTTP_409_CONFLICT =409. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 6 | `from sqlalchemy import func, or_, select, update` | Import `func, or_, select, update`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. func: Biểu diễn hàm SQL như count/sum/sysdatetime, thực thi tại SQL Server. or_: Nối các điều kiện SQL bằng OR; không thay bằng or Python. select: Tạo truy vấn đọc; where/join/order_by bổ sung điều kiện. update: Tạo câu cập nhật; cần where để giới hạn bản ghi và commit để xác nhận. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 7 | `from sqlalchemy.exc import SQLAlchemyError` | Import `SQLAlchemyError`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. SQLAlchemyError: Lớp lỗi chung của SQLAlchemy; xử lý503 theo code, không phải mọi lỗi Python. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 8 | `from sqlalchemy.orm import Session` | Import `Session`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. Session: Phiên SQLAlchemy được truyền xuyên luồng; đóng sau request, không mở phiên khác cho từng bước. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 10 | `from app.core.phan_quyen import yeu_cau_vai_tro` | Lấy `yeu_cau_vai_tro` từ module dự án `app.core.phan_quyen`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [yeu_cau_vai_tro](05_PHAN_QUYEN.md) |
| 11 | `from app.db.database import lay_phien_csdl` | Lấy `lay_phien_csdl` từ module dự án `app.db.database`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [lay_phien_csdl](02_DATABASE.md) |
| 12 | `from app.models import BienTheSanPham, HinhAnhSanPham, LoaiAo, SanPham, VungThietKe` | Lấy `BienTheSanPham, HinhAnhSanPham, LoaiAo, SanPham, VungThietKe` từ module dự án `app.models`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [BienTheSanPham](34_MODELS_SAN_PHAM.md), [HinhAnhSanPham](34_MODELS_SAN_PHAM.md), [LoaiAo](34_MODELS_SAN_PHAM.md), [SanPham](34_MODELS_SAN_PHAM.md), [VungThietKe](34_MODELS_SAN_PHAM.md) |
| 13 | `from app.schemas.bien_the_san_pham import ThongTinBienTheSanPham` | Lấy `ThongTinBienTheSanPham` từ module dự án `app.schemas.bien_the_san_pham`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [ThongTinBienTheSanPham](37_SCHEMAS_BIEN_THE_SAN_PHAM.md) |
| 14 | `from app.schemas.hinh_anh_san_pham import ThongTinHinhAnhSanPham` | Lấy `ThongTinHinhAnhSanPham` từ module dự án `app.schemas.hinh_anh_san_pham`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [ThongTinHinhAnhSanPham](40_SCHEMAS_HINH_ANH_SAN_PHAM.md) |
| 15 | `from app.schemas.san_pham import CapNhatSanPham, CapNhatTrangThaiSanPham, TaoSanPham, ThongTinSanPham` | Lấy `CapNhatSanPham, CapNhatTrangThaiSanPham, TaoSanPham, ThongTinSanPham` từ module dự án `app.schemas.san_pham`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [CapNhatSanPham](45_SCHEMAS_SAN_PHAM.md), [CapNhatTrangThaiSanPham](45_SCHEMAS_SAN_PHAM.md), [TaoSanPham](45_SCHEMAS_SAN_PHAM.md), [ThongTinSanPham](45_SCHEMAS_SAN_PHAM.md) |
| 21 | `from app.schemas.vung_thiet_ke import ThongTinVungThietKe` | Lấy `ThongTinVungThietKe` từ module dự án `app.schemas.vung_thiet_ke`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [ThongTinVungThietKe](50_SCHEMAS_VUNG_THIET_KE.md) |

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

**app/api/san_pham.py, dòng 1–1:**

```python
"""API cho san pham."""
```

- Dòng 1: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.

Dòng 2–2: chỉ là khoảng trống phân tách trình bày.

**app/api/san_pham.py, dòng 3–3:**

```python
from collections.abc import Sequence
```

- Dòng 3: Import `Sequence`. Sequence: chú thích một dãy có thứ tự; không phải câu truy vấn.

Dòng 4–4: chỉ là khoảng trống phân tách trình bày.

**app/api/san_pham.py, dòng 5–5:**

```python
from fastapi import APIRouter, Depends, HTTPException, status
```

- Dòng 5: Import `APIRouter, Depends, HTTPException, status`. FastAPI: nhận HTTP, khai báo tham số, dependency, quyền và phản hồi; từng tên được giải thích bên dưới khi xuất hiện. APIRouter: Nhóm đường dẫn API; prefix ghép với đường dẫn của decorator. Depends: FastAPI gọi thành phần phụ thuộc để lấy dữ liệu/kiểm quyền, thay vì khách tự gửi đối tượng này. HTTPException: Dừng luồng bằng lỗi HTTP với status_code/detail; không tự rollback. status: Các hằng số mã HTTP, như HTTP_409_CONFLICT =409.

**app/api/san_pham.py, dòng 6–6:**

```python
from sqlalchemy import func, or_, select, update
```

- Dòng 6: Import `func, or_, select, update`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. func: Biểu diễn hàm SQL như count/sum/sysdatetime, thực thi tại SQL Server. or_: Nối các điều kiện SQL bằng OR; không thay bằng or Python. select: Tạo truy vấn đọc; where/join/order_by bổ sung điều kiện. update: Tạo câu cập nhật; cần where để giới hạn bản ghi và commit để xác nhận.

**app/api/san_pham.py, dòng 7–7:**

```python
from sqlalchemy.exc import SQLAlchemyError
```

- Dòng 7: Import `SQLAlchemyError`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. SQLAlchemyError: Lớp lỗi chung của SQLAlchemy; xử lý503 theo code, không phải mọi lỗi Python.

**app/api/san_pham.py, dòng 8–8:**

```python
from sqlalchemy.orm import Session
```

- Dòng 8: Import `Session`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. Session: Phiên SQLAlchemy được truyền xuyên luồng; đóng sau request, không mở phiên khác cho từng bước.

Dòng 9–9: chỉ là khoảng trống phân tách trình bày.

**app/api/san_pham.py, dòng 10–10:**

```python
from app.core.phan_quyen import yeu_cau_vai_tro
```

- Dòng 10: Lấy `yeu_cau_vai_tro` từ module dự án `app.core.phan_quyen`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/api/san_pham.py, dòng 11–11:**

```python
from app.db.database import lay_phien_csdl
```

- Dòng 11: Lấy `lay_phien_csdl` từ module dự án `app.db.database`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/api/san_pham.py, dòng 12–12:**

```python
from app.models import BienTheSanPham, HinhAnhSanPham, LoaiAo, SanPham, VungThietKe
```

- Dòng 12: Lấy `BienTheSanPham, HinhAnhSanPham, LoaiAo, SanPham, VungThietKe` từ module dự án `app.models`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/api/san_pham.py, dòng 13–13:**

```python
from app.schemas.bien_the_san_pham import ThongTinBienTheSanPham
```

- Dòng 13: Lấy `ThongTinBienTheSanPham` từ module dự án `app.schemas.bien_the_san_pham`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/api/san_pham.py, dòng 14–14:**

```python
from app.schemas.hinh_anh_san_pham import ThongTinHinhAnhSanPham
```

- Dòng 14: Lấy `ThongTinHinhAnhSanPham` từ module dự án `app.schemas.hinh_anh_san_pham`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/api/san_pham.py, dòng 15–20:**

```python
from app.schemas.san_pham import (
    CapNhatSanPham,
    CapNhatTrangThaiSanPham,
    TaoSanPham,
    ThongTinSanPham,
)
```

- Dòng 15: Lấy `CapNhatSanPham, CapNhatTrangThaiSanPham, TaoSanPham, ThongTinSanPham` từ module dự án `app.schemas.san_pham`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/api/san_pham.py, dòng 21–21:**

```python
from app.schemas.vung_thiet_ke import ThongTinVungThietKe
```

- Dòng 21: Lấy `ThongTinVungThietKe` từ module dự án `app.schemas.vung_thiet_ke`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

Dòng 22–23: chỉ là khoảng trống phân tách trình bày.

**app/api/san_pham.py, dòng 24–24:**

```python
router = APIRouter(prefix="/san-pham", tags=["san-pham"])
```

- Dòng 24: Tính vế phải rồi gán cho `router`: `APIRouter(prefix='/san-pham', tags=['san-pham'])`. 

**app/api/san_pham.py, dòng 25–25:**

```python
PHAM_VI_INT_SQL_SERVER = range(-2_147_483_648, 2_147_483_648)
```

- Dòng 25: Tính vế phải rồi gán cho `PHAM_VI_INT_SQL_SERVER`: `range(-2147483648, 2147483648)`. 

Dòng 26–27: chỉ là khoảng trống phân tách trình bày.

### Hàm `_kiem_tra_loai_ao_dang_hoat_dong` — dòng 28–41

**Nhiệm vụ theo source:** Hàm phụ thực hiện các bước theo phần thân bên dưới; tên `_kiem_tra_loai_ao_dang_hoat_dong` không tự tạo endpoint.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- **Chú thích trả về:** `None`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `ma_loai_ao` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Mã loại/dáng áo; một loại có thể chứa nhiều sản phẩm. |
| `phien_csdl` | `Session` | `Không có — bắt buộc khi gọi trực tiếp` | Session do bên gọi truyền, tiếp tục cùng giao dịch; không tự nhận từ khách. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- Không xác định lời gọi đích nội bộ khác từ các tên import/tên gọi tường minh; lời gọi thư viện/động được đọc ngay trong khối source.

**Ai gọi/đăng ký tên này?**

- [app/api/san_pham.py](09_API_SAN_PHAM.md) — gọi ở dòng 249, 307.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.LoaiAo`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 38 | `422 (status.HTTP_422_UNPROCESSABLE_ENTITY)` | `'Loại áo không tồn tại hoặc đang ẩn'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/san_pham.py, dòng 28–41:**

```python
def _kiem_tra_loai_ao_dang_hoat_dong(
    ma_loai_ao: int, phien_csdl: Session
) -> None:
    # Giu khoa doc cho den khi luu xong de loai ao khong bi an giua chung.
    cau_lenh = (
        select(LoaiAo.ma_loai_ao)
        .where(LoaiAo.ma_loai_ao == ma_loai_ao, LoaiAo.trang_thai == 1)
        .with_hint(LoaiAo.__table__, "WITH (HOLDLOCK)", dialect_name="mssql")
    )
    if ma_loai_ao not in PHAM_VI_INT_SQL_SERVER or phien_csdl.scalar(cau_lenh) is None:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Loại áo không tồn tại hoặc đang ẩn",
        )
```

- Dòng 32: Tính vế phải rồi gán cho `cau_lenh`: `select(LoaiAo.ma_loai_ao).where(LoaiAo.ma_loai_ao == ma_loai_ao, LoaiAo.trang_thai == 1).with_hint(LoaiAo.__table__, 'WITH (HOLDLOCK)', dialect_name='mssql')`. 
  - `select(LoaiAo.ma_loai_ao).where(LoaiAo.ma_loai_ao == ma_loai_ao, LoaiAo.trang_thai == 1).with_hint`: Gắn gợi ý SQL Server: HOLDLOCK giữ khóa đọc theo phạm vi giao dịch; UPDLOCK khóa cập nhật; ROWLOCK yêu cầu ưu tiên khóa dòng, vẫn có thể nâng cấp khóa.
  - `select(LoaiAo.ma_loai_ao).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
- Dòng 37: Kiểm điều kiện `ma_loai_ao not in PHAM_VI_INT_SQL_SERVER or phien_csdl.scalar(cau_lenh) is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 38: Ném `HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail='Loại áo không tồn tại hoặc đang ẩn')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 37 `ma_loai_ao not in PHAM_VI_INT_SQL_SERVER or phien_csdl.scalar(cau_lenh) is None`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: Không có return giá trị rõ ràng; nếu có yield thì bên dùng nhận giá trị qua generator, nếu đi hết thân bình thường thì trả None.
Dòng 42–43: chỉ là khoảng trống phân tách trình bày.

### Hàm `_kiem_tra_san_pham_dang_hoat_dong` — dòng 44–54

**Nhiệm vụ theo source:** Hàm phụ thực hiện các bước theo phần thân bên dưới; tên `_kiem_tra_san_pham_dang_hoat_dong` không tự tạo endpoint.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- **Chú thích trả về:** `None`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `ma_san_pham` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Mã sản phẩm cụ thể; khác MaLoaiAo và MaBienThe. |
| `phien_csdl` | `Session` | `Không có — bắt buộc khi gọi trực tiếp` | Session do bên gọi truyền, tiếp tục cùng giao dịch; không tự nhận từ khách. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- Không xác định lời gọi đích nội bộ khác từ các tên import/tên gọi tường minh; lời gọi thư viện/động được đọc ngay trong khối source.

**Ai gọi/đăng ký tên này?**

- [app/api/san_pham.py](09_API_SAN_PHAM.md) — gọi ở dòng 174, 207, 228.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.SanPham`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 52 | `404 (status.HTTP_404_NOT_FOUND)` | `'Không tìm thấy sản phẩm'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/san_pham.py, dòng 44–54:**

```python
def _kiem_tra_san_pham_dang_hoat_dong(ma_san_pham: int, phien_csdl: Session) -> None:
    # Giu khoa doc san pham trong luc doc du lieu lien quan.
    cau_lenh = (
        select(SanPham.ma_san_pham)
        .where(SanPham.ma_san_pham == ma_san_pham, SanPham.trang_thai == 1)
        .with_hint(SanPham.__table__, "WITH (HOLDLOCK)", dialect_name="mssql")
    )
    if ma_san_pham not in PHAM_VI_INT_SQL_SERVER or phien_csdl.scalar(cau_lenh) is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy sản phẩm"
        )
```

- Dòng 46: Tính vế phải rồi gán cho `cau_lenh`: `select(SanPham.ma_san_pham).where(SanPham.ma_san_pham == ma_san_pham, SanPham.trang_thai == 1).with_hint(SanPham.__table__, 'WITH (HOLDLOCK)', dialect_name='mssql')`. 
  - `select(SanPham.ma_san_pham).where(SanPham.ma_san_pham == ma_san_pham, SanPham.trang_thai == 1).with_hint`: Gắn gợi ý SQL Server: HOLDLOCK giữ khóa đọc theo phạm vi giao dịch; UPDLOCK khóa cập nhật; ROWLOCK yêu cầu ưu tiên khóa dòng, vẫn có thể nâng cấp khóa.
  - `select(SanPham.ma_san_pham).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
- Dòng 51: Kiểm điều kiện `ma_san_pham not in PHAM_VI_INT_SQL_SERVER or phien_csdl.scalar(cau_lenh) is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 52: Ném `HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Không tìm thấy sản phẩm')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 51 `ma_san_pham not in PHAM_VI_INT_SQL_SERVER or phien_csdl.scalar(cau_lenh) is None`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: Không có return giá trị rõ ràng; nếu có yield thì bên dùng nhận giá trị qua generator, nếu đi hết thân bình thường thì trả None.
Dòng 55–56: chỉ là khoảng trống phân tách trình bày.

### Hàm `lay_danh_sach_san_pham` — dòng 57–79

**Nhiệm vụ theo source:** Lay san pham dang hoat dong theo ma tang dan, co the loc theo loai ao.

- **HTTP:** `GET /san-pham`. Decorator từ dòng 57.
- **Response Schema:** `list[ThongTinSanPham]`; khác chú thích return Python.
- **Mã thành công cấu hình:** `200`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `Depends(lay_phien_csdl)`
- Không thấy dependency vai trò/người dùng tại khai báo này; không tự gán nhãn chỉ Admin vì tên hàm. Nếu có kiểm khác phải chỉ đúng dòng trong thân.
- **Chú thích trả về:** `Sequence[SanPham]`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |
| `ma_loai_ao` | `int \| None` | `None` | Tham số query nếu là kiểu đơn không khai báo nguồn khác; đối chiếu annotation/default trong chữ ký. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Frontend có các chỗ gọi cùng nhóm URL: `app/static/js/dang_ao.js:30`, `app/static/js/dat_hang.js:59`, `app/static/js/don_hang.js:181`, `app/static/js/gio_hang.js:43`, `app/static/js/gio_hang.js:44`, `app/static/js/gio_hang.js:45`, `app/static/js/khach_hang.js:47`, `app/static/js/khach_hang.js:99`, `app/static/js/khach_hang.js:126`, `app/static/js/quan_tri_san_pham.js:47`, `app/static/js/quan_tri_san_pham.js:108`, `app/static/js/quan_tri_san_pham.js:337`, `app/static/js/quan_tri_san_pham.js:368`, `app/static/js/quan_tri_tai_anh.js:115`, `app/static/js/quan_tri_vung_thiet_ke.js:95`, `app/static/js/quan_tri_vung_thiet_ke.js:103`, `app/static/js/quan_tri_vung_thiet_ke.js:549`, `app/static/js/san_pham.js:52`, `app/static/js/san_pham.js:53`, `app/static/js/thiet_ke.js:89`, `app/static/js/thiet_ke.js:95`, `app/static/js/thiet_ke_nen_tang.js:429`, `app/static/js/thiet_ke_nen_tang.js:430`, `app/static/js/thiet_ke_nen_tang.js:494`, `app/static/js/thiet_ke_nen_tang.js:830`, `app/static/js/thiet_ke_nen_tang.js:983`. Đây là chỉ mục theo tiền tố chuỗi; không khẳng định mọi dòng gọi đúng endpoint con này. Đối chiếu chuỗi URL và phuong_thuc.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.SanPham`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 76 | `503 (status.HTTP_503_SERVICE_UNAVAILABLE)` | `'Không thể đọc danh sách sản phẩm'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/san_pham.py, dòng 57–74:**

```python
@router.get("", response_model=list[ThongTinSanPham])
def lay_danh_sach_san_pham(
    phien_csdl: Session = Depends(lay_phien_csdl),
    ma_loai_ao: int | None = None,
) -> Sequence[SanPham]:
    """Lay san pham dang hoat dong theo ma tang dan, co the loc theo loai ao."""
    cau_lenh = (
        select(SanPham)
        .where(SanPham.trang_thai == 1)
        .order_by(SanPham.ma_san_pham.asc())
    )
    if ma_loai_ao is not None:
        if ma_loai_ao not in PHAM_VI_INT_SQL_SERVER:
            return []
        cau_lenh = cau_lenh.where(SanPham.ma_loai_ao == ma_loai_ao)

    try:
        return phien_csdl.execute(cau_lenh).scalars().all()
```

- Dòng 62: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 63: Tính vế phải rồi gán cho `cau_lenh`: `select(SanPham).where(SanPham.trang_thai == 1).order_by(SanPham.ma_san_pham.asc())`. 
  - `select(SanPham).where(SanPham.trang_thai == 1).order_by`: Sắp xếp ổn định theo cột, asc tăng/desc giảm; đặc biệt quan trọng khi chọn giỏ mới nhất hoặc thứ tự khóa.
  - `select(SanPham).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
- Dòng 68: Kiểm điều kiện `ma_loai_ao is not None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 69: Kiểm điều kiện `ma_loai_ao not in PHAM_VI_INT_SQL_SERVER`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 70: Kết thúc nhánh hiện tại và trả `[]`. 
- Dòng 71: Tính vế phải rồi gán cho `cau_lenh`: `cau_lenh.where(SanPham.ma_loai_ao == ma_loai_ao)`. 
  - `cau_lenh.where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
- Dòng 73: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 74: Kết thúc nhánh hiện tại và trả `phien_csdl.execute(cau_lenh).scalars().all()`. 
  - `phien_csdl.execute(cau_lenh).scalars().all`: Thu hết các phần tử kết quả. Danh sách rỗng hợp lệ; không đồng nghĩa404 nếu code không chủ động báo.
  - `phien_csdl.execute(cau_lenh).scalars`: Lấy chuỗi phần tử cột/đối tượng đầu thay vì tuple hàng; Session.scalars thực hiện câu SQL, Result.scalars chuyển cách đọc kết quả.
  - `phien_csdl.execute`: Thực hiện câu SQLAlchemy trong Session; kết quả có thể là các hàng, cần scalars/mappings theo cách lấy dữ liệu.

**app/api/san_pham.py, dòng 75–79:**

```python
    except SQLAlchemyError as loi:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể đọc danh sách sản phẩm",
        ) from loi
```

- Dòng 75: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 76: Ném `HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail='Không thể đọc danh sách sản phẩm')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 68 `ma_loai_ao is not None`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Bỏ hoặc đảo điều kiện làm phần xử lý chỉ dành cho trường hợp đó chạy sai/không chạy.
- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 70 trả `[]`; dòng 74 trả `phien_csdl.execute(cau_lenh).scalars().all()`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [lay_phien_csdl](02_DATABASE.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 80–81: chỉ là khoảng trống phân tách trình bày.

### Hàm `lay_tat_ca_san_pham_cho_quan_tri` — dòng 82–93

**Nhiệm vụ theo source:** Đọc cả sản phẩm đã ngừng kinh doanh, chỉ dành cho quản trị.

- **HTTP:** `GET /san-pham/quan-tri/danh-sach`. Decorator từ dòng 82.
- **Response Schema:** `list[ThongTinSanPham]`; khác chú thích return Python.
- **Mã thành công cấu hình:** `200`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `[Depends(yeu_cau_vai_tro('quan_tri'))]`; `Depends(lay_phien_csdl)`
- **Chú thích trả về:** `Sequence[SanPham]`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [yeu_cau_vai_tro](05_PHAN_QUYEN.md) — source dòng 9; xem thân hàm đó để theo tiếp tác động.
- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Frontend có các chỗ gọi cùng nhóm URL: `app/static/js/dang_ao.js:30`, `app/static/js/dat_hang.js:59`, `app/static/js/don_hang.js:181`, `app/static/js/gio_hang.js:43`, `app/static/js/gio_hang.js:44`, `app/static/js/gio_hang.js:45`, `app/static/js/khach_hang.js:47`, `app/static/js/khach_hang.js:99`, `app/static/js/khach_hang.js:126`, `app/static/js/quan_tri_san_pham.js:47`, `app/static/js/quan_tri_san_pham.js:108`, `app/static/js/quan_tri_san_pham.js:337`, `app/static/js/quan_tri_san_pham.js:368`, `app/static/js/quan_tri_tai_anh.js:115`, `app/static/js/quan_tri_vung_thiet_ke.js:95`, `app/static/js/quan_tri_vung_thiet_ke.js:103`, `app/static/js/quan_tri_vung_thiet_ke.js:549`, `app/static/js/san_pham.js:52`, `app/static/js/san_pham.js:53`, `app/static/js/thiet_ke.js:89`, `app/static/js/thiet_ke.js:95`, `app/static/js/thiet_ke_nen_tang.js:429`, `app/static/js/thiet_ke_nen_tang.js:430`, `app/static/js/thiet_ke_nen_tang.js:494`, `app/static/js/thiet_ke_nen_tang.js:830`, `app/static/js/thiet_ke_nen_tang.js:983`. Đây là chỉ mục theo tiền tố chuỗi; không khẳng định mọi dòng gọi đúng endpoint con này. Đối chiếu chuỗi URL và phuong_thuc.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.SanPham`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 93 | `503` | `'Không thể đọc toàn bộ sản phẩm'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/san_pham.py, dòng 82–93:**

```python
@router.get(
    "/quan-tri/danh-sach", response_model=list[ThongTinSanPham],
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def lay_tat_ca_san_pham_cho_quan_tri(
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> Sequence[SanPham]:
    """Đọc cả sản phẩm đã ngừng kinh doanh, chỉ dành cho quản trị."""
    try:
        return phien_csdl.scalars(select(SanPham).order_by(SanPham.ma_san_pham)).all()
    except SQLAlchemyError as loi:
        raise HTTPException(503, "Không thể đọc toàn bộ sản phẩm") from loi
```

- Dòng 89: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 90: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 91: Kết thúc nhánh hiện tại và trả `phien_csdl.scalars(select(SanPham).order_by(SanPham.ma_san_pham)).all()`. 
  - `phien_csdl.scalars(select(SanPham).order_by(SanPham.ma_san_pham)).all`: Thu hết các phần tử kết quả. Danh sách rỗng hợp lệ; không đồng nghĩa404 nếu code không chủ động báo.
  - `phien_csdl.scalars`: Lấy chuỗi phần tử cột/đối tượng đầu thay vì tuple hàng; Session.scalars thực hiện câu SQL, Result.scalars chuyển cách đọc kết quả.
  - `select(SanPham).order_by`: Sắp xếp ổn định theo cột, asc tăng/desc giảm; đặc biệt quan trọng khi chọn giỏ mới nhất hoặc thứ tự khóa.
- Dòng 92: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 93: Ném `HTTPException(503, 'Không thể đọc toàn bộ sản phẩm')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 91 trả `phien_csdl.scalars(select(SanPham).order_by(SanPham.ma_san_pham)).all()`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [yeu_cau_vai_tro](05_PHAN_QUYEN.md), [lay_phien_csdl](02_DATABASE.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 94–95: chỉ là khoảng trống phân tách trình bày.

### Hàm `doc_anh_san_pham_cho_quan_tri` — dòng 96–111

**Nhiệm vụ theo source:** Chỉ đọc ảnh có sẵn để hiển thị sản phẩm kể cả khi đã ngừng bán.

- **HTTP:** `GET /san-pham/quan-tri/{ma_san_pham}/hinh-anh`. Decorator từ dòng 96.
- **Response Schema:** `list[ThongTinHinhAnhSanPham]`; khác chú thích return Python.
- **Mã thành công cấu hình:** `200`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `[Depends(yeu_cau_vai_tro('quan_tri'))]`; `Depends(lay_phien_csdl)`
- **Chú thích trả về:** `Sequence[HinhAnhSanPham]`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `ma_san_pham` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Tham số đường dẫn URL, FastAPI chuyển/kiểm kiểu theo annotation. |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [yeu_cau_vai_tro](05_PHAN_QUYEN.md) — source dòng 9; xem thân hàm đó để theo tiếp tác động.
- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Frontend có các chỗ gọi cùng nhóm URL: `app/static/js/dang_ao.js:30`, `app/static/js/dat_hang.js:59`, `app/static/js/don_hang.js:181`, `app/static/js/gio_hang.js:43`, `app/static/js/gio_hang.js:44`, `app/static/js/gio_hang.js:45`, `app/static/js/khach_hang.js:47`, `app/static/js/khach_hang.js:99`, `app/static/js/khach_hang.js:126`, `app/static/js/quan_tri_san_pham.js:47`, `app/static/js/quan_tri_san_pham.js:108`, `app/static/js/quan_tri_san_pham.js:337`, `app/static/js/quan_tri_san_pham.js:368`, `app/static/js/quan_tri_tai_anh.js:115`, `app/static/js/quan_tri_vung_thiet_ke.js:95`, `app/static/js/quan_tri_vung_thiet_ke.js:103`, `app/static/js/quan_tri_vung_thiet_ke.js:549`, `app/static/js/san_pham.js:52`, `app/static/js/san_pham.js:53`, `app/static/js/thiet_ke.js:89`, `app/static/js/thiet_ke.js:95`, `app/static/js/thiet_ke_nen_tang.js:429`, `app/static/js/thiet_ke_nen_tang.js:430`, `app/static/js/thiet_ke_nen_tang.js:494`, `app/static/js/thiet_ke_nen_tang.js:830`, `app/static/js/thiet_ke_nen_tang.js:983`. Đây là chỉ mục theo tiền tố chuỗi; không khẳng định mọi dòng gọi đúng endpoint con này. Đối chiếu chuỗi URL và phuong_thuc.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.HinhAnhSanPham`, `dbo.SanPham`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 106 | `404` | `'Không tìm thấy sản phẩm'` |
| 111 | `503` | `'Không thể đọc ảnh sản phẩm'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/san_pham.py, dòng 96–111:**

```python
@router.get(
    "/quan-tri/{ma_san_pham}/hinh-anh", response_model=list[ThongTinHinhAnhSanPham],
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def doc_anh_san_pham_cho_quan_tri(
    ma_san_pham: int, phien_csdl: Session = Depends(lay_phien_csdl),
) -> Sequence[HinhAnhSanPham]:
    """Chỉ đọc ảnh có sẵn để hiển thị sản phẩm kể cả khi đã ngừng bán."""
    try:
        if ma_san_pham not in PHAM_VI_INT_SQL_SERVER or phien_csdl.get(SanPham, ma_san_pham) is None:
            raise HTTPException(404, "Không tìm thấy sản phẩm")
        return phien_csdl.scalars(select(HinhAnhSanPham).where(
            HinhAnhSanPham.ma_san_pham == ma_san_pham,
        ).order_by(HinhAnhSanPham.la_anh_chinh.desc(), HinhAnhSanPham.ma_hinh_anh)).all()
    except SQLAlchemyError as loi:
        raise HTTPException(503, "Không thể đọc ảnh sản phẩm") from loi
```

- Dòng 103: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 104: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 105: Kiểm điều kiện `ma_san_pham not in PHAM_VI_INT_SQL_SERVER or phien_csdl.get(SanPham, ma_san_pham) is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 106: Ném `HTTPException(404, 'Không tìm thấy sản phẩm')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 107: Kết thúc nhánh hiện tại và trả `phien_csdl.scalars(select(HinhAnhSanPham).where(HinhAnhSanPham.ma_san_pham == ma_san_pham).order_by(HinhAnhSanPham.la_anh_chinh.desc(), HinhAnhSanPham.ma_hinh_anh)).all()`. 
  - `phien_csdl.scalars(select(HinhAnhSanPham).where(HinhAnhSanPham.ma_san_pham == ma_san_pham).order_by(HinhAnhSanPham.la_anh_chinh.desc(), HinhAnhSanPham.ma_hinh_anh)).all`: Thu hết các phần tử kết quả. Danh sách rỗng hợp lệ; không đồng nghĩa404 nếu code không chủ động báo.
  - `select(HinhAnhSanPham).where(HinhAnhSanPham.ma_san_pham == ma_san_pham).order_by`: Sắp xếp ổn định theo cột, asc tăng/desc giảm; đặc biệt quan trọng khi chọn giỏ mới nhất hoặc thứ tự khóa.
  - `select(HinhAnhSanPham).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
- Dòng 110: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 111: Ném `HTTPException(503, 'Không thể đọc ảnh sản phẩm')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 105 `ma_san_pham not in PHAM_VI_INT_SQL_SERVER or phien_csdl.get(SanPham, ma_san_pham) is None`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 107 trả `phien_csdl.scalars(select(HinhAnhSanPham).where(HinhAnhSanPham.ma_san_pham == ma_san_pham).order_by(… (xem đầy đủ trong khối source)`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [yeu_cau_vai_tro](05_PHAN_QUYEN.md), [lay_phien_csdl](02_DATABASE.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 112–113: chỉ là khoảng trống phân tách trình bày.

### Hàm `doc_vung_thiet_ke_cho_quan_tri` — dòng 114–129

**Nhiệm vụ theo source:** Đọc vùng của cả sản phẩm ngừng bán để quản trị cấu hình và giá in.

- **HTTP:** `GET /san-pham/quan-tri/{ma_san_pham}/vung-thiet-ke`. Decorator từ dòng 114.
- **Response Schema:** `list[ThongTinVungThietKe]`; khác chú thích return Python.
- **Mã thành công cấu hình:** `200`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `[Depends(yeu_cau_vai_tro('quan_tri'))]`; `Depends(lay_phien_csdl)`
- **Chú thích trả về:** `Sequence[VungThietKe]`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `ma_san_pham` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Tham số đường dẫn URL, FastAPI chuyển/kiểm kiểu theo annotation. |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [yeu_cau_vai_tro](05_PHAN_QUYEN.md) — source dòng 9; xem thân hàm đó để theo tiếp tác động.
- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Frontend có các chỗ gọi cùng nhóm URL: `app/static/js/dang_ao.js:30`, `app/static/js/dat_hang.js:59`, `app/static/js/don_hang.js:181`, `app/static/js/gio_hang.js:43`, `app/static/js/gio_hang.js:44`, `app/static/js/gio_hang.js:45`, `app/static/js/khach_hang.js:47`, `app/static/js/khach_hang.js:99`, `app/static/js/khach_hang.js:126`, `app/static/js/quan_tri_san_pham.js:47`, `app/static/js/quan_tri_san_pham.js:108`, `app/static/js/quan_tri_san_pham.js:337`, `app/static/js/quan_tri_san_pham.js:368`, `app/static/js/quan_tri_tai_anh.js:115`, `app/static/js/quan_tri_vung_thiet_ke.js:95`, `app/static/js/quan_tri_vung_thiet_ke.js:103`, `app/static/js/quan_tri_vung_thiet_ke.js:549`, `app/static/js/san_pham.js:52`, `app/static/js/san_pham.js:53`, `app/static/js/thiet_ke.js:89`, `app/static/js/thiet_ke.js:95`, `app/static/js/thiet_ke_nen_tang.js:429`, `app/static/js/thiet_ke_nen_tang.js:430`, `app/static/js/thiet_ke_nen_tang.js:494`, `app/static/js/thiet_ke_nen_tang.js:830`, `app/static/js/thiet_ke_nen_tang.js:983`. Đây là chỉ mục theo tiền tố chuỗi; không khẳng định mọi dòng gọi đúng endpoint con này. Đối chiếu chuỗi URL và phuong_thuc.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.SanPham`, `dbo.VungThietKe`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 124 | `404` | `'Không tìm thấy sản phẩm'` |
| 129 | `503` | `'Không thể đọc vùng thiết kế của sản phẩm'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/san_pham.py, dòng 114–129:**

```python
@router.get(
    "/quan-tri/{ma_san_pham}/vung-thiet-ke", response_model=list[ThongTinVungThietKe],
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def doc_vung_thiet_ke_cho_quan_tri(
    ma_san_pham: int, phien_csdl: Session = Depends(lay_phien_csdl),
) -> Sequence[VungThietKe]:
    """Đọc vùng của cả sản phẩm ngừng bán để quản trị cấu hình và giá in."""
    try:
        if ma_san_pham not in PHAM_VI_INT_SQL_SERVER or phien_csdl.get(SanPham, ma_san_pham) is None:
            raise HTTPException(404, "Không tìm thấy sản phẩm")
        return phien_csdl.scalars(select(VungThietKe).where(
            VungThietKe.ma_san_pham == ma_san_pham,
        ).order_by(VungThietKe.ma_vung_thiet_ke)).all()
    except SQLAlchemyError as loi:
        raise HTTPException(503, "Không thể đọc vùng thiết kế của sản phẩm") from loi
```

- Dòng 121: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 122: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 123: Kiểm điều kiện `ma_san_pham not in PHAM_VI_INT_SQL_SERVER or phien_csdl.get(SanPham, ma_san_pham) is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 124: Ném `HTTPException(404, 'Không tìm thấy sản phẩm')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 125: Kết thúc nhánh hiện tại và trả `phien_csdl.scalars(select(VungThietKe).where(VungThietKe.ma_san_pham == ma_san_pham).order_by(VungThietKe.ma_vung_thiet_ke)).all()`. 
  - `phien_csdl.scalars(select(VungThietKe).where(VungThietKe.ma_san_pham == ma_san_pham).order_by(VungThietKe.ma_vung_thiet_ke)).all`: Thu hết các phần tử kết quả. Danh sách rỗng hợp lệ; không đồng nghĩa404 nếu code không chủ động báo.
  - `select(VungThietKe).where(VungThietKe.ma_san_pham == ma_san_pham).order_by`: Sắp xếp ổn định theo cột, asc tăng/desc giảm; đặc biệt quan trọng khi chọn giỏ mới nhất hoặc thứ tự khóa.
  - `select(VungThietKe).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
- Dòng 128: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 129: Ném `HTTPException(503, 'Không thể đọc vùng thiết kế của sản phẩm')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 123 `ma_san_pham not in PHAM_VI_INT_SQL_SERVER or phien_csdl.get(SanPham, ma_san_pham) is None`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 125 trả `phien_csdl.scalars(select(VungThietKe).where(VungThietKe.ma_san_pham == ma_san_pham).order_by(VungTh… (xem đầy đủ trong khối source)`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [yeu_cau_vai_tro](05_PHAN_QUYEN.md), [lay_phien_csdl](02_DATABASE.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 130–131: chỉ là khoảng trống phân tách trình bày.

### Hàm `lay_chi_tiet_san_pham` — dòng 132–156

**Nhiệm vụ theo source:** Lay chi tiet san pham dang hoat dong theo ma.

- **HTTP:** `GET /san-pham/{ma_san_pham}`. Decorator từ dòng 132.
- **Response Schema:** `ThongTinSanPham`; khác chú thích return Python.
- **Mã thành công cấu hình:** `200`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `Depends(lay_phien_csdl)`
- Không thấy dependency vai trò/người dùng tại khai báo này; không tự gán nhãn chỉ Admin vì tên hàm. Nếu có kiểm khác phải chỉ đúng dòng trong thân.
- **Chú thích trả về:** `SanPham`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `ma_san_pham` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Tham số đường dẫn URL, FastAPI chuyển/kiểm kiểu theo annotation. |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Frontend có các chỗ gọi cùng nhóm URL: `app/static/js/dang_ao.js:30`, `app/static/js/dat_hang.js:59`, `app/static/js/don_hang.js:181`, `app/static/js/gio_hang.js:43`, `app/static/js/gio_hang.js:44`, `app/static/js/gio_hang.js:45`, `app/static/js/khach_hang.js:47`, `app/static/js/khach_hang.js:99`, `app/static/js/khach_hang.js:126`, `app/static/js/quan_tri_san_pham.js:47`, `app/static/js/quan_tri_san_pham.js:108`, `app/static/js/quan_tri_san_pham.js:337`, `app/static/js/quan_tri_san_pham.js:368`, `app/static/js/quan_tri_tai_anh.js:115`, `app/static/js/quan_tri_vung_thiet_ke.js:95`, `app/static/js/quan_tri_vung_thiet_ke.js:103`, `app/static/js/quan_tri_vung_thiet_ke.js:549`, `app/static/js/san_pham.js:52`, `app/static/js/san_pham.js:53`, `app/static/js/thiet_ke.js:89`, `app/static/js/thiet_ke.js:95`, `app/static/js/thiet_ke_nen_tang.js:429`, `app/static/js/thiet_ke_nen_tang.js:430`, `app/static/js/thiet_ke_nen_tang.js:494`, `app/static/js/thiet_ke_nen_tang.js:830`, `app/static/js/thiet_ke_nen_tang.js:983`. Đây là chỉ mục theo tiền tố chuỗi; không khẳng định mọi dòng gọi đúng endpoint con này. Đối chiếu chuỗi URL và phuong_thuc.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.SanPham`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 145 | `503 (status.HTTP_503_SERVICE_UNAVAILABLE)` | `'Không thể đọc thông tin sản phẩm'` |
| 151 | `404 (status.HTTP_404_NOT_FOUND)` | `'Không tìm thấy sản phẩm'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/san_pham.py, dòng 132–149:**

```python
@router.get("/{ma_san_pham}", response_model=ThongTinSanPham)
def lay_chi_tiet_san_pham(
    ma_san_pham: int,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> SanPham:
    """Lay chi tiet san pham dang hoat dong theo ma."""
    cau_lenh = select(SanPham).where(
        SanPham.ma_san_pham == ma_san_pham,
        SanPham.trang_thai == 1,
    )
    try:
        san_pham = phien_csdl.scalar(cau_lenh)
    except SQLAlchemyError as loi:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể đọc thông tin sản phẩm",
        ) from loi

```

- Dòng 137: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 138: Tính vế phải rồi gán cho `cau_lenh`: `select(SanPham).where(SanPham.ma_san_pham == ma_san_pham, SanPham.trang_thai == 1)`. 
- Dòng 142: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 143: Tính vế phải rồi gán cho `san_pham`: `phien_csdl.scalar(cau_lenh)`. 
  - `phien_csdl.scalar`: Với Session.scalar: thực hiện câu và lấy giá trị đầu của hàng đầu hoặc None. Khi func.scalar_subquery/biểu thức khác thì đọc đúng ngữ cảnh, không tự coi là chạy Session.
- Dòng 144: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 145: Ném `HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail='Không thể đọc thông tin sản phẩm')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.

**app/api/san_pham.py, dòng 150–156:**

```python
    if san_pham is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Không tìm thấy sản phẩm",
        )

    return san_pham
```

- Dòng 150: Kiểm điều kiện `san_pham is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 151: Ném `HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Không tìm thấy sản phẩm')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 156: Kết thúc nhánh hiện tại và trả `san_pham`. 


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 150 `san_pham is None`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 156 trả `san_pham`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [lay_phien_csdl](02_DATABASE.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 157–158: chỉ là khoảng trống phân tách trình bày.

### Hàm `lay_danh_sach_bien_the` — dòng 159–180

**Nhiệm vụ theo source:** Lay bien the dang hoat dong cua san pham theo ma tang dan.

- **HTTP:** `GET /san-pham/{ma_san_pham}/bien-the`. Decorator từ dòng 159.
- **Response Schema:** `list[ThongTinBienTheSanPham]`; khác chú thích return Python.
- **Mã thành công cấu hình:** `200`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `Depends(lay_phien_csdl)`
- Không thấy dependency vai trò/người dùng tại khai báo này; không tự gán nhãn chỉ Admin vì tên hàm. Nếu có kiểm khác phải chỉ đúng dòng trong thân.
- **Chú thích trả về:** `Sequence[BienTheSanPham]`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `ma_san_pham` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Tham số đường dẫn URL, FastAPI chuyển/kiểm kiểu theo annotation. |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.
- [_kiem_tra_san_pham_dang_hoat_dong](09_API_SAN_PHAM.md) — source dòng 44; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Frontend có các chỗ gọi cùng nhóm URL: `app/static/js/dang_ao.js:30`, `app/static/js/dat_hang.js:59`, `app/static/js/don_hang.js:181`, `app/static/js/gio_hang.js:43`, `app/static/js/gio_hang.js:44`, `app/static/js/gio_hang.js:45`, `app/static/js/khach_hang.js:47`, `app/static/js/khach_hang.js:99`, `app/static/js/khach_hang.js:126`, `app/static/js/quan_tri_san_pham.js:47`, `app/static/js/quan_tri_san_pham.js:108`, `app/static/js/quan_tri_san_pham.js:337`, `app/static/js/quan_tri_san_pham.js:368`, `app/static/js/quan_tri_tai_anh.js:115`, `app/static/js/quan_tri_vung_thiet_ke.js:95`, `app/static/js/quan_tri_vung_thiet_ke.js:103`, `app/static/js/quan_tri_vung_thiet_ke.js:549`, `app/static/js/san_pham.js:52`, `app/static/js/san_pham.js:53`, `app/static/js/thiet_ke.js:89`, `app/static/js/thiet_ke.js:95`, `app/static/js/thiet_ke_nen_tang.js:429`, `app/static/js/thiet_ke_nen_tang.js:430`, `app/static/js/thiet_ke_nen_tang.js:494`, `app/static/js/thiet_ke_nen_tang.js:830`, `app/static/js/thiet_ke_nen_tang.js:983`. Đây là chỉ mục theo tiền tố chuỗi; không khẳng định mọi dòng gọi đúng endpoint con này. Đối chiếu chuỗi URL và phuong_thuc.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.BienTheSanPham`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 177 | `503 (status.HTTP_503_SERVICE_UNAVAILABLE)` | `'Không thể đọc danh sách biến thể sản phẩm'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/san_pham.py, dòng 159–176:**

```python
@router.get("/{ma_san_pham}/bien-the", response_model=list[ThongTinBienTheSanPham])
def lay_danh_sach_bien_the(
    ma_san_pham: int,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> Sequence[BienTheSanPham]:
    """Lay bien the dang hoat dong cua san pham theo ma tang dan."""
    cau_lenh_bien_the = (
        select(BienTheSanPham)
        .where(
            BienTheSanPham.ma_san_pham == ma_san_pham,
            BienTheSanPham.trang_thai == 1,
        )
        .order_by(BienTheSanPham.ma_bien_the.asc())
    )
    try:
        _kiem_tra_san_pham_dang_hoat_dong(ma_san_pham, phien_csdl)
        return phien_csdl.scalars(cau_lenh_bien_the).all()
    except SQLAlchemyError as loi:
```

- Dòng 164: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 165: Tính vế phải rồi gán cho `cau_lenh_bien_the`: `select(BienTheSanPham).where(BienTheSanPham.ma_san_pham == ma_san_pham, BienTheSanPham.trang_thai == 1).order_by(BienTheSanPham.ma_bien_the.asc())`. 
  - `select(BienTheSanPham).where(BienTheSanPham.ma_san_pham == ma_san_pham, BienTheSanPham.trang_thai == 1).order_by`: Sắp xếp ổn định theo cột, asc tăng/desc giảm; đặc biệt quan trọng khi chọn giỏ mới nhất hoặc thứ tự khóa.
  - `select(BienTheSanPham).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
- Dòng 173: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 174: Thực hiện `_kiem_tra_san_pham_dang_hoat_dong(ma_san_pham, phien_csdl)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 175: Kết thúc nhánh hiện tại và trả `phien_csdl.scalars(cau_lenh_bien_the).all()`. 
  - `phien_csdl.scalars(cau_lenh_bien_the).all`: Thu hết các phần tử kết quả. Danh sách rỗng hợp lệ; không đồng nghĩa404 nếu code không chủ động báo.
- Dòng 176: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.

**app/api/san_pham.py, dòng 177–180:**

```python
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể đọc danh sách biến thể sản phẩm",
        ) from loi
```

- Dòng 177: Ném `HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail='Không thể đọc danh sách biến thể sản phẩm')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 175 trả `phien_csdl.scalars(cau_lenh_bien_the).all()`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [lay_phien_csdl](02_DATABASE.md), [_kiem_tra_san_pham_dang_hoat_dong](09_API_SAN_PHAM.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 181–182: chỉ là khoảng trống phân tách trình bày.

### Hàm `lay_danh_sach_hinh_anh` — dòng 183–213

**Nhiệm vụ theo source:** Lay anh chung va anh cua bien the dang hoat dong.

- **HTTP:** `GET /san-pham/{ma_san_pham}/hinh-anh`. Decorator từ dòng 183.
- **Response Schema:** `list[ThongTinHinhAnhSanPham]`; khác chú thích return Python.
- **Mã thành công cấu hình:** `200`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `Depends(lay_phien_csdl)`
- Không thấy dependency vai trò/người dùng tại khai báo này; không tự gán nhãn chỉ Admin vì tên hàm. Nếu có kiểm khác phải chỉ đúng dòng trong thân.
- **Chú thích trả về:** `Sequence[HinhAnhSanPham]`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `ma_san_pham` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Tham số đường dẫn URL, FastAPI chuyển/kiểm kiểu theo annotation. |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.
- [_kiem_tra_san_pham_dang_hoat_dong](09_API_SAN_PHAM.md) — source dòng 44; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Frontend có các chỗ gọi cùng nhóm URL: `app/static/js/dang_ao.js:30`, `app/static/js/dat_hang.js:59`, `app/static/js/don_hang.js:181`, `app/static/js/gio_hang.js:43`, `app/static/js/gio_hang.js:44`, `app/static/js/gio_hang.js:45`, `app/static/js/khach_hang.js:47`, `app/static/js/khach_hang.js:99`, `app/static/js/khach_hang.js:126`, `app/static/js/quan_tri_san_pham.js:47`, `app/static/js/quan_tri_san_pham.js:108`, `app/static/js/quan_tri_san_pham.js:337`, `app/static/js/quan_tri_san_pham.js:368`, `app/static/js/quan_tri_tai_anh.js:115`, `app/static/js/quan_tri_vung_thiet_ke.js:95`, `app/static/js/quan_tri_vung_thiet_ke.js:103`, `app/static/js/quan_tri_vung_thiet_ke.js:549`, `app/static/js/san_pham.js:52`, `app/static/js/san_pham.js:53`, `app/static/js/thiet_ke.js:89`, `app/static/js/thiet_ke.js:95`, `app/static/js/thiet_ke_nen_tang.js:429`, `app/static/js/thiet_ke_nen_tang.js:430`, `app/static/js/thiet_ke_nen_tang.js:494`, `app/static/js/thiet_ke_nen_tang.js:830`, `app/static/js/thiet_ke_nen_tang.js:983`. Đây là chỉ mục theo tiền tố chuỗi; không khẳng định mọi dòng gọi đúng endpoint con này. Đối chiếu chuỗi URL và phuong_thuc.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.BienTheSanPham`, `dbo.HinhAnhSanPham`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 210 | `503 (status.HTTP_503_SERVICE_UNAVAILABLE)` | `'Không thể đọc danh sách hình ảnh sản phẩm'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/san_pham.py, dòng 183–200:**

```python
@router.get("/{ma_san_pham}/hinh-anh", response_model=list[ThongTinHinhAnhSanPham])
def lay_danh_sach_hinh_anh(
    ma_san_pham: int,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> Sequence[HinhAnhSanPham]:
    """Lay anh chung va anh cua bien the dang hoat dong."""
    bien_the_hop_le = (
        select(BienTheSanPham.ma_bien_the)
        .where(
            BienTheSanPham.ma_bien_the == HinhAnhSanPham.ma_bien_the,
            BienTheSanPham.ma_san_pham == HinhAnhSanPham.ma_san_pham,
            BienTheSanPham.trang_thai == 1,
        )
        .exists()
    )
    cau_lenh = (
        select(HinhAnhSanPham)
        .where(
```

- Dòng 188: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 189: Tính vế phải rồi gán cho `bien_the_hop_le`: `select(BienTheSanPham.ma_bien_the).where(BienTheSanPham.ma_bien_the == HinhAnhSanPham.ma_bien_the, BienTheSanPham.ma_san_pham == HinhAnhSanPham.ma_san_pham, BienTheSanPham.trang_thai == 1).exists()`. 
  - `select(BienTheSanPham.ma_bien_the).where(BienTheSanPham.ma_bien_the == HinhAnhSanPham.ma_bien_the, BienTheSanPham.ma_san_pham == HinhAnhSanPham.ma_san_pham, BienTheSanPham.trang_thai == 1).exists`: Tạo điều kiện SQL kiểm có hàng liên quan, không phải lấy toàn bộ danh sách về Python.
  - `select(BienTheSanPham.ma_bien_the).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
- Dòng 198: Tính vế phải rồi gán cho `cau_lenh`: `select(HinhAnhSanPham).where(HinhAnhSanPham.ma_san_pham == ma_san_pham, or_(HinhAnhSanPham.ma_bien_the.is_(None), bien_the_hop_le)).order_by(HinhAnhSanPham.la_anh_chinh.desc(), HinhAnhSanPham.ma_hinh_anh.asc())`. 
  - `select(HinhAnhSanPham).where(HinhAnhSanPham.ma_san_pham == ma_san_pham, or_(HinhAnhSanPham.ma_bien_the.is_(None), bien_the_hop_le)).order_by`: Sắp xếp ổn định theo cột, asc tăng/desc giảm; đặc biệt quan trọng khi chọn giỏ mới nhất hoặc thứ tự khóa.
  - `HinhAnhSanPham.ma_bien_the.is_`: So sánh SQL với NULL qua IS NULL khi đối số None, khác so sánh object bằng is Python.

**app/api/san_pham.py, dòng 201–213:**

```python
            HinhAnhSanPham.ma_san_pham == ma_san_pham,
            or_(HinhAnhSanPham.ma_bien_the.is_(None), bien_the_hop_le),
        )
        .order_by(HinhAnhSanPham.la_anh_chinh.desc(), HinhAnhSanPham.ma_hinh_anh.asc())
    )
    try:
        _kiem_tra_san_pham_dang_hoat_dong(ma_san_pham, phien_csdl)
        return phien_csdl.scalars(cau_lenh).all()
    except SQLAlchemyError as loi:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể đọc danh sách hình ảnh sản phẩm",
        ) from loi
```

- Dòng 206: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 207: Thực hiện `_kiem_tra_san_pham_dang_hoat_dong(ma_san_pham, phien_csdl)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 208: Kết thúc nhánh hiện tại và trả `phien_csdl.scalars(cau_lenh).all()`. 
  - `phien_csdl.scalars(cau_lenh).all`: Thu hết các phần tử kết quả. Danh sách rỗng hợp lệ; không đồng nghĩa404 nếu code không chủ động báo.
- Dòng 209: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 210: Ném `HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail='Không thể đọc danh sách hình ảnh sản phẩm')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 208 trả `phien_csdl.scalars(cau_lenh).all()`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [lay_phien_csdl](02_DATABASE.md), [_kiem_tra_san_pham_dang_hoat_dong](09_API_SAN_PHAM.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 214–215: chỉ là khoảng trống phân tách trình bày.

### Hàm `lay_danh_sach_vung_thiet_ke` — dòng 216–234

**Nhiệm vụ theo source:** Lay cac vung thiet ke cua san pham theo ma tang dan.

- **HTTP:** `GET /san-pham/{ma_san_pham}/vung-thiet-ke`. Decorator từ dòng 216.
- **Response Schema:** `list[ThongTinVungThietKe]`; khác chú thích return Python.
- **Mã thành công cấu hình:** `200`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `Depends(lay_phien_csdl)`
- Không thấy dependency vai trò/người dùng tại khai báo này; không tự gán nhãn chỉ Admin vì tên hàm. Nếu có kiểm khác phải chỉ đúng dòng trong thân.
- **Chú thích trả về:** `Sequence[VungThietKe]`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `ma_san_pham` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Tham số đường dẫn URL, FastAPI chuyển/kiểm kiểu theo annotation. |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.
- [_kiem_tra_san_pham_dang_hoat_dong](09_API_SAN_PHAM.md) — source dòng 44; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Frontend có các chỗ gọi cùng nhóm URL: `app/static/js/dang_ao.js:30`, `app/static/js/dat_hang.js:59`, `app/static/js/don_hang.js:181`, `app/static/js/gio_hang.js:43`, `app/static/js/gio_hang.js:44`, `app/static/js/gio_hang.js:45`, `app/static/js/khach_hang.js:47`, `app/static/js/khach_hang.js:99`, `app/static/js/khach_hang.js:126`, `app/static/js/quan_tri_san_pham.js:47`, `app/static/js/quan_tri_san_pham.js:108`, `app/static/js/quan_tri_san_pham.js:337`, `app/static/js/quan_tri_san_pham.js:368`, `app/static/js/quan_tri_tai_anh.js:115`, `app/static/js/quan_tri_vung_thiet_ke.js:95`, `app/static/js/quan_tri_vung_thiet_ke.js:103`, `app/static/js/quan_tri_vung_thiet_ke.js:549`, `app/static/js/san_pham.js:52`, `app/static/js/san_pham.js:53`, `app/static/js/thiet_ke.js:89`, `app/static/js/thiet_ke.js:95`, `app/static/js/thiet_ke_nen_tang.js:429`, `app/static/js/thiet_ke_nen_tang.js:430`, `app/static/js/thiet_ke_nen_tang.js:494`, `app/static/js/thiet_ke_nen_tang.js:830`, `app/static/js/thiet_ke_nen_tang.js:983`. Đây là chỉ mục theo tiền tố chuỗi; không khẳng định mọi dòng gọi đúng endpoint con này. Đối chiếu chuỗi URL và phuong_thuc.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.VungThietKe`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 231 | `503 (status.HTTP_503_SERVICE_UNAVAILABLE)` | `'Không thể đọc danh sách vùng thiết kế'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/san_pham.py, dòng 216–233:**

```python
@router.get("/{ma_san_pham}/vung-thiet-ke", response_model=list[ThongTinVungThietKe])
def lay_danh_sach_vung_thiet_ke(
    ma_san_pham: int,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> Sequence[VungThietKe]:
    """Lay cac vung thiet ke cua san pham theo ma tang dan."""
    cau_lenh = (
        select(VungThietKe)
        .where(VungThietKe.ma_san_pham == ma_san_pham)
        .order_by(VungThietKe.ma_vung_thiet_ke.asc())
    )
    try:
        _kiem_tra_san_pham_dang_hoat_dong(ma_san_pham, phien_csdl)
        return phien_csdl.scalars(cau_lenh).all()
    except SQLAlchemyError as loi:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể đọc danh sách vùng thiết kế",
```

- Dòng 221: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 222: Tính vế phải rồi gán cho `cau_lenh`: `select(VungThietKe).where(VungThietKe.ma_san_pham == ma_san_pham).order_by(VungThietKe.ma_vung_thiet_ke.asc())`. 
- Dòng 227: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 228: Thực hiện `_kiem_tra_san_pham_dang_hoat_dong(ma_san_pham, phien_csdl)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 229: Kết thúc nhánh hiện tại và trả `phien_csdl.scalars(cau_lenh).all()`. 
- Dòng 230: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 231: Ném `HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail='Không thể đọc danh sách vùng thiết kế')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.

**app/api/san_pham.py, dòng 234–234:**

```python
        ) from loi
```



**Hỏi đáp ngay sau hàm:**

- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 229 trả `phien_csdl.scalars(cau_lenh).all()`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [lay_phien_csdl](02_DATABASE.md), [_kiem_tra_san_pham_dang_hoat_dong](09_API_SAN_PHAM.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 235–236: chỉ là khoảng trống phân tách trình bày.

### Hàm `tao_san_pham` — dòng 237–269

**Nhiệm vụ theo source:** Tao san pham thuoc mot loai ao dang hoat dong.

- **HTTP:** `POST /san-pham`. Decorator từ dòng 237.
- **Response Schema:** `ThongTinSanPham`; khác chú thích return Python.
- **Mã thành công cấu hình:** `status.HTTP_201_CREATED`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `[Depends(yeu_cau_vai_tro('quan_tri'))]`; `Depends(lay_phien_csdl)`
- Lỗi dữ liệu yêu cầu có thể422 qua FastAPI/Pydantic; lỗi thiếu JWT401 hoặc sai vai trò403 đến từ dependency tương ứng, không cần lặp trong thân endpoint.
- **Chú thích trả về:** `ThongTinSanPham`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `du_lieu` | `TaoSanPham` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu body theo Schema này; ràng buộc từng trường xem liên kết Schema. |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [yeu_cau_vai_tro](05_PHAN_QUYEN.md) — source dòng 9; xem thân hàm đó để theo tiếp tác động.
- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.
- [_kiem_tra_loai_ao_dang_hoat_dong](09_API_SAN_PHAM.md) — source dòng 28; xem thân hàm đó để theo tiếp tác động.
- [SanPham](34_MODELS_SAN_PHAM.md) — source dòng 83; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Frontend có các chỗ gọi cùng nhóm URL: `app/static/js/dang_ao.js:30`, `app/static/js/dat_hang.js:59`, `app/static/js/don_hang.js:181`, `app/static/js/gio_hang.js:43`, `app/static/js/gio_hang.js:44`, `app/static/js/gio_hang.js:45`, `app/static/js/khach_hang.js:47`, `app/static/js/khach_hang.js:99`, `app/static/js/khach_hang.js:126`, `app/static/js/quan_tri_san_pham.js:47`, `app/static/js/quan_tri_san_pham.js:108`, `app/static/js/quan_tri_san_pham.js:337`, `app/static/js/quan_tri_san_pham.js:368`, `app/static/js/quan_tri_tai_anh.js:115`, `app/static/js/quan_tri_vung_thiet_ke.js:95`, `app/static/js/quan_tri_vung_thiet_ke.js:103`, `app/static/js/quan_tri_vung_thiet_ke.js:549`, `app/static/js/san_pham.js:52`, `app/static/js/san_pham.js:53`, `app/static/js/thiet_ke.js:89`, `app/static/js/thiet_ke.js:95`, `app/static/js/thiet_ke_nen_tang.js:429`, `app/static/js/thiet_ke_nen_tang.js:430`, `app/static/js/thiet_ke_nen_tang.js:494`, `app/static/js/thiet_ke_nen_tang.js:830`, `app/static/js/thiet_ke_nen_tang.js:983`. Đây là chỉ mục theo tiền tố chuỗi; không khẳng định mọi dòng gọi đúng endpoint con này. Đối chiếu chuỗi URL và phuong_thuc.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.SanPham`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** dòng 257 `phien_csdl.add(san_pham)`; dòng 258 `phien_csdl.flush()`; dòng 259 `phien_csdl.refresh(san_pham)`; dòng 261 `phien_csdl.commit()`; dòng 263 `phien_csdl.rollback()`

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 264 | `503 (status.HTTP_503_SERVICE_UNAVAILABLE)` | `'Không thể lưu sản phẩm'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/san_pham.py, dòng 237–254:**

```python
@router.post(
    "",
    response_model=ThongTinSanPham,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def tao_san_pham(
    du_lieu: TaoSanPham,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinSanPham:
    """Tao san pham thuoc mot loai ao dang hoat dong."""
    try:
        _kiem_tra_loai_ao_dang_hoat_dong(du_lieu.ma_loai_ao, phien_csdl)
        san_pham = SanPham(
            ma_loai_ao=du_lieu.ma_loai_ao,
            ten_san_pham=du_lieu.ten_san_pham,
            mo_ta=du_lieu.mo_ta,
            chat_lieu=du_lieu.chat_lieu,
```

- Dòng 247: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 248: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 249: Thực hiện `_kiem_tra_loai_ao_dang_hoat_dong(du_lieu.ma_loai_ao, phien_csdl)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 250: Tính vế phải rồi gán cho `san_pham`: `SanPham(ma_loai_ao=du_lieu.ma_loai_ao, ten_san_pham=du_lieu.ten_san_pham, mo_ta=du_lieu.mo_ta, chat_lieu=du_lieu.chat_lieu, gia_co_ban=du_lieu.gia_co_ban)`. 

**app/api/san_pham.py, dòng 255–269:**

```python
            gia_co_ban=du_lieu.gia_co_ban,
        )
        phien_csdl.add(san_pham)
        phien_csdl.flush()
        phien_csdl.refresh(san_pham)
        thong_tin = ThongTinSanPham.model_validate(san_pham)
        phien_csdl.commit()
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể lưu sản phẩm",
        ) from loi

    return thong_tin
```

- Dòng 257: Thực hiện `phien_csdl.add(san_pham)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.add`: Đưa đối tượng ORM vào Session để theo dõi/chèn khi flush. add tự nó chưa chứng minh bản ghi đã commit.
- Dòng 258: Thực hiện `phien_csdl.flush()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.flush`: Đẩy thay đổi đang chờ xuống DB trong transaction, lấy ID/default khi cần; chưa xác nhận vĩnh viễn như commit.
- Dòng 259: Thực hiện `phien_csdl.refresh(san_pham)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.refresh`: Đọc lại thuộc tính đối tượng từ DB trong phiên hiện tại; thường lấy mã/ngày/default, không phải lệnh lưu.
- Dòng 260: Tính vế phải rồi gán cho `thong_tin`: `ThongTinSanPham.model_validate(san_pham)`. 
  - `ThongTinSanPham.model_validate`: Kiểm/tạo đối tượng Pydantic từ dữ liệu hoặc thuộc tính ORM khi from_attributes được bật; không tự ghi DB.
- Dòng 261: Thực hiện `phien_csdl.commit()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.commit`: Xác nhận transaction và flush thay đổi còn chờ. Nếu lỗi, phải xét nhánh rollback; commit không tự quản lý file trên ổ cứng.
- Dòng 262: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 263: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.rollback`: Hủy thay đổi chưa commit của giao dịch hiện tại và trả Session về trạng thái dùng tiếp được. Không hoàn tác một commit đã thành công.
- Dòng 264: Ném `HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail='Không thể lưu sản phẩm')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 269: Kết thúc nhánh hiện tại và trả `thong_tin`. 


**Hỏi đáp ngay sau hàm:**

- Hỏi: Hàm có tự commit không?
  - Đáp: Có lệnh commit tại thân; phải chỉ đúng nhánh và đối chiếu rollback trong phần lỗi. Commit thành công trước lỗi về sau không bị rollback ngược lại.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 269 trả `thong_tin`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [yeu_cau_vai_tro](05_PHAN_QUYEN.md), [lay_phien_csdl](02_DATABASE.md), [_kiem_tra_loai_ao_dang_hoat_dong](09_API_SAN_PHAM.md), [SanPham](34_MODELS_SAN_PHAM.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 270–271: chỉ là khoảng trống phân tách trình bày.

### Hàm `cap_nhat_san_pham` — dòng 272–323

**Nhiệm vụ theo source:** Cap nhat cac truong duoc gui va ghi lai ngay cap nhat.

- **HTTP:** `PATCH /san-pham/{ma_san_pham}`. Decorator từ dòng 272.
- **Response Schema:** `ThongTinSanPham`; khác chú thích return Python.
- **Mã thành công cấu hình:** `200`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `[Depends(yeu_cau_vai_tro('quan_tri'))]`; `Depends(lay_phien_csdl)`
- Lỗi dữ liệu yêu cầu có thể422 qua FastAPI/Pydantic; lỗi thiếu JWT401 hoặc sai vai trò403 đến từ dependency tương ứng, không cần lặp trong thân endpoint.
- **Chú thích trả về:** `ThongTinSanPham`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `ma_san_pham` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Tham số đường dẫn URL, FastAPI chuyển/kiểm kiểu theo annotation. |
| `du_lieu` | `CapNhatSanPham` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu body theo Schema này; ràng buộc từng trường xem liên kết Schema. |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [yeu_cau_vai_tro](05_PHAN_QUYEN.md) — source dòng 9; xem thân hàm đó để theo tiếp tác động.
- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.
- [_kiem_tra_loai_ao_dang_hoat_dong](09_API_SAN_PHAM.md) — source dòng 28; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Frontend có các chỗ gọi cùng nhóm URL: `app/static/js/dang_ao.js:30`, `app/static/js/dat_hang.js:59`, `app/static/js/don_hang.js:181`, `app/static/js/gio_hang.js:43`, `app/static/js/gio_hang.js:44`, `app/static/js/gio_hang.js:45`, `app/static/js/khach_hang.js:47`, `app/static/js/khach_hang.js:99`, `app/static/js/khach_hang.js:126`, `app/static/js/quan_tri_san_pham.js:47`, `app/static/js/quan_tri_san_pham.js:108`, `app/static/js/quan_tri_san_pham.js:337`, `app/static/js/quan_tri_san_pham.js:368`, `app/static/js/quan_tri_tai_anh.js:115`, `app/static/js/quan_tri_vung_thiet_ke.js:95`, `app/static/js/quan_tri_vung_thiet_ke.js:103`, `app/static/js/quan_tri_vung_thiet_ke.js:549`, `app/static/js/san_pham.js:52`, `app/static/js/san_pham.js:53`, `app/static/js/thiet_ke.js:89`, `app/static/js/thiet_ke.js:95`, `app/static/js/thiet_ke_nen_tang.js:429`, `app/static/js/thiet_ke_nen_tang.js:430`, `app/static/js/thiet_ke_nen_tang.js:494`, `app/static/js/thiet_ke_nen_tang.js:830`, `app/static/js/thiet_ke_nen_tang.js:983`. Đây là chỉ mục theo tiền tố chuỗi; không khẳng định mọi dòng gọi đúng endpoint con này. Đối chiếu chuỗi URL và phuong_thuc.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.SanPham`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** dòng 312 `phien_csdl.flush()`; dòng 313 `phien_csdl.refresh(san_pham)`; dòng 315 `phien_csdl.commit()`; dòng 317 `phien_csdl.rollback()`

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 285 | `422 (status.HTTP_422_UNPROCESSABLE_ENTITY)` | `'Hãy gửi ít nhất một trường để cập nhật sản phẩm'` |
| 301 | `404 (status.HTTP_404_NOT_FOUND)` | `'Không tìm thấy sản phẩm'` |
| 318 | `503 (status.HTTP_503_SERVICE_UNAVAILABLE)` | `'Không thể cập nhật sản phẩm'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/san_pham.py, dòng 272–289:**

```python
@router.patch(
    "/{ma_san_pham}",
    response_model=ThongTinSanPham,
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def cap_nhat_san_pham(
    ma_san_pham: int,
    du_lieu: CapNhatSanPham,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinSanPham:
    """Cap nhat cac truong duoc gui va ghi lai ngay cap nhat."""
    du_lieu_cap_nhat = du_lieu.model_dump(exclude_unset=True)
    if not du_lieu_cap_nhat:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Hãy gửi ít nhất một trường để cập nhật sản phẩm",
        )

```

- Dòng 282: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 283: Tính vế phải rồi gán cho `du_lieu_cap_nhat`: `du_lieu.model_dump(exclude_unset=True)`. 
  - `du_lieu.model_dump`: Chuyển Pydantic sang dict. exclude_unset=True giữ riêng trường thật sự đã gửi, không đồng nhất bỏ trường với gửi null.
- Dòng 284: Kiểm điều kiện `not du_lieu_cap_nhat`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 285: Ném `HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail='Hãy gửi ít nhất một trường để cập nhật sản phẩm')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.

**app/api/san_pham.py, dòng 290–307:**

```python
    # Giu khoa cap nhat de so sanh ma loai ao trong cung giao dich.
    cau_lenh = (
        select(SanPham)
        .where(SanPham.ma_san_pham == ma_san_pham)
        .with_hint(SanPham.__table__, "WITH (UPDLOCK)", dialect_name="mssql")
    )
    try:
        san_pham = None
        if ma_san_pham in PHAM_VI_INT_SQL_SERVER:
            san_pham = phien_csdl.scalar(cau_lenh)
        if san_pham is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy sản phẩm"
            )

        ma_loai_ao_moi = du_lieu.ma_loai_ao
        if ma_loai_ao_moi is not None and ma_loai_ao_moi != san_pham.ma_loai_ao:
            _kiem_tra_loai_ao_dang_hoat_dong(ma_loai_ao_moi, phien_csdl)
```

- Dòng 291: Tính vế phải rồi gán cho `cau_lenh`: `select(SanPham).where(SanPham.ma_san_pham == ma_san_pham).with_hint(SanPham.__table__, 'WITH (UPDLOCK)', dialect_name='mssql')`. 
  - `select(SanPham).where(SanPham.ma_san_pham == ma_san_pham).with_hint`: Gắn gợi ý SQL Server: HOLDLOCK giữ khóa đọc theo phạm vi giao dịch; UPDLOCK khóa cập nhật; ROWLOCK yêu cầu ưu tiên khóa dòng, vẫn có thể nâng cấp khóa.
- Dòng 296: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 297: Tính vế phải rồi gán cho `san_pham`: `None`. 
- Dòng 298: Kiểm điều kiện `ma_san_pham in PHAM_VI_INT_SQL_SERVER`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 299: Tính vế phải rồi gán cho `san_pham`: `phien_csdl.scalar(cau_lenh)`. 
- Dòng 300: Kiểm điều kiện `san_pham is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 301: Ném `HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Không tìm thấy sản phẩm')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 305: Tính vế phải rồi gán cho `ma_loai_ao_moi`: `du_lieu.ma_loai_ao`. 
- Dòng 306: Kiểm điều kiện `ma_loai_ao_moi is not None and ma_loai_ao_moi != san_pham.ma_loai_ao`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 307: Thực hiện `_kiem_tra_loai_ao_dang_hoat_dong(ma_loai_ao_moi, phien_csdl)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.

**app/api/san_pham.py, dòng 308–323:**

```python

        for ten_truong, gia_tri in du_lieu_cap_nhat.items():
            setattr(san_pham, ten_truong, gia_tri)
        san_pham.ngay_cap_nhat = func.sysdatetime()
        phien_csdl.flush()
        phien_csdl.refresh(san_pham)
        thong_tin = ThongTinSanPham.model_validate(san_pham)
        phien_csdl.commit()
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể cập nhật sản phẩm",
        ) from loi

    return thong_tin
```

- Dòng 309: Duyệt `du_lieu_cap_nhat.items()`; mỗi lượt gán cho `(ten_truong, gia_tri)`, rồi chạy thân. Tách nhiều biến từ tuple/cặp không phải nhiều request; break/continue/return trong thân quyết định khi nào dừng.
- Dòng 310: Thực hiện `setattr(san_pham, ten_truong, gia_tri)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `setattr`: Gán thuộc tính theo tên trường; ở ORM làm đối tượng thay đổi để Session flush sau đó.
- Dòng 311: Tính vế phải rồi gán cho `san_pham.ngay_cap_nhat`: `func.sysdatetime()`. 
  - `func.sysdatetime`: Hàm SQL lấy giờ tại SQL Server, không phải đồng hồ trình duyệt.
- Dòng 312: Thực hiện `phien_csdl.flush()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 313: Thực hiện `phien_csdl.refresh(san_pham)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 314: Tính vế phải rồi gán cho `thong_tin`: `ThongTinSanPham.model_validate(san_pham)`. 
- Dòng 315: Thực hiện `phien_csdl.commit()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 316: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 317: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 318: Ném `HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail='Không thể cập nhật sản phẩm')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 323: Kết thúc nhánh hiện tại và trả `thong_tin`. 


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 284 `not du_lieu_cap_nhat`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Có lệnh commit tại thân; phải chỉ đúng nhánh và đối chiếu rollback trong phần lỗi. Commit thành công trước lỗi về sau không bị rollback ngược lại.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 323 trả `thong_tin`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [yeu_cau_vai_tro](05_PHAN_QUYEN.md), [lay_phien_csdl](02_DATABASE.md), [_kiem_tra_loai_ao_dang_hoat_dong](09_API_SAN_PHAM.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 324–325: chỉ là khoảng trống phân tách trình bày.

### Hàm `cap_nhat_trang_thai_san_pham` — dòng 326–363

**Nhiệm vụ theo source:** An hoac hien san pham theo ma.

- **HTTP:** `PATCH /san-pham/{ma_san_pham}/trang-thai`. Decorator từ dòng 326.
- **Response Schema:** `ThongTinSanPham`; khác chú thích return Python.
- **Mã thành công cấu hình:** `200`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `[Depends(yeu_cau_vai_tro('quan_tri'))]`; `Depends(lay_phien_csdl)`
- Lỗi dữ liệu yêu cầu có thể422 qua FastAPI/Pydantic; lỗi thiếu JWT401 hoặc sai vai trò403 đến từ dependency tương ứng, không cần lặp trong thân endpoint.
- **Chú thích trả về:** `ThongTinSanPham`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `ma_san_pham` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Tham số đường dẫn URL, FastAPI chuyển/kiểm kiểu theo annotation. |
| `du_lieu` | `CapNhatTrangThaiSanPham` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu body theo Schema này; ràng buộc từng trường xem liên kết Schema. |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [yeu_cau_vai_tro](05_PHAN_QUYEN.md) — source dòng 9; xem thân hàm đó để theo tiếp tác động.
- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Frontend có các chỗ gọi cùng nhóm URL: `app/static/js/dang_ao.js:30`, `app/static/js/dat_hang.js:59`, `app/static/js/don_hang.js:181`, `app/static/js/gio_hang.js:43`, `app/static/js/gio_hang.js:44`, `app/static/js/gio_hang.js:45`, `app/static/js/khach_hang.js:47`, `app/static/js/khach_hang.js:99`, `app/static/js/khach_hang.js:126`, `app/static/js/quan_tri_san_pham.js:47`, `app/static/js/quan_tri_san_pham.js:108`, `app/static/js/quan_tri_san_pham.js:337`, `app/static/js/quan_tri_san_pham.js:368`, `app/static/js/quan_tri_tai_anh.js:115`, `app/static/js/quan_tri_vung_thiet_ke.js:95`, `app/static/js/quan_tri_vung_thiet_ke.js:103`, `app/static/js/quan_tri_vung_thiet_ke.js:549`, `app/static/js/san_pham.js:52`, `app/static/js/san_pham.js:53`, `app/static/js/thiet_ke.js:89`, `app/static/js/thiet_ke.js:95`, `app/static/js/thiet_ke_nen_tang.js:429`, `app/static/js/thiet_ke_nen_tang.js:430`, `app/static/js/thiet_ke_nen_tang.js:494`, `app/static/js/thiet_ke_nen_tang.js:830`, `app/static/js/thiet_ke_nen_tang.js:983`. Đây là chỉ mục theo tiền tố chuỗi; không khẳng định mọi dòng gọi đúng endpoint con này. Đối chiếu chuỗi URL và phuong_thuc.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.SanPham`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** dòng 355 `phien_csdl.commit()`; dòng 357 `phien_csdl.rollback()`

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 350 | `404 (status.HTTP_404_NOT_FOUND)` | `'Không tìm thấy sản phẩm'` |
| 358 | `503 (status.HTTP_503_SERVICE_UNAVAILABLE)` | `'Không thể cập nhật trạng thái sản phẩm'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/san_pham.py, dòng 326–343:**

```python
@router.patch(
    "/{ma_san_pham}/trang-thai",
    response_model=ThongTinSanPham,
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def cap_nhat_trang_thai_san_pham(
    ma_san_pham: int,
    du_lieu: CapNhatTrangThaiSanPham,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinSanPham:
    """An hoac hien san pham theo ma."""
    cau_lenh = (
        update(SanPham)
        .where(SanPham.ma_san_pham == ma_san_pham)
        .values(trang_thai=du_lieu.trang_thai, ngay_cap_nhat=func.sysdatetime())
        .execution_options(synchronize_session=False)
    )
    try:
```

- Dòng 336: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 337: Tính vế phải rồi gán cho `cau_lenh`: `update(SanPham).where(SanPham.ma_san_pham == ma_san_pham).values(trang_thai=du_lieu.trang_thai, ngay_cap_nhat=func.sysdatetime()).execution_options(synchronize_session=False)`. 
  - `update(SanPham).where(SanPham.ma_san_pham == ma_san_pham).values(trang_thai=du_lieu.trang_thai, ngay_cap_nhat=func.sysdatetime()).execution_options`: Ở synchronize_session=False, không đồng bộ tự động mọi đối tượng ORM đã nằm trong Session; không tắt ràng buộc DB và không bỏ commit.
  - `update(SanPham).where(SanPham.ma_san_pham == ma_san_pham).values`: Gán các cột cho UPDATE/INSERT bằng đối số tên hoặc **dict, không phải lọc hàng.
  - `update(SanPham).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
- Dòng 343: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.

**app/api/san_pham.py, dòng 344–361:**

```python
        san_pham = None
        if ma_san_pham in PHAM_VI_INT_SQL_SERVER:
            ket_qua_cap_nhat = phien_csdl.execute(cau_lenh)
            if ket_qua_cap_nhat.rowcount != 0:
                san_pham = phien_csdl.get(SanPham, ma_san_pham)
        if san_pham is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy sản phẩm"
            )

        thong_tin = ThongTinSanPham.model_validate(san_pham)
        phien_csdl.commit()
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể cập nhật trạng thái sản phẩm",
        ) from loi
```

- Dòng 344: Tính vế phải rồi gán cho `san_pham`: `None`. 
- Dòng 345: Kiểm điều kiện `ma_san_pham in PHAM_VI_INT_SQL_SERVER`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 346: Tính vế phải rồi gán cho `ket_qua_cap_nhat`: `phien_csdl.execute(cau_lenh)`. 
- Dòng 347: Kiểm điều kiện `ket_qua_cap_nhat.rowcount != 0`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 348: Tính vế phải rồi gán cho `san_pham`: `phien_csdl.get(SanPham, ma_san_pham)`. 
  - `phien_csdl.get`: Đọc phần tử: Session.get(Model,id) tìm theo khóa chính; dict.get lấy giá trị hoặc mặc định. Đọc đúng đối tượng đứng trước .get.
- Dòng 349: Kiểm điều kiện `san_pham is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 350: Ném `HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Không tìm thấy sản phẩm')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 354: Tính vế phải rồi gán cho `thong_tin`: `ThongTinSanPham.model_validate(san_pham)`. 
- Dòng 355: Thực hiện `phien_csdl.commit()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 356: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 357: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 358: Ném `HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail='Không thể cập nhật trạng thái sản phẩm')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.

**app/api/san_pham.py, dòng 362–363:**

```python

    return thong_tin
```

- Dòng 363: Kết thúc nhánh hiện tại và trả `thong_tin`. 


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 345 `ma_san_pham in PHAM_VI_INT_SQL_SERVER`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Bỏ hoặc đảo điều kiện làm phần xử lý chỉ dành cho trường hợp đó chạy sai/không chạy.
- Hỏi: Hàm có tự commit không?
  - Đáp: Có lệnh commit tại thân; phải chỉ đúng nhánh và đối chiếu rollback trong phần lỗi. Commit thành công trước lỗi về sau không bị rollback ngược lại.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 363 trả `thong_tin`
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

**Đầu vào/tình huống:** GET /san-pham?ma_loai_ao=<mã được chọn từ API loại áo>.

**Kết quả theo nhánh source:** Danh sách chỉ sản phẩm có đúng MaLoaiAo và đang hoạt động; không có thì[]. Không tự chọn sản phẩm khi nhóm có một mục.

**Điểm cần giải thích:** GET ảnh quản trị dùng mã sản phẩm thật; ảnh biến thể khác sản phẩm không được coi là ảnh đúng.

Các mã/giá/lượng ví dụ chỉ minh họa khi có ghi giả định, không phải dữ liệu thật vừa đọc. Không có request được gửi trong lượt viết bài.

## Năm câu vấn đáp cuối file

1. Chỉ vào `_kiem_tra_loai_ao_dang_hoat_dong`: nhiệm vụ và nơi được gọi/import là gì? Nếu file không có hàm, vì sao cần nhận diện đúng điều đó?
2. Chọn một tham số/trường/biến trong đoạn source trên: dữ liệu đến từ đâu, kiểu gì, mặc định hay bắt buộc?
3. Chỉ một điều kiện/validator/constraint trong file: nó chặn điều gì, bỏ đi ảnh hưởng cụ thể thế nào? Nếu file không có, trách nhiệm đó nằm ở file nào liên quan?
4. File này có trực tiếp truy vấn/commit DB hoặc ghi file không? Chỉ đúng dòng; phân biệt khai báo Model/Schema và tác động thực tế.
5. Lần theo một lời gọi sang bài đích: đầu ra được bên gọi sử dụng ra sao, lỗi lan về đâu? Với gói trống, giải thích vì sao không có response nghiệp vụ.

## Tự kiểm trước khi bảo vệ

Đọc lại bảng tham số/thuộc tính và hỏi đáp ngay sau từng hàm/lớp. Không học thuộc tên rồi bỏ qua nhánh; cần chỉ được dòng điều kiện, return và nơi chốt giao dịch cụ thể.

Tài liệu phân tích tĩnh từ source; không xác nhận đã chạy API, xử lý ảnh, kiểm DB hoặc tình huống đồng thời. Không đọc .env hoặc đưa token/hash người thật vào bài. Chưa có bằng chứng runtime không được nói là đã kiểm thử thành công.
