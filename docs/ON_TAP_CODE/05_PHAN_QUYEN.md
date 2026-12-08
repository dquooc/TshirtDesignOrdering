# 05 — Đọc trực tiếp app/core/phan_quyen.py

Ngày đối chiếu: **09/12/2026** — Asia/Saigon. Source [app/core/phan_quyen.py](../../app/core/phan_quyen.py), **24 dòng**. [Lộ trình](00_LO_TRINH.md).

## Nhiệm vụ và điều cần hiểu

Depends lồng nhau và kiểm vai trò hiện tại.

- yeu_cau_vai_tro là hàm tạo dependency: nhận nhiều vai trò bằng *cac_vai_tro, giữ chúng trong phạm vi hàm rồi trả hàm kiem_tra_vai_tro, chưa gọi hàm con ở return.
- Hàm con lấy người dùng qua Depends(lay_nguoi_dung_hien_tai); vai trò so từ đối tượng database, không tin vai trò tự gửi ở Frontend hoặc chỉ đọc claim JWT.

Code trích nguyên văn theo từng khoảng dòng, tối đa 18 dòng mỗi khối. Một khối có thể là đoạn giữa hàm/câu lệnh nhiều dòng, không phải chương trình độc lập để copy chạy. Các đoạn lặp dùng cùng mục cú pháp; không bỏ qua nhánh có nghiệp vụ riêng. Số dòng là mốc source lúc xuất.

## Import và liên kết file

| Dòng | Import | Vai trò | Liên kết bài đích |
| --- | --- | --- | --- |
| 3 | `from fastapi import Depends, HTTPException, status` | Import `Depends, HTTPException, status`. FastAPI: nhận HTTP, khai báo tham số, dependency, quyền và phản hồi; từng tên được giải thích bên dưới khi xuất hiện. Depends: FastAPI gọi thành phần phụ thuộc để lấy dữ liệu/kiểm quyền, thay vì khách tự gửi đối tượng này. HTTPException: Dừng luồng bằng lỗi HTTP với status_code/detail; không tự rollback. status: Các hằng số mã HTTP, như HTTP_409_CONFLICT =409. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 5 | `from app.api.auth import lay_nguoi_dung_hien_tai` | Lấy `lay_nguoi_dung_hien_tai` từ module dự án `app.api.auth`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [lay_nguoi_dung_hien_tai](06_API_AUTH.md) |
| 6 | `from app.models import NguoiDung` | Lấy `NguoiDung` từ module dự án `app.models`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [NguoiDung](33_MODELS_NGUOI_DUNG.md) |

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

**app/core/phan_quyen.py, dòng 1–1:**

```python
"""Kiem tra vai tro hien tai cua nguoi dung trong database."""
```

- Dòng 1: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.

Dòng 2–2: chỉ là khoảng trống phân tách trình bày.

**app/core/phan_quyen.py, dòng 3–3:**

```python
from fastapi import Depends, HTTPException, status
```

- Dòng 3: Import `Depends, HTTPException, status`. FastAPI: nhận HTTP, khai báo tham số, dependency, quyền và phản hồi; từng tên được giải thích bên dưới khi xuất hiện. Depends: FastAPI gọi thành phần phụ thuộc để lấy dữ liệu/kiểm quyền, thay vì khách tự gửi đối tượng này. HTTPException: Dừng luồng bằng lỗi HTTP với status_code/detail; không tự rollback. status: Các hằng số mã HTTP, như HTTP_409_CONFLICT =409.

Dòng 4–4: chỉ là khoảng trống phân tách trình bày.

**app/core/phan_quyen.py, dòng 5–5:**

```python
from app.api.auth import lay_nguoi_dung_hien_tai
```

- Dòng 5: Lấy `lay_nguoi_dung_hien_tai` từ module dự án `app.api.auth`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/core/phan_quyen.py, dòng 6–6:**

```python
from app.models import NguoiDung
```

- Dòng 6: Lấy `NguoiDung` từ module dự án `app.models`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

Dòng 7–8: chỉ là khoảng trống phân tách trình bày.

### Hàm `yeu_cau_vai_tro` — dòng 9–24

**Nhiệm vụ theo source:** Tao dependency chi cho phep cac vai tro duoc chi dinh.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- Không ghi annotation trả về; giá trị thực tế được xác định ở từng return/yield, không đồng nghĩa luôn trả None.

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `cac_vai_tro` | `str` cho từng đối số | `*` gom đối số, không phải giá trị mặc định | Bộ các tên vai trò được endpoint cho phép; Python gom thành tuple. Không lấy từ body người dùng. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- Không xác định lời gọi đích nội bộ khác từ các tên import/tên gọi tường minh; lời gọi thư viện/động được đọc ngay trong khối source.

