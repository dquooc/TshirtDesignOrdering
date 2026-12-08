# 48 — Đọc trực tiếp app/schemas/thong_ke.py

Ngày đối chiếu: **09/12/2026** — Asia/Saigon. Source [app/schemas/thong_ke.py](../../app/schemas/thong_ke.py), **60 dòng**. [Lộ trình](00_LO_TRINH.md).

## Nhiệm vụ và điều cần hiểu

Từng Schema, trường, kiểu, validator và nơi sử dụng.

- Đọc từng kiểu dùng lại, từng lớp và validator. Request Schema quyết định nhận trường nào; response Schema quyết định xuất trường nào; không phải tất cả Schema đều chặn extra nếu không khai báo cấu hình đó.
- Field ge/gt/le là lớn hơn hoặc bằng/lớn hơn/nhỏ hơn hoặc bằng; min_length/max_length là độ dài; max_digits/decimal_places là độ chính xác thập phân. Không có ràng buộc nào thì không tự khẳng định đã kiểm.
- Literal giới hạn giá trị chuỗi/số theo khai báo; Annotated gắn Field/AfterValidator vào kiểu. Schema không tự kiểm tồn tại sản phẩm/chủ sở hữu/giá DB; việc đó ở API/Services.

Code trích nguyên văn theo từng khoảng dòng, tối đa 18 dòng mỗi khối. Một khối có thể là đoạn giữa hàm/câu lệnh nhiều dòng, không phải chương trình độc lập để copy chạy. Các đoạn lặp dùng cùng mục cú pháp; không bỏ qua nhánh có nghiệp vụ riêng. Số dòng là mốc source lúc xuất.

## Import và liên kết file

| Dòng | Import | Vai trò | Liên kết bài đích |
| --- | --- | --- | --- |
| 1 | `from decimal import Decimal` | Import `Decimal`. Decimal: số thập phân để tính tiền; ROUND_HALF_UP làm tròn phần tiền giảm theo nửa lên. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 2 | `from pydantic import BaseModel` | Import `BaseModel`. Pydantic: khai báo/kiểm dữ liệu; BaseModel, Field, ConfigDict và validator không phải bảng database. BaseModel: Lớp nền Pydantic; mô tả dữ liệu/validate, không phải Model SQLAlchemy. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |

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

**app/schemas/thong_ke.py, dòng 1–1:**

```python
from decimal import Decimal
```

- Dòng 1: Import `Decimal`. Decimal: số thập phân để tính tiền; ROUND_HALF_UP làm tròn phần tiền giảm theo nửa lên.

**app/schemas/thong_ke.py, dòng 2–2:**

```python
from pydantic import BaseModel
```

- Dòng 2: Import `BaseModel`. Pydantic: khai báo/kiểm dữ liệu; BaseModel, Field, ConfigDict và validator không phải bảng database. BaseModel: Lớp nền Pydantic; mô tả dữ liệu/validate, không phải Model SQLAlchemy.

Dòng 3–4: chỉ là khoảng trống phân tách trình bày.

### Lớp `SoDonTheoTrangThai` — dòng 5–7

Kế thừa `BaseModel`. Định dạng dữ liệu Pydantic, không trực tiếp truy vấn hoặc tạo bảng. Constructor/model_validate nhận dữ liệu, thành công trả đối tượng Schema; lỗi kiểu/validator tạo ValidationError và ở request thường thành422.

| Dòng | Trường/thuộc tính | Kiểu/vai trò | Yêu cầu | Khai báo giá trị/ràng buộc đúng source |
| --- | --- | --- | --- | --- |
| 6 | `trang_thai` | `str` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 7 | `so_don` | `int` | Bắt buộc có giá trị đầu vào | `Không mặc định` |

Các khai báo được trích nguyên bên dưới. Với Schema, kiểu chứa None chỉ cho phép null; không tự cho bỏ trường nếu không có mặc định. Validator có thể từ chối null gửi tường minh. Với Model, nullable/server_default là SQL, không phải Field của Pydantic.

**Nơi lớp được dùng/import/kế thừa:**

