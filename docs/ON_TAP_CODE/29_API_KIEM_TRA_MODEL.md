# 29 — Đọc trực tiếp app/api/kiem_tra_model.py

Ngày đối chiếu: **09/12/2026** — Asia/Saigon. Source [app/api/kiem_tra_model.py](../../app/api/kiem_tra_model.py), **36 dòng**. [Lộ trình](00_LO_TRINH.md).

## Nhiệm vụ và điều cần hiểu

Endpoint chẩn đoán đang đăng ký và phạm vi truy cập.

- GET /test/nguoi-dung đang đăng ký công khai trong main.py, đọc tối đa5người dùng và chọn trường không mật khẩu. Đây là chức năng chẩn đoán, không giả là API Admin đã kiểm JWT.
- Không có response_model riêng, trả list dict. Lỗi detail hiện ghép ngoại lệ DB; chỉ ghi nhận hiện trạng, không sửa source trong bài học.

Code trích nguyên văn theo từng khoảng dòng, tối đa 18 dòng mỗi khối. Một khối có thể là đoạn giữa hàm/câu lệnh nhiều dòng, không phải chương trình độc lập để copy chạy. Các đoạn lặp dùng cùng mục cú pháp; không bỏ qua nhánh có nghiệp vụ riêng. Số dòng là mốc source lúc xuất.

## Import và liên kết file

| Dòng | Import | Vai trò | Liên kết bài đích |
| --- | --- | --- | --- |
| 1 | `from fastapi import APIRouter, Depends, HTTPException, status` | Import `APIRouter, Depends, HTTPException, status`. FastAPI: nhận HTTP, khai báo tham số, dependency, quyền và phản hồi; từng tên được giải thích bên dưới khi xuất hiện. APIRouter: Nhóm đường dẫn API; prefix ghép với đường dẫn của decorator. Depends: FastAPI gọi thành phần phụ thuộc để lấy dữ liệu/kiểm quyền, thay vì khách tự gửi đối tượng này. HTTPException: Dừng luồng bằng lỗi HTTP với status_code/detail; không tự rollback. status: Các hằng số mã HTTP, như HTTP_409_CONFLICT =409. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 2 | `from sqlalchemy import select` | Import `select`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. select: Tạo truy vấn đọc; where/join/order_by bổ sung điều kiện. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 3 | `from sqlalchemy.exc import SQLAlchemyError` | Import `SQLAlchemyError`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. SQLAlchemyError: Lớp lỗi chung của SQLAlchemy; xử lý503 theo code, không phải mọi lỗi Python. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 4 | `from sqlalchemy.orm import Session` | Import `Session`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. Session: Phiên SQLAlchemy được truyền xuyên luồng; đóng sau request, không mở phiên khác cho từng bước. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 6 | `from app.db.database import lay_phien_csdl` | Lấy `lay_phien_csdl` từ module dự án `app.db.database`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [lay_phien_csdl](02_DATABASE.md) |
| 7 | `from app.models import NguoiDung` | Lấy `NguoiDung` từ module dự án `app.models`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [NguoiDung](33_MODELS_NGUOI_DUNG.md) |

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

**app/api/kiem_tra_model.py, dòng 1–1:**

```python
from fastapi import APIRouter, Depends, HTTPException, status
```

- Dòng 1: Import `APIRouter, Depends, HTTPException, status`. FastAPI: nhận HTTP, khai báo tham số, dependency, quyền và phản hồi; từng tên được giải thích bên dưới khi xuất hiện. APIRouter: Nhóm đường dẫn API; prefix ghép với đường dẫn của decorator. Depends: FastAPI gọi thành phần phụ thuộc để lấy dữ liệu/kiểm quyền, thay vì khách tự gửi đối tượng này. HTTPException: Dừng luồng bằng lỗi HTTP với status_code/detail; không tự rollback. status: Các hằng số mã HTTP, như HTTP_409_CONFLICT =409.

**app/api/kiem_tra_model.py, dòng 2–2:**

```python
from sqlalchemy import select
```

- Dòng 2: Import `select`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. select: Tạo truy vấn đọc; where/join/order_by bổ sung điều kiện.

**app/api/kiem_tra_model.py, dòng 3–3:**

```python
from sqlalchemy.exc import SQLAlchemyError
```

- Dòng 3: Import `SQLAlchemyError`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. SQLAlchemyError: Lớp lỗi chung của SQLAlchemy; xử lý503 theo code, không phải mọi lỗi Python.

**app/api/kiem_tra_model.py, dòng 4–4:**

```python
from sqlalchemy.orm import Session
```

- Dòng 4: Import `Session`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. Session: Phiên SQLAlchemy được truyền xuyên luồng; đóng sau request, không mở phiên khác cho từng bước.

