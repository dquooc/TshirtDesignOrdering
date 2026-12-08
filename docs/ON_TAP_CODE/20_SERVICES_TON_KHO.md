# 20 — Đọc trực tiếp app/services/ton_kho.py

Ngày đối chiếu: **09/12/2026** — Asia/Saigon. Source [app/services/ton_kho.py](../../app/services/ton_kho.py), **64 dòng**. [Lộ trình](00_LO_TRINH.md).

## Nhiệm vụ và điều cần hiểu

Khóa biến thể, trừ và hoàn tồn.

- Khóa biến thể theo mã tăng dần để các giao dịch đi cùng thứ tự, giảm nguy cơ deadlock, không khẳng định loại bỏ mọi deadlock.
- cap_nhat_ton_kho nhận đối tượng đã khóa rồi trừ tại ORM, không có Session/commit riêng. Bên checkout chốt cùng đơn hàng.
- hoan_ton_kho không lọc đang kinh doanh để hoàn được biến thể đã ẩn; vẫn kiểm lượng dương và không vượt INT32. Điều kiện hoàn một lần do service hủy đơn đảm nhiệm.

Code trích nguyên văn theo từng khoảng dòng, tối đa 18 dòng mỗi khối. Một khối có thể là đoạn giữa hàm/câu lệnh nhiều dòng, không phải chương trình độc lập để copy chạy. Các đoạn lặp dùng cùng mục cú pháp; không bỏ qua nhánh có nghiệp vụ riêng. Số dòng là mốc source lúc xuất.

## Import và liên kết file

| Dòng | Import | Vai trò | Liên kết bài đích |
| --- | --- | --- | --- |
| 3 | `from fastapi import HTTPException, status` | Import `HTTPException, status`. FastAPI: nhận HTTP, khai báo tham số, dependency, quyền và phản hồi; từng tên được giải thích bên dưới khi xuất hiện. HTTPException: Dừng luồng bằng lỗi HTTP với status_code/detail; không tự rollback. status: Các hằng số mã HTTP, như HTTP_409_CONFLICT =409. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 4 | `from sqlalchemy import func, select` | Import `func, select`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. func: Biểu diễn hàm SQL như count/sum/sysdatetime, thực thi tại SQL Server. select: Tạo truy vấn đọc; where/join/order_by bổ sung điều kiện. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 5 | `from sqlalchemy.orm import Session` | Import `Session`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. Session: Phiên SQLAlchemy được truyền xuyên luồng; đóng sau request, không mở phiên khác cho từng bước. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 7 | `from app.models import BienTheSanPham, SanPham` | Lấy `BienTheSanPham, SanPham` từ module dự án `app.models`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [BienTheSanPham](34_MODELS_SAN_PHAM.md), [SanPham](34_MODELS_SAN_PHAM.md) |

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

**app/services/ton_kho.py, dòng 1–1:**

```python
"""Kiểm tra, khóa và cập nhật tồn kho trong giao dịch đặt hàng."""
```

- Dòng 1: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.

Dòng 2–2: chỉ là khoảng trống phân tách trình bày.

**app/services/ton_kho.py, dòng 3–3:**

```python
from fastapi import HTTPException, status
```

- Dòng 3: Import `HTTPException, status`. FastAPI: nhận HTTP, khai báo tham số, dependency, quyền và phản hồi; từng tên được giải thích bên dưới khi xuất hiện. HTTPException: Dừng luồng bằng lỗi HTTP với status_code/detail; không tự rollback. status: Các hằng số mã HTTP, như HTTP_409_CONFLICT =409.

**app/services/ton_kho.py, dòng 4–4:**

```python
from sqlalchemy import func, select
```

- Dòng 4: Import `func, select`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. func: Biểu diễn hàm SQL như count/sum/sysdatetime, thực thi tại SQL Server. select: Tạo truy vấn đọc; where/join/order_by bổ sung điều kiện.

**app/services/ton_kho.py, dòng 5–5:**

```python
from sqlalchemy.orm import Session
```

- Dòng 5: Import `Session`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. Session: Phiên SQLAlchemy được truyền xuyên luồng; đóng sau request, không mở phiên khác cho từng bước.

Dòng 6–6: chỉ là khoảng trống phân tách trình bày.

