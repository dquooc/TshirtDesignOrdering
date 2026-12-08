# 45 — Đọc trực tiếp app/schemas/san_pham.py

Ngày đối chiếu: **09/12/2026** — Asia/Saigon. Source [app/schemas/san_pham.py](../../app/schemas/san_pham.py), **78 dòng**. [Lộ trình](00_LO_TRINH.md).

## Nhiệm vụ và điều cần hiểu

Từng Schema, trường, kiểu, validator và nơi sử dụng.

- Đọc từng kiểu dùng lại, từng lớp và validator. Request Schema quyết định nhận trường nào; response Schema quyết định xuất trường nào; không phải tất cả Schema đều chặn extra nếu không khai báo cấu hình đó.
- Field ge/gt/le là lớn hơn hoặc bằng/lớn hơn/nhỏ hơn hoặc bằng; min_length/max_length là độ dài; max_digits/decimal_places là độ chính xác thập phân. Không có ràng buộc nào thì không tự khẳng định đã kiểm.
- Literal giới hạn giá trị chuỗi/số theo khai báo; Annotated gắn Field/AfterValidator vào kiểu. Schema không tự kiểm tồn tại sản phẩm/chủ sở hữu/giá DB; việc đó ở API/Services.

Code trích nguyên văn theo từng khoảng dòng, tối đa 18 dòng mỗi khối. Một khối có thể là đoạn giữa hàm/câu lệnh nhiều dòng, không phải chương trình độc lập để copy chạy. Các đoạn lặp dùng cùng mục cú pháp; không bỏ qua nhánh có nghiệp vụ riêng. Số dòng là mốc source lúc xuất.

## Import và liên kết file

| Dòng | Import | Vai trò | Liên kết bài đích |
| --- | --- | --- | --- |
| 3 | `from datetime import datetime` | Import `datetime`. datetime/date/timedelta/timezone: thời gian, ngày, khoảng thời gian và UTC. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 4 | `from decimal import Decimal` | Import `Decimal`. Decimal: số thập phân để tính tiền; ROUND_HALF_UP làm tròn phần tiền giảm theo nửa lên. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 5 | `from typing import Annotated` | Import `Annotated`. Literal giới hạn giá trị; Annotated gắn ràng buộc/validator lên kiểu. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 7 | `from pydantic import AfterValidator, BaseModel, ConfigDict, Field, StrictBool, field_validator` | Import `AfterValidator, BaseModel, ConfigDict, Field, StrictBool, field_validator`. Pydantic: khai báo/kiểm dữ liệu; BaseModel, Field, ConfigDict và validator không phải bảng database. AfterValidator: Gắn kiểm tra sau chuyển kiểu, ví dụ độ dài UTF16. BaseModel: Lớp nền Pydantic; mô tả dữ liệu/validate, không phải Model SQLAlchemy. ConfigDict: Cấu hình Pydantic: extra=forbid chặn trường dư, from_attributes đọc thuộc tính ORM. Field: Quy định mặc định và giới hạn kiểu/độ dài/giá trị; không kiểm sự tồn tại khóa ngoại. StrictBool: Chỉ nhận boolean đúng kiểu; tránh coi chuỗi/số là cờ trạng thái tùy ý. field_validator: Đăng ký hàm kiểm một hoặc nhiều trường; mode=before chạy trước ép kiểu. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |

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

**app/schemas/san_pham.py, dòng 1–1:**

```python
"""Du lieu tao, cap nhat va tra ve cho san pham."""
```

- Dòng 1: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.

Dòng 2–2: chỉ là khoảng trống phân tách trình bày.

**app/schemas/san_pham.py, dòng 3–3:**

```python
from datetime import datetime
```

- Dòng 3: Import `datetime`. datetime/date/timedelta/timezone: thời gian, ngày, khoảng thời gian và UTC.

**app/schemas/san_pham.py, dòng 4–4:**

```python
from decimal import Decimal
```

- Dòng 4: Import `Decimal`. Decimal: số thập phân để tính tiền; ROUND_HALF_UP làm tròn phần tiền giảm theo nửa lên.

**app/schemas/san_pham.py, dòng 5–5:**

```python
from typing import Annotated
```