Dòng 5–5: chỉ là khoảng trống phân tách trình bày.

**app/api/kiem_tra_model.py, dòng 6–6:**

```python
from app.db.database import lay_phien_csdl
```

- Dòng 6: Lấy `lay_phien_csdl` từ module dự án `app.db.database`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/api/kiem_tra_model.py, dòng 7–7:**

```python
from app.models import NguoiDung
```

- Dòng 7: Lấy `NguoiDung` từ module dự án `app.models`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

Dòng 8–9: chỉ là khoảng trống phân tách trình bày.

**app/api/kiem_tra_model.py, dòng 10–10:**

```python
router = APIRouter(prefix="/test", tags=["kiem-tra-model"])
```

- Dòng 10: Tính vế phải rồi gán cho `router`: `APIRouter(prefix='/test', tags=['kiem-tra-model'])`. 

Dòng 11–12: chỉ là khoảng trống phân tách trình bày.

### Hàm `doc_danh_sach_nguoi_dung` — dòng 13–36

**Nhiệm vụ theo source:** Đọc tối đa 5 người dùng để kiểm tra model, không trả mật khẩu.

- **HTTP:** `GET /test/nguoi-dung`. Decorator từ dòng 13.
- **Response Schema:** decorator không khai báo response_model; xem đối tượng/từ điển/Response được return, không bịa một Schema khác.
- **Mã thành công cấu hình:** `200`. Response trả trực tiếp có thể đặt mã riêng, xem từng return.
- **Dependency/quyền (gồm cấp router):** `Depends(lay_phien_csdl)`
- Không thấy dependency vai trò/người dùng tại khai báo này; không tự gán nhãn chỉ Admin vì tên hàm. Nếu có kiểm khác phải chỉ đúng dòng trong thân.
- **Chú thích trả về:** `list[dict[str, object]]`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `phien_csdl` | `Session` | `Depends(lay_phien_csdl)` | FastAPI giải quyết dependency `Depends(lay_phien_csdl)`. Không nhận đối tượng này trực tiếp từ JSON. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [lay_phien_csdl](02_DATABASE.md) — source dòng 58; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- Không tìm thấy lời gọi tường minh qua tên/import trong Backend đã đối chiếu. Nếu là endpoint, FastAPI gọi qua decorator; nếu là hàm lồng, xem return của hàm ngoài. Không kết luận là code chắc chắn không dùng chỉ từ thiếu lời gọi tường minh.
- Chưa thấy lời gọi Frontend tường minh cùng tiền tố qua goi_api/doc trong chỉ mục này. Tên URL có thể được dựng động; không nhận là chức năng đã có UI chỉ vì API tồn tại.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.NguoiDung`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 22 | `503 (status.HTTP_503_SERVICE_UNAVAILABLE)` | `f'Không thể đọc dữ liệu người dùng: {loi}'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/api/kiem_tra_model.py, dòng 13–30:**

```python
@router.get("/nguoi-dung")
def doc_danh_sach_nguoi_dung(
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> list[dict[str, object]]:
    """Đọc tối đa 5 người dùng để kiểm tra model, không trả mật khẩu."""
    try:
        cau_lenh = select(NguoiDung).order_by(NguoiDung.ma_nguoi_dung).limit(5)
        danh_sach = phien_csdl.execute(cau_lenh).scalars().all()
    except SQLAlchemyError as loi:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Không thể đọc dữ liệu người dùng: {loi}",
        ) from loi

    return [
        {
            "ma_nguoi_dung": nguoi_dung.ma_nguoi_dung,
            "ho_ten": nguoi_dung.ho_ten,
```

- Dòng 17: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 18: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 19: Tính vế phải rồi gán cho `cau_lenh`: `select(NguoiDung).order_by(NguoiDung.ma_nguoi_dung).limit(5)`. 
  - `select(NguoiDung).order_by(NguoiDung.ma_nguoi_dung).limit`: Giới hạn số hàng; trên SQL Server được SQLAlchemy biên dịch theo dialect phù hợp.
  - `select(NguoiDung).order_by`: Sắp xếp ổn định theo cột, asc tăng/desc giảm; đặc biệt quan trọng khi chọn giỏ mới nhất hoặc thứ tự khóa.
- Dòng 20: Tính vế phải rồi gán cho `danh_sach`: `phien_csdl.execute(cau_lenh).scalars().all()`. 
  - `phien_csdl.execute(cau_lenh).scalars().all`: Thu hết các phần tử kết quả. Danh sách rỗng hợp lệ; không đồng nghĩa404 nếu code không chủ động báo.
  - `phien_csdl.execute(cau_lenh).scalars`: Lấy chuỗi phần tử cột/đối tượng đầu thay vì tuple hàng; Session.scalars thực hiện câu SQL, Result.scalars chuyển cách đọc kết quả.
  - `phien_csdl.execute`: Thực hiện câu SQLAlchemy trong Session; kết quả có thể là các hàng, cần scalars/mappings theo cách lấy dữ liệu.