- Không tìm thấy tên được import/gọi tường minh trong Backend đã đối chiếu; vẫn có thể là khai báo phục vụ quan hệ ORM/Schema hoặc dữ liệu lịch sử. Không bịa một API mới cho lớp.

**app/schemas/thong_ke.py, dòng 5–7:**

```python
class SoDonTheoTrangThai(BaseModel):
    trang_thai: str
    so_don: int
```

- Dòng 6: Khai báo `trang_thai` kiểu `str`, `không có mặc định`. Cờ hiện/ẩn ở danh mục hoặc trạng thái chuỗi ở đơn; đọc kiểu cụ thể trong khai báo. Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 7: Khai báo `so_don` kiểu `int`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.


**Hỏi đáp sau lớp:**

- Hỏi: `SoDonTheoTrangThai` có tự commit database không?
  - Đáp: Không. Schema kiểm và định dạng dữ liệu; việc ghi/chốt thuộc API hoặc Services sử dụng nó.
- Hỏi: Vì sao trường cho phép None vẫn có thể bắt buộc?
  - Đáp: Kiểu cho phép null khác mặc định. Không có default thì vẫn phải gửi trường; validator còn có thể cấm null tường minh.
- Hỏi: Nếu bỏ ràng buộc Field/validator thì sao?
  - Đáp: Đầu vào vốn bị chặn có thể đi tiếp tới nghiệp vụ/DB; constraint DB không thay toàn bộ kiểm tra và thông báo đầu vào ở API.
Dòng 8–9: chỉ là khoảng trống phân tách trình bày.

### Lớp `SanPhamBanChay` — dòng 10–14

Kế thừa `BaseModel`. Định dạng dữ liệu Pydantic, không trực tiếp truy vấn hoặc tạo bảng. Constructor/model_validate nhận dữ liệu, thành công trả đối tượng Schema; lỗi kiểu/validator tạo ValidationError và ở request thường thành422.

| Dòng | Trường/thuộc tính | Kiểu/vai trò | Yêu cầu | Khai báo giá trị/ràng buộc đúng source |
| --- | --- | --- | --- | --- |
| 11 | `ma_san_pham` | `int` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 12 | `ten_san_pham` | `str` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 13 | `so_luong_da_ban` | `int` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 14 | `gia_tri_dong_hang` | `Decimal` | Bắt buộc có giá trị đầu vào | `Không mặc định` |

Các khai báo được trích nguyên bên dưới. Với Schema, kiểu chứa None chỉ cho phép null; không tự cho bỏ trường nếu không có mặc định. Validator có thể từ chối null gửi tường minh. Với Model, nullable/server_default là SQL, không phải Field của Pydantic.

**Nơi lớp được dùng/import/kế thừa:**

- Không tìm thấy tên được import/gọi tường minh trong Backend đã đối chiếu; vẫn có thể là khai báo phục vụ quan hệ ORM/Schema hoặc dữ liệu lịch sử. Không bịa một API mới cho lớp.

**app/schemas/thong_ke.py, dòng 10–14:**

```python
class SanPhamBanChay(BaseModel):
    ma_san_pham: int
    ten_san_pham: str
    so_luong_da_ban: int
    gia_tri_dong_hang: Decimal
```

- Dòng 11: Khai báo `ma_san_pham` kiểu `int`, `không có mặc định`. Mã sản phẩm cụ thể; khác MaLoaiAo và MaBienThe. Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 12: Khai báo `ten_san_pham` kiểu `str`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 13: Khai báo `so_luong_da_ban` kiểu `int`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 14: Khai báo `gia_tri_dong_hang` kiểu `Decimal`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.


**Hỏi đáp sau lớp:**

- Hỏi: `SanPhamBanChay` có tự commit database không?
  - Đáp: Không. Schema kiểm và định dạng dữ liệu; việc ghi/chốt thuộc API hoặc Services sử dụng nó.
- Hỏi: Vì sao trường cho phép None vẫn có thể bắt buộc?
  - Đáp: Kiểu cho phép null khác mặc định. Không có default thì vẫn phải gửi trường; validator còn có thể cấm null tường minh.