**app/services/ton_kho.py, dòng 7–7:**

```python
from app.models import BienTheSanPham, SanPham
```

- Dòng 7: Lấy `BienTheSanPham, SanPham` từ module dự án `app.models`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

Dòng 8–9: chỉ là khoảng trống phân tách trình bày.

### Hàm `_lay_bien_the_dat_hang` — dòng 10–38

**Nhiệm vụ theo source:** Khoa tung bien the theo thu tu ma va doc gia, ton kho hien tai.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- **Chú thích trả về:** `dict[int, BienTheSanPham]`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `phien_csdl` | `Session` | `Không có — bắt buộc khi gọi trực tiếp` | Session do bên gọi truyền, tiếp tục cùng giao dịch; không tự nhận từ khách. |
| `so_luong_theo_bien_the` | `dict[int, int]` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu do bên gọi truyền; đối chiếu bảng nơi gọi và biểu thức sử dụng bên dưới. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- Không xác định lời gọi đích nội bộ khác từ các tên import/tên gọi tường minh; lời gọi thư viện/động được đọc ngay trong khối source.

**Ai gọi/đăng ký tên này?**

- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — import ở dòng 34; gọi ở dòng 124; tham chiếu ở dòng 124.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.BienTheSanPham`, `dbo.SanPham`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 28 | `409 (status.HTTP_409_CONFLICT)` | `'Giỏ hàng có sản phẩm hoặc biến thể không còn mở bán'` |
| 33 | `409 (status.HTTP_409_CONFLICT)` | `'Tồn kho không đủ cho tổng số lượng trong giỏ'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/services/ton_kho.py, dòng 10–27:**

```python
def _lay_bien_the_dat_hang(
    phien_csdl: Session, so_luong_theo_bien_the: dict[int, int],
) -> dict[int, BienTheSanPham]:
    """Khoa tung bien the theo thu tu ma va doc gia, ton kho hien tai."""
    bien_the_theo_ma = {}
    for ma_bien_the in sorted(so_luong_theo_bien_the):
        bien_the = phien_csdl.scalar(
            select(BienTheSanPham)
            .join(BienTheSanPham.san_pham)
            .where(
                BienTheSanPham.ma_bien_the == ma_bien_the,
                BienTheSanPham.trang_thai == 1,
                SanPham.trang_thai == 1,
            )
            .with_hint(BienTheSanPham.__table__, "WITH (UPDLOCK, ROWLOCK)", dialect_name="mssql")
            .with_hint(SanPham.__table__, "WITH (HOLDLOCK)", dialect_name="mssql")
        )
        if bien_the is None:
```

- Dòng 13: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 14: Tính vế phải rồi gán cho `bien_the_theo_ma`: `{}`. Tạo cấu trúc dữ liệu trong bộ nhớ; chưa ghi DB. 
- Dòng 15: Duyệt `sorted(so_luong_theo_bien_the)`; mỗi lượt gán cho `ma_bien_the`, rồi chạy thân. sorted giữ thứ tự xử lý, hữu ích để các giao dịch khóa cùng thứ tự. Tách nhiều biến từ tuple/cặp không phải nhiều request; break/continue/return trong thân quyết định khi nào dừng.
- Dòng 16: Tính vế phải rồi gán cho `bien_the`: `phien_csdl.scalar(select(BienTheSanPham).join(BienTheSanPham.san_pham).where(BienTheSanPham.ma_bien_the == ma_bien_the, BienTheSanPham.trang_thai == 1, SanPham.trang_thai == 1).with_hint(BienTheSanPham.__table__, 'WITH (… (xem đầy đủ trong khối source)`. 
  - `phien_csdl.scalar`: Với Session.scalar: thực hiện câu và lấy giá trị đầu của hàng đầu hoặc None. Khi func.scalar_subquery/biểu thức khác thì đọc đúng ngữ cảnh, không tự coi là chạy Session.
  - `select(BienTheSanPham).join(BienTheSanPham.san_pham).where(BienTheSanPham.ma_bien_the == ma_bien_the, BienTheSanPham.trang_thai == 1, SanPham.trang_thai == 1).with_hint(BienTheSanPham.__table__, 'WITH (UPDLOCK, ROWLOCK)', dialect_name='mssql').with_hint`: Gắn gợi ý SQL Server: HOLDLOCK giữ khóa đọc theo phạm vi giao dịch; UPDLOCK khóa cập nhật; ROWLOCK yêu cầu ưu tiên khóa dòng, vẫn có thể nâng cấp khóa.
  - `select(BienTheSanPham).join(BienTheSanPham.san_pham).where(BienTheSanPham.ma_bien_the == ma_bien_the, BienTheSanPham.trang_thai == 1, SanPham.trang_thai == 1).with_hint`: Gắn gợi ý SQL Server: HOLDLOCK giữ khóa đọc theo phạm vi giao dịch; UPDLOCK khóa cập nhật; ROWLOCK yêu cầu ưu tiên khóa dòng, vẫn có thể nâng cấp khóa.
  - `select(BienTheSanPham).join(BienTheSanPham.san_pham).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
  - `select(BienTheSanPham).join`: Nối bảng bằng quan hệ/điều kiện để chỉ lấy các bản ghi khớp liên kết.
- Dòng 27: Kiểm điều kiện `bien_the is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.

