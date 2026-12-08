# 46 — Đọc trực tiếp app/schemas/san_xuat.py

Ngày đối chiếu: **09/12/2026** — Asia/Saigon. Source [app/schemas/san_xuat.py](../../app/schemas/san_xuat.py), **27 dòng**. [Lộ trình](00_LO_TRINH.md).

## Nhiệm vụ và điều cần hiểu

Từng Schema, trường, kiểu, validator và nơi sử dụng.

- Đọc từng kiểu dùng lại, từng lớp và validator. Request Schema quyết định nhận trường nào; response Schema quyết định xuất trường nào; không phải tất cả Schema đều chặn extra nếu không khai báo cấu hình đó.
- Field ge/gt/le là lớn hơn hoặc bằng/lớn hơn/nhỏ hơn hoặc bằng; min_length/max_length là độ dài; max_digits/decimal_places là độ chính xác thập phân. Không có ràng buộc nào thì không tự khẳng định đã kiểm.
- Literal giới hạn giá trị chuỗi/số theo khai báo; Annotated gắn Field/AfterValidator vào kiểu. Schema không tự kiểm tồn tại sản phẩm/chủ sở hữu/giá DB; việc đó ở API/Services.

Code trích nguyên văn theo từng khoảng dòng, tối đa 18 dòng mỗi khối. Một khối có thể là đoạn giữa hàm/câu lệnh nhiều dòng, không phải chương trình độc lập để copy chạy. Các đoạn lặp dùng cùng mục cú pháp; không bỏ qua nhánh có nghiệp vụ riêng. Số dòng là mốc source lúc xuất.

## Import và liên kết file

| Dòng | Import | Vai trò | Liên kết bài đích |
| --- | --- | --- | --- |
| 3 | `from typing import Literal` | Import `Literal`. Literal giới hạn giá trị; Annotated gắn ràng buộc/validator lên kiểu. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 5 | `from pydantic import BaseModel, Field` | Import `BaseModel, Field`. Pydantic: khai báo/kiểm dữ liệu; BaseModel, Field, ConfigDict và validator không phải bảng database. BaseModel: Lớp nền Pydantic; mô tả dữ liệu/validate, không phải Model SQLAlchemy. Field: Quy định mặc định và giới hạn kiểu/độ dài/giá trị; không kiểm sự tồn tại khóa ngoại. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 7 | `from app.schemas.thiet_ke import ThongTinChiTietBanThietKe` | Lấy `ThongTinChiTietBanThietKe` từ module dự án `app.schemas.thiet_ke`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [ThongTinChiTietBanThietKe](47_SCHEMAS_THIET_KE.md) |
| 8 | `from app.schemas.vung_thiet_ke import ThongTinVungThietKe` | Lấy `ThongTinVungThietKe` từ module dự án `app.schemas.vung_thiet_ke`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [ThongTinVungThietKe](50_SCHEMAS_VUNG_THIET_KE.md) |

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

**app/schemas/san_xuat.py, dòng 1–1:**

```python
"""Dữ liệu sản xuất được giữ tại lần đặt đầu tiên của bản thiết kế."""
```

- Dòng 1: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.

Dòng 2–2: chỉ là khoảng trống phân tách trình bày.

**app/schemas/san_xuat.py, dòng 3–3:**

```python
from typing import Literal
```

- Dòng 3: Import `Literal`. Literal giới hạn giá trị; Annotated gắn ràng buộc/validator lên kiểu.

Dòng 4–4: chỉ là khoảng trống phân tách trình bày.

**app/schemas/san_xuat.py, dòng 5–5:**

```python
from pydantic import BaseModel, Field
```

- Dòng 5: Import `BaseModel, Field`. Pydantic: khai báo/kiểm dữ liệu; BaseModel, Field, ConfigDict và validator không phải bảng database. BaseModel: Lớp nền Pydantic; mô tả dữ liệu/validate, không phải Model SQLAlchemy. Field: Quy định mặc định và giới hạn kiểu/độ dài/giá trị; không kiểm sự tồn tại khóa ngoại.

Dòng 6–6: chỉ là khoảng trống phân tách trình bày.