- Dòng 5: Import `Annotated`. Literal giới hạn giá trị; Annotated gắn ràng buộc/validator lên kiểu.

Dòng 6–6: chỉ là khoảng trống phân tách trình bày.

**app/schemas/san_pham.py, dòng 7–7:**

```python
from pydantic import AfterValidator, BaseModel, ConfigDict, Field, StrictBool, field_validator
```

- Dòng 7: Import `AfterValidator, BaseModel, ConfigDict, Field, StrictBool, field_validator`. Pydantic: khai báo/kiểm dữ liệu; BaseModel, Field, ConfigDict và validator không phải bảng database. AfterValidator: Gắn kiểm tra sau chuyển kiểu, ví dụ độ dài UTF16. BaseModel: Lớp nền Pydantic; mô tả dữ liệu/validate, không phải Model SQLAlchemy. ConfigDict: Cấu hình Pydantic: extra=forbid chặn trường dư, from_attributes đọc thuộc tính ORM. Field: Quy định mặc định và giới hạn kiểu/độ dài/giá trị; không kiểm sự tồn tại khóa ngoại. StrictBool: Chỉ nhận boolean đúng kiểu; tránh coi chuỗi/số là cờ trạng thái tùy ý. field_validator: Đăng ký hàm kiểm một hoặc nhiều trường; mode=before chạy trước ép kiểu.

Dòng 8–9: chỉ là khoảng trống phân tách trình bày.

### Hàm `kiem_tra_do_dai_nvarchar` — dòng 10–14

**Nhiệm vụ theo source:** Gioi han NVARCHAR tinh theo cap byte, moi cap gom hai byte.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Pydantic gọi qua validator/decorator trong lớp.
- **Chú thích trả về:** `str`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `gia_tri` | `str` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu do bên gọi truyền; đối chiếu bảng nơi gọi và biểu thức sử dụng bên dưới. |
| `gioi_han` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu do bên gọi truyền; đối chiếu bảng nơi gọi và biểu thức sử dụng bên dưới. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- Không xác định lời gọi đích nội bộ khác từ các tên import/tên gọi tường minh; lời gọi thư viện/động được đọc ngay trong khối source.

**Ai gọi/đăng ký tên này?**

- [app/schemas/don_hang.py](38_SCHEMAS_DON_HANG.md) — import ở dòng 10; gọi ở dòng 24, 29, 34, 137; tham chiếu ở dòng 24, 29, 34, 137.
- [app/schemas/hinh_anh_san_pham.py](40_SCHEMAS_HINH_ANH_SAN_PHAM.md) — import ở dòng 9; gọi ở dòng 15; tham chiếu ở dòng 15.
- [app/schemas/san_pham.py](45_SCHEMAS_SAN_PHAM.md) — gọi ở dòng 20, 25.
- [app/schemas/thiet_ke.py](47_SCHEMAS_THIET_KE.md) — import ở dòng 10; gọi ở dòng 19, 24, 29; tham chiếu ở dòng 19, 24, 29.
- [app/schemas/vung_thiet_ke.py](50_SCHEMAS_VUNG_THIET_KE.md) — import ở dòng 10; gọi ở dòng 22; tham chiếu ở dòng 22.

**Model/bảng xuất hiện trực tiếp trong hàm:** Không có tên Model bảng được dùng trực tiếp. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

**app/schemas/san_pham.py, dòng 10–14:**

```python
def kiem_tra_do_dai_nvarchar(gia_tri: str, gioi_han: int) -> str:
    """Gioi han NVARCHAR tinh theo cap byte, moi cap gom hai byte."""
    if len(gia_tri.encode("utf-16-le")) > gioi_han * 2:
        raise ValueError(f"Chuỗi vượt giới hạn lưu trữ NVARCHAR({gioi_han})")
    return gia_tri
```