**app/services/ton_kho.py, dòng 28–38:**

```python
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Giỏ hàng có sản phẩm hoặc biến thể không còn mở bán",
            )
        if so_luong_theo_bien_the[ma_bien_the] > bien_the.so_luong_ton:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Tồn kho không đủ cho tổng số lượng trong giỏ",
            )
        bien_the_theo_ma[ma_bien_the] = bien_the
    return bien_the_theo_ma
```

- Dòng 28: Ném `HTTPException(status_code=status.HTTP_409_CONFLICT, detail='Giỏ hàng có sản phẩm hoặc biến thể không còn mở bán')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 32: Kiểm điều kiện `so_luong_theo_bien_the[ma_bien_the] > bien_the.so_luong_ton`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 33: Ném `HTTPException(status_code=status.HTTP_409_CONFLICT, detail='Tồn kho không đủ cho tổng số lượng trong giỏ')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 37: Tính vế phải rồi gán cho `bien_the_theo_ma[ma_bien_the]`: `bien_the`. 
- Dòng 38: Kết thúc nhánh hiện tại và trả `bien_the_theo_ma`. 


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 27 `bien_the is None`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 38 trả `bien_the_theo_ma`
Dòng 39–40: chỉ là khoảng trống phân tách trình bày.

### Hàm `cap_nhat_ton_kho` — dòng 41–49

**Nhiệm vụ theo source:** Trừ tồn trên các biến thể đã khóa trong giao dịch đặt hàng.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- **Chú thích trả về:** `None`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `bien_the_theo_ma` | `dict[int, BienTheSanPham]` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu do bên gọi truyền; đối chiếu bảng nơi gọi và biểu thức sử dụng bên dưới. |
| `so_luong_theo_bien_the` | `dict[int, int]` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu do bên gọi truyền; đối chiếu bảng nơi gọi và biểu thức sử dụng bên dưới. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- Không xác định lời gọi đích nội bộ khác từ các tên import/tên gọi tường minh; lời gọi thư viện/động được đọc ngay trong khối source.

**Ai gọi/đăng ký tên này?**

- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — import ở dòng 34; gọi ở dòng 162; tham chiếu ở dòng 162.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.BienTheSanPham`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

**app/services/ton_kho.py, dòng 41–49:**

```python
def cap_nhat_ton_kho(
    bien_the_theo_ma: dict[int, BienTheSanPham],
    so_luong_theo_bien_the: dict[int, int],
) -> None:
    """Trừ tồn trên các biến thể đã khóa trong giao dịch đặt hàng."""
    for ma_bien_the, so_luong in so_luong_theo_bien_the.items():
        bien_the = bien_the_theo_ma[ma_bien_the]
        bien_the.so_luong_ton -= so_luong
        bien_the.ngay_cap_nhat = func.sysdatetime()