**app/schemas/san_xuat.py, dòng 7–7:**

```python
from app.schemas.thiet_ke import ThongTinChiTietBanThietKe
```

- Dòng 7: Lấy `ThongTinChiTietBanThietKe` từ module dự án `app.schemas.thiet_ke`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/schemas/san_xuat.py, dòng 8–8:**

```python
from app.schemas.vung_thiet_ke import ThongTinVungThietKe
```

- Dòng 8: Lấy `ThongTinVungThietKe` từ module dự án `app.schemas.vung_thiet_ke`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

Dòng 9–10: chỉ là khoảng trống phân tách trình bày.

### Lớp `AnhSanXuat` — dòng 11–14

Kế thừa `BaseModel`. Định dạng dữ liệu Pydantic, không trực tiếp truy vấn hoặc tạo bảng. Constructor/model_validate nhận dữ liệu, thành công trả đối tượng Schema; lỗi kiểu/validator tạo ValidationError và ở request thường thành422.

| Dòng | Trường/thuộc tính | Kiểu/vai trò | Yêu cầu | Khai báo giá trị/ràng buộc đúng source |
| --- | --- | --- | --- | --- |
| 12 | `ma_anh_tai_len` | `int` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 13 | `ten_tep` | `str` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 14 | `noi_dung_anh` | `str` | Bắt buộc có giá trị đầu vào | `Không mặc định` |

Các khai báo được trích nguyên bên dưới. Với Schema, kiểu chứa None chỉ cho phép null; không tự cho bỏ trường nếu không có mặc định. Validator có thể từ chối null gửi tường minh. Với Model, nullable/server_default là SQL, không phải Field của Pydantic.

**Nơi lớp được dùng/import/kế thừa:**

- [app/services/san_xuat.py](24_SERVICES_SAN_XUAT.md) — source dòng 17 — import AnhSanXuat.
- [app/services/san_xuat.py](24_SERVICES_SAN_XUAT.md) — source dòng 118 — gọi AnhSanXuat.
- [app/services/san_xuat.py](24_SERVICES_SAN_XUAT.md) — source dòng 118 — tham chiếu AnhSanXuat.

**app/schemas/san_xuat.py, dòng 11–14:**

```python
class AnhSanXuat(BaseModel):
    ma_anh_tai_len: int
    ten_tep: str
    noi_dung_anh: str
```

- Dòng 12: Khai báo `ma_anh_tai_len` kiểu `int`, `không có mặc định`. Mã ảnh của khách, khác ảnh nền sản phẩm. Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 13: Khai báo `ten_tep` kiểu `str`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 14: Khai báo `noi_dung_anh` kiểu `str`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.


**Hỏi đáp sau lớp:**

- Hỏi: `AnhSanXuat` có tự commit database không?
  - Đáp: Không. Schema kiểm và định dạng dữ liệu; việc ghi/chốt thuộc API hoặc Services sử dụng nó.
- Hỏi: Vì sao trường cho phép None vẫn có thể bắt buộc?
  - Đáp: Kiểu cho phép null khác mặc định. Không có default thì vẫn phải gửi trường; validator còn có thể cấm null tường minh.
- Hỏi: Nếu bỏ ràng buộc Field/validator thì sao?
  - Đáp: Đầu vào vốn bị chặn có thể đi tiếp tới nghiệp vụ/DB; constraint DB không thay toàn bộ kiểm tra và thông báo đầu vào ở API.
Dòng 15–16: chỉ là khoảng trống phân tách trình bày.

### Lớp `DuLieuSanXuat` — dòng 17–27

Kế thừa `BaseModel`. Định dạng dữ liệu Pydantic, không trực tiếp truy vấn hoặc tạo bảng. Constructor/model_validate nhận dữ liệu, thành công trả đối tượng Schema; lỗi kiểu/validator tạo ValidationError và ở request thường thành422.

