# 40 — Đọc trực tiếp app/schemas/hinh_anh_san_pham.py

Ngày đối chiếu: **09/12/2026** — Asia/Saigon. Source [app/schemas/hinh_anh_san_pham.py](../../app/schemas/hinh_anh_san_pham.py), **57 dòng**. [Lộ trình](00_LO_TRINH.md).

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
| 4 | `from typing import Annotated, Literal` | Import `Annotated, Literal`. Literal giới hạn giá trị; Annotated gắn ràng buộc/validator lên kiểu. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 6 | `from pydantic import AfterValidator, BaseModel, ConfigDict, Field, field_validator` | Import `AfterValidator, BaseModel, ConfigDict, Field, field_validator`. Pydantic: khai báo/kiểm dữ liệu; BaseModel, Field, ConfigDict và validator không phải bảng database. AfterValidator: Gắn kiểm tra sau chuyển kiểu, ví dụ độ dài UTF16. BaseModel: Lớp nền Pydantic; mô tả dữ liệu/validate, không phải Model SQLAlchemy. ConfigDict: Cấu hình Pydantic: extra=forbid chặn trường dư, from_attributes đọc thuộc tính ORM. Field: Quy định mặc định và giới hạn kiểu/độ dài/giá trị; không kiểm sự tồn tại khóa ngoại. field_validator: Đăng ký hàm kiểm một hoặc nhiều trường; mode=before chạy trước ép kiểu. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 8 | `from app.schemas.bien_the_san_pham import GIA_TRI_INT_TOI_DA` | Lấy `GIA_TRI_INT_TOI_DA` từ module dự án `app.schemas.bien_the_san_pham`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [GIA_TRI_INT_TOI_DA](37_SCHEMAS_BIEN_THE_SAN_PHAM.md) |
| 9 | `from app.schemas.san_pham import kiem_tra_do_dai_nvarchar` | Lấy `kiem_tra_do_dai_nvarchar` từ module dự án `app.schemas.san_pham`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [kiem_tra_do_dai_nvarchar](45_SCHEMAS_SAN_PHAM.md) |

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

**app/schemas/hinh_anh_san_pham.py, dòng 1–1:**

```python
"""Du lieu tao, cap nhat va tra ve cho hinh anh san pham."""
```

- Dòng 1: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.

Dòng 2–2: chỉ là khoảng trống phân tách trình bày.

**app/schemas/hinh_anh_san_pham.py, dòng 3–3:**

```python
from datetime import datetime
```

- Dòng 3: Import `datetime`. datetime/date/timedelta/timezone: thời gian, ngày, khoảng thời gian và UTC.

**app/schemas/hinh_anh_san_pham.py, dòng 4–4:**

```python
from typing import Annotated, Literal
```

- Dòng 4: Import `Annotated, Literal`. Literal giới hạn giá trị; Annotated gắn ràng buộc/validator lên kiểu.

Dòng 5–5: chỉ là khoảng trống phân tách trình bày.

**app/schemas/hinh_anh_san_pham.py, dòng 6–6:**

```python
from pydantic import AfterValidator, BaseModel, ConfigDict, Field, field_validator
```

- Dòng 6: Import `AfterValidator, BaseModel, ConfigDict, Field, field_validator`. Pydantic: khai báo/kiểm dữ liệu; BaseModel, Field, ConfigDict và validator không phải bảng database. AfterValidator: Gắn kiểm tra sau chuyển kiểu, ví dụ độ dài UTF16. BaseModel: Lớp nền Pydantic; mô tả dữ liệu/validate, không phải Model SQLAlchemy. ConfigDict: Cấu hình Pydantic: extra=forbid chặn trường dư, from_attributes đọc thuộc tính ORM. Field: Quy định mặc định và giới hạn kiểu/độ dài/giá trị; không kiểm sự tồn tại khóa ngoại. field_validator: Đăng ký hàm kiểm một hoặc nhiều trường; mode=before chạy trước ép kiểu.

