# 22 — Đọc trực tiếp app/api/thong_ke.py

Ngày đối chiếu: **09/12/2026** — Asia/Saigon. Source [app/api/thong_ke.py](../../app/api/thong_ke.py), **112 dòng**. [Lộ trình](00_LO_TRINH.md).

## Nhiệm vụ và điều cần hiểu

Bộ lọc, truy vấn tổng hợp và giới hạn chỉ số.

- Lọc thời gian theo ngày đặt đơn/ngày tạo khách, gồm cả hai đầu bằng cast Date; không phải theo ngày giao hoặc ngày thanh toán.
- Top5 chỉ đơn đã giao, tổng lượng dùng BigInteger; giá trị dòng trước giảm cấp đơn. Giá trị đơn đã giao dùng tong_thanh_toan lưu sẵn, chưa phải doanh thu thực thu.
- Tồn hiện tại gồm cả biến thể ẩn; không hỗ trợ tồn lịch sử theo khoảng ngày. TongQuan Schema không có tổng sản phẩm dù file tồn có danh sách theo sản phẩm; bám đúng response từng endpoint.

Code trích nguyên văn theo từng khoảng dòng, tối đa 18 dòng mỗi khối. Một khối có thể là đoạn giữa hàm/câu lệnh nhiều dòng, không phải chương trình độc lập để copy chạy. Các đoạn lặp dùng cùng mục cú pháp; không bỏ qua nhánh có nghiệp vụ riêng. Số dòng là mốc source lúc xuất.

## Import và liên kết file

| Dòng | Import | Vai trò | Liên kết bài đích |
| --- | --- | --- | --- |
| 2 | `from datetime import date` | Import `date`. datetime/date/timedelta/timezone: thời gian, ngày, khoảng thời gian và UTC. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 3 | `from typing import Literal` | Import `Literal`. Literal giới hạn giá trị; Annotated gắn ràng buộc/validator lên kiểu. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 5 | `from fastapi import APIRouter, Depends, HTTPException, Query` | Import `APIRouter, Depends, HTTPException, Query`. FastAPI: nhận HTTP, khai báo tham số, dependency, quyền và phản hồi; từng tên được giải thích bên dưới khi xuất hiện. APIRouter: Nhóm đường dẫn API; prefix ghép với đường dẫn của decorator. Depends: FastAPI gọi thành phần phụ thuộc để lấy dữ liệu/kiểm quyền, thay vì khách tự gửi đối tượng này. HTTPException: Dừng luồng bằng lỗi HTTP với status_code/detail; không tự rollback. Query: Khai báo query parameter và ràng buộc số/giá trị. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 6 | `from sqlalchemy import BigInteger, Date, cast, func, select` | Import `BigInteger, Date, cast, func, select`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. BigInteger: Số nguyên lớn, dùng tránh tràn tổng số lượng. Date: Ngày không gồm giờ trong SQL. cast: Đổi kiểu biểu thức tại SQL, ví dụ tổng số lượng sang BigInteger. func: Biểu diễn hàm SQL như count/sum/sysdatetime, thực thi tại SQL Server. select: Tạo truy vấn đọc; where/join/order_by bổ sung điều kiện. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 7 | `from sqlalchemy.exc import SQLAlchemyError` | Import `SQLAlchemyError`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. SQLAlchemyError: Lớp lỗi chung của SQLAlchemy; xử lý503 theo code, không phải mọi lỗi Python. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 8 | `from sqlalchemy.orm import Session` | Import `Session`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. Session: Phiên SQLAlchemy được truyền xuyên luồng; đóng sau request, không mở phiên khác cho từng bước. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 10 | `from app.core.phan_quyen import yeu_cau_vai_tro` | Lấy `yeu_cau_vai_tro` từ module dự án `app.core.phan_quyen`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [yeu_cau_vai_tro](05_PHAN_QUYEN.md) |
| 11 | `from app.db.database import lay_phien_csdl` | Lấy `lay_phien_csdl` từ module dự án `app.db.database`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [lay_phien_csdl](02_DATABASE.md) |
| 12 | `from app.models import BienTheSanPham, ChiTietDonHang, DonHang, NguoiDung, SanPham` | Lấy `BienTheSanPham, ChiTietDonHang, DonHang, NguoiDung, SanPham` từ module dự án `app.models`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [BienTheSanPham](34_MODELS_SAN_PHAM.md), [ChiTietDonHang](30_MODELS_DON_HANG.md), [DonHang](30_MODELS_DON_HANG.md), [NguoiDung](33_MODELS_NGUOI_DUNG.md), [SanPham](34_MODELS_SAN_PHAM.md) |
| 14 | `from app.schemas.thong_ke import ThongKeTongQuan, ThongKeGiaTriDon, ThongKeTonKho` | Lấy `ThongKeTongQuan, ThongKeGiaTriDon, ThongKeTonKho` từ module dự án `app.schemas.thong_ke`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [ThongKeTongQuan](48_SCHEMAS_THONG_KE.md), [ThongKeGiaTriDon](48_SCHEMAS_THONG_KE.md), [ThongKeTonKho](48_SCHEMAS_THONG_KE.md) |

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

**app/api/thong_ke.py, dòng 1–1:**

```python
"""Tổng hợp tại SQL Server; không tính lại đơn giá sản phẩm."""
```

- Dòng 1: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.

**app/api/thong_ke.py, dòng 2–2:**

```python
from datetime import date
```

- Dòng 2: Import `date`. datetime/date/timedelta/timezone: thời gian, ngày, khoảng thời gian và UTC.

**app/api/thong_ke.py, dòng 3–3:**

```python
from typing import Literal
```

- Dòng 3: Import `Literal`. Literal giới hạn giá trị; Annotated gắn ràng buộc/validator lên kiểu.

Dòng 4–4: chỉ là khoảng trống phân tách trình bày.

**app/api/thong_ke.py, dòng 5–5:**

```python
from fastapi import APIRouter, Depends, HTTPException, Query
```

- Dòng 5: Import `APIRouter, Depends, HTTPException, Query`. FastAPI: nhận HTTP, khai báo tham số, dependency, quyền và phản hồi; từng tên được giải thích bên dưới khi xuất hiện. APIRouter: Nhóm đường dẫn API; prefix ghép với đường dẫn của decorator. Depends: FastAPI gọi thành phần phụ thuộc để lấy dữ liệu/kiểm quyền, thay vì khách tự gửi đối tượng này. HTTPException: Dừng luồng bằng lỗi HTTP với status_code/detail; không tự rollback. Query: Khai báo query parameter và ràng buộc số/giá trị.