- Dòng 11: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 12: Kiểm điều kiện `len(gia_tri.encode('utf-16-le')) > gioi_han * 2`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 13: Ném `ValueError(f'Chuỗi vượt giới hạn lưu trữ NVARCHAR({gioi_han})')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 14: Kết thúc nhánh hiện tại và trả `gia_tri`. 


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 12 `len(gia_tri.encode('utf-16-le')) > gioi_han * 2`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 14 trả `gia_tri`
Dòng 15–16: chỉ là khoảng trống phân tách trình bày.

**app/schemas/san_pham.py, dòng 17–21:**

```python
TenSanPham = Annotated[
    str,
    Field(min_length=1, max_length=200, pattern=r"\S"),
    AfterValidator(lambda gia_tri: kiem_tra_do_dai_nvarchar(gia_tri, 200)),
]
```

- Dòng 17: Tính vế phải rồi gán cho `TenSanPham`: `Annotated[str, Field(min_length=1, max_length=200, pattern='\\S'), AfterValidator(lambda gia_tri: kiem_tra_do_dai_nvarchar(gia_tri, 200))]`. Đây là bí danh kiểu với metadata ràng buộc/validator, không phải giá trị nghiệp vụ đã đọc từ database. 
  - lambda nhận `gia_tri` rồi trả `kiem_tra_do_dai_nvarchar(gia_tri, 200)`; là hàm ngắn, chỉ chạy khi bên nhận gọi nó.
  - `Field`: Quy định mặc định và giới hạn kiểu/độ dài/giá trị; không kiểm sự tồn tại khóa ngoại.

**app/schemas/san_pham.py, dòng 22–26:**

```python
ChatLieuSanPham = Annotated[
    str,
    Field(max_length=150),
    AfterValidator(lambda gia_tri: kiem_tra_do_dai_nvarchar(gia_tri, 150)),
]
```

- Dòng 22: Tính vế phải rồi gán cho `ChatLieuSanPham`: `Annotated[str, Field(max_length=150), AfterValidator(lambda gia_tri: kiem_tra_do_dai_nvarchar(gia_tri, 150))]`. Đây là bí danh kiểu với metadata ràng buộc/validator, không phải giá trị nghiệp vụ đã đọc từ database. 
  - lambda nhận `gia_tri` rồi trả `kiem_tra_do_dai_nvarchar(gia_tri, 150)`; là hàm ngắn, chỉ chạy khi bên nhận gọi nó.

Dòng 27–28: chỉ là khoảng trống phân tách trình bày.

### Lớp `TaoSanPham` — dòng 29–36

Kế thừa `BaseModel`. Định dạng dữ liệu Pydantic, không trực tiếp truy vấn hoặc tạo bảng. Constructor/model_validate nhận dữ liệu, thành công trả đối tượng Schema; lỗi kiểu/validator tạo ValidationError và ở request thường thành422.

| Dòng | Trường/thuộc tính | Kiểu/vai trò | Yêu cầu | Khai báo giá trị/ràng buộc đúng source |
| --- | --- | --- | --- | --- |
| 32 | `ma_loai_ao` | `int` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 33 | `ten_san_pham` | `TenSanPham` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 34 | `mo_ta` | `str \| None` | Có mặc định/khai báo giá trị | `None` |
| 35 | `chat_lieu` | `ChatLieuSanPham \| None` | Có mặc định/khai báo giá trị | `None` |
| 36 | `gia_co_ban` | `Decimal` | Bắt buộc có giá trị đầu vào | `Field(ge=0, max_digits=18, decimal_places=2)` |

Các khai báo được trích nguyên bên dưới. Với Schema, kiểu chứa None chỉ cho phép null; không tự cho bỏ trường nếu không có mặc định. Validator có thể từ chối null gửi tường minh. Với Model, nullable/server_default là SQL, không phải Field của Pydantic.

**Nơi lớp được dùng/import/kế thừa:**

- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 15 — import TaoSanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 244 — tham chiếu TaoSanPham.

**app/schemas/san_pham.py, dòng 29–36:**

```python
class TaoSanPham(BaseModel):
    model_config = ConfigDict(extra="forbid")

    ma_loai_ao: int
    ten_san_pham: TenSanPham
    mo_ta: str | None = None
    chat_lieu: ChatLieuSanPham | None = None
    gia_co_ban: Decimal = Field(ge=0, max_digits=18, decimal_places=2)