| Dòng | Trường/thuộc tính | Kiểu/vai trò | Yêu cầu | Khai báo giá trị/ràng buộc đúng source |
| --- | --- | --- | --- | --- |
| 18 | `phien_ban` | `Literal[1]` | Có mặc định/khai báo giá trị | `1` |
| 19 | `ma_ban_thiet_ke` | `int` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 20 | `ma_san_pham` | `int` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 21 | `ten_ban_thiet_ke` | `str` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 22 | `du_lieu_mat_truoc` | `str \| None` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 23 | `du_lieu_mat_sau` | `str \| None` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 24 | `anh_xem_truoc` | `str \| None` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 25 | `chi_tiet` | `list[ThongTinChiTietBanThietKe]` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 26 | `vung_in` | `list[ThongTinVungThietKe]` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 27 | `anh_tai_len` | `list[AnhSanXuat]` | Có mặc định/khai báo giá trị | `Field(default_factory=list)` |

Các khai báo được trích nguyên bên dưới. Với Schema, kiểu chứa None chỉ cho phép null; không tự cho bỏ trường nếu không có mặc định. Validator có thể từ chối null gửi tường minh. Với Model, nullable/server_default là SQL, không phải Field của Pydantic.

**Nơi lớp được dùng/import/kế thừa:**

- [app/schemas/don_hang.py](38_SCHEMAS_DON_HANG.md) — source dòng 11 — import DuLieuSanXuat.
- [app/schemas/don_hang.py](38_SCHEMAS_DON_HANG.md) — source dòng 105 — tham chiếu DuLieuSanXuat.
- [app/schemas/don_hang.py](38_SCHEMAS_DON_HANG.md) — source dòng 112 — tham chiếu DuLieuSanXuat.
- [app/schemas/don_hang.py](38_SCHEMAS_DON_HANG.md) — source dòng 114 — tham chiếu DuLieuSanXuat.
- [app/services/san_xuat.py](24_SERVICES_SAN_XUAT.md) — source dòng 17 — import DuLieuSanXuat.
- [app/services/san_xuat.py](24_SERVICES_SAN_XUAT.md) — source dòng 69 — tham chiếu DuLieuSanXuat.
- [app/services/san_xuat.py](24_SERVICES_SAN_XUAT.md) — source dòng 72 — tham chiếu DuLieuSanXuat.
- [app/services/san_xuat.py](24_SERVICES_SAN_XUAT.md) — source dòng 124 — gọi DuLieuSanXuat.
- [app/services/san_xuat.py](24_SERVICES_SAN_XUAT.md) — source dòng 124 — tham chiếu DuLieuSanXuat.

**app/schemas/san_xuat.py, dòng 17–27:**

```python
class DuLieuSanXuat(BaseModel):
    phien_ban: Literal[1] = 1
    ma_ban_thiet_ke: int
    ma_san_pham: int
    ten_ban_thiet_ke: str
    du_lieu_mat_truoc: str | None
    du_lieu_mat_sau: str | None
    anh_xem_truoc: str | None
    chi_tiet: list[ThongTinChiTietBanThietKe]
    vung_in: list[ThongTinVungThietKe]
    anh_tai_len: list[AnhSanXuat] = Field(default_factory=list)
```

- Dòng 18: Khai báo `phien_ban` kiểu `Literal[1]`, `1`.  Có giá trị mặc định theo khai báo; validator vẫn có thể từ chối null khi trường được gửi.
- Dòng 19: Khai báo `ma_ban_thiet_ke` kiểu `int`, `không có mặc định`. Mã bản thiết kế, không phải mã một thành phần. Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 20: Khai báo `ma_san_pham` kiểu `int`, `không có mặc định`. Mã sản phẩm cụ thể; khác MaLoaiAo và MaBienThe. Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 21: Khai báo `ten_ban_thiet_ke` kiểu `str`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 22: Khai báo `du_lieu_mat_truoc` kiểu `str | None`, `không có mặc định`. Chuỗi dữ liệu/metadata của thiết kế; không thay bảng chi tiết. Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 23: Khai báo `du_lieu_mat_sau` kiểu `str | None`, `không có mặc định`. Chuỗi dữ liệu/metadata mặt sau, cũng được đối chiếu vùng cắt. Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 24: Khai báo `anh_xem_truoc` kiểu `str | None`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 25: Khai báo `chi_tiet` kiểu `list[ThongTinChiTietBanThietKe]`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 26: Khai báo `vung_in` kiểu `list[ThongTinVungThietKe]`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 27: Khai báo `anh_tai_len` kiểu `list[AnhSanXuat]`, `Field(default_factory=list)`.  Có giá trị mặc định theo khai báo; validator vẫn có thể từ chối null khi trường được gửi.
  - `Field`: Quy định mặc định và giới hạn kiểu/độ dài/giá trị; không kiểm sự tồn tại khóa ngoại.