Dòng 7–7: chỉ là khoảng trống phân tách trình bày.

**app/schemas/hinh_anh_san_pham.py, dòng 8–8:**

```python
from app.schemas.bien_the_san_pham import GIA_TRI_INT_TOI_DA
```

- Dòng 8: Lấy `GIA_TRI_INT_TOI_DA` từ module dự án `app.schemas.bien_the_san_pham`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/schemas/hinh_anh_san_pham.py, dòng 9–9:**

```python
from app.schemas.san_pham import kiem_tra_do_dai_nvarchar
```

- Dòng 9: Lấy `kiem_tra_do_dai_nvarchar` từ module dự án `app.schemas.san_pham`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

Dòng 10–11: chỉ là khoảng trống phân tách trình bày.

**app/schemas/hinh_anh_san_pham.py, dòng 12–16:**

```python
DuongDanAnh = Annotated[
    str,
    Field(min_length=1, max_length=500, pattern=r"\S"),
    AfterValidator(lambda gia_tri: kiem_tra_do_dai_nvarchar(gia_tri, 500)),
]
```

- Dòng 12: Tính vế phải rồi gán cho `DuongDanAnh`: `Annotated[str, Field(min_length=1, max_length=500, pattern='\\S'), AfterValidator(lambda gia_tri: kiem_tra_do_dai_nvarchar(gia_tri, 500))]`. Đây là bí danh kiểu với metadata ràng buộc/validator, không phải giá trị nghiệp vụ đã đọc từ database. 
  - lambda nhận `gia_tri` rồi trả `kiem_tra_do_dai_nvarchar(gia_tri, 500)`; là hàm ngắn, chỉ chạy khi bên nhận gọi nó.
  - `Field`: Quy định mặc định và giới hạn kiểu/độ dài/giá trị; không kiểm sự tồn tại khóa ngoại.

**app/schemas/hinh_anh_san_pham.py, dòng 17–17:**

```python
LoaiAnhSanPham = Literal["mat_truoc", "mat_sau", "tay_trai", "tay_phai", "ben_hong", "chi_tiet", "khac"]
```

- Dòng 17: Tính vế phải rồi gán cho `LoaiAnhSanPham`: `Literal['mat_truoc', 'mat_sau', 'tay_trai', 'tay_phai', 'ben_hong', 'chi_tiet', 'khac']`. 

**app/schemas/hinh_anh_san_pham.py, dòng 18–20:**

```python
MaBienTheHinhAnh = Annotated[
    int, Field(ge=-GIA_TRI_INT_TOI_DA - 1, le=GIA_TRI_INT_TOI_DA)
]
```

- Dòng 18: Tính vế phải rồi gán cho `MaBienTheHinhAnh`: `Annotated[int, Field(ge=-GIA_TRI_INT_TOI_DA - 1, le=GIA_TRI_INT_TOI_DA)]`. Đây là bí danh kiểu với metadata ràng buộc/validator, không phải giá trị nghiệp vụ đã đọc từ database. 

Dòng 21–22: chỉ là khoảng trống phân tách trình bày.

### Lớp `TaoHinhAnhSanPham` — dòng 23–30

Kế thừa `BaseModel`. Định dạng dữ liệu Pydantic, không trực tiếp truy vấn hoặc tạo bảng. Constructor/model_validate nhận dữ liệu, thành công trả đối tượng Schema; lỗi kiểu/validator tạo ValidationError và ở request thường thành422.