```

- Dòng 30: Cấu hình lớp Pydantic `ConfigDict(extra='forbid')`. extra=forbid chặn trường ngoài khai báo; from_attributes=True cho đọc từ ORM. Không làm thay ràng buộc database.
  - `ConfigDict`: Cấu hình Pydantic: extra=forbid chặn trường dư, from_attributes đọc thuộc tính ORM.
- Dòng 32: Khai báo `ma_loai_ao` kiểu `int`, `không có mặc định`. Mã loại/dáng áo; một loại có thể chứa nhiều sản phẩm. Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 33: Khai báo `ten_san_pham` kiểu `TenSanPham`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 34: Khai báo `mo_ta` kiểu `str | None`, `None`.  Có giá trị mặc định theo khai báo; validator vẫn có thể từ chối null khi trường được gửi.
- Dòng 35: Khai báo `chat_lieu` kiểu `ChatLieuSanPham | None`, `None`.  Có giá trị mặc định theo khai báo; validator vẫn có thể từ chối null khi trường được gửi.
- Dòng 36: Khai báo `gia_co_ban` kiểu `Decimal`, `Field(ge=0, max_digits=18, decimal_places=2)`. Giá tham khảo ở sản phẩm; không cộng chồng lên GiaBan. Có giá trị mặc định theo khai báo; validator vẫn có thể từ chối null khi trường được gửi.


**Hỏi đáp sau lớp:**

- Hỏi: `TaoSanPham` có tự commit database không?
  - Đáp: Không. Schema kiểm và định dạng dữ liệu; việc ghi/chốt thuộc API hoặc Services sử dụng nó.
- Hỏi: Vì sao trường cho phép None vẫn có thể bắt buộc?
  - Đáp: Kiểu cho phép null khác mặc định. Không có default thì vẫn phải gửi trường; validator còn có thể cấm null tường minh.
- Hỏi: Nếu bỏ ràng buộc Field/validator thì sao?
  - Đáp: Đầu vào vốn bị chặn có thể đi tiếp tới nghiệp vụ/DB; constraint DB không thay toàn bộ kiểm tra và thông báo đầu vào ở API.
Dòng 37–38: chỉ là khoảng trống phân tách trình bày.

### Lớp `CapNhatSanPham` — dòng 39–58

Kế thừa `BaseModel`. Định dạng dữ liệu Pydantic, không trực tiếp truy vấn hoặc tạo bảng. Constructor/model_validate nhận dữ liệu, thành công trả đối tượng Schema; lỗi kiểu/validator tạo ValidationError và ở request thường thành422.

| Dòng | Trường/thuộc tính | Kiểu/vai trò | Yêu cầu | Khai báo giá trị/ràng buộc đúng source |
| --- | --- | --- | --- | --- |
| 42 | `ma_loai_ao` | `int \| None` | Có mặc định/khai báo giá trị | `None` |
| 43 | `ten_san_pham` | `TenSanPham \| None` | Có mặc định/khai báo giá trị | `None` |
| 44 | `mo_ta` | `str \| None` | Có mặc định/khai báo giá trị | `None` |
| 45 | `chat_lieu` | `ChatLieuSanPham \| None` | Có mặc định/khai báo giá trị | `None` |
| 46 | `gia_co_ban` | `Decimal \| None` | Có mặc định/khai báo giá trị | `Field(default=None, ge=0, max_digits=18, decimal_places=2)` |

Các khai báo được trích nguyên bên dưới. Với Schema, kiểu chứa None chỉ cho phép null; không tự cho bỏ trường nếu không có mặc định. Validator có thể từ chối null gửi tường minh. Với Model, nullable/server_default là SQL, không phải Field của Pydantic.

**Nơi lớp được dùng/import/kế thừa:**

- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 15 — import CapNhatSanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 279 — tham chiếu CapNhatSanPham.

**app/schemas/san_pham.py, dòng 39–56:**

```python
class CapNhatSanPham(BaseModel):
    model_config = ConfigDict(extra="forbid")

    ma_loai_ao: int | None = None
    ten_san_pham: TenSanPham | None = None
    mo_ta: str | None = None
    chat_lieu: ChatLieuSanPham | None = None
    gia_co_ban: Decimal | None = Field(
        default=None, ge=0, max_digits=18, decimal_places=2
    )

    @field_validator("ma_loai_ao", "ten_san_pham", "gia_co_ban")
    @classmethod
    def khong_cho_phep_null(
        cls, gia_tri: int | str | Decimal | None
    ) -> int | str | Decimal:
        """Cho phep bo qua truong, nhung khong gan NULL cho cot bat buoc."""
        if gia_tri is None:
