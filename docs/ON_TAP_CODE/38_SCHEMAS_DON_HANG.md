# 38 — Đọc trực tiếp app/schemas/don_hang.py

Ngày đối chiếu: **09/12/2026** — Asia/Saigon. Source [app/schemas/don_hang.py](../../app/schemas/don_hang.py), **137 dòng**. [Lộ trình](00_LO_TRINH.md).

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
| 5 | `from typing import Annotated, Literal` | Import `Annotated, Literal`. Literal giới hạn giá trị; Annotated gắn ràng buộc/validator lên kiểu. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 7 | `from pydantic import AfterValidator, BaseModel, ConfigDict, Field, field_validator` | Import `AfterValidator, BaseModel, ConfigDict, Field, field_validator`. Pydantic: khai báo/kiểm dữ liệu; BaseModel, Field, ConfigDict và validator không phải bảng database. AfterValidator: Gắn kiểm tra sau chuyển kiểu, ví dụ độ dài UTF16. BaseModel: Lớp nền Pydantic; mô tả dữ liệu/validate, không phải Model SQLAlchemy. ConfigDict: Cấu hình Pydantic: extra=forbid chặn trường dư, from_attributes đọc thuộc tính ORM. Field: Quy định mặc định và giới hạn kiểu/độ dài/giá trị; không kiểm sự tồn tại khóa ngoại. field_validator: Đăng ký hàm kiểm một hoặc nhiều trường; mode=before chạy trước ép kiểu. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 9 | `from app.schemas.bien_the_san_pham import GIA_TRI_INT_TOI_DA` | Lấy `GIA_TRI_INT_TOI_DA` từ module dự án `app.schemas.bien_the_san_pham`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [GIA_TRI_INT_TOI_DA](37_SCHEMAS_BIEN_THE_SAN_PHAM.md) |
| 10 | `from app.schemas.san_pham import kiem_tra_do_dai_nvarchar` | Lấy `kiem_tra_do_dai_nvarchar` từ module dự án `app.schemas.san_pham`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [kiem_tra_do_dai_nvarchar](45_SCHEMAS_SAN_PHAM.md) |
| 11 | `from app.schemas.san_xuat import DuLieuSanXuat` | Lấy `DuLieuSanXuat` từ module dự án `app.schemas.san_xuat`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [DuLieuSanXuat](46_SCHEMAS_SAN_XUAT.md) |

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

**app/schemas/don_hang.py, dòng 1–1:**

```python
"""Du lieu dat hang tu gio hang va thong tin don hang."""
```

- Dòng 1: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.

Dòng 2–2: chỉ là khoảng trống phân tách trình bày.

**app/schemas/don_hang.py, dòng 3–3:**

```python
from datetime import datetime
```

- Dòng 3: Import `datetime`. datetime/date/timedelta/timezone: thời gian, ngày, khoảng thời gian và UTC.

**app/schemas/don_hang.py, dòng 4–4:**

```python
from decimal import Decimal
```

- Dòng 4: Import `Decimal`. Decimal: số thập phân để tính tiền; ROUND_HALF_UP làm tròn phần tiền giảm theo nửa lên.

**app/schemas/don_hang.py, dòng 5–5:**

```python
from typing import Annotated, Literal
```

- Dòng 5: Import `Annotated, Literal`. Literal giới hạn giá trị; Annotated gắn ràng buộc/validator lên kiểu.

Dòng 6–6: chỉ là khoảng trống phân tách trình bày.

**app/schemas/don_hang.py, dòng 7–7:**

```python
from pydantic import AfterValidator, BaseModel, ConfigDict, Field, field_validator
```

- Dòng 7: Import `AfterValidator, BaseModel, ConfigDict, Field, field_validator`. Pydantic: khai báo/kiểm dữ liệu; BaseModel, Field, ConfigDict và validator không phải bảng database. AfterValidator: Gắn kiểm tra sau chuyển kiểu, ví dụ độ dài UTF16. BaseModel: Lớp nền Pydantic; mô tả dữ liệu/validate, không phải Model SQLAlchemy. ConfigDict: Cấu hình Pydantic: extra=forbid chặn trường dư, from_attributes đọc thuộc tính ORM. Field: Quy định mặc định và giới hạn kiểu/độ dài/giá trị; không kiểm sự tồn tại khóa ngoại. field_validator: Đăng ký hàm kiểm một hoặc nhiều trường; mode=before chạy trước ép kiểu.

Dòng 8–8: chỉ là khoảng trống phân tách trình bày.

**app/schemas/don_hang.py, dòng 9–9:**

```python
from app.schemas.bien_the_san_pham import GIA_TRI_INT_TOI_DA
```

- Dòng 9: Lấy `GIA_TRI_INT_TOI_DA` từ module dự án `app.schemas.bien_the_san_pham`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/schemas/don_hang.py, dòng 10–10:**

```python
from app.schemas.san_pham import kiem_tra_do_dai_nvarchar
```

- Dòng 10: Lấy `kiem_tra_do_dai_nvarchar` từ module dự án `app.schemas.san_pham`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/schemas/don_hang.py, dòng 11–11:**

```python
from app.schemas.san_xuat import DuLieuSanXuat
```

- Dòng 11: Lấy `DuLieuSanXuat` từ module dự án `app.schemas.san_xuat`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/schemas/don_hang.py, dòng 12–14:**

```python


# Cac gia tri dung theo CHECK constraint cua SQL Server.
```


**app/schemas/don_hang.py, dòng 15–18:**

```python
TrangThaiDonHang = Literal[
    "cho_xac_nhan", "da_xac_nhan", "dang_xu_ly", "dang_in",
    "dang_giao", "da_giao", "da_huy",
]
```

- Dòng 15: Tính vế phải rồi gán cho `TrangThaiDonHang`: `Literal['cho_xac_nhan', 'da_xac_nhan', 'dang_xu_ly', 'dang_in', 'dang_giao', 'da_giao', 'da_huy']`. 

**app/schemas/don_hang.py, dòng 19–19:**

```python
PhuongThucThanhToan = Literal["cod", "chuyen_khoan", "vnpay", "momo"]
```

- Dòng 19: Tính vế phải rồi gán cho `PhuongThucThanhToan`: `Literal['cod', 'chuyen_khoan', 'vnpay', 'momo']`. 

**app/schemas/don_hang.py, dòng 20–20:**