- Hỏi: Nếu bỏ ràng buộc Field/validator thì sao?
  - Đáp: Đầu vào vốn bị chặn có thể đi tiếp tới nghiệp vụ/DB; constraint DB không thay toàn bộ kiểm tra và thông báo đầu vào ở API.
Dòng 15–16: chỉ là khoảng trống phân tách trình bày.

### Lớp `ThongKeTongQuan` — dòng 17–23

Kế thừa `BaseModel`. Định dạng dữ liệu Pydantic, không trực tiếp truy vấn hoặc tạo bảng. Constructor/model_validate nhận dữ liệu, thành công trả đối tượng Schema; lỗi kiểu/validator tạo ValidationError và ở request thường thành422.

| Dòng | Trường/thuộc tính | Kiểu/vai trò | Yêu cầu | Khai báo giá trị/ràng buộc đúng source |
| --- | --- | --- | --- | --- |
| 18 | `tong_so_don` | `int` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 19 | `don_theo_trang_thai` | `list[SoDonTheoTrangThai]` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 20 | `tong_so_khach_hang` | `int` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 21 | `tong_so_luong_da_ban` | `int` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 22 | `top_5_san_pham` | `list[SanPhamBanChay]` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 23 | `co_so_thong_ke` | `str` | Bắt buộc có giá trị đầu vào | `Không mặc định` |

Các khai báo được trích nguyên bên dưới. Với Schema, kiểu chứa None chỉ cho phép null; không tự cho bỏ trường nếu không có mặc định. Validator có thể từ chối null gửi tường minh. Với Model, nullable/server_default là SQL, không phải Field của Pydantic.

**Nơi lớp được dùng/import/kế thừa:**

- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 14 — import ThongKeTongQuan.
- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 31 — tham chiếu ThongKeTongQuan.

**app/schemas/thong_ke.py, dòng 17–23:**

```python
class ThongKeTongQuan(BaseModel):
    tong_so_don: int
    don_theo_trang_thai: list[SoDonTheoTrangThai]
    tong_so_khach_hang: int
    tong_so_luong_da_ban: int
    top_5_san_pham: list[SanPhamBanChay]
    co_so_thong_ke: str
```

- Dòng 18: Khai báo `tong_so_don` kiểu `int`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 19: Khai báo `don_theo_trang_thai` kiểu `list[SoDonTheoTrangThai]`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 20: Khai báo `tong_so_khach_hang` kiểu `int`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 21: Khai báo `tong_so_luong_da_ban` kiểu `int`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 22: Khai báo `top_5_san_pham` kiểu `list[SanPhamBanChay]`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 23: Khai báo `co_so_thong_ke` kiểu `str`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.


**Hỏi đáp sau lớp:**

- Hỏi: `ThongKeTongQuan` có tự commit database không?
  - Đáp: Không. Schema kiểm và định dạng dữ liệu; việc ghi/chốt thuộc API hoặc Services sử dụng nó.
- Hỏi: Vì sao trường cho phép None vẫn có thể bắt buộc?
  - Đáp: Kiểu cho phép null khác mặc định. Không có default thì vẫn phải gửi trường; validator còn có thể cấm null tường minh.
- Hỏi: Nếu bỏ ràng buộc Field/validator thì sao?
  - Đáp: Đầu vào vốn bị chặn có thể đi tiếp tới nghiệp vụ/DB; constraint DB không thay toàn bộ kiểm tra và thông báo đầu vào ở API.
Dòng 24–25: chỉ là khoảng trống phân tách trình bày.

### Lớp `GiaTriTheoKy` — dòng 26–31

Kế thừa `BaseModel`. Định dạng dữ liệu Pydantic, không trực tiếp truy vấn hoặc tạo bảng. Constructor/model_validate nhận dữ liệu, thành công trả đối tượng Schema; lỗi kiểu/validator tạo ValidationError và ở request thường thành422.

