# 25 — Đọc trực tiếp app/services/vung_in.py

Ngày đối chiếu: **09/12/2026** — Asia/Saigon. Source [app/services/vung_in.py](../../app/services/vung_in.py), **100 dòng**. [Lộ trình](00_LO_TRINH.md).

## Nhiệm vụ và điều cần hiểu

Kiểm tra hình học phần giao theo vùng.

- JSONmetadata phải khớp giữa hai trường và marker phan_giao_v1/pixel_anh_goc_v1/vung_in_v1; kiểm cấu hình vùng cắt theo nguồn tin cậy.
- Hình chữ nhật xoay chiếu lên4trục, giao phải dương hơn1e-6; chỉ chạm cạnh không có phần in. Đây là hình học hộp, không phân tích pixel mực/glyph.
- Thiết kế cũ đã có sản xuất nhưng thiếu quy tắc mới được giữ cách cũ. Bản không có metadata mới muốn in một phần cần mở/lưu Studio; không tự co/dời đối tượng.

Code trích nguyên văn theo từng khoảng dòng, tối đa 18 dòng mỗi khối. Một khối có thể là đoạn giữa hàm/câu lệnh nhiều dòng, không phải chương trình độc lập để copy chạy. Các đoạn lặp dùng cùng mục cú pháp; không bỏ qua nhánh có nghiệp vụ riêng. Số dòng là mốc source lúc xuất.

## Import và liên kết file

| Dòng | Import | Vai trò | Liên kết bài đích |
| --- | --- | --- | --- |
| 3 | `import json` | Import `json`. Module thư viện cung cấp các tên được dùng ở những dòng sau; xem từng lời gọi để biết tác động. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 4 | `import math` | Import `math`. math: hàm số/góc xoay/cos/sin và kiểm số hữu hạn cho hình học. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 5 | `from decimal import Decimal, InvalidOperation` | Import `Decimal, InvalidOperation`. Decimal: số thập phân để tính tiền; ROUND_HALF_UP làm tròn phần tiền giảm theo nửa lên. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 7 | `from fastapi import HTTPException` | Import `HTTPException`. FastAPI: nhận HTTP, khai báo tham số, dependency, quyền và phản hồi; từng tên được giải thích bên dưới khi xuất hiện. HTTPException: Dừng luồng bằng lỗi HTTP với status_code/detail; không tự rollback. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 9 | `from app.services.thiet_ke import dung_goc_nhin` | Lấy `dung_goc_nhin` từ module dự án `app.services.thiet_ke`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [dung_goc_nhin](23_SERVICES_THIET_KE.md) |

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

**app/services/vung_in.py, dòng 1–1:**

```python
"""Kiểm tra phần giao và vùng cắt, không sửa hình học hoặc tự commit."""
```

- Dòng 1: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.

Dòng 2–2: chỉ là khoảng trống phân tách trình bày.

**app/services/vung_in.py, dòng 3–3:**

```python
import json
```

- Dòng 3: Import `json`. Module thư viện cung cấp các tên được dùng ở những dòng sau; xem từng lời gọi để biết tác động.

**app/services/vung_in.py, dòng 4–4:**

```python
import math
```

- Dòng 4: Import `math`. math: hàm số/góc xoay/cos/sin và kiểm số hữu hạn cho hình học.

**app/services/vung_in.py, dòng 5–5:**

```python
from decimal import Decimal, InvalidOperation
```

- Dòng 5: Import `Decimal, InvalidOperation`. Decimal: số thập phân để tính tiền; ROUND_HALF_UP làm tròn phần tiền giảm theo nửa lên.

Dòng 6–6: chỉ là khoảng trống phân tách trình bày.

**app/services/vung_in.py, dòng 7–7:**

```python
from fastapi import HTTPException
```

- Dòng 7: Import `HTTPException`. FastAPI: nhận HTTP, khai báo tham số, dependency, quyền và phản hồi; từng tên được giải thích bên dưới khi xuất hiện. HTTPException: Dừng luồng bằng lỗi HTTP với status_code/detail; không tự rollback.

Dòng 8–8: chỉ là khoảng trống phân tách trình bày.