```python
SoTienDonHang = Annotated[Decimal, Field(ge=0, max_digits=18, decimal_places=2)]
```

- Dòng 20: Tính vế phải rồi gán cho `SoTienDonHang`: `Annotated[Decimal, Field(ge=0, max_digits=18, decimal_places=2)]`. Đây là bí danh kiểu với metadata ràng buộc/validator, không phải giá trị nghiệp vụ đã đọc từ database. 
  - `Field`: Quy định mặc định và giới hạn kiểu/độ dài/giá trị; không kiểm sự tồn tại khóa ngoại.

**app/schemas/don_hang.py, dòng 21–25:**

```python
TenNguoiNhan = Annotated[
    str,
    Field(min_length=1, max_length=150, pattern=r"\S"),
    AfterValidator(lambda gia_tri: kiem_tra_do_dai_nvarchar(gia_tri, 150)),
]
```

- Dòng 21: Tính vế phải rồi gán cho `TenNguoiNhan`: `Annotated[str, Field(min_length=1, max_length=150, pattern='\\S'), AfterValidator(lambda gia_tri: kiem_tra_do_dai_nvarchar(gia_tri, 150))]`. Đây là bí danh kiểu với metadata ràng buộc/validator, không phải giá trị nghiệp vụ đã đọc từ database. 
  - lambda nhận `gia_tri` rồi trả `kiem_tra_do_dai_nvarchar(gia_tri, 150)`; là hàm ngắn, chỉ chạy khi bên nhận gọi nó.

**app/schemas/don_hang.py, dòng 26–30:**

```python
DiaChiGiaoHang = Annotated[
    str,
    Field(min_length=1, max_length=500, pattern=r"\S"),
    AfterValidator(lambda gia_tri: kiem_tra_do_dai_nvarchar(gia_tri, 500)),
]
```

- Dòng 26: Tính vế phải rồi gán cho `DiaChiGiaoHang`: `Annotated[str, Field(min_length=1, max_length=500, pattern='\\S'), AfterValidator(lambda gia_tri: kiem_tra_do_dai_nvarchar(gia_tri, 500))]`. Đây là bí danh kiểu với metadata ràng buộc/validator, không phải giá trị nghiệp vụ đã đọc từ database. 
  - lambda nhận `gia_tri` rồi trả `kiem_tra_do_dai_nvarchar(gia_tri, 500)`; là hàm ngắn, chỉ chạy khi bên nhận gọi nó.

**app/schemas/don_hang.py, dòng 31–35:**

```python
GhiChuDonHang = Annotated[
    str,
    Field(max_length=1000),
    AfterValidator(lambda gia_tri: kiem_tra_do_dai_nvarchar(gia_tri, 1000)),
]
```

- Dòng 31: Tính vế phải rồi gán cho `GhiChuDonHang`: `Annotated[str, Field(max_length=1000), AfterValidator(lambda gia_tri: kiem_tra_do_dai_nvarchar(gia_tri, 1000))]`. Đây là bí danh kiểu với metadata ràng buộc/validator, không phải giá trị nghiệp vụ đã đọc từ database. 
  - lambda nhận `gia_tri` rồi trả `kiem_tra_do_dai_nvarchar(gia_tri, 1000)`; là hàm ngắn, chỉ chạy khi bên nhận gọi nó.

Dòng 36–37: chỉ là khoảng trống phân tách trình bày.

### Lớp `TaoDonHang` — dòng 38–57

Kế thừa `BaseModel`. Định dạng dữ liệu Pydantic, không trực tiếp truy vấn hoặc tạo bảng. Constructor/model_validate nhận dữ liệu, thành công trả đối tượng Schema; lỗi kiểu/validator tạo ValidationError và ở request thường thành422.

Docstring: Chu so huu, cac dong hang va so tien se do API xac dinh.

| Dòng | Trường/thuộc tính | Kiểu/vai trò | Yêu cầu | Khai báo giá trị/ràng buộc đúng source |
| --- | --- | --- | --- | --- |
| 43 | `ten_nguoi_nhan` | `TenNguoiNhan` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 44 | `so_dien_thoai_nhan` | `str` | Bắt buộc có giá trị đầu vào | `Field(min_length=1, max_length=20)` |
| 45 | `dia_chi_giao_hang` | `DiaChiGiaoHang` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 46 | `ghi_chu` | `GhiChuDonHang \| None` | Có mặc định/khai báo giá trị | `None` |
| 47 | `ma_giam_gia` | `int \| None` | Có mặc định/khai báo giá trị | `Field(default=None, gt=0, le=GIA_TRI_INT_TOI_DA)` |
| 49 | `phuong_thuc_thanh_toan` | `PhuongThucThanhToan` | Bắt buộc có giá trị đầu vào | `Không mặc định` |

Các khai báo được trích nguyên bên dưới. Với Schema, kiểu chứa None chỉ cho phép null; không tự cho bỏ trường nếu không có mặc định. Validator có thể từ chối null gửi tường minh. Với Model, nullable/server_default là SQL, không phải Field của Pydantic.

**Nơi lớp được dùng/import/kế thừa:**

- [app/api/don_hang.py](18_API_DON_HANG.md) — source dòng 10 — import TaoDonHang.
- [app/api/don_hang.py](18_API_DON_HANG.md) — source dòng 26 — tham chiếu TaoDonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 26 — import TaoDonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 84 — tham chiếu TaoDonHang.

**app/schemas/don_hang.py, dòng 38–55:**

```python
class TaoDonHang(BaseModel):
    """Chu so huu, cac dong hang va so tien se do API xac dinh."""

    model_config = ConfigDict(extra="forbid")

    ten_nguoi_nhan: TenNguoiNhan
    so_dien_thoai_nhan: str = Field(min_length=1, max_length=20)
    dia_chi_giao_hang: DiaChiGiaoHang
    ghi_chu: GhiChuDonHang | None = None
    ma_giam_gia: int | None = Field(default=None, gt=0, le=GIA_TRI_INT_TOI_DA)
    # Luu vao ThanhToan.PhuongThuc, khong phai cot cua DonHang.
    phuong_thuc_thanh_toan: PhuongThucThanhToan

    @field_validator("so_dien_thoai_nhan")
    @classmethod
    def kiem_tra_so_dien_thoai_nhan(cls, gia_tri: str) -> str:
        chu_so = gia_tri.removeprefix("+")
        if not chu_so.isascii() or not chu_so.isdigit():
```