**Ai gọi/đăng ký tên này?**

- [app/api/admin.py](21_API_ADMIN.md) — import ở dòng 11; gọi ở dòng 28; tham chiếu ở dòng 28.
- [app/api/anh_tai_len.py](14_API_ANH_TAI_LEN.md) — import ở dòng 10; gọi ở dòng 35, 70, 81, 95; tham chiếu ở dòng 35, 70, 81, 95.
- [app/api/bien_the_san_pham.py](10_API_BIEN_THE.md) — import ở dòng 8; gọi ở dòng 25, 77, 155, 176; tham chiếu ở dòng 25, 77, 155, 176.
- [app/api/don_hang.py](18_API_DON_HANG.md) — import ở dòng 6; gọi ở dòng 27, 37, 47, 55, 72, 83, 93, 106, 116, 126, 136; tham chiếu ở dòng 27, 37, 47, 55, 72, 83, 93, 106, 116, 126, 136.
- [app/api/gio_hang.py](15_API_GIO_HANG.md) — import ở dòng 6; gọi ở dòng 23, 32, 44, 56, 71; tham chiếu ở dòng 23, 32, 44, 56, 71.
- [app/api/hinh_anh_san_pham.py](11_API_HINH_ANH_SAN_PHAM.md) — import ở dòng 11; gọi ở dòng 95, 186, 233, 274, 328; tham chiếu ở dòng 95, 186, 233, 274, 328.
- [app/api/kich_thuoc.py](08_API_KICH_THUOC.md) — import ở dòng 10; gọi ở dòng 46, 67, 119, 174; tham chiếu ở dòng 46, 67, 119, 174.
- [app/api/loai_ao.py](03_API_LOAI_AO.md) — import ở dòng 10; gọi ở dòng 46, 67, 116, 166; tham chiếu ở dòng 46, 67, 116, 166.
- [app/api/mau_sac.py](07_API_MAU_SAC.md) — import ở dòng 10; gọi ở dòng 46, 67, 112, 162; tham chiếu ở dòng 46, 67, 112, 162.
- [app/api/san_pham.py](09_API_SAN_PHAM.md) — import ở dòng 10; gọi ở dòng 84, 98, 116, 241, 275, 329; tham chiếu ở dòng 84, 98, 116, 241, 275, 329.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — import ở dòng 9; gọi ở dòng 37, 65, 86, 130, 171, 183, 229, 274, 365; tham chiếu ở dòng 37, 65, 86, 130, 171, 183, 229, 274, 365.
- [app/api/thong_ke.py](22_API_THONG_KE.md) — import ở dòng 10; gọi ở dòng 17; tham chiếu ở dòng 17.
- [app/api/vung_thiet_ke.py](12_API_VUNG_THIET_KE.md) — import ở dòng 8; gọi ở dòng 54, 102, 150; tham chiếu ở dòng 54, 102, 150.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.NguoiDung`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

**app/core/phan_quyen.py, dòng 9–24:**

```python
def yeu_cau_vai_tro(*cac_vai_tro: str):
    """Tao dependency chi cho phep cac vai tro duoc chi dinh."""

    def kiem_tra_vai_tro(
        nguoi_dung: NguoiDung = Depends(lay_nguoi_dung_hien_tai),
    ) -> NguoiDung:
        """Kiem tra quyen sau khi JWT va trang thai da duoc xac thuc."""
        # Nguoi dung duoc lay tu database, khong lay quyen tu JWT.
        if nguoi_dung.vai_tro not in cac_vai_tro:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Bạn không có quyền thực hiện chức năng này",
            )
        return nguoi_dung

    return kiem_tra_vai_tro
```

- Dòng 10: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 15: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 17: Kiểm điều kiện `nguoi_dung.vai_tro not in cac_vai_tro`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 18: Ném `HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail='Bạn không có quyền thực hiện chức năng này')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 22: Kết thúc nhánh hiện tại và trả `nguoi_dung`. 
- Dòng 24: Kết thúc nhánh hiện tại và trả `kiem_tra_vai_tro`. 


**Hỏi đáp ngay sau hàm:**

- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 24 trả `kiem_tra_vai_tro`