**app/api/thong_ke.py, dòng 6–6:**

```python
from sqlalchemy import BigInteger, Date, cast, func, select
```

- Dòng 6: Import `BigInteger, Date, cast, func, select`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. BigInteger: Số nguyên lớn, dùng tránh tràn tổng số lượng. Date: Ngày không gồm giờ trong SQL. cast: Đổi kiểu biểu thức tại SQL, ví dụ tổng số lượng sang BigInteger. func: Biểu diễn hàm SQL như count/sum/sysdatetime, thực thi tại SQL Server. select: Tạo truy vấn đọc; where/join/order_by bổ sung điều kiện.

**app/api/thong_ke.py, dòng 7–7:**

```python
from sqlalchemy.exc import SQLAlchemyError
```

- Dòng 7: Import `SQLAlchemyError`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. SQLAlchemyError: Lớp lỗi chung của SQLAlchemy; xử lý503 theo code, không phải mọi lỗi Python.

**app/api/thong_ke.py, dòng 8–8:**

```python
from sqlalchemy.orm import Session
```

- Dòng 8: Import `Session`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. Session: Phiên SQLAlchemy được truyền xuyên luồng; đóng sau request, không mở phiên khác cho từng bước.

Dòng 9–9: chỉ là khoảng trống phân tách trình bày.

**app/api/thong_ke.py, dòng 10–10:**

```python
from app.core.phan_quyen import yeu_cau_vai_tro
```

- Dòng 10: Lấy `yeu_cau_vai_tro` từ module dự án `app.core.phan_quyen`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/api/thong_ke.py, dòng 11–11:**

```python
from app.db.database import lay_phien_csdl
```

- Dòng 11: Lấy `lay_phien_csdl` từ module dự án `app.db.database`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/api/thong_ke.py, dòng 12–12:**

```python
from app.models import BienTheSanPham, ChiTietDonHang, DonHang, NguoiDung, SanPham
```

- Dòng 12: Lấy `BienTheSanPham, ChiTietDonHang, DonHang, NguoiDung, SanPham` từ module dự án `app.models`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

Dòng 13–13: chỉ là khoảng trống phân tách trình bày.

**app/api/thong_ke.py, dòng 14–14:**

```python
from app.schemas.thong_ke import ThongKeTongQuan, ThongKeGiaTriDon, ThongKeTonKho
```

- Dòng 14: Lấy `ThongKeTongQuan, ThongKeGiaTriDon, ThongKeTonKho` từ module dự án `app.schemas.thong_ke`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

Dòng 15–15: chỉ là khoảng trống phân tách trình bày.

**app/api/thong_ke.py, dòng 16–17:**

```python
router = APIRouter(prefix="/thong-ke", tags=["thong-ke"],
                   dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))])
```

- Dòng 16: Tính vế phải rồi gán cho `router`: `APIRouter(prefix='/thong-ke', tags=['thong-ke'], dependencies=[Depends(yeu_cau_vai_tro('quan_tri'))])`. 
  - `Depends`: FastAPI gọi thành phần phụ thuộc để lấy dữ liệu/kiểm quyền, thay vì khách tự gửi đối tượng này.

Dòng 18–19: chỉ là khoảng trống phân tách trình bày.

### Hàm `_loc_ngay` — dòng 20–28

**Nhiệm vụ theo source:** Hàm phụ thực hiện các bước theo phần thân bên dưới; tên `_loc_ngay` không tự tạo endpoint.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- Không ghi annotation trả về; giá trị thực tế được xác định ở từng return/yield, không đồng nghĩa luôn trả None.

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `cot` | Không chú thích | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu do bên gọi truyền; đối chiếu bảng nơi gọi và biểu thức sử dụng bên dưới. |
| `tu_ngay` | `date \| None` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu do bên gọi truyền; đối chiếu bảng nơi gọi và biểu thức sử dụng bên dưới. |
| `den_ngay` | `date \| None` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu do bên gọi truyền; đối chiếu bảng nơi gọi và biểu thức sử dụng bên dưới. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- Không xác định lời gọi đích nội bộ khác từ các tên import/tên gọi tường minh; lời gọi thư viện/động được đọc ngay trong khối source.

**Ai gọi/đăng ký tên này?**

- [app/api/thong_ke.py](22_API_THONG_KE.md) — gọi ở dòng 36, 37, 73.

**Model/bảng xuất hiện trực tiếp trong hàm:** Không có tên Model bảng được dùng trực tiếp. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 22 | `422` | `'Từ ngày phải nhỏ hơn hoặc bằng đến ngày'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/thong_ke.py, dòng 20–28:**

```python
def _loc_ngay(cot, tu_ngay: date | None, den_ngay: date | None):
    if tu_ngay and den_ngay and tu_ngay > den_ngay:
        raise HTTPException(422, "Từ ngày phải nhỏ hơn hoặc bằng đến ngày")
    dieu_kien = []
    if tu_ngay:
        dieu_kien.append(cast(cot, Date) >= tu_ngay)
    if den_ngay:
        dieu_kien.append(cast(cot, Date) <= den_ngay)
    return dieu_kien
```

- Dòng 21: Kiểm điều kiện `tu_ngay and den_ngay and (tu_ngay > den_ngay)`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 22: Ném `HTTPException(422, 'Từ ngày phải nhỏ hơn hoặc bằng đến ngày')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 23: Tính vế phải rồi gán cho `dieu_kien`: `[]`. Tạo cấu trúc dữ liệu trong bộ nhớ; chưa ghi DB. 
- Dòng 24: Kiểm điều kiện `tu_ngay`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 25: Thực hiện `dieu_kien.append(cast(cot, Date) >= tu_ngay)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `dieu_kien.append`: Thêm một phần tử vào danh sách; không phải INSERT vào DB nếu đó chỉ là list thường.
  - `cast`: Ép kiểu SQL, như Date để lọc cả ngày hoặc BigInteger tránh tràn tổng.
- Dòng 26: Kiểm điều kiện `den_ngay`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 27: Thực hiện `dieu_kien.append(cast(cot, Date) <= den_ngay)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 28: Kết thúc nhánh hiện tại và trả `dieu_kien`. 


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 21 `tu_ngay and den_ngay and (tu_ngay > den_ngay)`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 28 trả `dieu_kien`
Dòng 29–30: chỉ là khoảng trống phân tách trình bày.