- Dòng 39: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 41: Cấu hình lớp Pydantic `ConfigDict(extra='forbid')`. extra=forbid chặn trường ngoài khai báo; from_attributes=True cho đọc từ ORM. Không làm thay ràng buộc database.
  - `ConfigDict`: Cấu hình Pydantic: extra=forbid chặn trường dư, from_attributes đọc thuộc tính ORM.
- Dòng 43: Khai báo `ten_nguoi_nhan` kiểu `TenNguoiNhan`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 44: Khai báo `so_dien_thoai_nhan` kiểu `str`, `Field(min_length=1, max_length=20)`.  Có giá trị mặc định theo khai báo; validator vẫn có thể từ chối null khi trường được gửi.
- Dòng 45: Khai báo `dia_chi_giao_hang` kiểu `DiaChiGiaoHang`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 46: Khai báo `ghi_chu` kiểu `GhiChuDonHang | None`, `None`.  Có giá trị mặc định theo khai báo; validator vẫn có thể từ chối null khi trường được gửi.
- Dòng 47: Khai báo `ma_giam_gia` kiểu `int | None`, `Field(default=None, gt=0, le=GIA_TRI_INT_TOI_DA)`.  Có giá trị mặc định theo khai báo; validator vẫn có thể từ chối null khi trường được gửi.
- Dòng 49: Khai báo `phuong_thuc_thanh_toan` kiểu `PhuongThucThanhToan`, `không có mặc định`. Giá trị phương thức ghi ở ThanhToan; Literal không đồng nghĩa đã tích hợp cổng. Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 54: Tính vế phải rồi gán cho `chu_so`: `gia_tri.removeprefix('+')`. 
- Dòng 55: Kiểm điều kiện `not chu_so.isascii() or not chu_so.isdigit()`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.

**app/schemas/don_hang.py, dòng 56–57:**

```python
            raise ValueError("Số điện thoại chỉ gồm chữ số 0–9 và có thể bắt đầu bằng dấu +")
        return gia_tri
```

- Dòng 56: Ném `ValueError('Số điện thoại chỉ gồm chữ số 0–9 và có thể bắt đầu bằng dấu +')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 57: Kết thúc nhánh hiện tại và trả `gia_tri`. 


**Phương thức/validator đã được trích ở trên, phân tích riêng:**

### Hàm `TaoDonHang.kiem_tra_so_dien_thoai_nhan` — dòng 51–57

**Nhiệm vụ theo source:** Hàm phụ thực hiện các bước theo phần thân bên dưới; tên `kiem_tra_so_dien_thoai_nhan` không tự tạo endpoint.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Pydantic gọi qua validator/decorator trong lớp.
- **Chú thích trả về:** `str`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `cls` | Không chú thích | `Không có — bắt buộc khi gọi trực tiếp` | Lớp Pydantic hiện tại do @classmethod cung cấp, không phải dữ liệu HTTP. |
| `gia_tri` | `str` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu do bên gọi truyền; đối chiếu bảng nơi gọi và biểu thức sử dụng bên dưới. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- Không xác định lời gọi đích nội bộ khác từ các tên import/tên gọi tường minh; lời gọi thư viện/động được đọc ngay trong khối source.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Pydantic gọi validator khi kiểm lớp.

**Model/bảng xuất hiện trực tiếp trong hàm:** Không có tên Model bảng được dùng trực tiếp. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 55 `not chu_so.isascii() or not chu_so.isdigit()`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 57 trả `gia_tri`

**Hỏi đáp sau lớp:**

- Hỏi: `TaoDonHang` có tự commit database không?
  - Đáp: Không. Schema kiểm và định dạng dữ liệu; việc ghi/chốt thuộc API hoặc Services sử dụng nó.
- Hỏi: Vì sao trường cho phép None vẫn có thể bắt buộc?
  - Đáp: Kiểu cho phép null khác mặc định. Không có default thì vẫn phải gửi trường; validator còn có thể cấm null tường minh.
- Hỏi: Nếu bỏ ràng buộc Field/validator thì sao?
  - Đáp: Đầu vào vốn bị chặn có thể đi tiếp tới nghiệp vụ/DB; constraint DB không thay toàn bộ kiểm tra và thông báo đầu vào ở API.
Dòng 58–59: chỉ là khoảng trống phân tách trình bày.

### Lớp `ThongTinTomTatDonHang` — dòng 60–65

Kế thừa `BaseModel`. Định dạng dữ liệu Pydantic, không trực tiếp truy vấn hoặc tạo bảng. Constructor/model_validate nhận dữ liệu, thành công trả đối tượng Schema; lỗi kiểu/validator tạo ValidationError và ở request thường thành422.

| Dòng | Trường/thuộc tính | Kiểu/vai trò | Yêu cầu | Khai báo giá trị/ràng buộc đúng source |
| --- | --- | --- | --- | --- |
| 61 | `ma_don_hang` | `int` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 62 | `ma_don` | `str` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 63 | `ngay_dat` | `datetime` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 64 | `trang_thai` | `TrangThaiDonHang` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 65 | `tong_thanh_toan` | `SoTienDonHang` | Bắt buộc có giá trị đầu vào | `Không mặc định` |

Các khai báo được trích nguyên bên dưới. Với Schema, kiểu chứa None chỉ cho phép null; không tự cho bỏ trường nếu không có mặc định. Validator có thể từ chối null gửi tường minh. Với Model, nullable/server_default là SQL, không phải Field của Pydantic.

**Nơi lớp được dùng/import/kế thừa:**

- [app/api/don_hang.py](18_API_DON_HANG.md) — source dòng 10 — import ThongTinTomTatDonHang.
- [app/api/don_hang.py](18_API_DON_HANG.md) — source dòng 36 — tham chiếu ThongTinTomTatDonHang.
- [app/api/don_hang.py](18_API_DON_HANG.md) — source dòng 67 — tham chiếu ThongTinTomTatDonHang.
- [app/api/don_hang.py](18_API_DON_HANG.md) — source dòng 74 — tham chiếu ThongTinTomTatDonHang.
- [app/api/don_hang.py](18_API_DON_HANG.md) — source dòng 81 — tham chiếu ThongTinTomTatDonHang.
- [app/api/don_hang.py](18_API_DON_HANG.md) — source dòng 102 — tham chiếu ThongTinTomTatDonHang.
- [app/api/don_hang.py](18_API_DON_HANG.md) — source dòng 112 — tham chiếu ThongTinTomTatDonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 26 — import ThongTinTomTatDonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 207 — tham chiếu ThongTinTomTatDonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 224 — tham chiếu ThongTinTomTatDonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 243 — tham chiếu ThongTinTomTatDonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 354 — tham chiếu ThongTinTomTatDonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 366 — tham chiếu ThongTinTomTatDonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 389 — tham chiếu ThongTinTomTatDonHang.

**app/schemas/don_hang.py, dòng 60–65:**

```python
class ThongTinTomTatDonHang(BaseModel):
    ma_don_hang: int
    ma_don: str
    ngay_dat: datetime
    trang_thai: TrangThaiDonHang
    tong_thanh_toan: SoTienDonHang