| Dòng | Trường/thuộc tính | Kiểu/vai trò | Yêu cầu | Khai báo giá trị/ràng buộc đúng source |
| --- | --- | --- | --- | --- |
| 27 | `nam` | `int` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 28 | `thang` | `int \| None` | Có mặc định/khai báo giá trị | `None` |
| 29 | `ngay` | `int \| None` | Có mặc định/khai báo giá trị | `None` |
| 30 | `so_don` | `int` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 31 | `gia_tri_don_da_giao` | `Decimal` | Bắt buộc có giá trị đầu vào | `Không mặc định` |

Các khai báo được trích nguyên bên dưới. Với Schema, kiểu chứa None chỉ cho phép null; không tự cho bỏ trường nếu không có mặc định. Validator có thể từ chối null gửi tường minh. Với Model, nullable/server_default là SQL, không phải Field của Pydantic.

**Nơi lớp được dùng/import/kế thừa:**

- Không tìm thấy tên được import/gọi tường minh trong Backend đã đối chiếu; vẫn có thể là khai báo phục vụ quan hệ ORM/Schema hoặc dữ liệu lịch sử. Không bịa một API mới cho lớp.

**app/schemas/thong_ke.py, dòng 26–31:**

```python
class GiaTriTheoKy(BaseModel):
    nam: int
    thang: int | None = None
    ngay: int | None = None
    so_don: int
    gia_tri_don_da_giao: Decimal
```

- Dòng 27: Khai báo `nam` kiểu `int`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 28: Khai báo `thang` kiểu `int | None`, `None`.  Có giá trị mặc định theo khai báo; validator vẫn có thể từ chối null khi trường được gửi.
- Dòng 29: Khai báo `ngay` kiểu `int | None`, `None`.  Có giá trị mặc định theo khai báo; validator vẫn có thể từ chối null khi trường được gửi.
- Dòng 30: Khai báo `so_don` kiểu `int`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 31: Khai báo `gia_tri_don_da_giao` kiểu `Decimal`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.


**Hỏi đáp sau lớp:**

- Hỏi: `GiaTriTheoKy` có tự commit database không?
  - Đáp: Không. Schema kiểm và định dạng dữ liệu; việc ghi/chốt thuộc API hoặc Services sử dụng nó.
- Hỏi: Vì sao trường cho phép None vẫn có thể bắt buộc?
  - Đáp: Kiểu cho phép null khác mặc định. Không có default thì vẫn phải gửi trường; validator còn có thể cấm null tường minh.
- Hỏi: Nếu bỏ ràng buộc Field/validator thì sao?
  - Đáp: Đầu vào vốn bị chặn có thể đi tiếp tới nghiệp vụ/DB; constraint DB không thay toàn bộ kiểm tra và thông báo đầu vào ở API.
Dòng 32–33: chỉ là khoảng trống phân tách trình bày.

### Lớp `ThongKeGiaTriDon` — dòng 34–38

Kế thừa `BaseModel`. Định dạng dữ liệu Pydantic, không trực tiếp truy vấn hoặc tạo bảng. Constructor/model_validate nhận dữ liệu, thành công trả đối tượng Schema; lỗi kiểu/validator tạo ValidationError và ở request thường thành422.

| Dòng | Trường/thuộc tính | Kiểu/vai trò | Yêu cầu | Khai báo giá trị/ràng buộc đúng source |
| --- | --- | --- | --- | --- |
| 35 | `co_so_thong_ke` | `str` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 36 | `xac_nhan_thanh_toan_da_trien_khai` | `bool` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 37 | `ghi_chu` | `str` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 38 | `cac_ky` | `list[GiaTriTheoKy]` | Bắt buộc có giá trị đầu vào | `Không mặc định` |

Các khai báo được trích nguyên bên dưới. Với Schema, kiểu chứa None chỉ cho phép null; không tự cho bỏ trường nếu không có mặc định. Validator có thể từ chối null gửi tường minh. Với Model, nullable/server_default là SQL, không phải Field của Pydantic.

**Nơi lớp được dùng/import/kế thừa:**

- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 14 — import ThongKeGiaTriDon.
- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 67 — tham chiếu ThongKeGiaTriDon.

**app/schemas/thong_ke.py, dòng 34–38:**