### Hàm `thong_ke_tong_quan` — dòng 31–64

**Nhiệm vụ theo source:** Hàm phụ thực hiện các bước theo phần thân bên dưới; tên `thong_ke_tong_quan` không tự tạo endpoint.

- **HTTP:** `GET /thong-ke/tong-quan`. Decorator từ dòng 31.
- **Response Schema:** `ThongKeTongQuan`; khác chú thích return Python.
- **Mã thành công cấu hình:** `200`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `[Depends(yeu_cau_vai_tro('quan_tri'))]`; `Depends(lay_phien_csdl)`
- Không ghi annotation trả về; giá trị thực tế được xác định ở từng return/yield, không đồng nghĩa luôn trả None.

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `tu_ngay` | `date \| None` | `None` | Tham số query nếu là kiểu đơn không khai báo nguồn khác; đối chiếu annotation/default trong chữ ký. |
| `den_ngay` | `date \| None` | `None` | Tham số query nếu là kiểu đơn không khai báo nguồn khác; đối chiếu annotation/default trong chữ ký. |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.
- [_loc_ngay](22_API_THONG_KE.md) — source dòng 20; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Chưa thấy lời gọi Frontend tường minh cùng tiền tố qua goi_api/doc trong chỉ mục này. Tên URL có thể được dựng động; không nhận là chức năng đã có UI chỉ vì API tồn tại.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.BienTheSanPham`, `dbo.ChiTietDonHang`, `dbo.DonHang`, `dbo.NguoiDung`, `dbo.SanPham`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 64 | `503` | `'Không thể đọc thống kê tổng quan'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/thong_ke.py, dòng 31–48:**

```python
@router.get("/tong-quan", response_model=ThongKeTongQuan)
def thong_ke_tong_quan(
    tu_ngay: date | None = None, den_ngay: date | None = None,
    phien_csdl: Session = Depends(lay_phien_csdl),
):
    loc_don = _loc_ngay(DonHang.ngay_dat, tu_ngay, den_ngay)
    loc_khach = _loc_ngay(NguoiDung.ngay_tao, tu_ngay, den_ngay)
    try:
        theo_trang_thai = list(phien_csdl.execute(select(
            DonHang.trang_thai, func.count().label("so_don")
        ).where(*loc_don).group_by(DonHang.trang_thai).order_by(DonHang.trang_thai)).mappings())
        so_khach = phien_csdl.scalar(select(func.count()).select_from(NguoiDung).where(
            NguoiDung.vai_tro == "khach_hang", *loc_khach))
        so_luong_ban = func.sum(cast(ChiTietDonHang.so_luong, BigInteger))
        cau_lenh_ban = select(so_luong_ban).select_from(ChiTietDonHang).join(
            DonHang, DonHang.ma_don_hang == ChiTietDonHang.ma_don_hang
        ).where(DonHang.trang_thai == "da_giao", *loc_don)
        tong_da_ban = phien_csdl.scalar(cau_lenh_ban) or 0
```

- Dòng 36: Tính vế phải rồi gán cho `loc_don`: `_loc_ngay(DonHang.ngay_dat, tu_ngay, den_ngay)`. 
- Dòng 37: Tính vế phải rồi gán cho `loc_khach`: `_loc_ngay(NguoiDung.ngay_tao, tu_ngay, den_ngay)`. 
- Dòng 38: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 39: Tính vế phải rồi gán cho `theo_trang_thai`: `list(phien_csdl.execute(select(DonHang.trang_thai, func.count().label('so_don')).where(*loc_don).group_by(DonHang.trang_thai).order_by(DonHang.trang_thai)).mappings())`. 
  - `phien_csdl.execute(select(DonHang.trang_thai, func.count().label('so_don')).where(*loc_don).group_by(DonHang.trang_thai).order_by(DonHang.trang_thai)).mappings`: Lấy hàng theo ánh xạ tên trường→giá trị, tiện cho Schema tổng hợp thay vì đối tượng ORM đầy đủ.
  - `phien_csdl.execute`: Thực hiện câu SQLAlchemy trong Session; kết quả có thể là các hàng, cần scalars/mappings theo cách lấy dữ liệu.
  - `select(DonHang.trang_thai, func.count().label('so_don')).where(*loc_don).group_by(DonHang.trang_thai).order_by`: Sắp xếp ổn định theo cột, asc tăng/desc giảm; đặc biệt quan trọng khi chọn giỏ mới nhất hoặc thứ tự khóa.
  - `select(DonHang.trang_thai, func.count().label('so_don')).where(*loc_don).group_by`: Gom các hàng SQL theo khóa nhóm để count/sum có ý nghĩa từng nhóm.
  - `select(DonHang.trang_thai, func.count().label('so_don')).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
  - `func.count().label`: Đặt tên cột kết quả SQL để mappings/Schema đọc đúng tên.
  - `func.count`: SQL func.count đếm hàng; phân biệt với tổng số lượng áo cần SUM số_lượng.
- Dòng 42: Tính vế phải rồi gán cho `so_khach`: `phien_csdl.scalar(select(func.count()).select_from(NguoiDung).where(NguoiDung.vai_tro == 'khach_hang', *loc_khach))`. 
  - `phien_csdl.scalar`: Với Session.scalar: thực hiện câu và lấy giá trị đầu của hàng đầu hoặc None. Khi func.scalar_subquery/biểu thức khác thì đọc đúng ngữ cảnh, không tự coi là chạy Session.
  - `select(func.count()).select_from(NguoiDung).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
- Dòng 44: Tính vế phải rồi gán cho `so_luong_ban`: `func.sum(cast(ChiTietDonHang.so_luong, BigInteger))`. 
  - `func.sum`: Cộng các giá trị; Python sum và func.sum SQL khác nơi thực hiện. Đọc đúng đối tượng gọi.