| Dòng | Trường/thuộc tính | Kiểu/vai trò | Yêu cầu | Khai báo giá trị/ràng buộc đúng source |
| --- | --- | --- | --- | --- |
| 26 | `ma_san_pham` | `int` | Bắt buộc có giá trị đầu vào | `Field(gt=0, le=GIA_TRI_INT_TOI_DA)` |
| 27 | `ma_bien_the` | `MaBienTheHinhAnh \| None` | Có mặc định/khai báo giá trị | `None` |
| 28 | `duong_dan_anh` | `DuongDanAnh` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 29 | `loai_anh` | `LoaiAnhSanPham` | Có mặc định/khai báo giá trị | `'mat_truoc'` |
| 30 | `la_anh_chinh` | `bool` | Có mặc định/khai báo giá trị | `False` |

Các khai báo được trích nguyên bên dưới. Với Schema, kiểu chứa None chỉ cho phép null; không tự cho bỏ trường nếu không có mặc định. Validator có thể từ chối null gửi tường minh. Với Model, nullable/server_default là SQL, không phải Field của Pydantic.

**Nơi lớp được dùng/import/kế thừa:**

- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 15 — import TaoHinhAnhSanPham.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 189 — tham chiếu TaoHinhAnhSanPham.

**app/schemas/hinh_anh_san_pham.py, dòng 23–30:**

```python
class TaoHinhAnhSanPham(BaseModel):
    model_config = ConfigDict(extra="forbid")

    ma_san_pham: int = Field(gt=0, le=GIA_TRI_INT_TOI_DA)
    ma_bien_the: MaBienTheHinhAnh | None = None
    duong_dan_anh: DuongDanAnh
    loai_anh: LoaiAnhSanPham = "mat_truoc"
    la_anh_chinh: bool = False
```

- Dòng 24: Cấu hình lớp Pydantic `ConfigDict(extra='forbid')`. extra=forbid chặn trường ngoài khai báo; from_attributes=True cho đọc từ ORM. Không làm thay ràng buộc database.
  - `ConfigDict`: Cấu hình Pydantic: extra=forbid chặn trường dư, from_attributes đọc thuộc tính ORM.
- Dòng 26: Khai báo `ma_san_pham` kiểu `int`, `Field(gt=0, le=GIA_TRI_INT_TOI_DA)`. Mã sản phẩm cụ thể; khác MaLoaiAo và MaBienThe. Có giá trị mặc định theo khai báo; validator vẫn có thể từ chối null khi trường được gửi.
- Dòng 27: Khai báo `ma_bien_the` kiểu `MaBienTheHinhAnh | None`, `None`. Mã tổ hợp sản phẩm/màu/size, dùng giá và tồn riêng. Có giá trị mặc định theo khai báo; validator vẫn có thể từ chối null khi trường được gửi.
- Dòng 28: Khai báo `duong_dan_anh` kiểu `DuongDanAnh`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 29: Khai báo `loai_anh` kiểu `LoaiAnhSanPham`, `'mat_truoc'`.  Có giá trị mặc định theo khai báo; validator vẫn có thể từ chối null khi trường được gửi.
- Dòng 30: Khai báo `la_anh_chinh` kiểu `bool`, `False`. Cờ ảnh đại diện, không phải tên góc nhìn. Có giá trị mặc định theo khai báo; validator vẫn có thể từ chối null khi trường được gửi.


**Hỏi đáp sau lớp:**

- Hỏi: `TaoHinhAnhSanPham` có tự commit database không?
  - Đáp: Không. Schema kiểm và định dạng dữ liệu; việc ghi/chốt thuộc API hoặc Services sử dụng nó.
- Hỏi: Vì sao trường cho phép None vẫn có thể bắt buộc?
  - Đáp: Kiểu cho phép null khác mặc định. Không có default thì vẫn phải gửi trường; validator còn có thể cấm null tường minh.
- Hỏi: Nếu bỏ ràng buộc Field/validator thì sao?
  - Đáp: Đầu vào vốn bị chặn có thể đi tiếp tới nghiệp vụ/DB; constraint DB không thay toàn bộ kiểm tra và thông báo đầu vào ở API.
Dòng 31–32: chỉ là khoảng trống phân tách trình bày.