```

- Dòng 40: Cấu hình lớp Pydantic `ConfigDict(extra='forbid')`. extra=forbid chặn trường ngoài khai báo; from_attributes=True cho đọc từ ORM. Không làm thay ràng buộc database.
- Dòng 42: Khai báo `ma_loai_ao` kiểu `int | None`, `None`. Mã loại/dáng áo; một loại có thể chứa nhiều sản phẩm. Có giá trị mặc định theo khai báo; validator vẫn có thể từ chối null khi trường được gửi.
- Dòng 43: Khai báo `ten_san_pham` kiểu `TenSanPham | None`, `None`.  Có giá trị mặc định theo khai báo; validator vẫn có thể từ chối null khi trường được gửi.
- Dòng 44: Khai báo `mo_ta` kiểu `str | None`, `None`.  Có giá trị mặc định theo khai báo; validator vẫn có thể từ chối null khi trường được gửi.
- Dòng 45: Khai báo `chat_lieu` kiểu `ChatLieuSanPham | None`, `None`.  Có giá trị mặc định theo khai báo; validator vẫn có thể từ chối null khi trường được gửi.
- Dòng 46: Khai báo `gia_co_ban` kiểu `Decimal | None`, `Field(default=None, ge=0, max_digits=18, decimal_places=2)`. Giá tham khảo ở sản phẩm; không cộng chồng lên GiaBan. Có giá trị mặc định theo khai báo; validator vẫn có thể từ chối null khi trường được gửi.
- Dòng 55: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 56: Kiểm điều kiện `gia_tri is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.

**app/schemas/san_pham.py, dòng 57–58:**

```python
            raise ValueError("Trường này phải có giá trị khi được gửi")
        return gia_tri
```

- Dòng 57: Ném `ValueError('Trường này phải có giá trị khi được gửi')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 58: Kết thúc nhánh hiện tại và trả `gia_tri`. 


**Phương thức/validator đã được trích ở trên, phân tích riêng:**

### Hàm `CapNhatSanPham.khong_cho_phep_null` — dòng 50–58

**Nhiệm vụ theo source:** Cho phep bo qua truong, nhung khong gan NULL cho cot bat buoc.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Pydantic gọi qua validator/decorator trong lớp.
- **Chú thích trả về:** `int | str | Decimal`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `cls` | Không chú thích | `Không có — bắt buộc khi gọi trực tiếp` | Lớp Pydantic hiện tại do @classmethod cung cấp, không phải dữ liệu HTTP. |
| `gia_tri` | `int \| str \| Decimal \| None` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu do bên gọi truyền; đối chiếu bảng nơi gọi và biểu thức sử dụng bên dưới. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- Không xác định lời gọi đích nội bộ khác từ các tên import/tên gọi tường minh; lời gọi thư viện/động được đọc ngay trong khối source.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Pydantic gọi validator khi kiểm lớp.

**Model/bảng xuất hiện trực tiếp trong hàm:** Không có tên Model bảng được dùng trực tiếp. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 56 `gia_tri is None`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 58 trả `gia_tri`

**Hỏi đáp sau lớp:**

- Hỏi: `CapNhatSanPham` có tự commit database không?
  - Đáp: Không. Schema kiểm và định dạng dữ liệu; việc ghi/chốt thuộc API hoặc Services sử dụng nó.
- Hỏi: Vì sao trường cho phép None vẫn có thể bắt buộc?
  - Đáp: Kiểu cho phép null khác mặc định. Không có default thì vẫn phải gửi trường; validator còn có thể cấm null tường minh.
- Hỏi: Nếu bỏ ràng buộc Field/validator thì sao?
  - Đáp: Đầu vào vốn bị chặn có thể đi tiếp tới nghiệp vụ/DB; constraint DB không thay toàn bộ kiểm tra và thông báo đầu vào ở API.
Dòng 59–60: chỉ là khoảng trống phân tách trình bày.

### Lớp `CapNhatTrangThaiSanPham` — dòng 61–64

Kế thừa `BaseModel`. Định dạng dữ liệu Pydantic, không trực tiếp truy vấn hoặc tạo bảng. Constructor/model_validate nhận dữ liệu, thành công trả đối tượng Schema; lỗi kiểu/validator tạo ValidationError và ở request thường thành422.

| Dòng | Trường/thuộc tính | Kiểu/vai trò | Yêu cầu | Khai báo giá trị/ràng buộc đúng source |
| --- | --- | --- | --- | --- |
| 64 | `trang_thai` | `StrictBool` | Bắt buộc có giá trị đầu vào | `Không mặc định` |

Các khai báo được trích nguyên bên dưới. Với Schema, kiểu chứa None chỉ cho phép null; không tự cho bỏ trường nếu không có mặc định. Validator có thể từ chối null gửi tường minh. Với Model, nullable/server_default là SQL, không phải Field của Pydantic.

**Nơi lớp được dùng/import/kế thừa:**

- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 15 — import CapNhatTrangThaiSanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 333 — tham chiếu CapNhatTrangThaiSanPham.

**app/schemas/san_pham.py, dòng 61–64:**

```python
class CapNhatTrangThaiSanPham(BaseModel):
    model_config = ConfigDict(extra="forbid")

    trang_thai: StrictBool