**app/services/vung_in.py, dòng 9–9:**

```python
from app.services.thiet_ke import dung_goc_nhin
```

- Dòng 9: Lấy `dung_goc_nhin` từ module dự án `app.services.thiet_ke`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

Dòng 10–11: chỉ là khoảng trống phân tách trình bày.

### Hàm `doc_vung_cat` — dòng 12–30

**Nhiệm vụ theo source:** Hàm phụ thực hiện các bước theo phần thân bên dưới; tên `doc_vung_cat` không tự tạo endpoint.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- Không ghi annotation trả về; giá trị thực tế được xác định ở từng return/yield, không đồng nghĩa luôn trả None.

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `ban_thiet_ke` | Không chú thích | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu do bên gọi truyền; đối chiếu bảng nơi gọi và biểu thức sử dụng bên dưới. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- Không xác định lời gọi đích nội bộ khác từ các tên import/tên gọi tường minh; lời gọi thư viện/động được đọc ngay trong khối source.

**Ai gọi/đăng ký tên này?**

- [app/services/tinh_gia.py](17_SERVICES_TINH_GIA.md) — import ở dòng 18; gọi ở dòng 51; tham chiếu ở dòng 51.
- [app/services/vung_in.py](25_SERVICES_VUNG_IN.md) — gọi ở dòng 74.

**Model/bảng xuất hiện trực tiếp trong hàm:** Không có tên Model bảng được dùng trực tiếp. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 27 | `422` | `'Metadata vùng cắt của bản thiết kế chưa hợp lệ'` |
| 29 | `422` | `'Hai phần metadata không cùng cấu hình vùng cắt'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/services/vung_in.py, dòng 12–29:**

```python
def doc_vung_cat(ban_thiet_ke):
    cac_meta = []
    for chu in (ban_thiet_ke.du_lieu_mat_truoc, ban_thiet_ke.du_lieu_mat_sau):
        try:
            meta = json.loads(chu)
        except (TypeError, ValueError):
            meta = None
        cac_meta.append(meta if isinstance(meta, dict) else {})
    if not any(m.get("quy_tac_vung_in") == "phan_giao_v1" for m in cac_meta):
        return None
    for meta in cac_meta:
        if (meta.get("quy_tac_vung_in") != "phan_giao_v1"
                or meta.get("he_toa_do") != "pixel_anh_goc_v1"
                or meta.get("gioi_han_hien_thi") != "vung_in_v1"
                or not isinstance(meta.get("vung_cat"), dict)):
            raise HTTPException(422, "Metadata vùng cắt của bản thiết kế chưa hợp lệ")
    if cac_meta[0]["vung_cat"] != cac_meta[1]["vung_cat"]:
        raise HTTPException(422, "Hai phần metadata không cùng cấu hình vùng cắt")
```

- Dòng 13: Tính vế phải rồi gán cho `cac_meta`: `[]`. Tạo cấu trúc dữ liệu trong bộ nhớ; chưa ghi DB. 
- Dòng 14: Duyệt `(ban_thiet_ke.du_lieu_mat_truoc, ban_thiet_ke.du_lieu_mat_sau)`; mỗi lượt gán cho `chu`, rồi chạy thân. Tách nhiều biến từ tuple/cặp không phải nhiều request; break/continue/return trong thân quyết định khi nào dừng.
- Dòng 15: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 16: Tính vế phải rồi gán cho `meta`: `json.loads(chu)`. 
- Dòng 17: Bắt `(TypeError, ValueError)`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 18: Tính vế phải rồi gán cho `meta`: `None`. 
- Dòng 19: Thực hiện `cac_meta.append(meta if isinstance(meta, dict) else {})`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - Điều kiện rút gọn: kiểm `isinstance(meta, dict)`; đúng lấy `meta`, sai lấy `{}`.
  - `cac_meta.append`: Thêm một phần tử vào danh sách; không phải INSERT vào DB nếu đó chỉ là list thường.
- Dòng 20: Kiểm điều kiện `not any((m.get('quy_tac_vung_in') == 'phan_giao_v1' for m in cac_meta))`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 21: Kết thúc nhánh hiện tại và trả `None`. 
- Dòng 22: Duyệt `cac_meta`; mỗi lượt gán cho `meta`, rồi chạy thân. Tách nhiều biến từ tuple/cặp không phải nhiều request; break/continue/return trong thân quyết định khi nào dừng.
- Dòng 23: Kiểm điều kiện `meta.get('quy_tac_vung_in') != 'phan_giao_v1' or meta.get('he_toa_do') != 'pixel_anh_goc_v1' or meta.get('gioi_han_hien_thi') != 'vung_in_v1' or (not isinstance(meta.get('vung_cat'), dict))`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 27: Ném `HTTPException(422, 'Metadata vùng cắt của bản thiết kế chưa hợp lệ')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 28: Kiểm điều kiện `cac_meta[0]['vung_cat'] != cac_meta[1]['vung_cat']`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 29: Ném `HTTPException(422, 'Hai phần metadata không cùng cấu hình vùng cắt')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.

**app/services/vung_in.py, dòng 30–30:**

```python
    return cac_meta[0]["vung_cat"]