- Dòng 45: Tính vế phải rồi gán cho `cau_lenh_ban`: `select(so_luong_ban).select_from(ChiTietDonHang).join(DonHang, DonHang.ma_don_hang == ChiTietDonHang.ma_don_hang).where(DonHang.trang_thai == 'da_giao', *loc_don)`. 
  - `select(so_luong_ban).select_from(ChiTietDonHang).join(DonHang, DonHang.ma_don_hang == ChiTietDonHang.ma_don_hang).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
  - `select(so_luong_ban).select_from(ChiTietDonHang).join`: Nối bảng bằng quan hệ/điều kiện để chỉ lấy các bản ghi khớp liên kết.
- Dòng 48: Tính vế phải rồi gán cho `tong_da_ban`: `phien_csdl.scalar(cau_lenh_ban) or 0`. 

**app/api/thong_ke.py, dòng 49–64:**

```python
        top_san_pham = phien_csdl.execute(select(
            SanPham.ma_san_pham, SanPham.ten_san_pham,
            so_luong_ban.label("so_luong_da_ban"),
            func.sum(ChiTietDonHang.thanh_tien).label("gia_tri_dong_hang"),
        ).select_from(ChiTietDonHang).join(DonHang, DonHang.ma_don_hang == ChiTietDonHang.ma_don_hang)
            .join(BienTheSanPham, BienTheSanPham.ma_bien_the == ChiTietDonHang.ma_bien_the)
            .join(SanPham, SanPham.ma_san_pham == BienTheSanPham.ma_san_pham)
            .where(DonHang.trang_thai == "da_giao", *loc_don)
            .group_by(SanPham.ma_san_pham, SanPham.ten_san_pham)
            .order_by(so_luong_ban.desc(), SanPham.ma_san_pham).limit(5)).mappings().all()
        return {"tong_so_don": sum(dong["so_don"] for dong in theo_trang_thai),
                "don_theo_trang_thai": theo_trang_thai, "tong_so_khach_hang": so_khach,
                "tong_so_luong_da_ban": tong_da_ban, "top_5_san_pham": top_san_pham,
                "co_so_thong_ke": "Đơn theo ngày đặt; khách theo ngày tạo; đã bán chỉ gồm đơn đã giao"}
    except SQLAlchemyError as loi:
        raise HTTPException(503, "Không thể đọc thống kê tổng quan") from loi