```

- Dòng 62: Cấu hình lớp Pydantic `ConfigDict(extra='forbid')`. extra=forbid chặn trường ngoài khai báo; from_attributes=True cho đọc từ ORM. Không làm thay ràng buộc database.
- Dòng 64: Khai báo `trang_thai` kiểu `StrictBool`, `không có mặc định`. Cờ hiện/ẩn ở danh mục hoặc trạng thái chuỗi ở đơn; đọc kiểu cụ thể trong khai báo. Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.


**Hỏi đáp sau lớp:**

- Hỏi: `CapNhatTrangThaiSanPham` có tự commit database không?
  - Đáp: Không. Schema kiểm và định dạng dữ liệu; việc ghi/chốt thuộc API hoặc Services sử dụng nó.
- Hỏi: Vì sao trường cho phép None vẫn có thể bắt buộc?
  - Đáp: Kiểu cho phép null khác mặc định. Không có default thì vẫn phải gửi trường; validator còn có thể cấm null tường minh.
- Hỏi: Nếu bỏ ràng buộc Field/validator thì sao?
  - Đáp: Đầu vào vốn bị chặn có thể đi tiếp tới nghiệp vụ/DB; constraint DB không thay toàn bộ kiểm tra và thông báo đầu vào ở API.
Dòng 65–66: chỉ là khoảng trống phân tách trình bày.

### Lớp `ThongTinSanPham` — dòng 67–78

Kế thừa `BaseModel`. Định dạng dữ liệu Pydantic, không trực tiếp truy vấn hoặc tạo bảng. Constructor/model_validate nhận dữ liệu, thành công trả đối tượng Schema; lỗi kiểu/validator tạo ValidationError và ở request thường thành422.

| Dòng | Trường/thuộc tính | Kiểu/vai trò | Yêu cầu | Khai báo giá trị/ràng buộc đúng source |
| --- | --- | --- | --- | --- |
| 70 | `ma_san_pham` | `int` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 71 | `ma_loai_ao` | `int` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 72 | `ten_san_pham` | `str` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 73 | `mo_ta` | `str \| None` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 74 | `chat_lieu` | `str \| None` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 75 | `gia_co_ban` | `Decimal` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 76 | `trang_thai` | `bool` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 77 | `ngay_tao` | `datetime` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 78 | `ngay_cap_nhat` | `datetime` | Bắt buộc có giá trị đầu vào | `Không mặc định` |

Các khai báo được trích nguyên bên dưới. Với Schema, kiểu chứa None chỉ cho phép null; không tự cho bỏ trường nếu không có mặc định. Validator có thể từ chối null gửi tường minh. Với Model, nullable/server_default là SQL, không phải Field của Pydantic.

**Nơi lớp được dùng/import/kế thừa:**

- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 15 — import ThongTinSanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 57 — tham chiếu ThongTinSanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 83 — tham chiếu ThongTinSanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 132 — tham chiếu ThongTinSanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 239 — tham chiếu ThongTinSanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 246 — tham chiếu ThongTinSanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 260 — tham chiếu ThongTinSanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 274 — tham chiếu ThongTinSanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 281 — tham chiếu ThongTinSanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 314 — tham chiếu ThongTinSanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 328 — tham chiếu ThongTinSanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 335 — tham chiếu ThongTinSanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 354 — tham chiếu ThongTinSanPham.

**app/schemas/san_pham.py, dòng 67–78:**

```python
class ThongTinSanPham(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    ma_san_pham: int
    ma_loai_ao: int
    ten_san_pham: str
    mo_ta: str | None
    chat_lieu: str | None
    gia_co_ban: Decimal
    trang_thai: bool
    ngay_tao: datetime
    ngay_cap_nhat: datetime
```

- Dòng 68: Cấu hình lớp Pydantic `ConfigDict(from_attributes=True)`. extra=forbid chặn trường ngoài khai báo; from_attributes=True cho đọc từ ORM. Không làm thay ràng buộc database.
- Dòng 70: Khai báo `ma_san_pham` kiểu `int`, `không có mặc định`. Mã sản phẩm cụ thể; khác MaLoaiAo và MaBienThe. Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 71: Khai báo `ma_loai_ao` kiểu `int`, `không có mặc định`. Mã loại/dáng áo; một loại có thể chứa nhiều sản phẩm. Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 72: Khai báo `ten_san_pham` kiểu `str`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 73: Khai báo `mo_ta` kiểu `str | None`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 74: Khai báo `chat_lieu` kiểu `str | None`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 75: Khai báo `gia_co_ban` kiểu `Decimal`, `không có mặc định`. Giá tham khảo ở sản phẩm; không cộng chồng lên GiaBan. Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 76: Khai báo `trang_thai` kiểu `bool`, `không có mặc định`. Cờ hiện/ẩn ở danh mục hoặc trạng thái chuỗi ở đơn; đọc kiểu cụ thể trong khai báo. Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 77: Khai báo `ngay_tao` kiểu `datetime`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 78: Khai báo `ngay_cap_nhat` kiểu `datetime`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.


**Hỏi đáp sau lớp:**

- Hỏi: `ThongTinSanPham` có tự commit database không?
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

Đặt tình huống dữ liệu đầu vào là dict rỗng `{}` cho `TaoSanPham`. Các trường cần có theo khai báo trực tiếp: `ma_loai_ao`, `ten_san_pham`, `gia_co_ban`. Thiếu trường bắt buộc làm validation thất bại; nếu dùng lớp này làm request thì thường HTTP422. Đây là phân tích cấu trúc, không phải kết quả chạy validate.

Khi dữ liệu đủ và hợp lệ, Pydantic trả đối tượng có thuộc tính theo bảng trường trong bài; khi đưa qua response_model thì chỉ định dạng theo Schema đã chọn, không tự INSERT vào database.

## Năm câu vấn đáp cuối file

1. Chỉ vào `kiem_tra_do_dai_nvarchar`: nhiệm vụ và nơi được gọi/import là gì? Nếu file không có hàm, vì sao cần nhận diện đúng điều đó?
2. Chọn một tham số/trường/biến trong đoạn source trên: dữ liệu đến từ đâu, kiểu gì, mặc định hay bắt buộc?
3. Chỉ một điều kiện/validator/constraint trong file: nó chặn điều gì, bỏ đi ảnh hưởng cụ thể thế nào? Nếu file không có, trách nhiệm đó nằm ở file nào liên quan?
4. File này có trực tiếp truy vấn/commit DB hoặc ghi file không? Chỉ đúng dòng; phân biệt khai báo Model/Schema và tác động thực tế.
5. Lần theo một lời gọi sang bài đích: đầu ra được bên gọi sử dụng ra sao, lỗi lan về đâu? Với gói trống, giải thích vì sao không có response nghiệp vụ.

## Tự kiểm trước khi bảo vệ

Đọc lại bảng tham số/thuộc tính và hỏi đáp ngay sau từng hàm/lớp. Không học thuộc tên rồi bỏ qua nhánh; cần chỉ được dòng điều kiện, return và nơi chốt giao dịch cụ thể.

Tài liệu phân tích tĩnh từ source; không xác nhận đã chạy API, xử lý ảnh, kiểm DB hoặc tình huống đồng thời. Không đọc .env hoặc đưa token/hash người thật vào bài. Chưa có bằng chứng runtime không được nói là đã kiểm thử thành công.