```

- Dòng 45: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 46: Duyệt `so_luong_theo_bien_the.items()`; mỗi lượt gán cho `(ma_bien_the, so_luong)`, rồi chạy thân. Tách nhiều biến từ tuple/cặp không phải nhiều request; break/continue/return trong thân quyết định khi nào dừng.
- Dòng 47: Tính vế phải rồi gán cho `bien_the`: `bien_the_theo_ma[ma_bien_the]`. 
- Dòng 48: Cập nhật tích lũy `bien_the.so_luong_ton` bằng phép `bien_the.so_luong_ton -= so_luong`. Nếu là thuộc tính ORM, thay đổi còn trong Session tới khi bên quản lý giao dịch flush/commit; không tự ghi bền ở phép gán.
- Dòng 49: Tính vế phải rồi gán cho `bien_the.ngay_cap_nhat`: `func.sysdatetime()`. 
  - `func.sysdatetime`: Hàm SQL lấy giờ tại SQL Server, không phải đồng hồ trình duyệt.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: Không có return giá trị rõ ràng; nếu có yield thì bên dùng nhận giá trị qua generator, nếu đi hết thân bình thường thì trả None.
Dòng 50–51: chỉ là khoảng trống phân tách trình bày.

### Hàm `hoan_ton_kho` — dòng 52–64

**Nhiệm vụ theo source:** Hoàn áo chưa in, kể cả biến thể đã ẩn; không tự commit.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- **Chú thích trả về:** `None`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `phien_csdl` | `Session` | `Không có — bắt buộc khi gọi trực tiếp` | Session do bên gọi truyền, tiếp tục cùng giao dịch; không tự nhận từ khách. |
| `so_luong_theo_bien_the` | `dict[int, int]` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu do bên gọi truyền; đối chiếu bảng nơi gọi và biểu thức sử dụng bên dưới. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- Không xác định lời gọi đích nội bộ khác từ các tên import/tên gọi tường minh; lời gọi thư viện/động được đọc ngay trong khối source.

**Ai gọi/đăng ký tên này?**

- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — import ở dòng 34; gọi ở dòng 382; tham chiếu ở dòng 382.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.BienTheSanPham`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 59 | `409` | `'Không tìm thấy biến thể để hoàn tồn'` |
| 62 | `409` | `'Số lượng hoàn tồn không hợp lệ'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/services/ton_kho.py, dòng 52–64:**

```python
def hoan_ton_kho(phien_csdl: Session, so_luong_theo_bien_the: dict[int, int]) -> None:
    """Hoàn áo chưa in, kể cả biến thể đã ẩn; không tự commit."""
    for ma_bien_the in sorted(so_luong_theo_bien_the):
        bien_the = phien_csdl.scalar(select(BienTheSanPham).where(
            BienTheSanPham.ma_bien_the == ma_bien_the,
        ).with_hint(BienTheSanPham.__table__, "WITH (UPDLOCK, ROWLOCK)", dialect_name="mssql"))
        if bien_the is None:
            raise HTTPException(409, "Không tìm thấy biến thể để hoàn tồn")
        so_luong = so_luong_theo_bien_the[ma_bien_the]
        if so_luong <= 0 or bien_the.so_luong_ton + so_luong > 2147483647:
            raise HTTPException(409, "Số lượng hoàn tồn không hợp lệ")
        bien_the.so_luong_ton += so_luong
        bien_the.ngay_cap_nhat = func.sysdatetime()
```

- Dòng 53: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 54: Duyệt `sorted(so_luong_theo_bien_the)`; mỗi lượt gán cho `ma_bien_the`, rồi chạy thân. sorted giữ thứ tự xử lý, hữu ích để các giao dịch khóa cùng thứ tự. Tách nhiều biến từ tuple/cặp không phải nhiều request; break/continue/return trong thân quyết định khi nào dừng.
- Dòng 55: Tính vế phải rồi gán cho `bien_the`: `phien_csdl.scalar(select(BienTheSanPham).where(BienTheSanPham.ma_bien_the == ma_bien_the).with_hint(BienTheSanPham.__table__, 'WITH (UPDLOCK, ROWLOCK)', dialect_name='mssql'))`. 
  - `select(BienTheSanPham).where(BienTheSanPham.ma_bien_the == ma_bien_the).with_hint`: Gắn gợi ý SQL Server: HOLDLOCK giữ khóa đọc theo phạm vi giao dịch; UPDLOCK khóa cập nhật; ROWLOCK yêu cầu ưu tiên khóa dòng, vẫn có thể nâng cấp khóa.
  - `select(BienTheSanPham).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