### Lớp `CapNhatHinhAnhSanPham` — dòng 33–45

Kế thừa `BaseModel`. Định dạng dữ liệu Pydantic, không trực tiếp truy vấn hoặc tạo bảng. Constructor/model_validate nhận dữ liệu, thành công trả đối tượng Schema; lỗi kiểu/validator tạo ValidationError và ở request thường thành422.

| Dòng | Trường/thuộc tính | Kiểu/vai trò | Yêu cầu | Khai báo giá trị/ràng buộc đúng source |
| --- | --- | --- | --- | --- |
| 36 | `duong_dan_anh` | `DuongDanAnh \| None` | Có mặc định/khai báo giá trị | `None` |
| 37 | `loai_anh` | `LoaiAnhSanPham \| None` | Có mặc định/khai báo giá trị | `None` |
| 38 | `ma_bien_the` | `MaBienTheHinhAnh \| None` | Có mặc định/khai báo giá trị | `None` |

Các khai báo được trích nguyên bên dưới. Với Schema, kiểu chứa None chỉ cho phép null; không tự cho bỏ trường nếu không có mặc định. Validator có thể từ chối null gửi tường minh. Với Model, nullable/server_default là SQL, không phải Field của Pydantic.

**Nơi lớp được dùng/import/kế thừa:**

- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 15 — import CapNhatHinhAnhSanPham.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 237 — tham chiếu CapNhatHinhAnhSanPham.

**app/schemas/hinh_anh_san_pham.py, dòng 33–45:**

```python
class CapNhatHinhAnhSanPham(BaseModel):
    model_config = ConfigDict(extra="forbid")

    duong_dan_anh: DuongDanAnh | None = None
    loai_anh: LoaiAnhSanPham | None = None
    ma_bien_the: MaBienTheHinhAnh | None = None

    @field_validator("duong_dan_anh", "loai_anh")
    @classmethod
    def khong_cho_phep_null(cls, gia_tri: str | None) -> str:
        if gia_tri is None:
            raise ValueError("Trường này phải có giá trị khi được gửi")
        return gia_tri
```

- Dòng 34: Cấu hình lớp Pydantic `ConfigDict(extra='forbid')`. extra=forbid chặn trường ngoài khai báo; from_attributes=True cho đọc từ ORM. Không làm thay ràng buộc database.
- Dòng 36: Khai báo `duong_dan_anh` kiểu `DuongDanAnh | None`, `None`.  Có giá trị mặc định theo khai báo; validator vẫn có thể từ chối null khi trường được gửi.
- Dòng 37: Khai báo `loai_anh` kiểu `LoaiAnhSanPham | None`, `None`.  Có giá trị mặc định theo khai báo; validator vẫn có thể từ chối null khi trường được gửi.
- Dòng 38: Khai báo `ma_bien_the` kiểu `MaBienTheHinhAnh | None`, `None`. Mã tổ hợp sản phẩm/màu/size, dùng giá và tồn riêng. Có giá trị mặc định theo khai báo; validator vẫn có thể từ chối null khi trường được gửi.
- Dòng 43: Kiểm điều kiện `gia_tri is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 44: Ném `ValueError('Trường này phải có giá trị khi được gửi')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 45: Kết thúc nhánh hiện tại và trả `gia_tri`. 


**Phương thức/validator đã được trích ở trên, phân tích riêng:**

### Hàm `CapNhatHinhAnhSanPham.khong_cho_phep_null` — dòng 40–45