**Hỏi đáp sau lớp:**

- Hỏi: `DuLieuSanXuat` có tự commit database không?
  - Đáp: Không. Schema kiểm và định dạng dữ liệu; việc ghi/chốt thuộc API hoặc Services sử dụng nó.
- Hỏi: Vì sao trường cho phép None vẫn có thể bắt buộc?
  - Đáp: Kiểu cho phép null khác mặc định. Không có default thì vẫn phải gửi trường; validator còn có thể cấm null tường minh.
- Hỏi: Nếu bỏ ràng buộc Field/validator thì sao?
  - Đáp: Đầu vào vốn bị chặn có thể đi tiếp tới nghiệp vụ/DB; constraint DB không thay toàn bộ kiểm tra và thông báo đầu vào ở API.
## Sơ đồ lần theo source

```mermaid
flowchart TD
    A[Dữ liệu từ request hoặc ORM] --> B[Schema trong file]
    B --> C[Kiểm kiểu / Field / validator]
    C --> D{Hợp lệ?}
    D -- Có --> E[Đối tượng Schema cho nghiệp vụ hoặc response]
    D -- Không --> F[ValidationError / request lỗi422]
```

Sơ đồ chỉ minh họa đường liên kết; thứ tự kiểm tra/nhánh lỗi cụ thể phải đọc theo khối source. Không giả định mọi dependency chạy sau kiểm body hoặc mọi hàm đều truy cập database.

## Ví dụ đọc dữ liệu theo lớp

Đặt tình huống dữ liệu đầu vào là dict rỗng `{}` cho `AnhSanXuat`. Các trường cần có theo khai báo trực tiếp: `ma_anh_tai_len`, `ten_tep`, `noi_dung_anh`. Thiếu trường bắt buộc làm validation thất bại; nếu dùng lớp này làm request thì thường HTTP422. Đây là phân tích cấu trúc, không phải kết quả chạy validate.

Khi dữ liệu đủ và hợp lệ, Pydantic trả đối tượng có thuộc tính theo bảng trường trong bài; khi đưa qua response_model thì chỉ định dạng theo Schema đã chọn, không tự INSERT vào database.

## Năm câu vấn đáp cuối file

1. Chỉ vào `AnhSanXuat`: nhiệm vụ và nơi được gọi/import là gì? Nếu file không có hàm, vì sao cần nhận diện đúng điều đó?
2. Chọn một tham số/trường/biến trong đoạn source trên: dữ liệu đến từ đâu, kiểu gì, mặc định hay bắt buộc?
3. Chỉ một điều kiện/validator/constraint trong file: nó chặn điều gì, bỏ đi ảnh hưởng cụ thể thế nào? Nếu file không có, trách nhiệm đó nằm ở file nào liên quan?
4. File này có trực tiếp truy vấn/commit DB hoặc ghi file không? Chỉ đúng dòng; phân biệt khai báo Model/Schema và tác động thực tế.
5. Lần theo một lời gọi sang bài đích: đầu ra được bên gọi sử dụng ra sao, lỗi lan về đâu? Với gói trống, giải thích vì sao không có response nghiệp vụ.

## Tự kiểm trước khi bảo vệ

Đọc lại bảng tham số/thuộc tính và hỏi đáp ngay sau từng hàm/lớp. Không học thuộc tên rồi bỏ qua nhánh; cần chỉ được dòng điều kiện, return và nơi chốt giao dịch cụ thể.

Tài liệu phân tích tĩnh từ source; không xác nhận đã chạy API, xử lý ảnh, kiểm DB hoặc tình huống đồng thời. Không đọc .env hoặc đưa token/hash người thật vào bài. Chưa có bằng chứng runtime không được nói là đã kiểm thử thành công.