```

- Dòng 61: Khai báo `ma_don_hang` kiểu `int`, `không có mặc định`. Khóa số nguyên của đơn trong DB, khác chuỗi ma_don hiển thị. Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 62: Khai báo `ma_don` kiểu `str`, `không có mặc định`. Mã đơn hiển thị, được tạo bằng UUID trong service. Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 63: Khai báo `ngay_dat` kiểu `datetime`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 64: Khai báo `trang_thai` kiểu `TrangThaiDonHang`, `không có mặc định`. Cờ hiện/ẩn ở danh mục hoặc trạng thái chuỗi ở đơn; đọc kiểu cụ thể trong khai báo. Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 65: Khai báo `tong_thanh_toan` kiểu `SoTienDonHang`, `không có mặc định`. Tổng tiền lưu trên đơn, không tự chứng minh đã thu tiền. Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.


**Hỏi đáp sau lớp:**

- Hỏi: `ThongTinTomTatDonHang` có tự commit database không?
  - Đáp: Không. Schema kiểm và định dạng dữ liệu; việc ghi/chốt thuộc API hoặc Services sử dụng nó.
- Hỏi: Vì sao trường cho phép None vẫn có thể bắt buộc?
  - Đáp: Kiểu cho phép null khác mặc định. Không có default thì vẫn phải gửi trường; validator còn có thể cấm null tường minh.
- Hỏi: Nếu bỏ ràng buộc Field/validator thì sao?
  - Đáp: Đầu vào vốn bị chặn có thể đi tiếp tới nghiệp vụ/DB; constraint DB không thay toàn bộ kiểm tra và thông báo đầu vào ở API.
Dòng 66–67: chỉ là khoảng trống phân tách trình bày.

### Lớp `ThongTinDonHang` — dòng 68–87

Kế thừa `BaseModel`. Định dạng dữ liệu Pydantic, không trực tiếp truy vấn hoặc tạo bảng. Constructor/model_validate nhận dữ liệu, thành công trả đối tượng Schema; lỗi kiểu/validator tạo ValidationError và ở request thường thành422.

| Dòng | Trường/thuộc tính | Kiểu/vai trò | Yêu cầu | Khai báo giá trị/ràng buộc đúng source |
| --- | --- | --- | --- | --- |
| 69 | `ly_do_yeu_cau_huy` | `str \| None` | Có mặc định/khai báo giá trị | `None` |
| 73 | `ma_don_hang` | `int` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 74 | `ma_nguoi_dung` | `int` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 75 | `ma_giam_gia` | `int \| None` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 76 | `ma_don` | `str` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 77 | `ten_nguoi_nhan` | `str` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 78 | `so_dien_thoai_nhan` | `str` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 79 | `dia_chi_giao_hang` | `str` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 80 | `tien_hang` | `SoTienDonHang` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 81 | `phi_van_chuyen` | `SoTienDonHang` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 82 | `tien_giam` | `SoTienDonHang` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 83 | `tong_thanh_toan` | `SoTienDonHang` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 84 | `trang_thai` | `TrangThaiDonHang` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 85 | `ghi_chu` | `str \| None` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 86 | `ngay_dat` | `datetime` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 87 | `ngay_cap_nhat` | `datetime` | Bắt buộc có giá trị đầu vào | `Không mặc định` |

Các khai báo được trích nguyên bên dưới. Với Schema, kiểu chứa None chỉ cho phép null; không tự cho bỏ trường nếu không có mặc định. Validator có thể từ chối null gửi tường minh. Với Model, nullable/server_default là SQL, không phải Field của Pydantic.

**Nơi lớp được dùng/import/kế thừa:**

- [app/api/don_hang.py](18_API_DON_HANG.md) — source dòng 10 — import ThongTinDonHang.
- [app/api/don_hang.py](18_API_DON_HANG.md) — source dòng 24 — tham chiếu ThongTinDonHang.
- [app/api/don_hang.py](18_API_DON_HANG.md) — source dòng 29 — tham chiếu ThongTinDonHang.
- [app/api/don_hang.py](18_API_DON_HANG.md) — source dòng 46 — tham chiếu ThongTinDonHang.
- [app/api/don_hang.py](18_API_DON_HANG.md) — source dòng 122 — tham chiếu ThongTinDonHang.
- [app/api/don_hang.py](18_API_DON_HANG.md) — source dòng 132 — tham chiếu ThongTinDonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 26 — import ThongTinDonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 87 — tham chiếu ThongTinDonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 168 — tham chiếu ThongTinDonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 401 — tham chiếu ThongTinDonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 424 — tham chiếu ThongTinDonHang.

**app/schemas/don_hang.py, dòng 68–85:**

```python
class ThongTinDonHang(BaseModel):
    ly_do_yeu_cau_huy: str | None = None

    model_config = ConfigDict(from_attributes=True)

    ma_don_hang: int
    ma_nguoi_dung: int
    ma_giam_gia: int | None
    ma_don: str
    ten_nguoi_nhan: str
    so_dien_thoai_nhan: str
    dia_chi_giao_hang: str
    tien_hang: SoTienDonHang
    phi_van_chuyen: SoTienDonHang
    tien_giam: SoTienDonHang
    tong_thanh_toan: SoTienDonHang
    trang_thai: TrangThaiDonHang
    ghi_chu: str | None