```python
class ThongKeGiaTriDon(BaseModel):
    co_so_thong_ke: str
    xac_nhan_thanh_toan_da_trien_khai: bool
    ghi_chu: str
    cac_ky: list[GiaTriTheoKy]
```

- Dòng 35: Khai báo `co_so_thong_ke` kiểu `str`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 36: Khai báo `xac_nhan_thanh_toan_da_trien_khai` kiểu `bool`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 37: Khai báo `ghi_chu` kiểu `str`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 38: Khai báo `cac_ky` kiểu `list[GiaTriTheoKy]`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.


**Hỏi đáp sau lớp:**

- Hỏi: `ThongKeGiaTriDon` có tự commit database không?
  - Đáp: Không. Schema kiểm và định dạng dữ liệu; việc ghi/chốt thuộc API hoặc Services sử dụng nó.
- Hỏi: Vì sao trường cho phép None vẫn có thể bắt buộc?
  - Đáp: Kiểu cho phép null khác mặc định. Không có default thì vẫn phải gửi trường; validator còn có thể cấm null tường minh.
- Hỏi: Nếu bỏ ràng buộc Field/validator thì sao?
  - Đáp: Đầu vào vốn bị chặn có thể đi tiếp tới nghiệp vụ/DB; constraint DB không thay toàn bộ kiểm tra và thông báo đầu vào ở API.
Dòng 39–40: chỉ là khoảng trống phân tách trình bày.

### Lớp `TonKhoSanPham` — dòng 41–44

Kế thừa `BaseModel`. Định dạng dữ liệu Pydantic, không trực tiếp truy vấn hoặc tạo bảng. Constructor/model_validate nhận dữ liệu, thành công trả đối tượng Schema; lỗi kiểu/validator tạo ValidationError và ở request thường thành422.

| Dòng | Trường/thuộc tính | Kiểu/vai trò | Yêu cầu | Khai báo giá trị/ràng buộc đúng source |
| --- | --- | --- | --- | --- |
| 42 | `ma_san_pham` | `int` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 43 | `ten_san_pham` | `str` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 44 | `so_luong_ton` | `int` | Bắt buộc có giá trị đầu vào | `Không mặc định` |

Các khai báo được trích nguyên bên dưới. Với Schema, kiểu chứa None chỉ cho phép null; không tự cho bỏ trường nếu không có mặc định. Validator có thể từ chối null gửi tường minh. Với Model, nullable/server_default là SQL, không phải Field của Pydantic.

**Nơi lớp được dùng/import/kế thừa:**

- [app/schemas/thong_ke.py](48_SCHEMAS_THONG_KE.md) — source dòng 47 — kế thừa TonKhoSanPham.

**app/schemas/thong_ke.py, dòng 41–44:**

```python
class TonKhoSanPham(BaseModel):
    ma_san_pham: int
    ten_san_pham: str
    so_luong_ton: int
```

- Dòng 42: Khai báo `ma_san_pham` kiểu `int`, `không có mặc định`. Mã sản phẩm cụ thể; khác MaLoaiAo và MaBienThe. Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 43: Khai báo `ten_san_pham` kiểu `str`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 44: Khai báo `so_luong_ton` kiểu `int`, `không có mặc định`. Lượng áo hiện còn ở biến thể. Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.


**Hỏi đáp sau lớp:**

- Hỏi: `TonKhoSanPham` có tự commit database không?
  - Đáp: Không. Schema kiểm và định dạng dữ liệu; việc ghi/chốt thuộc API hoặc Services sử dụng nó.
- Hỏi: Vì sao trường cho phép None vẫn có thể bắt buộc?
  - Đáp: Kiểu cho phép null khác mặc định. Không có default thì vẫn phải gửi trường; validator còn có thể cấm null tường minh.
- Hỏi: Nếu bỏ ràng buộc Field/validator thì sao?
  - Đáp: Đầu vào vốn bị chặn có thể đi tiếp tới nghiệp vụ/DB; constraint DB không thay toàn bộ kiểm tra và thông báo đầu vào ở API.
Dòng 45–46: chỉ là khoảng trống phân tách trình bày.

### Lớp `TonKhoBienThe` — dòng 47–52