**Phân biệt hai thời điểm:** khi khai báo router, `yeu_cau_vai_tro` nhận tập vai trò và trả **đối tượng hàm** ở dòng 24; không thực thi lệnh `return nguoi_dung` của hàm con. Khi xử lý request, FastAPI mới giải quyết dependency và gọi `kiem_tra_vai_tro`; nhánh dòng 17 kiểm quyền và dòng 22 trả người dùng. Bỏ `return kiem_tra_vai_tro` làm bên ngoài không nhận được callable để đăng ký. Thêm dấu `()` ở dòng 24 thành gọi hàm ngay sẽ sai thời điểm và không có người dùng đã được FastAPI cung cấp.

**Hàm lồng đã xuất hiện trong code trên, không trích lại:**

### Hàm `yeu_cau_vai_tro.kiem_tra_vai_tro` — dòng 12–22

**Nhiệm vụ theo source:** Kiem tra quyen sau khi JWT va trang thai da duoc xac thuc.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- **Chú thích trả về:** `NguoiDung`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `nguoi_dung` | `NguoiDung` | `Depends(lay_nguoi_dung_hien_tai)` | FastAPI giải quyết dependency `Depends(lay_nguoi_dung_hien_tai)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [lay_nguoi_dung_hien_tai](06_API_AUTH.md) — source dòng 99; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.NguoiDung`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 18 | `403 (status.HTTP_403_FORBIDDEN)` | `'Bạn không có quyền thực hiện chức năng này'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 17 `nguoi_dung.vai_tro not in cac_vai_tro`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 22 trả `nguoi_dung`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [lay_nguoi_dung_hien_tai](06_API_AUTH.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
## Sơ đồ lần theo source

```mermaid
flowchart TD
    A[Khai báo quyền của endpoint] --> B[yeu_cau_vai_tro nhận các vai trò]
    B --> C[Trả hàm kiem_tra_vai_tro cho Depends]
    D[Request đến endpoint] --> E[lay_nguoi_dung_hien_tai kiểm JWT và đọc DB]
    C --> F[FastAPI gọi hàm con]
    E --> F
    F --> G{Vai trò hiện tại thuộc tập cho phép?}
    G -- Có --> H[Trả NguoiDung cho bên dùng]
    G -- Không --> I[HTTP 403]
```

Sơ đồ chỉ minh họa đường liên kết; thứ tự kiểm tra/nhánh lỗi cụ thể phải đọc theo khối source. Không giả định mọi dependency chạy sau kiểm body hoặc mọi hàm đều truy cập database.

## Ví dụ đọc luồng, không thực thi

**Đầu vào/tình huống:** API khai báo yeu_cau_vai_tro("quan_tri") nhưng người đã đăng nhập có vai_tro khach_hang.

**Kết quả theo nhánh source:** Hàm con ném403; không trả đối tượng người dùng cho endpoint qua dependency này.

**Điểm cần giải thích:** Nếu bỏ so vai trò thì tài khoản hợp lệ có thể đi vào thao tác dành riêng cho vai trò khác.

Các mã/giá/lượng ví dụ chỉ minh họa khi có ghi giả định, không phải dữ liệu thật vừa đọc. Không có request được gửi trong lượt viết bài.

## Năm câu vấn đáp cuối file

1. Chỉ vào `yeu_cau_vai_tro`: nhiệm vụ và nơi được gọi/import là gì? Nếu file không có hàm, vì sao cần nhận diện đúng điều đó?
2. Chọn một tham số/trường/biến trong đoạn source trên: dữ liệu đến từ đâu, kiểu gì, mặc định hay bắt buộc?
3. Chỉ một điều kiện/validator/constraint trong file: nó chặn điều gì, bỏ đi ảnh hưởng cụ thể thế nào? Nếu file không có, trách nhiệm đó nằm ở file nào liên quan?
4. File này có trực tiếp truy vấn/commit DB hoặc ghi file không? Chỉ đúng dòng; phân biệt khai báo Model/Schema và tác động thực tế.
5. Lần theo một lời gọi sang bài đích: đầu ra được bên gọi sử dụng ra sao, lỗi lan về đâu? Với gói trống, giải thích vì sao không có response nghiệp vụ.

## Tự kiểm trước khi bảo vệ

Đọc lại bảng tham số/thuộc tính và hỏi đáp ngay sau từng hàm/lớp. Không học thuộc tên rồi bỏ qua nhánh; cần chỉ được dòng điều kiện, return và nơi chốt giao dịch cụ thể.

Tài liệu phân tích tĩnh từ source; không xác nhận đã chạy API, xử lý ảnh, kiểm DB hoặc tình huống đồng thời. Không đọc .env hoặc đưa token/hash người thật vào bài. Chưa có bằng chứng runtime không được nói là đã kiểm thử thành công.