```

- Dòng 30: Kết thúc nhánh hiện tại và trả `cac_meta[0]['vung_cat']`. 


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 20 `not any((m.get('quy_tac_vung_in') == 'phan_giao_v1' for m in cac_meta))`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 21 trả `None`; dòng 30 trả `cac_meta[0]['vung_cat']`
Dòng 31–32: chỉ là khoảng trống phân tách trình bày.

### Hàm `cac_goc_thanh_phan` — dòng 33–45

**Nhiệm vụ theo source:** Hàm phụ thực hiện các bước theo phần thân bên dưới; tên `cac_goc_thanh_phan` không tự tạo endpoint.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- Không ghi annotation trả về; giá trị thực tế được xác định ở từng return/yield, không đồng nghĩa luôn trả None.

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `thanh_phan` | Không chú thích | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu do bên gọi truyền; đối chiếu bảng nơi gọi và biểu thức sử dụng bên dưới. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- Không xác định lời gọi đích nội bộ khác từ các tên import/tên gọi tường minh; lời gọi thư viện/động được đọc ngay trong khối source.

**Ai gọi/đăng ký tên này?**

- [app/services/vung_in.py](25_SERVICES_VUNG_IN.md) — gọi ở dòng 49, 90, 99.

**Model/bảng xuất hiện trực tiếp trong hàm:** Không có tên Model bảng được dùng trực tiếp. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

**app/services/vung_in.py, dòng 33–45:**

```python
def cac_goc_thanh_phan(thanh_phan):
    try:
        x, y, rong, cao, goc = [float(getattr(thanh_phan, ten)) for ten in (
            "toa_do_x", "toa_do_y", "chieu_rong", "chieu_cao", "goc_xoay"
        )]
    except (TypeError, ValueError, OverflowError):
        return None
    if not all(math.isfinite(so) for so in (x, y, rong, cao, goc)) or rong <= 0 or cao <= 0:
        return None
    rad = math.radians(goc % 360)
    cos, sin = math.cos(rad), math.sin(rad)
    return [(x + a*cos - b*sin, y + a*sin + b*cos)
            for a, b in ((0, 0), (rong, 0), (rong, cao), (0, cao))]