Kế thừa `TonKhoSanPham`. Định dạng dữ liệu Pydantic, không trực tiếp truy vấn hoặc tạo bảng. Constructor/model_validate nhận dữ liệu, thành công trả đối tượng Schema; lỗi kiểu/validator tạo ValidationError và ở request thường thành422.

| Dòng | Trường/thuộc tính | Kiểu/vai trò | Yêu cầu | Khai báo giá trị/ràng buộc đúng source |
| --- | --- | --- | --- | --- |
| 48 | `ma_bien_the` | `int` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 49 | `ma_sku` | `str` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 50 | `ma_mau` | `int` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 51 | `ma_kich_thuoc` | `int` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 52 | `trang_thai` | `bool` | Bắt buộc có giá trị đầu vào | `Không mặc định` |

Các khai báo được trích nguyên bên dưới. Với Schema, kiểu chứa None chỉ cho phép null; không tự cho bỏ trường nếu không có mặc định. Validator có thể từ chối null gửi tường minh. Với Model, nullable/server_default là SQL, không phải Field của Pydantic.

**Nơi lớp được dùng/import/kế thừa:**

- Không tìm thấy tên được import/gọi tường minh trong Backend đã đối chiếu; vẫn có thể là khai báo phục vụ quan hệ ORM/Schema hoặc dữ liệu lịch sử. Không bịa một API mới cho lớp.

**app/schemas/thong_ke.py, dòng 47–52:**

```python
class TonKhoBienThe(TonKhoSanPham):
    ma_bien_the: int
    ma_sku: str
    ma_mau: int
    ma_kich_thuoc: int
    trang_thai: bool
```

- Dòng 48: Khai báo `ma_bien_the` kiểu `int`, `không có mặc định`. Mã tổ hợp sản phẩm/màu/size, dùng giá và tồn riêng. Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 49: Khai báo `ma_sku` kiểu `str`, `không có mặc định`. Mã nhận diện biến thể; unique riêng ngoài tổ hợp màu/size. Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 50: Khai báo `ma_mau` kiểu `int`, `không có mặc định`. Khóa màu trong danh mục, không phải mã HEX trực tiếp. Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 51: Khai báo `ma_kich_thuoc` kiểu `int`, `không có mặc định`. Khóa size trong danh mục. Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 52: Khai báo `trang_thai` kiểu `bool`, `không có mặc định`. Cờ hiện/ẩn ở danh mục hoặc trạng thái chuỗi ở đơn; đọc kiểu cụ thể trong khai báo. Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.


**Hỏi đáp sau lớp:**

- Hỏi: `TonKhoBienThe` có tự commit database không?
  - Đáp: Không. Schema kiểm và định dạng dữ liệu; việc ghi/chốt thuộc API hoặc Services sử dụng nó.
- Hỏi: Vì sao trường cho phép None vẫn có thể bắt buộc?
  - Đáp: Kiểu cho phép null khác mặc định. Không có default thì vẫn phải gửi trường; validator còn có thể cấm null tường minh.
- Hỏi: Nếu bỏ ràng buộc Field/validator thì sao?
  - Đáp: Đầu vào vốn bị chặn có thể đi tiếp tới nghiệp vụ/DB; constraint DB không thay toàn bộ kiểm tra và thông báo đầu vào ở API.
Dòng 53–54: chỉ là khoảng trống phân tách trình bày.

### Lớp `ThongKeTonKho` — dòng 55–60

Kế thừa `BaseModel`. Định dạng dữ liệu Pydantic, không trực tiếp truy vấn hoặc tạo bảng. Constructor/model_validate nhận dữ liệu, thành công trả đối tượng Schema; lỗi kiểu/validator tạo ValidationError và ở request thường thành422.

| Dòng | Trường/thuộc tính | Kiểu/vai trò | Yêu cầu | Khai báo giá trị/ràng buộc đúng source |
| --- | --- | --- | --- | --- |
| 56 | `theo_san_pham` | `list[TonKhoSanPham]` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 57 | `cac_bien_the` | `list[TonKhoBienThe]` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 58 | `sap_het_hang` | `list[TonKhoBienThe]` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 59 | `het_hang` | `list[TonKhoBienThe]` | Bắt buộc có giá trị đầu vào | `Không mặc định` |
| 60 | `ghi_chu` | `str` | Bắt buộc có giá trị đầu vào | `Không mặc định` |