```

- Dòng 69: Khai báo `ly_do_yeu_cau_huy` kiểu `str | None`, `None`. Yêu cầu hủy đang chờ; không phải trạng thái đơn mới. Có giá trị mặc định theo khai báo; validator vẫn có thể từ chối null khi trường được gửi.
- Dòng 71: Cấu hình lớp Pydantic `ConfigDict(from_attributes=True)`. extra=forbid chặn trường ngoài khai báo; from_attributes=True cho đọc từ ORM. Không làm thay ràng buộc database.
- Dòng 73: Khai báo `ma_don_hang` kiểu `int`, `không có mặc định`. Khóa số nguyên của đơn trong DB, khác chuỗi ma_don hiển thị. Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 74: Khai báo `ma_nguoi_dung` kiểu `int`, `không có mặc định`. Mã tài khoản/chủ sở hữu; ở API bảo vệ thường lấy từ người dùng đã xác thực. Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 75: Khai báo `ma_giam_gia` kiểu `int | None`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 76: Khai báo `ma_don` kiểu `str`, `không có mặc định`. Mã đơn hiển thị, được tạo bằng UUID trong service. Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 77: Khai báo `ten_nguoi_nhan` kiểu `str`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 78: Khai báo `so_dien_thoai_nhan` kiểu `str`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 79: Khai báo `dia_chi_giao_hang` kiểu `str`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 80: Khai báo `tien_hang` kiểu `SoTienDonHang`, `không có mặc định`. Tổng tiền các dòng trước phí vận chuyển/giảm cấp đơn. Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 81: Khai báo `phi_van_chuyen` kiểu `SoTienDonHang`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 82: Khai báo `tien_giam` kiểu `SoTienDonHang`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 83: Khai báo `tong_thanh_toan` kiểu `SoTienDonHang`, `không có mặc định`. Tổng tiền lưu trên đơn, không tự chứng minh đã thu tiền. Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 84: Khai báo `trang_thai` kiểu `TrangThaiDonHang`, `không có mặc định`. Cờ hiện/ẩn ở danh mục hoặc trạng thái chuỗi ở đơn; đọc kiểu cụ thể trong khai báo. Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 85: Khai báo `ghi_chu` kiểu `str | None`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.

**app/schemas/don_hang.py, dòng 86–87:**

```python
    ngay_dat: datetime
    ngay_cap_nhat: datetime