```

- Dòng 49: Tính vế phải rồi gán cho `top_san_pham`: `phien_csdl.execute(select(SanPham.ma_san_pham, SanPham.ten_san_pham, so_luong_ban.label('so_luong_da_ban'), func.sum(ChiTietDonHang.thanh_tien).label('gia_tri_dong_hang')).select_from(ChiTietDonHang).join(DonHang, DonHan… (xem đầy đủ trong khối source)`. 
  - `phien_csdl.execute(select(SanPham.ma_san_pham, SanPham.ten_san_pham, so_luong_ban.label('so_luong_da_ban'), func.sum(ChiTietDonHang.thanh_tien).label('gia_tri_dong_hang')).select_from(ChiTietDonHang).join(DonHang, DonHang.ma_don_hang == ChiTietDonHang.ma_don_hang).join(BienTheSanPham, BienTheSanPham.ma_bien_the == ChiTietDonHang.ma_bien_the).join(SanPham, SanPham.ma_san_pham == BienTheSanPham.ma_san_pham).where(DonHang.trang_thai == 'da_giao', *loc_don).group_by(SanPham.ma_san_pham, SanPham.ten_san_pham).order_by(so_luong_ban.desc(), SanPham.ma_san_pham).limit(5)).mappings().all`: Thu hết các phần tử kết quả. Danh sách rỗng hợp lệ; không đồng nghĩa404 nếu code không chủ động báo.
  - `phien_csdl.execute(select(SanPham.ma_san_pham, SanPham.ten_san_pham, so_luong_ban.label('so_luong_da_ban'), func.sum(ChiTietDonHang.thanh_tien).label('gia_tri_dong_hang')).select_from(ChiTietDonHang).join(DonHang, DonHang.ma_don_hang == ChiTietDonHang.ma_don_hang).join(BienTheSanPham, BienTheSanPham.ma_bien_the == ChiTietDonHang.ma_bien_the).join(SanPham, SanPham.ma_san_pham == BienTheSanPham.ma_san_pham).where(DonHang.trang_thai == 'da_giao', *loc_don).group_by(SanPham.ma_san_pham, SanPham.ten_san_pham).order_by(so_luong_ban.desc(), SanPham.ma_san_pham).limit(5)).mappings`: Lấy hàng theo ánh xạ tên trường→giá trị, tiện cho Schema tổng hợp thay vì đối tượng ORM đầy đủ.
  - `select(SanPham.ma_san_pham, SanPham.ten_san_pham, so_luong_ban.label('so_luong_da_ban'), func.sum(ChiTietDonHang.thanh_tien).label('gia_tri_dong_hang')).select_from(ChiTietDonHang).join(DonHang, DonHang.ma_don_hang == ChiTietDonHang.ma_don_hang).join(BienTheSanPham, BienTheSanPham.ma_bien_the == ChiTietDonHang.ma_bien_the).join(SanPham, SanPham.ma_san_pham == BienTheSanPham.ma_san_pham).where(DonHang.trang_thai == 'da_giao', *loc_don).group_by(SanPham.ma_san_pham, SanPham.ten_san_pham).order_by(so_luong_ban.desc(), SanPham.ma_san_pham).limit`: Giới hạn số hàng; trên SQL Server được SQLAlchemy biên dịch theo dialect phù hợp.
  - `select(SanPham.ma_san_pham, SanPham.ten_san_pham, so_luong_ban.label('so_luong_da_ban'), func.sum(ChiTietDonHang.thanh_tien).label('gia_tri_dong_hang')).select_from(ChiTietDonHang).join(DonHang, DonHang.ma_don_hang == ChiTietDonHang.ma_don_hang).join(BienTheSanPham, BienTheSanPham.ma_bien_the == ChiTietDonHang.ma_bien_the).join(SanPham, SanPham.ma_san_pham == BienTheSanPham.ma_san_pham).where(DonHang.trang_thai == 'da_giao', *loc_don).group_by(SanPham.ma_san_pham, SanPham.ten_san_pham).order_by`: Sắp xếp ổn định theo cột, asc tăng/desc giảm; đặc biệt quan trọng khi chọn giỏ mới nhất hoặc thứ tự khóa.
  - `select(SanPham.ma_san_pham, SanPham.ten_san_pham, so_luong_ban.label('so_luong_da_ban'), func.sum(ChiTietDonHang.thanh_tien).label('gia_tri_dong_hang')).select_from(ChiTietDonHang).join(DonHang, DonHang.ma_don_hang == ChiTietDonHang.ma_don_hang).join(BienTheSanPham, BienTheSanPham.ma_bien_the == ChiTietDonHang.ma_bien_the).join(SanPham, SanPham.ma_san_pham == BienTheSanPham.ma_san_pham).where(DonHang.trang_thai == 'da_giao', *loc_don).group_by`: Gom các hàng SQL theo khóa nhóm để count/sum có ý nghĩa từng nhóm.
  - `select(SanPham.ma_san_pham, SanPham.ten_san_pham, so_luong_ban.label('so_luong_da_ban'), func.sum(ChiTietDonHang.thanh_tien).label('gia_tri_dong_hang')).select_from(ChiTietDonHang).join(DonHang, DonHang.ma_don_hang == ChiTietDonHang.ma_don_hang).join(BienTheSanPham, BienTheSanPham.ma_bien_the == ChiTietDonHang.ma_bien_the).join(SanPham, SanPham.ma_san_pham == BienTheSanPham.ma_san_pham).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
  - `select(SanPham.ma_san_pham, SanPham.ten_san_pham, so_luong_ban.label('so_luong_da_ban'), func.sum(ChiTietDonHang.thanh_tien).label('gia_tri_dong_hang')).select_from(ChiTietDonHang).join(DonHang, DonHang.ma_don_hang == ChiTietDonHang.ma_don_hang).join(BienTheSanPham, BienTheSanPham.ma_bien_the == ChiTietDonHang.ma_bien_the).join`: Nối bảng bằng quan hệ/điều kiện để chỉ lấy các bản ghi khớp liên kết.
  - `select(SanPham.ma_san_pham, SanPham.ten_san_pham, so_luong_ban.label('so_luong_da_ban'), func.sum(ChiTietDonHang.thanh_tien).label('gia_tri_dong_hang')).select_from(ChiTietDonHang).join(DonHang, DonHang.ma_don_hang == ChiTietDonHang.ma_don_hang).join`: Nối bảng bằng quan hệ/điều kiện để chỉ lấy các bản ghi khớp liên kết.
  - `select(SanPham.ma_san_pham, SanPham.ten_san_pham, so_luong_ban.label('so_luong_da_ban'), func.sum(ChiTietDonHang.thanh_tien).label('gia_tri_dong_hang')).select_from(ChiTietDonHang).join`: Nối bảng bằng quan hệ/điều kiện để chỉ lấy các bản ghi khớp liên kết.
  - `so_luong_ban.label`: Đặt tên cột kết quả SQL để mappings/Schema đọc đúng tên.
  - `func.sum(ChiTietDonHang.thanh_tien).label`: Đặt tên cột kết quả SQL để mappings/Schema đọc đúng tên.
- Dòng 59: Kết thúc nhánh hiện tại và trả `{'tong_so_don': sum((dong['so_don'] for dong in theo_trang_thai)), 'don_theo_trang_thai': theo_trang_thai, 'tong_so_khach_hang': so_khach, 'tong_so_luong_da_ban': tong_da_ban, 'top_5_san_pham': top_san_pham, 'co_so_thong… (xem đầy đủ trong khối source)`. 
  - Biểu thức tạo generator bằng cách duyệt `theo_trang_thai` với tên `dong`. Generator cho từng phần tử khi được tiêu thụ; list/dict/set tạo tập kết quả trong bộ nhớ.
  - `sum`: Cộng các giá trị; Python sum và func.sum SQL khác nơi thực hiện. Đọc đúng đối tượng gọi.
- Dòng 63: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 64: Ném `HTTPException(503, 'Không thể đọc thống kê tổng quan')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 59 trả `{'tong_so_don': sum((dong['so_don'] for dong in theo_trang_thai)), 'don_theo_trang_thai': theo_trang… (xem đầy đủ trong khối source)`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [lay_phien_csdl](02_DATABASE.md), [_loc_ngay](22_API_THONG_KE.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 65–66: chỉ là khoảng trống phân tách trình bày.

### Hàm `thong_ke_gia_tri_da_giao` — dòng 67–88

**Nhiệm vụ theo source:** Hàm phụ thực hiện các bước theo phần thân bên dưới; tên `thong_ke_gia_tri_da_giao` không tự tạo endpoint.

- **HTTP:** `GET /thong-ke/gia-tri-don-da-giao`. Decorator từ dòng 67.
- **Response Schema:** `ThongKeGiaTriDon`; khác chú thích return Python.
- **Mã thành công cấu hình:** `200`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `[Depends(yeu_cau_vai_tro('quan_tri'))]`; `Depends(lay_phien_csdl)`
- Không ghi annotation trả về; giá trị thực tế được xác định ở từng return/yield, không đồng nghĩa luôn trả None.

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `nhom_theo` | `Literal['ngay', 'thang', 'nam']` | `'ngay'` | Tham số query nếu là kiểu đơn không khai báo nguồn khác; đối chiếu annotation/default trong chữ ký. |
| `tu_ngay` | `date \| None` | `None` | Tham số query nếu là kiểu đơn không khai báo nguồn khác; đối chiếu annotation/default trong chữ ký. |
| `den_ngay` | `date \| None` | `None` | Tham số query nếu là kiểu đơn không khai báo nguồn khác; đối chiếu annotation/default trong chữ ký. |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.
- [_loc_ngay](22_API_THONG_KE.md) — source dòng 20; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Chưa thấy lời gọi Frontend tường minh cùng tiền tố qua goi_api/doc trong chỉ mục này. Tên URL có thể được dựng động; không nhận là chức năng đã có UI chỉ vì API tồn tại.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.DonHang`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 88 | `503` | `'Không thể thống kê giá trị đơn đã giao'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/thong_ke.py, dòng 67–84:**

```python
@router.get("/gia-tri-don-da-giao", response_model=ThongKeGiaTriDon)
def thong_ke_gia_tri_da_giao(
    nhom_theo: Literal["ngay", "thang", "nam"] = "ngay",
    tu_ngay: date | None = None, den_ngay: date | None = None,
    phien_csdl: Session = Depends(lay_phien_csdl),
):
    loc_don = _loc_ngay(DonHang.ngay_dat, tu_ngay, den_ngay)
    nhom = [func.year(DonHang.ngay_dat).label("nam")]
    if nhom_theo in ("ngay", "thang"):
        nhom.append(func.month(DonHang.ngay_dat).label("thang"))
    if nhom_theo == "ngay":
        nhom.append(func.day(DonHang.ngay_dat).label("ngay"))
    try:
        cac_ky = phien_csdl.execute(select(*nhom, func.count().label("so_don"),
            func.sum(DonHang.tong_thanh_toan).label("gia_tri_don_da_giao")
        ).where(DonHang.trang_thai == "da_giao", *loc_don)
            .group_by(*nhom).order_by(*nhom)).mappings().all()
        return {"co_so_thong_ke": "Theo ngày đặt; dùng tổng thanh toán đã lưu của đơn đã giao",
```

- Dòng 73: Tính vế phải rồi gán cho `loc_don`: `_loc_ngay(DonHang.ngay_dat, tu_ngay, den_ngay)`. 
- Dòng 74: Tính vế phải rồi gán cho `nhom`: `[func.year(DonHang.ngay_dat).label('nam')]`. Tạo cấu trúc dữ liệu trong bộ nhớ; chưa ghi DB. 
  - `func.year(DonHang.ngay_dat).label`: Đặt tên cột kết quả SQL để mappings/Schema đọc đúng tên.
- Dòng 75: Kiểm điều kiện `nhom_theo in ('ngay', 'thang')`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 76: Thực hiện `nhom.append(func.month(DonHang.ngay_dat).label('thang'))`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `nhom.append`: Thêm một phần tử vào danh sách; không phải INSERT vào DB nếu đó chỉ là list thường.
  - `func.month(DonHang.ngay_dat).label`: Đặt tên cột kết quả SQL để mappings/Schema đọc đúng tên.
- Dòng 77: Kiểm điều kiện `nhom_theo == 'ngay'`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 78: Thực hiện `nhom.append(func.day(DonHang.ngay_dat).label('ngay'))`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `func.day(DonHang.ngay_dat).label`: Đặt tên cột kết quả SQL để mappings/Schema đọc đúng tên.
- Dòng 79: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 80: Tính vế phải rồi gán cho `cac_ky`: `phien_csdl.execute(select(*nhom, func.count().label('so_don'), func.sum(DonHang.tong_thanh_toan).label('gia_tri_don_da_giao')).where(DonHang.trang_thai == 'da_giao', *loc_don).group_by(*nhom).order_by(*nhom)).mappings().… (xem đầy đủ trong khối source)`. 
  - `phien_csdl.execute(select(*nhom, func.count().label('so_don'), func.sum(DonHang.tong_thanh_toan).label('gia_tri_don_da_giao')).where(DonHang.trang_thai == 'da_giao', *loc_don).group_by(*nhom).order_by(*nhom)).mappings().all`: Thu hết các phần tử kết quả. Danh sách rỗng hợp lệ; không đồng nghĩa404 nếu code không chủ động báo.
  - `phien_csdl.execute(select(*nhom, func.count().label('so_don'), func.sum(DonHang.tong_thanh_toan).label('gia_tri_don_da_giao')).where(DonHang.trang_thai == 'da_giao', *loc_don).group_by(*nhom).order_by(*nhom)).mappings`: Lấy hàng theo ánh xạ tên trường→giá trị, tiện cho Schema tổng hợp thay vì đối tượng ORM đầy đủ.
  - `select(*nhom, func.count().label('so_don'), func.sum(DonHang.tong_thanh_toan).label('gia_tri_don_da_giao')).where(DonHang.trang_thai == 'da_giao', *loc_don).group_by(*nhom).order_by`: Sắp xếp ổn định theo cột, asc tăng/desc giảm; đặc biệt quan trọng khi chọn giỏ mới nhất hoặc thứ tự khóa.
  - `select(*nhom, func.count().label('so_don'), func.sum(DonHang.tong_thanh_toan).label('gia_tri_don_da_giao')).where(DonHang.trang_thai == 'da_giao', *loc_don).group_by`: Gom các hàng SQL theo khóa nhóm để count/sum có ý nghĩa từng nhóm.
  - `select(*nhom, func.count().label('so_don'), func.sum(DonHang.tong_thanh_toan).label('gia_tri_don_da_giao')).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
  - `func.sum(DonHang.tong_thanh_toan).label`: Đặt tên cột kết quả SQL để mappings/Schema đọc đúng tên.
- Dòng 84: Kết thúc nhánh hiện tại và trả `{'co_so_thong_ke': 'Theo ngày đặt; dùng tổng thanh toán đã lưu của đơn đã giao', 'xac_nhan_thanh_toan_da_trien_khai': False, 'ghi_chu': 'Giá trị đơn đã giao, chưa phải doanh thu thực thu', 'cac_ky': cac_ky}`. 

**app/api/thong_ke.py, dòng 85–88:**

```python
                "xac_nhan_thanh_toan_da_trien_khai": False,
                "ghi_chu": "Giá trị đơn đã giao, chưa phải doanh thu thực thu", "cac_ky": cac_ky}
    except SQLAlchemyError as loi:
        raise HTTPException(503, "Không thể thống kê giá trị đơn đã giao") from loi
```

- Dòng 87: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 88: Ném `HTTPException(503, 'Không thể thống kê giá trị đơn đã giao')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 75 `nhom_theo in ('ngay', 'thang')`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Bỏ hoặc đảo điều kiện làm phần xử lý chỉ dành cho trường hợp đó chạy sai/không chạy.
- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 84 trả `{'co_so_thong_ke': 'Theo ngày đặt; dùng tổng thanh toán đã lưu của đơn đã giao', 'xac_nhan_thanh_toa… (xem đầy đủ trong khối source)`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [lay_phien_csdl](02_DATABASE.md), [_loc_ngay](22_API_THONG_KE.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 89–90: chỉ là khoảng trống phân tách trình bày.

### Hàm `thong_ke_ton_kho` — dòng 91–112

**Nhiệm vụ theo source:** Hàm phụ thực hiện các bước theo phần thân bên dưới; tên `thong_ke_ton_kho` không tự tạo endpoint.

- **HTTP:** `GET /thong-ke/ton-kho`. Decorator từ dòng 91.
- **Response Schema:** `ThongKeTonKho`; khác chú thích return Python.
- **Mã thành công cấu hình:** `200`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `[Depends(yeu_cau_vai_tro('quan_tri'))]`; `Depends(lay_phien_csdl)`
- Không ghi annotation trả về; giá trị thực tế được xác định ở từng return/yield, không đồng nghĩa luôn trả None.

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `nguong_sap_het` | `int` | `Query(default=5, ge=0, le=2147483647)` | Từ query string sau dấu ?, theo khai báo `Query(default=5, ge=0, le=2147483647)`. |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Chưa thấy lời gọi Frontend tường minh cùng tiền tố qua goi_api/doc trong chỉ mục này. Tên URL có thể được dựng động; không nhận là chức năng đã có UI chỉ vì API tồn tại.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.BienTheSanPham`, `dbo.SanPham`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 112 | `503` | `'Không thể thống kê tồn kho'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/thong_ke.py, dòng 91–108:**

```python
@router.get("/ton-kho", response_model=ThongKeTonKho)
def thong_ke_ton_kho(
    nguong_sap_het: int = Query(default=5, ge=0, le=2147483647),
    phien_csdl: Session = Depends(lay_phien_csdl),
):
    try:
        cac_bien_the = phien_csdl.execute(select(
            BienTheSanPham.ma_bien_the, BienTheSanPham.ma_san_pham, SanPham.ten_san_pham,
            BienTheSanPham.ma_sku, BienTheSanPham.ma_mau, BienTheSanPham.ma_kich_thuoc,
            BienTheSanPham.so_luong_ton, BienTheSanPham.trang_thai,
        ).join(SanPham, SanPham.ma_san_pham == BienTheSanPham.ma_san_pham)
            .order_by(BienTheSanPham.ma_san_pham, BienTheSanPham.ma_bien_the)).mappings().all()
        theo_san_pham = phien_csdl.execute(select(SanPham.ma_san_pham, SanPham.ten_san_pham,
            func.coalesce(func.sum(cast(BienTheSanPham.so_luong_ton, BigInteger)), 0).label("so_luong_ton")
        ).outerjoin(BienTheSanPham, BienTheSanPham.ma_san_pham == SanPham.ma_san_pham)
            .group_by(SanPham.ma_san_pham, SanPham.ten_san_pham).order_by(SanPham.ma_san_pham)).mappings().all()
        return {"theo_san_pham": theo_san_pham, "cac_bien_the": cac_bien_the,
                "sap_het_hang": [dong for dong in cac_bien_the if 0 < dong["so_luong_ton"] <= nguong_sap_het],
```

- Dòng 96: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 97: Tính vế phải rồi gán cho `cac_bien_the`: `phien_csdl.execute(select(BienTheSanPham.ma_bien_the, BienTheSanPham.ma_san_pham, SanPham.ten_san_pham, BienTheSanPham.ma_sku, BienTheSanPham.ma_mau, BienTheSanPham.ma_kich_thuoc, BienTheSanPham.so_luong_ton, BienTheSanP… (xem đầy đủ trong khối source)`. 
  - `phien_csdl.execute(select(BienTheSanPham.ma_bien_the, BienTheSanPham.ma_san_pham, SanPham.ten_san_pham, BienTheSanPham.ma_sku, BienTheSanPham.ma_mau, BienTheSanPham.ma_kich_thuoc, BienTheSanPham.so_luong_ton, BienTheSanPham.trang_thai).join(SanPham, SanPham.ma_san_pham == BienTheSanPham.ma_san_pham).order_by(BienTheSanPham.ma_san_pham, BienTheSanPham.ma_bien_the)).mappings().all`: Thu hết các phần tử kết quả. Danh sách rỗng hợp lệ; không đồng nghĩa404 nếu code không chủ động báo.
  - `phien_csdl.execute(select(BienTheSanPham.ma_bien_the, BienTheSanPham.ma_san_pham, SanPham.ten_san_pham, BienTheSanPham.ma_sku, BienTheSanPham.ma_mau, BienTheSanPham.ma_kich_thuoc, BienTheSanPham.so_luong_ton, BienTheSanPham.trang_thai).join(SanPham, SanPham.ma_san_pham == BienTheSanPham.ma_san_pham).order_by(BienTheSanPham.ma_san_pham, BienTheSanPham.ma_bien_the)).mappings`: Lấy hàng theo ánh xạ tên trường→giá trị, tiện cho Schema tổng hợp thay vì đối tượng ORM đầy đủ.
  - `select(BienTheSanPham.ma_bien_the, BienTheSanPham.ma_san_pham, SanPham.ten_san_pham, BienTheSanPham.ma_sku, BienTheSanPham.ma_mau, BienTheSanPham.ma_kich_thuoc, BienTheSanPham.so_luong_ton, BienTheSanPham.trang_thai).join(SanPham, SanPham.ma_san_pham == BienTheSanPham.ma_san_pham).order_by`: Sắp xếp ổn định theo cột, asc tăng/desc giảm; đặc biệt quan trọng khi chọn giỏ mới nhất hoặc thứ tự khóa.
  - `select(BienTheSanPham.ma_bien_the, BienTheSanPham.ma_san_pham, SanPham.ten_san_pham, BienTheSanPham.ma_sku, BienTheSanPham.ma_mau, BienTheSanPham.ma_kich_thuoc, BienTheSanPham.so_luong_ton, BienTheSanPham.trang_thai).join`: Nối bảng bằng quan hệ/điều kiện để chỉ lấy các bản ghi khớp liên kết.
- Dòng 103: Tính vế phải rồi gán cho `theo_san_pham`: `phien_csdl.execute(select(SanPham.ma_san_pham, SanPham.ten_san_pham, func.coalesce(func.sum(cast(BienTheSanPham.so_luong_ton, BigInteger)), 0).label('so_luong_ton')).outerjoin(BienTheSanPham, BienTheSanPham.ma_san_pham =… (xem đầy đủ trong khối source)`. 
  - `phien_csdl.execute(select(SanPham.ma_san_pham, SanPham.ten_san_pham, func.coalesce(func.sum(cast(BienTheSanPham.so_luong_ton, BigInteger)), 0).label('so_luong_ton')).outerjoin(BienTheSanPham, BienTheSanPham.ma_san_pham == SanPham.ma_san_pham).group_by(SanPham.ma_san_pham, SanPham.ten_san_pham).order_by(SanPham.ma_san_pham)).mappings().all`: Thu hết các phần tử kết quả. Danh sách rỗng hợp lệ; không đồng nghĩa404 nếu code không chủ động báo.
  - `phien_csdl.execute(select(SanPham.ma_san_pham, SanPham.ten_san_pham, func.coalesce(func.sum(cast(BienTheSanPham.so_luong_ton, BigInteger)), 0).label('so_luong_ton')).outerjoin(BienTheSanPham, BienTheSanPham.ma_san_pham == SanPham.ma_san_pham).group_by(SanPham.ma_san_pham, SanPham.ten_san_pham).order_by(SanPham.ma_san_pham)).mappings`: Lấy hàng theo ánh xạ tên trường→giá trị, tiện cho Schema tổng hợp thay vì đối tượng ORM đầy đủ.
  - `select(SanPham.ma_san_pham, SanPham.ten_san_pham, func.coalesce(func.sum(cast(BienTheSanPham.so_luong_ton, BigInteger)), 0).label('so_luong_ton')).outerjoin(BienTheSanPham, BienTheSanPham.ma_san_pham == SanPham.ma_san_pham).group_by(SanPham.ma_san_pham, SanPham.ten_san_pham).order_by`: Sắp xếp ổn định theo cột, asc tăng/desc giảm; đặc biệt quan trọng khi chọn giỏ mới nhất hoặc thứ tự khóa.
  - `select(SanPham.ma_san_pham, SanPham.ten_san_pham, func.coalesce(func.sum(cast(BienTheSanPham.so_luong_ton, BigInteger)), 0).label('so_luong_ton')).outerjoin(BienTheSanPham, BienTheSanPham.ma_san_pham == SanPham.ma_san_pham).group_by`: Gom các hàng SQL theo khóa nhóm để count/sum có ý nghĩa từng nhóm.
  - `select(SanPham.ma_san_pham, SanPham.ten_san_pham, func.coalesce(func.sum(cast(BienTheSanPham.so_luong_ton, BigInteger)), 0).label('so_luong_ton')).outerjoin`: Nối trái để giữ hàng chính khi thiếu liên kết; code phải xử lý giá trị None phía được nối.
  - `func.coalesce(func.sum(cast(BienTheSanPham.so_luong_ton, BigInteger)), 0).label`: Đặt tên cột kết quả SQL để mappings/Schema đọc đúng tên.
  - `func.coalesce`: SQL chọn giá trị không NULL đầu tiên, giúp nhóm không có tồn trả0 thay NULL.
- Dòng 107: Kết thúc nhánh hiện tại và trả `{'theo_san_pham': theo_san_pham, 'cac_bien_the': cac_bien_the, 'sap_het_hang': [dong for dong in cac_bien_the if 0 < dong['so_luong_ton'] <= nguong_sap_het], 'het_hang': [dong for dong in cac_bien_the if dong['so_luong_t… (xem đầy đủ trong khối source)`. 
  - Biểu thức tạo list bằng cách duyệt `cac_bien_the` với tên `dong` và chỉ giữ nếu `0 < dong['so_luong_ton'] <= nguong_sap_het`. Generator cho từng phần tử khi được tiêu thụ; list/dict/set tạo tập kết quả trong bộ nhớ.
  - Biểu thức tạo list bằng cách duyệt `cac_bien_the` với tên `dong` và chỉ giữ nếu `dong['so_luong_ton'] == 0`. Generator cho từng phần tử khi được tiêu thụ; list/dict/set tạo tập kết quả trong bộ nhớ.

**app/api/thong_ke.py, dòng 109–112:**

```python
                "het_hang": [dong for dong in cac_bien_the if dong["so_luong_ton"] == 0],
                "ghi_chu": "Tồn hiện tại gồm cả biến thể ẩn; chưa có sổ biến động để lọc tồn lịch sử"}
    except SQLAlchemyError as loi:
        raise HTTPException(503, "Không thể thống kê tồn kho") from loi
```

- Dòng 111: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 112: Ném `HTTPException(503, 'Không thể thống kê tồn kho')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 107 trả `{'theo_san_pham': theo_san_pham, 'cac_bien_the': cac_bien_the, 'sap_het_hang': [dong for dong in cac… (xem đầy đủ trong khối source)`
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

**Đầu vào/tình huống:** Query tu_ngay=2026-12-10, den_ngay=2026-12-09.

**Kết quả theo nhánh source:** _loc_ngay trả422 Từ ngày phải nhỏ hơn hoặc bằng đến ngày. Với khoảng đúng thì lọc theo ngày đặt, không ngày thu tiền.

**Điểm cần giải thích:** Tồn hiện tại không được lọc thành tồn quá khứ chỉ bằng các tham số ngày.

Các mã/giá/lượng ví dụ chỉ minh họa khi có ghi giả định, không phải dữ liệu thật vừa đọc. Không có request được gửi trong lượt viết bài.

## Năm câu vấn đáp cuối file

1. Chỉ vào `_loc_ngay`: nhiệm vụ và nơi được gọi/import là gì? Nếu file không có hàm, vì sao cần nhận diện đúng điều đó?
2. Chọn một tham số/trường/biến trong đoạn source trên: dữ liệu đến từ đâu, kiểu gì, mặc định hay bắt buộc?
3. Chỉ một điều kiện/validator/constraint trong file: nó chặn điều gì, bỏ đi ảnh hưởng cụ thể thế nào? Nếu file không có, trách nhiệm đó nằm ở file nào liên quan?
4. File này có trực tiếp truy vấn/commit DB hoặc ghi file không? Chỉ đúng dòng; phân biệt khai báo Model/Schema và tác động thực tế.
5. Lần theo một lời gọi sang bài đích: đầu ra được bên gọi sử dụng ra sao, lỗi lan về đâu? Với gói trống, giải thích vì sao không có response nghiệp vụ.

## Tự kiểm trước khi bảo vệ

Đọc lại bảng tham số/thuộc tính và hỏi đáp ngay sau từng hàm/lớp. Không học thuộc tên rồi bỏ qua nhánh; cần chỉ được dòng điều kiện, return và nơi chốt giao dịch cụ thể.

Tài liệu phân tích tĩnh từ source; không xác nhận đã chạy API, xử lý ảnh, kiểm DB hoặc tình huống đồng thời. Không đọc .env hoặc đưa token/hash người thật vào bài. Chưa có bằng chứng runtime không được nói là đã kiểm thử thành công.