Các khai báo được trích nguyên bên dưới. Với Schema, kiểu chứa None chỉ cho phép null; không tự cho bỏ trường nếu không có mặc định. Validator có thể từ chối null gửi tường minh. Với Model, nullable/server_default là SQL, không phải Field của Pydantic.

**Nơi lớp được dùng/import/kế thừa:**

- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 14 — import ThongKeTonKho.
- [app/api/thong_ke.py](22_API_THONG_KE.md) — source dòng 91 — tham chiếu ThongKeTonKho.

**app/schemas/thong_ke.py, dòng 55–60:**

```python
class ThongKeTonKho(BaseModel):
    theo_san_pham: list[TonKhoSanPham]
    cac_bien_the: list[TonKhoBienThe]
    sap_het_hang: list[TonKhoBienThe]
    het_hang: list[TonKhoBienThe]
    ghi_chu: str
```

- Dòng 56: Khai báo `theo_san_pham` kiểu `list[TonKhoSanPham]`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 57: Khai báo `cac_bien_the` kiểu `list[TonKhoBienThe]`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 58: Khai báo `sap_het_hang` kiểu `list[TonKhoBienThe]`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 59: Khai báo `het_hang` kiểu `list[TonKhoBienThe]`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.
- Dòng 60: Khai báo `ghi_chu` kiểu `str`, `không có mặc định`.  Không có default/default_factory thì trường vẫn bắt buộc ngay cả khi kiểu cho phép None; cho phép null khác với cho phép bỏ trường.


**Hỏi đáp sau lớp:**

- Hỏi: `ThongKeTonKho` có tự commit database không?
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

Đặt tình huống dữ liệu đầu vào là dict rỗng `{}` cho `SoDonTheoTrangThai`. Các trường cần có theo khai báo trực tiếp: `trang_thai`, `so_don`. Thiếu trường bắt buộc làm validation thất bại; nếu dùng lớp này làm request thì thường HTTP422. Đây là phân tích cấu trúc, không phải kết quả chạy validate.

Khi dữ liệu đủ và hợp lệ, Pydantic trả đối tượng có thuộc tính theo bảng trường trong bài; khi đưa qua response_model thì chỉ định dạng theo Schema đã chọn, không tự INSERT vào database.

## Năm câu vấn đáp cuối file

1. Chỉ vào `SoDonTheoTrangThai`: nhiệm vụ và nơi được gọi/import là gì? Nếu file không có hàm, vì sao cần nhận diện đúng điều đó?
2. Chọn một tham số/trường/biến trong đoạn source trên: dữ liệu đến từ đâu, kiểu gì, mặc định hay bắt buộc?
3. Chỉ một điều kiện/validator/constraint trong file: nó chặn điều gì, bỏ đi ảnh hưởng cụ thể thế nào? Nếu file không có, trách nhiệm đó nằm ở file nào liên quan?
4. File này có trực tiếp truy vấn/commit DB hoặc ghi file không? Chỉ đúng dòng; phân biệt khai báo Model/Schema và tác động thực tế.
5. Lần theo một lời gọi sang bài đích: đầu ra được bên gọi sử dụng ra sao, lỗi lan về đâu? Với gói trống, giải thích vì sao không có response nghiệp vụ.

## Tự kiểm trước khi bảo vệ

Đọc lại bảng tham số/thuộc tính và hỏi đáp ngay sau từng hàm/lớp. Không học thuộc tên rồi bỏ qua nhánh; cần chỉ được dòng điều kiện, return và nơi chốt giao dịch cụ thể.

Tài liệu phân tích tĩnh từ source; không xác nhận đã chạy API, xử lý ảnh, kiểm DB hoặc tình huống đồng thời. Không đọc .env hoặc đưa token/hash người thật vào bài. Chưa có bằng chứng runtime không được nói là đã kiểm thử thành công.