**Nhiệm vụ theo source:** Hàm phụ thực hiện các bước theo phần thân bên dưới; tên `khong_cho_phep_null` không tự tạo endpoint.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Pydantic gọi qua validator/decorator trong lớp.
- **Chú thích trả về:** `str`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `cls` | Không chú thích | `Không có — bắt buộc khi gọi trực tiếp` | Lớp Pydantic hiện tại do @classmethod cung cấp, không phải dữ liệu HTTP. |
| `gia_tri` | `str \| None` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu do bên gọi truyền; đối chiếu bảng nơi gọi và biểu thức sử dụng bên dưới. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- Không xác định lời gọi đích nội bộ khác từ các tên import/tên gọi tường minh; lời gọi thư viện/động được đọc ngay trong khối source.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Pydantic gọi validator khi kiểm lớp.

**Model/bảng xuất hiện trực tiếp trong hàm:** Không có tên Model bảng được dùng trực tiếp. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 43 `gia_tri is None`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 45 trả `gia_tri`

**Hỏi đáp sau lớp:**

- Hỏi: `CapNhatHinhAnhSanPham` có tự commit database không?
  - Đáp: Không. Schema kiểm và định dạng dữ liệu; việc ghi/chốt thuộc API hoặc Services sử dụng nó.
- Hỏi: Vì sao trường cho phép None vẫn có thể bắt buộc?
  - Đáp: Kiểu cho phép null khác mặc định. Không có default thì vẫn phải gửi trường; validator còn có thể cấm null tường minh.
- Hỏi: Nếu bỏ ràng buộc Field/validator thì sao?
  - Đáp: Đầu vào vốn bị chặn có thể đi tiếp tới nghiệp vụ/DB; constraint DB không thay toàn bộ kiểm tra và thông báo đầu vào ở API.
Dòng 46–47: chỉ là khoảng trống phân tách trình bày.

### Lớp `ThongTinHinhAnhSanPham` — dòng 48–57

Kế thừa `BaseModel`. Định dạng dữ liệu Pydantic, không trực tiếp truy vấn hoặc tạo bảng. Constructor/model_validate nhận dữ liệu, thành công trả đối tượng Schema; lỗi kiểu/validator tạo ValidationError và ở request thường thành422.

| Dòng | Trường/thuộc tính | Kiểu/vai trò | Yêu cầu | Khai báo giá trị/ràng buộc đúng source |
| --- | --- | --- | --- | --- |
| 51 | `ma_hinh_anh` | `int` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 52 | `ma_san_pham` | `int` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 53 | `ma_bien_the` | `int \| None` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 54 | `duong_dan_anh` | `str` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 55 | `loai_anh` | `str` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 56 | `la_anh_chinh` | `bool` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 57 | `ngay_tao` | `datetime` | Bắt buộc có giá trị đầu vào | `Không mặc định` |

Các khai báo được trích nguyên bên dưới. Với Schema, kiểu chứa None chỉ cho phép null; không tự cho bỏ trường nếu không có mặc định. Validator có thể từ chối null gửi tường minh. Với Model, nullable/server_default là SQL, không phải Field của Pydantic.

**Nơi lớp được dùng/import/kế thừa:**

- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 15 — import ThongTinHinhAnhSanPham.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 93 — tham chiếu ThongTinHinhAnhSanPham.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 106 — tham chiếu ThongTinHinhAnhSanPham.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 137 — tham chiếu ThongTinHinhAnhSanPham.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 166 — tham chiếu ThongTinHinhAnhSanPham.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 184 — tham chiếu ThongTinHinhAnhSanPham.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 191 — tham chiếu ThongTinHinhAnhSanPham.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 218 — tham chiếu ThongTinHinhAnhSanPham.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 232 — tham chiếu ThongTinHinhAnhSanPham.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 239 — tham chiếu ThongTinHinhAnhSanPham.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 259 — tham chiếu ThongTinHinhAnhSanPham.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 273 — tham chiếu ThongTinHinhAnhSanPham.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 279 — tham chiếu ThongTinHinhAnhSanPham.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — source dòng 312 — tham chiếu ThongTinHinhAnhSanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 14 — import ThongTinHinhAnhSanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 97 — tham chiếu ThongTinHinhAnhSanPham.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — source dòng 183 — tham chiếu ThongTinHinhAnhSanPham.