- Dòng 58: Kiểm điều kiện `bien_the is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 59: Ném `HTTPException(409, 'Không tìm thấy biến thể để hoàn tồn')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 60: Tính vế phải rồi gán cho `so_luong`: `so_luong_theo_bien_the[ma_bien_the]`. 
- Dòng 61: Kiểm điều kiện `so_luong <= 0 or bien_the.so_luong_ton + so_luong > 2147483647`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 62: Ném `HTTPException(409, 'Số lượng hoàn tồn không hợp lệ')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 63: Cập nhật tích lũy `bien_the.so_luong_ton` bằng phép `bien_the.so_luong_ton += so_luong`. Nếu là thuộc tính ORM, thay đổi còn trong Session tới khi bên quản lý giao dịch flush/commit; không tự ghi bền ở phép gán.
- Dòng 64: Tính vế phải rồi gán cho `bien_the.ngay_cap_nhat`: `func.sysdatetime()`. 


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 58 `bien_the is None`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: Không có return giá trị rõ ràng; nếu có yield thì bên dùng nhận giá trị qua generator, nếu đi hết thân bình thường thì trả None.
## Sơ đồ lần theo source

```mermaid
flowchart TD
    A[Service đơn hàng truyền cùng Session] --> B[Gom số lượng theo biến thể]
    B --> C[Khóa biến thể theo mã tăng dần]
    C --> D[Kiểm hàng và lượng tồn]
    D --> E[cap_nhat_ton_kho trừ trên đối tượng ORM]
    E --> F[Service đặt hàng chốt giao dịch]
    G[Service hủy đã kiểm điều kiện] --> H[hoan_ton_kho]
    H --> I[Khóa biến thể và cộng tồn hợp lệ]
    I --> J[Service hủy chốt giao dịch]
```

Sơ đồ chỉ minh họa đường liên kết; thứ tự kiểm tra/nhánh lỗi cụ thể phải đọc theo khối source. Không giả định mọi dependency chạy sau kiểm body hoặc mọi hàm đều truy cập database.

## Ví dụ đọc luồng, không thực thi

**Đầu vào/tình huống:** Ví dụ giả định: biến thể đã khóa tồn10, tổng đặt3.

**Kết quả theo nhánh source:** cap_nhat_ton_kho đổi thuộc tính tồn còn7 trong Session; chưa tự commit. Nếu checkout lỗi thì rollback chung.

**Điểm cần giải thích:** Hoàn3 chỉ sau điều kiện hủy hợp lệ ở service đơn; helper không tự biết đơn đã hoàn lần trước.

Các mã/giá/lượng ví dụ chỉ minh họa khi có ghi giả định, không phải dữ liệu thật vừa đọc. Không có request được gửi trong lượt viết bài.

## Năm câu vấn đáp cuối file

1. Chỉ vào `_lay_bien_the_dat_hang`: nhiệm vụ và nơi được gọi/import là gì? Nếu file không có hàm, vì sao cần nhận diện đúng điều đó?
2. Chọn một tham số/trường/biến trong đoạn source trên: dữ liệu đến từ đâu, kiểu gì, mặc định hay bắt buộc?
3. Chỉ một điều kiện/validator/constraint trong file: nó chặn điều gì, bỏ đi ảnh hưởng cụ thể thế nào? Nếu file không có, trách nhiệm đó nằm ở file nào liên quan?
4. File này có trực tiếp truy vấn/commit DB hoặc ghi file không? Chỉ đúng dòng; phân biệt khai báo Model/Schema và tác động thực tế.
5. Lần theo một lời gọi sang bài đích: đầu ra được bên gọi sử dụng ra sao, lỗi lan về đâu? Với gói trống, giải thích vì sao không có response nghiệp vụ.

## Tự kiểm trước khi bảo vệ

Đọc lại bảng tham số/thuộc tính và hỏi đáp ngay sau từng hàm/lớp. Không học thuộc tên rồi bỏ qua nhánh; cần chỉ được dòng điều kiện, return và nơi chốt giao dịch cụ thể.

Tài liệu phân tích tĩnh từ source; không xác nhận đã chạy API, xử lý ảnh, kiểm DB hoặc tình huống đồng thời. Không đọc .env hoặc đưa token/hash người thật vào bài. Chưa có bằng chứng runtime không được nói là đã kiểm thử thành công.