```

- Dòng 86: Khai báo `ngay_dat` kiểu `datetime`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 87: Khai báo `ngay_cap_nhat` kiểu `datetime`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.


**Hỏi đáp sau lớp:**

- Hỏi: `ThongTinDonHang` có tự commit database không?
  - Đáp: Không. Schema kiểm và định dạng dữ liệu; việc ghi/chốt thuộc API hoặc Services sử dụng nó.
- Hỏi: Vì sao trường cho phép None vẫn có thể bắt buộc?
  - Đáp: Kiểu cho phép null khác mặc định. Không có default thì vẫn phải gửi trường; validator còn có thể cấm null tường minh.
- Hỏi: Nếu bỏ ràng buộc Field/validator thì sao?
  - Đáp: Đầu vào vốn bị chặn có thể đi tiếp tới nghiệp vụ/DB; constraint DB không thay toàn bộ kiểm tra và thông báo đầu vào ở API.
Dòng 88–89: chỉ là khoảng trống phân tách trình bày.

### Lớp `ThongTinChiTietDonHang` — dòng 90–101

Kế thừa `BaseModel`. Định dạng dữ liệu Pydantic, không trực tiếp truy vấn hoặc tạo bảng. Constructor/model_validate nhận dữ liệu, thành công trả đối tượng Schema; lỗi kiểu/validator tạo ValidationError và ở request thường thành422.

| Dòng | Trường/thuộc tính | Kiểu/vai trò | Yêu cầu | Khai báo giá trị/ràng buộc đúng source |
| --- | --- | --- | --- | --- |
| 93 | `ma_chi_tiet_don_hang` | `int` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 94 | `ma_don_hang` | `int` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 95 | `ma_bien_the` | `int` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 97 | `ma_ban_thiet_ke` | `int \| None` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 98 | `so_luong` | `int` | Bắt buộc có giá trị đầu vào | `Field(gt=0, le=GIA_TRI_INT_TOI_DA)` |
| 99 | `don_gia` | `SoTienDonHang` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 100 | `thanh_tien` | `SoTienDonHang` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 101 | `ngay_tao` | `datetime` | Bắt buộc có giá trị đầu vào | `Không mặc định` |

Các khai báo được trích nguyên bên dưới. Với Schema, kiểu chứa None chỉ cho phép null; không tự cho bỏ trường nếu không có mặc định. Validator có thể từ chối null gửi tường minh. Với Model, nullable/server_default là SQL, không phải Field của Pydantic.

**Nơi lớp được dùng/import/kế thừa:**

- [app/schemas/don_hang.py](38_SCHEMAS_DON_HANG.md) — source dòng 104 — kế thừa ThongTinChiTietDonHang.

**app/schemas/don_hang.py, dòng 90–101:**

```python
class ThongTinChiTietDonHang(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    ma_chi_tiet_don_hang: int
    ma_don_hang: int
    ma_bien_the: int
    # Bản thiết kế được khóa sau lần đặt đầu tiên.
    ma_ban_thiet_ke: int | None
    so_luong: int = Field(gt=0, le=GIA_TRI_INT_TOI_DA)
    don_gia: SoTienDonHang
    thanh_tien: SoTienDonHang
    ngay_tao: datetime
```

- Dòng 91: Cấu hình lớp Pydantic `ConfigDict(from_attributes=True)`. extra=forbid chặn trường ngoài khai báo; from_attributes=True cho đọc từ ORM. Không làm thay ràng buộc database.
- Dòng 93: Khai báo `ma_chi_tiet_don_hang` kiểu `int`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 94: Khai báo `ma_don_hang` kiểu `int`, `không có mặc định`. Khóa số nguyên của đơn trong DB, khác chuỗi ma_don hiển thị. Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 95: Khai báo `ma_bien_the` kiểu `int`, `không có mặc định`. Mã tổ hợp sản phẩm/màu/size, dùng giá và tồn riêng. Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 97: Khai báo `ma_ban_thiet_ke` kiểu `int | None`, `không có mặc định`. Mã bản thiết kế, không phải mã một thành phần. Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 98: Khai báo `so_luong` kiểu `int`, `Field(gt=0, le=GIA_TRI_INT_TOI_DA)`. Số áo của một dòng; không phải số dòng trong giỏ. Có giá trị mặc định theo khai báo; validator vẫn có thể từ chối null khi trường được gửi.
- Dòng 99: Khai báo `don_gia` kiểu `SoTienDonHang`, `không có mặc định`. Giá một áo tại ngữ cảnh dòng, gồm phí in khi có thiết kế. Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 100: Khai báo `thanh_tien` kiểu `SoTienDonHang`, `không có mặc định`. Đơn giá nhân lượng dòng, khác tổng thanh toán cả đơn. Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 101: Khai báo `ngay_tao` kiểu `datetime`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.


**Hỏi đáp sau lớp:**

- Hỏi: `ThongTinChiTietDonHang` có tự commit database không?
  - Đáp: Không. Schema kiểm và định dạng dữ liệu; việc ghi/chốt thuộc API hoặc Services sử dụng nó.
- Hỏi: Vì sao trường cho phép None vẫn có thể bắt buộc?
  - Đáp: Kiểu cho phép null khác mặc định. Không có default thì vẫn phải gửi trường; validator còn có thể cấm null tường minh.
- Hỏi: Nếu bỏ ràng buộc Field/validator thì sao?
  - Đáp: Đầu vào vốn bị chặn có thể đi tiếp tới nghiệp vụ/DB; constraint DB không thay toàn bộ kiểm tra và thông báo đầu vào ở API.
Dòng 102–103: chỉ là khoảng trống phân tách trình bày.

### Lớp `ThongTinDongDonHang` — dòng 104–115

Kế thừa `ThongTinChiTietDonHang`. Định dạng dữ liệu Pydantic, không trực tiếp truy vấn hoặc tạo bảng. Constructor/model_validate nhận dữ liệu, thành công trả đối tượng Schema; lỗi kiểu/validator tạo ValidationError và ở request thường thành422.

| Dòng | Trường/thuộc tính | Kiểu/vai trò | Yêu cầu | Khai báo giá trị/ràng buộc đúng source |
| --- | --- | --- | --- | --- |
| 105 | `du_lieu_san_xuat` | `DuLieuSanXuat \| None` | Có mặc định/khai báo giá trị | `None` |
| 106 | `ten_san_pham` | `str \| None` | Có mặc định/khai báo giá trị | `None` |
| 107 | `ten_mau` | `str \| None` | Có mặc định/khai báo giá trị | `None` |
| 108 | `ten_kich_thuoc` | `str \| None` | Có mặc định/khai báo giá trị | `None` |

Các khai báo được trích nguyên bên dưới. Với Schema, kiểu chứa None chỉ cho phép null; không tự cho bỏ trường nếu không có mặc định. Validator có thể từ chối null gửi tường minh. Với Model, nullable/server_default là SQL, không phải Field của Pydantic.

**Nơi lớp được dùng/import/kế thừa:**

- Không tìm thấy tên được import/gọi tường minh trong Backend đã đối chiếu; vẫn có thể là khai báo phục vụ quan hệ ORM/Schema hoặc dữ liệu lịch sử. Không bịa một API mới cho lớp.

**app/schemas/don_hang.py, dòng 104–115:**

```python
class ThongTinDongDonHang(ThongTinChiTietDonHang):
    du_lieu_san_xuat: DuLieuSanXuat | None = None
    ten_san_pham: str | None = None
    ten_mau: str | None = None
    ten_kich_thuoc: str | None = None

    @field_validator("du_lieu_san_xuat", mode="before")
    @classmethod
    def doc_json_san_xuat(cls, gia_tri: str | DuLieuSanXuat | dict | None) -> DuLieuSanXuat | dict | None:
        if isinstance(gia_tri, str):
            return DuLieuSanXuat.model_validate_json(gia_tri)
        return gia_tri
```

- Dòng 105: Khai báo `du_lieu_san_xuat` kiểu `DuLieuSanXuat | None`, `None`. JSON đã bảo toàn khi đặt, giữ nội dung sản xuất để bản đã đặt không bị sửa. Có giá trị mặc định theo khai báo; validator vẫn có thể từ chối null khi trường được gửi.
- Dòng 106: Khai báo `ten_san_pham` kiểu `str | None`, `None`.  Có giá trị mặc định theo khai báo; validator vẫn có thể từ chối null khi trường được gửi.
- Dòng 107: Khai báo `ten_mau` kiểu `str | None`, `None`.  Có giá trị mặc định theo khai báo; validator vẫn có thể từ chối null khi trường được gửi.
- Dòng 108: Khai báo `ten_kich_thuoc` kiểu `str | None`, `None`.  Có giá trị mặc định theo khai báo; validator vẫn có thể từ chối null khi trường được gửi.
- Dòng 113: Kiểm điều kiện `isinstance(gia_tri, str)`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 114: Kết thúc nhánh hiện tại và trả `DuLieuSanXuat.model_validate_json(gia_tri)`. 
  - `DuLieuSanXuat.model_validate_json`: Đọc JSON và kiểm Schema; không chỉ json.loads vì còn kiểm trường/kiểu/phiên bản.
- Dòng 115: Kết thúc nhánh hiện tại và trả `gia_tri`. 


**Phương thức/validator đã được trích ở trên, phân tích riêng:**

### Hàm `ThongTinDongDonHang.doc_json_san_xuat` — dòng 110–115

**Nhiệm vụ theo source:** Hàm phụ thực hiện các bước theo phần thân bên dưới; tên `doc_json_san_xuat` không tự tạo endpoint.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Pydantic gọi qua validator/decorator trong lớp.
- **Chú thích trả về:** `DuLieuSanXuat | dict | None`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `cls` | Không chú thích | `Không có — bắt buộc khi gọi trực tiếp` | Lớp Pydantic hiện tại do @classmethod cung cấp, không phải dữ liệu HTTP. |
| `gia_tri` | `str \| DuLieuSanXuat \| dict \| None` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu do bên gọi truyền; đối chiếu bảng nơi gọi và biểu thức sử dụng bên dưới. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- Không xác định lời gọi đích nội bộ khác từ các tên import/tên gọi tường minh; lời gọi thư viện/động được đọc ngay trong khối source.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Pydantic gọi validator khi kiểm lớp.

**Model/bảng xuất hiện trực tiếp trong hàm:** Không có tên Model bảng được dùng trực tiếp. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 113 `isinstance(gia_tri, str)`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 114 trả `DuLieuSanXuat.model_validate_json(gia_tri)`; dòng 115 trả `gia_tri`

**Hỏi đáp sau lớp:**

- Hỏi: `ThongTinDongDonHang` có tự commit database không?
  - Đáp: Không. Schema kiểm và định dạng dữ liệu; việc ghi/chốt thuộc API hoặc Services sử dụng nó.
- Hỏi: Vì sao trường cho phép None vẫn có thể bắt buộc?
  - Đáp: Kiểu cho phép null khác mặc định. Không có default thì vẫn phải gửi trường; validator còn có thể cấm null tường minh.
- Hỏi: Nếu bỏ ràng buộc Field/validator thì sao?
  - Đáp: Đầu vào vốn bị chặn có thể đi tiếp tới nghiệp vụ/DB; constraint DB không thay toàn bộ kiểm tra và thông báo đầu vào ở API.
Dòng 116–117: chỉ là khoảng trống phân tách trình bày.

### Lớp `ChiTietDayDuDonHang` — dòng 118–123

Kế thừa `BaseModel`. Định dạng dữ liệu Pydantic, không trực tiếp truy vấn hoặc tạo bảng. Constructor/model_validate nhận dữ liệu, thành công trả đối tượng Schema; lỗi kiểu/validator tạo ValidationError và ở request thường thành422.

| Dòng | Trường/thuộc tính | Kiểu/vai trò | Yêu cầu | Khai báo giá trị/ràng buộc đúng source |
| --- | --- | --- | --- | --- |
| 121 | `don_hang` | `ThongTinDonHang` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 122 | `chi_tiet` | `list[ThongTinDongDonHang]` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 123 | `cac_phuong_thuc_thanh_toan` | `list[str]` | Có mặc định/khai báo giá trị | `Field(default_factory=list)` |

Các khai báo được trích nguyên bên dưới. Với Schema, kiểu chứa None chỉ cho phép null; không tự cho bỏ trường nếu không có mặc định. Validator có thể từ chối null gửi tường minh. Với Model, nullable/server_default là SQL, không phải Field của Pydantic.

**Nơi lớp được dùng/import/kế thừa:**

- [app/api/don_hang.py](18_API_DON_HANG.md) — source dòng 10 — import ChiTietDayDuDonHang.
- [app/api/don_hang.py](18_API_DON_HANG.md) — source dòng 54 — tham chiếu ChiTietDayDuDonHang.
- [app/api/don_hang.py](18_API_DON_HANG.md) — source dòng 60 — tham chiếu ChiTietDayDuDonHang.
- [app/api/don_hang.py](18_API_DON_HANG.md) — source dòng 90 — tham chiếu ChiTietDayDuDonHang.
- [app/api/don_hang.py](18_API_DON_HANG.md) — source dòng 95 — tham chiếu ChiTietDayDuDonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 26 — import ChiTietDayDuDonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 286 — tham chiếu ChiTietDayDuDonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 344 — tham chiếu ChiTietDayDuDonHang.

**app/schemas/don_hang.py, dòng 118–123:**

```python
class ChiTietDayDuDonHang(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    don_hang: ThongTinDonHang
    chi_tiet: list[ThongTinDongDonHang]
    cac_phuong_thuc_thanh_toan: list[str] = Field(default_factory=list)
```

- Dòng 119: Cấu hình lớp Pydantic `ConfigDict(from_attributes=True)`. extra=forbid chặn trường ngoài khai báo; from_attributes=True cho đọc từ ORM. Không làm thay ràng buộc database.
- Dòng 121: Khai báo `don_hang` kiểu `ThongTinDonHang`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 122: Khai báo `chi_tiet` kiểu `list[ThongTinDongDonHang]`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 123: Khai báo `cac_phuong_thuc_thanh_toan` kiểu `list[str]`, `Field(default_factory=list)`.  Có giá trị mặc định theo khai báo; validator vẫn có thể từ chối null khi trường được gửi.


**Hỏi đáp sau lớp:**

- Hỏi: `ChiTietDayDuDonHang` có tự commit database không?
  - Đáp: Không. Schema kiểm và định dạng dữ liệu; việc ghi/chốt thuộc API hoặc Services sử dụng nó.
- Hỏi: Vì sao trường cho phép None vẫn có thể bắt buộc?
  - Đáp: Kiểu cho phép null khác mặc định. Không có default thì vẫn phải gửi trường; validator còn có thể cấm null tường minh.
- Hỏi: Nếu bỏ ràng buộc Field/validator thì sao?
  - Đáp: Đầu vào vốn bị chặn có thể đi tiếp tới nghiệp vụ/DB; constraint DB không thay toàn bộ kiểm tra và thông báo đầu vào ở API.
Dòng 124–125: chỉ là khoảng trống phân tách trình bày.

### Lớp `CapNhatTrangThaiDonHang` — dòng 126–131

Kế thừa `BaseModel`. Định dạng dữ liệu Pydantic, không trực tiếp truy vấn hoặc tạo bảng. Constructor/model_validate nhận dữ liệu, thành công trả đối tượng Schema; lỗi kiểu/validator tạo ValidationError và ở request thường thành422.

Docstring: Trang thai moi do nhan vien yeu cau.

| Dòng | Trường/thuộc tính | Kiểu/vai trò | Yêu cầu | Khai báo giá trị/ràng buộc đúng source |
| --- | --- | --- | --- | --- |
| 131 | `trang_thai` | `TrangThaiDonHang` | Bắt buộc có giá trị đầu vào | `Không mặc định` |

Các khai báo được trích nguyên bên dưới. Với Schema, kiểu chứa None chỉ cho phép null; không tự cho bỏ trường nếu không có mặc định. Validator có thể từ chối null gửi tường minh. Với Model, nullable/server_default là SQL, không phải Field của Pydantic.

**Nơi lớp được dùng/import/kế thừa:**

- [app/api/don_hang.py](18_API_DON_HANG.md) — source dòng 10 — import CapNhatTrangThaiDonHang.
- [app/api/don_hang.py](18_API_DON_HANG.md) — source dòng 70 — tham chiếu CapNhatTrangThaiDonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 26 — import CapNhatTrangThaiDonHang.
- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — source dòng 203 — tham chiếu CapNhatTrangThaiDonHang.

**app/schemas/don_hang.py, dòng 126–131:**

```python
class CapNhatTrangThaiDonHang(BaseModel):
    """Trang thai moi do nhan vien yeu cau."""

    model_config = ConfigDict(extra="forbid")

    trang_thai: TrangThaiDonHang
```

- Dòng 127: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 129: Cấu hình lớp Pydantic `ConfigDict(extra='forbid')`. extra=forbid chặn trường ngoài khai báo; from_attributes=True cho đọc từ ORM. Không làm thay ràng buộc database.
- Dòng 131: Khai báo `trang_thai` kiểu `TrangThaiDonHang`, `không có mặc định`. Cờ hiện/ẩn ở danh mục hoặc trạng thái chuỗi ở đơn; đọc kiểu cụ thể trong khai báo. Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.


**Hỏi đáp sau lớp:**

- Hỏi: `CapNhatTrangThaiDonHang` có tự commit database không?
  - Đáp: Không. Schema kiểm và định dạng dữ liệu; việc ghi/chốt thuộc API hoặc Services sử dụng nó.
- Hỏi: Vì sao trường cho phép None vẫn có thể bắt buộc?
  - Đáp: Kiểu cho phép null khác mặc định. Không có default thì vẫn phải gửi trường; validator còn có thể cấm null tường minh.
- Hỏi: Nếu bỏ ràng buộc Field/validator thì sao?
  - Đáp: Đầu vào vốn bị chặn có thể đi tiếp tới nghiệp vụ/DB; constraint DB không thay toàn bộ kiểm tra và thông báo đầu vào ở API.
Dòng 132–133: chỉ là khoảng trống phân tách trình bày.

### Lớp `HuyDonHang` — dòng 134–137

Kế thừa `BaseModel`. Định dạng dữ liệu Pydantic, không trực tiếp truy vấn hoặc tạo bảng. Constructor/model_validate nhận dữ liệu, thành công trả đối tượng Schema; lỗi kiểu/validator tạo ValidationError và ở request thường thành422.

| Dòng | Trường/thuộc tính | Kiểu/vai trò | Yêu cầu | Khai báo giá trị/ràng buộc đúng source |
| --- | --- | --- | --- | --- |
| 136 | `ly_do` | `Annotated[str, Field(min_length=1, max_length=450, pattern='\\S'), AfterValidator(lambda gia_tri: kiem_tra_do_dai_nvarchar(gia_tri, 450))]` | Bắt buộc có giá trị đầu vào | `Không mặc định` |

Các khai báo được trích nguyên bên dưới. Với Schema, kiểu chứa None chỉ cho phép null; không tự cho bỏ trường nếu không có mặc định. Validator có thể từ chối null gửi tường minh. Với Model, nullable/server_default là SQL, không phải Field của Pydantic.

**Nơi lớp được dùng/import/kế thừa:**

- [app/api/don_hang.py](18_API_DON_HANG.md) — source dòng 10 — import HuyDonHang.
- [app/api/don_hang.py](18_API_DON_HANG.md) — source dòng 104 — tham chiếu HuyDonHang.
- [app/api/don_hang.py](18_API_DON_HANG.md) — source dòng 114 — tham chiếu HuyDonHang.
- [app/api/don_hang.py](18_API_DON_HANG.md) — source dòng 124 — tham chiếu HuyDonHang.
- [app/api/don_hang.py](18_API_DON_HANG.md) — source dòng 134 — tham chiếu HuyDonHang.

**app/schemas/don_hang.py, dòng 134–137:**

```python
class HuyDonHang(BaseModel):
    model_config = ConfigDict(extra="forbid")
    ly_do: Annotated[str, Field(min_length=1, max_length=450, pattern=r"\S"),
        AfterValidator(lambda gia_tri: kiem_tra_do_dai_nvarchar(gia_tri, 450))]
```

- Dòng 135: Cấu hình lớp Pydantic `ConfigDict(extra='forbid')`. extra=forbid chặn trường ngoài khai báo; from_attributes=True cho đọc từ ORM. Không làm thay ràng buộc database.
- Dòng 136: Khai báo `ly_do` kiểu `Annotated[str, Field(min_length=1, max_length=450, pattern='\\S'), AfterValidator(lambda gia_tri: kiem_tra_do_dai_nvarchar(gia_tri, 450))]`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
  - lambda nhận `gia_tri` rồi trả `kiem_tra_do_dai_nvarchar(gia_tri, 450)`; là hàm ngắn, chỉ chạy khi bên nhận gọi nó.


**Hỏi đáp sau lớp:**

- Hỏi: `HuyDonHang` có tự commit database không?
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

Đặt tình huống dữ liệu đầu vào là dict rỗng `{}` cho `TaoDonHang`. Các trường cần có theo khai báo trực tiếp: `ten_nguoi_nhan`, `so_dien_thoai_nhan`, `dia_chi_giao_hang`, `phuong_thuc_thanh_toan`. Thiếu trường bắt buộc làm validation thất bại; nếu dùng lớp này làm request thì thường HTTP422. Đây là phân tích cấu trúc, không phải kết quả chạy validate.

Khi dữ liệu đủ và hợp lệ, Pydantic trả đối tượng có thuộc tính theo bảng trường trong bài; khi đưa qua response_model thì chỉ định dạng theo Schema đã chọn, không tự INSERT vào database.

## Năm câu vấn đáp cuối file

1. Chỉ vào `kiem_tra_so_dien_thoai_nhan`: nhiệm vụ và nơi được gọi/import là gì? Nếu file không có hàm, vì sao cần nhận diện đúng điều đó?
2. Chọn một tham số/trường/biến trong đoạn source trên: dữ liệu đến từ đâu, kiểu gì, mặc định hay bắt buộc?
3. Chỉ một điều kiện/validator/constraint trong file: nó chặn điều gì, bỏ đi ảnh hưởng cụ thể thế nào? Nếu file không có, trách nhiệm đó nằm ở file nào liên quan?
4. File này có trực tiếp truy vấn/commit DB hoặc ghi file không? Chỉ đúng dòng; phân biệt khai báo Model/Schema và tác động thực tế.
5. Lần theo một lời gọi sang bài đích: đầu ra được bên gọi sử dụng ra sao, lỗi lan về đâu? Với gói trống, giải thích vì sao không có response nghiệp vụ.

## Tự kiểm trước khi bảo vệ

Đọc lại bảng tham số/thuộc tính và hỏi đáp ngay sau từng hàm/lớp. Không học thuộc tên rồi bỏ qua nhánh; cần chỉ được dòng điều kiện, return và nơi chốt giao dịch cụ thể.

Tài liệu phân tích tĩnh từ source; không xác nhận đã chạy API, xử lý ảnh, kiểm DB hoặc tình huống đồng thời. Không đọc .env hoặc đưa token/hash người thật vào bài. Chưa có bằng chứng runtime không được nói là đã kiểm thử thành công.