**app/schemas/hinh_anh_san_pham.py, dòng 48–57:**

```python
class ThongTinHinhAnhSanPham(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    ma_hinh_anh: int
    ma_san_pham: int
    ma_bien_the: int | None
    duong_dan_anh: str
    loai_anh: str
    la_anh_chinh: bool
    ngay_tao: datetime
```

- Dòng 49: Cấu hình lớp Pydantic `ConfigDict(from_attributes=True)`. extra=forbid chặn trường ngoài khai báo; from_attributes=True cho đọc từ ORM. Không làm thay ràng buộc database.
- Dòng 51: Khai báo `ma_hinh_anh` kiểu `int`, `không có mặc định`. Mã ảnh nền/đại diện của sản phẩm. Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 52: Khai báo `ma_san_pham` kiểu `int`, `không có mặc định`. Mã sản phẩm cụ thể; khác MaLoaiAo và MaBienThe. Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 53: Khai báo `ma_bien_the` kiểu `int | None`, `không có mặc định`. Mã tổ hợp sản phẩm/màu/size, dùng giá và tồn riêng. Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 54: Khai báo `duong_dan_anh` kiểu `str`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 55: Khai báo `loai_anh` kiểu `str`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 56: Khai báo `la_anh_chinh` kiểu `bool`, `không có mặc định`. Cờ ảnh đại diện, không phải tên góc nhìn. Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 57: Khai báo `ngay_tao` kiểu `datetime`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.


**Hỏi đáp sau lớp:**

- Hỏi: `ThongTinHinhAnhSanPham` có tự commit database không?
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

Đặt tình huống dữ liệu đầu vào là dict rỗng `{}` cho `TaoHinhAnhSanPham`. Các trường cần có theo khai báo trực tiếp: `ma_san_pham`, `duong_dan_anh`. Thiếu trường bắt buộc làm validation thất bại; nếu dùng lớp này làm request thì thường HTTP422. Đây là phân tích cấu trúc, không phải kết quả chạy validate.

Khi dữ liệu đủ và hợp lệ, Pydantic trả đối tượng có thuộc tính theo bảng trường trong bài; khi đưa qua response_model thì chỉ định dạng theo Schema đã chọn, không tự INSERT vào database.

## Năm câu vấn đáp cuối file

1. Chỉ vào `khong_cho_phep_null`: nhiệm vụ và nơi được gọi/import là gì? Nếu file không có hàm, vì sao cần nhận diện đúng điều đó?
2. Chọn một tham số/trường/biến trong đoạn source trên: dữ liệu đến từ đâu, kiểu gì, mặc định hay bắt buộc?
3. Chỉ một điều kiện/validator/constraint trong file: nó chặn điều gì, bỏ đi ảnh hưởng cụ thể thế nào? Nếu file không có, trách nhiệm đó nằm ở file nào liên quan?
4. File này có trực tiếp truy vấn/commit DB hoặc ghi file không? Chỉ đúng dòng; phân biệt khai báo Model/Schema và tác động thực tế.
5. Lần theo một lời gọi sang bài đích: đầu ra được bên gọi sử dụng ra sao, lỗi lan về đâu? Với gói trống, giải thích vì sao không có response nghiệp vụ.

## Tự kiểm trước khi bảo vệ

Đọc lại bảng tham số/thuộc tính và hỏi đáp ngay sau từng hàm/lớp. Không học thuộc tên rồi bỏ qua nhánh; cần chỉ được dòng điều kiện, return và nơi chốt giao dịch cụ thể.

Tài liệu phân tích tĩnh từ source; không xác nhận đã chạy API, xử lý ảnh, kiểm DB hoặc tình huống đồng thời. Không đọc .env hoặc đưa token/hash người thật vào bài. Chưa có bằng chứng runtime không được nói là đã kiểm thử thành công.