- Dòng 21: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 22: Ném `HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=f'Không thể đọc dữ liệu người dùng: {loi}')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 27: Kết thúc nhánh hiện tại và trả `[{'ma_nguoi_dung': nguoi_dung.ma_nguoi_dung, 'ho_ten': nguoi_dung.ho_ten, 'vai_tro': nguoi_dung.vai_tro, 'trang_thai': bool(nguoi_dung.trang_thai), 'ngay_tao': nguoi_dung.ngay_tao.isoformat()} for nguoi_dung in danh_sach… (xem đầy đủ trong khối source)`. 
  - Biểu thức tạo list bằng cách duyệt `danh_sach` với tên `nguoi_dung`. Generator cho từng phần tử khi được tiêu thụ; list/dict/set tạo tập kết quả trong bộ nhớ.

**app/api/kiem_tra_model.py, dòng 31–36:**

```python
            "vai_tro": nguoi_dung.vai_tro,
            "trang_thai": bool(nguoi_dung.trang_thai),
            "ngay_tao": nguoi_dung.ngay_tao.isoformat(),
        }
        for nguoi_dung in danh_sach
    ]
```



**Hỏi đáp ngay sau hàm:**

- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 27 trả `[{'ma_nguoi_dung': nguoi_dung.ma_nguoi_dung, 'ho_ten': nguoi_dung.ho_ten, 'vai_tro': nguoi_dung.vai_… (xem đầy đủ trong khối source)`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [lay_phien_csdl](02_DATABASE.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
## Sơ đồ lần theo source

```mermaid
flowchart TD
    A[GET /test/nguoi-dung công khai] --> B[Depends lấy Session]
    B --> C[SELECT tối đa 5 NguoiDung]
    C --> D[Tạo danh sách dict từ các trường được chọn]
    D --> E[Trả JSON, không trả mật khẩu]
    C -. SQLAlchemyError .-> F[HTTP 503 theo source]
```

Sơ đồ chỉ minh họa đường liên kết; thứ tự kiểm tra/nhánh lỗi cụ thể phải đọc theo khối source. Không giả định mọi dependency chạy sau kiểm body hoặc mọi hàm đều truy cập database.

## Ví dụ đọc luồng, không thực thi

**Đầu vào/tình huống:** Cơ sở dữ liệu không có người dùng nào.

**Kết quả theo nhánh source:** SELECT limit5 cho danh sách rỗng[], không có401 do file hiện không gắn JWT.

**Điểm cần giải thích:** Nếu có người dùng, chỉ các trường chọn được trả; không đưa thông tin người thật vào tài liệu.

Các mã/giá/lượng ví dụ chỉ minh họa khi có ghi giả định, không phải dữ liệu thật vừa đọc. Không có request được gửi trong lượt viết bài.

## Năm câu vấn đáp cuối file

1. Chỉ vào `doc_danh_sach_nguoi_dung`: nhiệm vụ và nơi được gọi/import là gì? Nếu file không có hàm, vì sao cần nhận diện đúng điều đó?
2. Chọn một tham số/trường/biến trong đoạn source trên: dữ liệu đến từ đâu, kiểu gì, mặc định hay bắt buộc?
3. Chỉ một điều kiện/validator/constraint trong file: nó chặn điều gì, bỏ đi ảnh hưởng cụ thể thế nào? Nếu file không có, trách nhiệm đó nằm ở file nào liên quan?
4. File này có trực tiếp truy vấn/commit DB hoặc ghi file không? Chỉ đúng dòng; phân biệt khai báo Model/Schema và tác động thực tế.
5. Lần theo một lời gọi sang bài đích: đầu ra được bên gọi sử dụng ra sao, lỗi lan về đâu? Với gói trống, giải thích vì sao không có response nghiệp vụ.

## Tự kiểm trước khi bảo vệ

Đọc lại bảng tham số/thuộc tính và hỏi đáp ngay sau từng hàm/lớp. Không học thuộc tên rồi bỏ qua nhánh; cần chỉ được dòng điều kiện, return và nơi chốt giao dịch cụ thể.

Tài liệu phân tích tĩnh từ source; không xác nhận đã chạy API, xử lý ảnh, kiểm DB hoặc tình huống đồng thời. Không đọc .env hoặc đưa token/hash người thật vào bài. Chưa có bằng chứng runtime không được nói là đã kiểm thử thành công.