```

- Dòng 34: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 35: Tính vế phải rồi gán cho `(x, y, rong, cao, goc)`: `[float(getattr(thanh_phan, ten)) for ten in ('toa_do_x', 'toa_do_y', 'chieu_rong', 'chieu_cao', 'goc_xoay')]`. 
  - Biểu thức tạo list bằng cách duyệt `('toa_do_x', 'toa_do_y', 'chieu_rong', 'chieu_cao', 'goc_xoay')` với tên `ten`. Generator cho từng phần tử khi được tiêu thụ; list/dict/set tạo tập kết quả trong bộ nhớ.
  - `getattr`: Đọc thuộc tính theo tên động, ví dụ đọc dữ liệu cũ trước khi ghép PATCH; khác dict.get.
- Dòng 38: Bắt `(TypeError, ValueError, OverflowError)`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 39: Kết thúc nhánh hiện tại và trả `None`. 
- Dòng 40: Kiểm điều kiện `not all((math.isfinite(so) for so in (x, y, rong, cao, goc))) or rong <= 0 or cao <= 0`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 41: Kết thúc nhánh hiện tại và trả `None`. 
- Dòng 42: Tính vế phải rồi gán cho `rad`: `math.radians(goc % 360)`. 
- Dòng 43: Tính vế phải rồi gán cho `(cos, sin)`: `(math.cos(rad), math.sin(rad))`. Tạo cấu trúc dữ liệu trong bộ nhớ; chưa ghi DB. 
- Dòng 44: Kết thúc nhánh hiện tại và trả `[(x + a * cos - b * sin, y + a * sin + b * cos) for a, b in ((0, 0), (rong, 0), (rong, cao), (0, cao))]`. 
  - Biểu thức tạo list bằng cách duyệt `((0, 0), (rong, 0), (rong, cao), (0, cao))` với tên `(a, b)`. Generator cho từng phần tử khi được tiêu thụ; list/dict/set tạo tập kết quả trong bộ nhớ.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 40 `not all((math.isfinite(so) for so in (x, y, rong, cao, goc))) or rong <= 0 or cao <= 0`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 39 trả `None`; dòng 41 trả `None`; dòng 44 trả `[(x + a * cos - b * sin, y + a * sin + b * cos) for a, b in ((0, 0), (rong, 0), (rong, cao), (0, cao… (xem đầy đủ trong khối source)`
Dòng 46–47: chỉ là khoảng trống phân tách trình bày.

### Hàm `co_giao_vung` — dòng 48–70

**Nhiệm vụ theo source:** Hàm phụ thực hiện các bước theo phần thân bên dưới; tên `co_giao_vung` không tự tạo endpoint.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- Không ghi annotation trả về; giá trị thực tế được xác định ở từng return/yield, không đồng nghĩa luôn trả None.

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `thanh_phan` | Không chú thích | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu do bên gọi truyền; đối chiếu bảng nơi gọi và biểu thức sử dụng bên dưới. |
| `vung` | Không chú thích | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu do bên gọi truyền; đối chiếu bảng nơi gọi và biểu thức sử dụng bên dưới. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [cac_goc_thanh_phan](25_SERVICES_VUNG_IN.md) — source dòng 33; xem thân hàm đó để theo tiếp tác động.
- [dung_goc_nhin](23_SERVICES_THIET_KE.md) — source dòng 21; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- [app/services/vung_in.py](25_SERVICES_VUNG_IN.md) — gọi ở dòng 92.

**Model/bảng xuất hiện trực tiếp trong hàm:** Không có tên Model bảng được dùng trực tiếp. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

**app/services/vung_in.py, dòng 48–65:**

```python
def co_giao_vung(thanh_phan, vung):
    cac_diem = cac_goc_thanh_phan(thanh_phan)
    if cac_diem is None or not dung_goc_nhin(thanh_phan.mat_thiet_ke, vung.vi_tri):
        return False
    try:
        x, y, rong, cao = [float(getattr(vung, ten)) for ten in (
            "toa_do_x", "toa_do_y", "chieu_rong", "chieu_cao"
        )]
    except (TypeError, ValueError, OverflowError):
        return False
    if not all(math.isfinite(so) for so in (x, y, rong, cao)) or rong <= 0 or cao <= 0:
        return False
    cac_diem_vung = [(x, y), (x+rong, y), (x+rong, y+cao), (x, y+cao)]
    rad = math.radians(float(thanh_phan.goc_xoay) % 360)
    cos, sin = math.cos(rad), math.sin(rad)
    # Chiếu hai hình lên bốn trục. Chỉ chạm cạnh/điểm không có diện tích để in.
    for truc_x, truc_y in ((1, 0), (0, 1), (cos, sin), (-sin, cos)):
        chieu_anh = [a*truc_x + b*truc_y for a, b in cac_diem]
```

- Dòng 49: Tính vế phải rồi gán cho `cac_diem`: `cac_goc_thanh_phan(thanh_phan)`. 
- Dòng 50: Kiểm điều kiện `cac_diem is None or not dung_goc_nhin(thanh_phan.mat_thiet_ke, vung.vi_tri)`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 51: Kết thúc nhánh hiện tại và trả `False`. 
- Dòng 52: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 53: Tính vế phải rồi gán cho `(x, y, rong, cao)`: `[float(getattr(vung, ten)) for ten in ('toa_do_x', 'toa_do_y', 'chieu_rong', 'chieu_cao')]`. 
  - Biểu thức tạo list bằng cách duyệt `('toa_do_x', 'toa_do_y', 'chieu_rong', 'chieu_cao')` với tên `ten`. Generator cho từng phần tử khi được tiêu thụ; list/dict/set tạo tập kết quả trong bộ nhớ.
- Dòng 56: Bắt `(TypeError, ValueError, OverflowError)`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 57: Kết thúc nhánh hiện tại và trả `False`. 
- Dòng 58: Kiểm điều kiện `not all((math.isfinite(so) for so in (x, y, rong, cao))) or rong <= 0 or cao <= 0`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 59: Kết thúc nhánh hiện tại và trả `False`. 
- Dòng 60: Tính vế phải rồi gán cho `cac_diem_vung`: `[(x, y), (x + rong, y), (x + rong, y + cao), (x, y + cao)]`. Tạo cấu trúc dữ liệu trong bộ nhớ; chưa ghi DB. 
- Dòng 61: Tính vế phải rồi gán cho `rad`: `math.radians(float(thanh_phan.goc_xoay) % 360)`. 
- Dòng 62: Tính vế phải rồi gán cho `(cos, sin)`: `(math.cos(rad), math.sin(rad))`. Tạo cấu trúc dữ liệu trong bộ nhớ; chưa ghi DB. 
- Dòng 64: Duyệt `((1, 0), (0, 1), (cos, sin), (-sin, cos))`; mỗi lượt gán cho `(truc_x, truc_y)`, rồi chạy thân. Tách nhiều biến từ tuple/cặp không phải nhiều request; break/continue/return trong thân quyết định khi nào dừng.
- Dòng 65: Tính vế phải rồi gán cho `chieu_anh`: `[a * truc_x + b * truc_y for a, b in cac_diem]`. 
  - Biểu thức tạo list bằng cách duyệt `cac_diem` với tên `(a, b)`. Generator cho từng phần tử khi được tiêu thụ; list/dict/set tạo tập kết quả trong bộ nhớ.

**app/services/vung_in.py, dòng 66–70:**

```python
        chieu_vung = [a*truc_x + b*truc_y for a, b in cac_diem_vung]
        giao = min(max(chieu_anh), max(chieu_vung)) - max(min(chieu_anh), min(chieu_vung))
        if giao <= 0.000001:
            return False
    return True
```

- Dòng 66: Tính vế phải rồi gán cho `chieu_vung`: `[a * truc_x + b * truc_y for a, b in cac_diem_vung]`. 
  - Biểu thức tạo list bằng cách duyệt `cac_diem_vung` với tên `(a, b)`. Generator cho từng phần tử khi được tiêu thụ; list/dict/set tạo tập kết quả trong bộ nhớ.
- Dòng 67: Tính vế phải rồi gán cho `giao`: `min(max(chieu_anh), max(chieu_vung)) - max(min(chieu_anh), min(chieu_vung))`. 
- Dòng 68: Kiểm điều kiện `giao <= 1e-06`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 69: Kết thúc nhánh hiện tại và trả `False`. 
- Dòng 70: Kết thúc nhánh hiện tại và trả `True`. 


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 50 `cac_diem is None or not dung_goc_nhin(thanh_phan.mat_thiet_ke, vung.vi_tri)`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 51 trả `False`; dòng 57 trả `False`; dòng 59 trả `False`; dòng 69 trả `False`; dòng 70 trả `True`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [cac_goc_thanh_phan](25_SERVICES_VUNG_IN.md), [dung_goc_nhin](23_SERVICES_THIET_KE.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 71–72: chỉ là khoảng trống phân tách trình bày.

### Hàm `kiem_tra_phan_giao` — dòng 73–100

**Nhiệm vụ theo source:** Hàm phụ thực hiện các bước theo phần thân bên dưới; tên `kiem_tra_phan_giao` không tự tạo endpoint.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- Không ghi annotation trả về; giá trị thực tế được xác định ở từng return/yield, không đồng nghĩa luôn trả None.

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `ban_thiet_ke` | Không chú thích | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu do bên gọi truyền; đối chiếu bảng nơi gọi và biểu thức sử dụng bên dưới. |
| `thanh_phan` | Không chú thích | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu do bên gọi truyền; đối chiếu bảng nơi gọi và biểu thức sử dụng bên dưới. |
| `vung` | Không chú thích | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu do bên gọi truyền; đối chiếu bảng nơi gọi và biểu thức sử dụng bên dưới. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [doc_vung_cat](25_SERVICES_VUNG_IN.md) — source dòng 12; xem thân hàm đó để theo tiếp tác động.
- [cac_goc_thanh_phan](25_SERVICES_VUNG_IN.md) — source dòng 33; xem thân hàm đó để theo tiếp tác động.
- [co_giao_vung](25_SERVICES_VUNG_IN.md) — source dòng 48; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- [app/api/thiet_ke.py](13_API_THIET_KE.md) — import ở dòng 24; gọi ở dòng 339, 409; tham chiếu ở dòng 339, 409.
- [app/services/san_xuat.py](24_SERVICES_SAN_XUAT.md) — import ở dòng 21; gọi ở dòng 104; tham chiếu ở dòng 104.
- [app/services/tinh_gia.py](17_SERVICES_TINH_GIA.md) — import ở dòng 18; gọi ở dòng 67; tham chiếu ở dòng 67.

**Model/bảng xuất hiện trực tiếp trong hàm:** Không có tên Model bảng được dùng trực tiếp. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 81 | `422` | `'Thiếu vùng cắt đúng góc của thành phần thiết kế'` |
| 89 | `409` | `f'Vùng in #{vung.ma_vung_thiet_ke} của thiết kế #{ban_thiet_ke.ma_ban_thiet_ke} đã thay đổi hoặc vùng cắt không khớp. Tải lại và lưu thiết kế trước khi đặt áo'` |
| 91 | `422` | `'Thành phần cần đủ tọa độ, kích thước dương và góc xoay hợp lệ để xác định phần in'` |
| 93 | `422` | `f'Thành phần không có phần giao với vùng in #{vung.ma_vung_thiet_ke}. Hãy chỉnh lại vị trí hoặc kích thước'` |
| 100 | `422` | `'Cần mở và lưu thiết kế trong Studio để ghi vùng cắt trước khi in một phần'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/services/vung_in.py, dòng 73–90:**

```python
def kiem_tra_phan_giao(ban_thiet_ke, thanh_phan, vung):
    cac_vung_cat = doc_vung_cat(ban_thiet_ke)
    # Không diễn giải lại dữ liệu sản xuất lịch sử chưa dùng quy tắc mới.
    if cac_vung_cat is None and ban_thiet_ke.du_lieu_san_xuat is not None:
        return
    if cac_vung_cat is not None:
        cat = cac_vung_cat.get(str(vung.ma_vung_thiet_ke))
        if not isinstance(cat, dict) or cat.get("vi_tri") != vung.vi_tri:
            raise HTTPException(422, "Thiếu vùng cắt đúng góc của thành phần thiết kế")
        try:
            dung_vung = all(Decimal(str(cat.get(ten))) == getattr(vung, ten) for ten in (
                "toa_do_x", "toa_do_y", "chieu_rong", "chieu_cao"
            ))
        except (InvalidOperation, TypeError, ValueError):
            dung_vung = False
        if not dung_vung:
            raise HTTPException(409, f"Vùng in #{vung.ma_vung_thiet_ke} của thiết kế #{ban_thiet_ke.ma_ban_thiet_ke} đã thay đổi hoặc vùng cắt không khớp. Tải lại và lưu thiết kế trước khi đặt áo")
    if cac_goc_thanh_phan(thanh_phan) is None:
```

- Dòng 74: Tính vế phải rồi gán cho `cac_vung_cat`: `doc_vung_cat(ban_thiet_ke)`. 
- Dòng 76: Kiểm điều kiện `cac_vung_cat is None and ban_thiet_ke.du_lieu_san_xuat is not None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 77: return không có giá trị: kết thúc hàm và trả None, bên gọi không nhận một response nghiệp vụ mới từ dòng này.
- Dòng 78: Kiểm điều kiện `cac_vung_cat is not None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 79: Tính vế phải rồi gán cho `cat`: `cac_vung_cat.get(str(vung.ma_vung_thiet_ke))`. 
  - `cac_vung_cat.get`: Đọc phần tử: Session.get(Model,id) tìm theo khóa chính; dict.get lấy giá trị hoặc mặc định. Đọc đúng đối tượng đứng trước .get.
- Dòng 80: Kiểm điều kiện `not isinstance(cat, dict) or cat.get('vi_tri') != vung.vi_tri`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 81: Ném `HTTPException(422, 'Thiếu vùng cắt đúng góc của thành phần thiết kế')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 82: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 83: Tính vế phải rồi gán cho `dung_vung`: `all((Decimal(str(cat.get(ten))) == getattr(vung, ten) for ten in ('toa_do_x', 'toa_do_y', 'chieu_rong', 'chieu_cao')))`. 
  - Biểu thức tạo generator bằng cách duyệt `('toa_do_x', 'toa_do_y', 'chieu_rong', 'chieu_cao')` với tên `ten`. Generator cho từng phần tử khi được tiêu thụ; list/dict/set tạo tập kết quả trong bộ nhớ.
  - `all`: Thu hết các phần tử kết quả. Danh sách rỗng hợp lệ; không đồng nghĩa404 nếu code không chủ động báo.
  - `cat.get`: Đọc phần tử: Session.get(Model,id) tìm theo khóa chính; dict.get lấy giá trị hoặc mặc định. Đọc đúng đối tượng đứng trước .get.
- Dòng 86: Bắt `(InvalidOperation, TypeError, ValueError)`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 87: Tính vế phải rồi gán cho `dung_vung`: `False`. 
- Dòng 88: Kiểm điều kiện `not dung_vung`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 89: Ném `HTTPException(409, f'Vùng in #{vung.ma_vung_thiet_ke} của thiết kế #{ban_thiet_ke.ma_ban_thiet_ke} đã thay đổi hoặc vùng cắt không khớp. Tải lại và lưu thiết kế trước khi đặt áo')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 90: Kiểm điều kiện `cac_goc_thanh_phan(thanh_phan) is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.

**app/services/vung_in.py, dòng 91–100:**

```python
        raise HTTPException(422, "Thành phần cần đủ tọa độ, kích thước dương và góc xoay hợp lệ để xác định phần in")
    if not co_giao_vung(thanh_phan, vung):
        raise HTTPException(422, f"Thành phần không có phần giao với vùng in #{vung.ma_vung_thiet_ke}. Hãy chỉnh lại vị trí hoặc kích thước")
    if cac_vung_cat is None:
        # API cũ vẫn dùng được cho hình nằm trọn vùng; in một phần cần metadata cắt.
        x, y = float(vung.toa_do_x), float(vung.toa_do_y)
        phai, duoi = x+float(vung.chieu_rong), y+float(vung.chieu_cao)
        if not all(x-0.001 <= a <= phai+0.001 and y-0.001 <= b <= duoi+0.001
                   for a, b in cac_goc_thanh_phan(thanh_phan)):
            raise HTTPException(422, "Cần mở và lưu thiết kế trong Studio để ghi vùng cắt trước khi in một phần")
```

- Dòng 91: Ném `HTTPException(422, 'Thành phần cần đủ tọa độ, kích thước dương và góc xoay hợp lệ để xác định phần in')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 92: Kiểm điều kiện `not co_giao_vung(thanh_phan, vung)`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 93: Ném `HTTPException(422, f'Thành phần không có phần giao với vùng in #{vung.ma_vung_thiet_ke}. Hãy chỉnh lại vị trí hoặc kích thước')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 94: Kiểm điều kiện `cac_vung_cat is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 96: Tính vế phải rồi gán cho `(x, y)`: `(float(vung.toa_do_x), float(vung.toa_do_y))`. Tạo cấu trúc dữ liệu trong bộ nhớ; chưa ghi DB. 
- Dòng 97: Tính vế phải rồi gán cho `(phai, duoi)`: `(x + float(vung.chieu_rong), y + float(vung.chieu_cao))`. Tạo cấu trúc dữ liệu trong bộ nhớ; chưa ghi DB. 
- Dòng 98: Kiểm điều kiện `not all((x - 0.001 <= a <= phai + 0.001 and y - 0.001 <= b <= duoi + 0.001 for a, b in cac_goc_thanh_phan(thanh_phan)))`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 100: Ném `HTTPException(422, 'Cần mở và lưu thiết kế trong Studio để ghi vùng cắt trước khi in một phần')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 76 `cac_vung_cat is None and ban_thiet_ke.du_lieu_san_xuat is not None`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 77 trả None
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [doc_vung_cat](25_SERVICES_VUNG_IN.md), [cac_goc_thanh_phan](25_SERVICES_VUNG_IN.md), [co_giao_vung](25_SERVICES_VUNG_IN.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
## Sơ đồ lần theo source

```mermaid
flowchart TD
    A[Metadata và hình học thành phần] --> B[doc_vung_cat đọc quy tắc đã lưu]
    B --> C[Đối chiếu vùng theo nguồn tin cậy]
    C --> D[co_giao_vung tính các đỉnh chữ nhật xoay]
    D --> E[Chiếu lên các trục và kiểm khoảng giao]
    E --> F{Diện tích giao hợp lệ?}
    F -- Có --> G[Giữ nguyên hình học và vùng cắt]
    F -- Không --> H[kiem_tra_phan_giao báo lỗi]
```

Sơ đồ chỉ minh họa đường liên kết; thứ tự kiểm tra/nhánh lỗi cụ thể phải đọc theo khối source. Không giả định mọi dependency chạy sau kiểm body hoặc mọi hàm đều truy cập database.

## Ví dụ đọc luồng, không thực thi

**Đầu vào/tình huống:** Một đối tượng giao một phần diện tích với vùng; bản có metadata cắt mới và cấu hình khớp.

**Kết quả theo nhánh source:** co_giao_vung có thể True; cho lưu phần giao, giữ nguyên hình học. Chỉ chạm cạnh hoặc hoàn toàn ngoài thì False/422.

**Điểm cần giải thích:** Không thay tọa độ vùng hoặc kích thước đối tượng để ép qua kiểm tra.

Các mã/giá/lượng ví dụ chỉ minh họa khi có ghi giả định, không phải dữ liệu thật vừa đọc. Không có request được gửi trong lượt viết bài.

## Năm câu vấn đáp cuối file

1. Chỉ vào `doc_vung_cat`: nhiệm vụ và nơi được gọi/import là gì? Nếu file không có hàm, vì sao cần nhận diện đúng điều đó?
2. Chọn một tham số/trường/biến trong đoạn source trên: dữ liệu đến từ đâu, kiểu gì, mặc định hay bắt buộc?
3. Chỉ một điều kiện/validator/constraint trong file: nó chặn điều gì, bỏ đi ảnh hưởng cụ thể thế nào? Nếu file không có, trách nhiệm đó nằm ở file nào liên quan?
4. File này có trực tiếp truy vấn/commit DB hoặc ghi file không? Chỉ đúng dòng; phân biệt khai báo Model/Schema và tác động thực tế.
5. Lần theo một lời gọi sang bài đích: đầu ra được bên gọi sử dụng ra sao, lỗi lan về đâu? Với gói trống, giải thích vì sao không có response nghiệp vụ.

## Tự kiểm trước khi bảo vệ

Đọc lại bảng tham số/thuộc tính và hỏi đáp ngay sau từng hàm/lớp. Không học thuộc tên rồi bỏ qua nhánh; cần chỉ được dòng điều kiện, return và nơi chốt giao dịch cụ thể.

Tài liệu phân tích tĩnh từ source; không xác nhận đã chạy API, xử lý ảnh, kiểm DB hoặc tình huống đồng thời. Không đọc .env hoặc đưa token/hash người thật vào bài. Chưa có bằng chứng runtime không được nói là đã kiểm thử thành công.
