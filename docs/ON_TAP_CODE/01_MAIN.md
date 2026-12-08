# 01 — Đọc toàn bộ app/main.py

Ngày đọc và xuất: **09/12/2026** — Asia/Saigon.

Source: [app/main.py](../../app/main.py), **62 dòng** tại thời điểm đọc. Tài liệu đi lần lượt từ dòng đầu đến dòng cuối; các khối Python được trích nguyên văn, không phải code thay thế.

[Về lộ trình](00_LO_TRINH.md). Lượt này dừng ở main.py, chưa tạo bài database.py.

## 1. File này có nhiệm vụ gì?

Tạo ứng dụng FastAPI, đăng ký bộ xử lý lỗi dữ liệu yêu cầu và đưa các nhóm API vào ứng dụng. Đây là điểm tập hợp Backend; không trực tiếp thực hiện nghiệp vụ thêm giỏ hoặc đặt hàng.

Các file cần mở để lần theo:

- app/main.py: đọc đầy đủ trong bài này.
- app/api/loai_ao.py: đối chiếu một router được đăng ký.
- app/schemas/loai_ao.py: đối chiếu Schema kiểm tra dữ liệu.
- app/api/health.py và app/api/kiem_tra_model.py: phân biệt đăng ký router với thực hiện truy vấn.
- app/static/js/api.js: nơi Frontend nhận cấu trúc lỗi detail.
- README.md dòng81 và docs/FRONTEND.md phần chạy Backend: lệnh nạp app.main:app. Mô tả “chưa có Frontend” trong README đã cũ, không phản ánh source giao diện hiện tại.

Trả lời ngắn khi giảng viên mở file:

> File main.py tạo ứng dụng FastAPI, tùy chỉnh phản hồi lỗi dữ liệu đầu vào và đăng ký các router. Hàm tự định nghĩa duy nhất là xu_ly_loi_du_lieu; nghiệp vụ cụ thể nằm trong các file API và Services.

## 2. Dòng 1–4: các thành phần thư viện

**Source: app/main.py, dòng 1–4.**

```python
from fastapi import FastAPI, Request
from fastapi.encoders import jsonable_encoder
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
```

### Cú pháp import

`from A import B` lấy tên B từ module A để sử dụng trong file hiện tại. Module là đơn vị mã Python, thường tương ứng file hoặc gói. Dấu phẩy trong dòng1 phân tách hai tên được lấy, không phải gọi hàm.

| Dòng | Tên | Vai trò và nơi dùng | Nếu bỏ import mà vẫn dùng tên |
| --- | --- | --- | --- |
| 1 | FastAPI | Lớp của thư viện FastAPI, gọi dòng24 tạo ứng dụng | NameError khi tạo app |
| 1 | Request | Kiểu đối tượng yêu cầu HTTP, chú thích tham số dòng32 | Tên dùng trong chú thích không được định nghĩa; với source hiện tại có thể lỗi ngay lúc nạp/định nghĩa hàm |
| 2 | jsonable_encoder | Hàm chuyển dữ liệu Python sang dạng phù hợp JSON, gọi dòng41 | Lỗi khi handler thực hiện lời gọi |
| 3 | RequestValidationError | Lớp lỗi kiểm tra dữ liệu yêu cầu của FastAPI, dùng dòng30/32 | Không đăng ký/định nghĩa đúng handler |
| 4 | JSONResponse | Lớp phản hồi HTTP chứa JSON, dùng dòng33/39 | Không định nghĩa hoặc tạo đúng phản hồi |

Python phân biệt hoa/thường: fastapi là gói, FastAPI là lớp lấy từ gói, app là tên đối tượng sẽ tạo. Request là yêu cầu đi vào, Response là phản hồi đi ra.

Các dòng trống5,22–23 và giữa các phần chỉ để trình bày, không chứa nghiệp vụ.

## 3. Dòng 6–21: import 16 router của dự án

**Source: app/main.py, dòng 6–21.**

```python
from app.api.anh_tai_len import router as router_anh_tai_len
from app.api.thong_ke import router as router_thong_ke
from app.api.admin import router as router_quan_tri
from app.api.auth import router as auth_router
from app.api.bien_the_san_pham import router as router_bien_the
from app.api.don_hang import router as router_don_hang
from app.api.gio_hang import router as router_gio_hang
from app.api.health import router as health_router
from app.api.hinh_anh_san_pham import router as router_hinh_anh
from app.api.kich_thuoc import router as router_kich_thuoc
from app.api.kiem_tra_model import router as kiem_tra_model_router
from app.api.loai_ao import router as router_loai_ao
from app.api.mau_sac import router as router_mau_sac
from app.api.san_pham import router as router_san_pham
from app.api.thiet_ke import router as router_thiet_ke
from app.api.vung_thiet_ke import router as router_vung_thiet_ke
```

### Đọc một dòng trước

Dòng6 lấy đối tượng router từ module app.api.anh_tai_len, tức file app/api/anh_tai_len.py. `as router_anh_tai_len` đặt bí danh cục bộ trong main.py để phân biệt với các đối tượng router ở file khác.

Bí danh không đổi URL. Tên module có gạch dưới, URL có thể có gạch ngang: đây là hai loại tên khác nhau. Các dòng6–21 cùng một cú pháp nên không cần học lại cú pháp16lần; vẫn phải biết từng đối tượng thuộc chức năng nào.

### Bảng từng import và nơi đăng ký

| Dòng import | File liên kết | Bí danh | Prefix URL | Nhóm chức năng | Dòng include |
| --- | --- | --- | --- | --- | --- |
| 6 | `app/api/anh_tai_len.py` | `router_anh_tai_len` | `/anh-tai-len` | Ảnh khách tải lên | 60 |
| 7 | `app/api/thong_ke.py` | `router_thong_ke` | `/thong-ke` | Thống kê quản trị | 62 |
| 8 | `app/api/admin.py` | `router_quan_tri` | `/admin` | Tài khoản khách/nhân viên | 48 |
| 9 | `app/api/auth.py` | `auth_router` | `/auth` | Đăng ký/đăng nhập/người dùng hiện tại | 47 |
| 10 | `app/api/bien_the_san_pham.py` | `router_bien_the` | `/bien-the` | Màu/cỡ/SKU/giá/tồn | 53 |
| 11 | `app/api/don_hang.py` | `router_don_hang` | `/don-hang` | Đặt/xem/xử lý/hủy đơn | 58 |
| 12 | `app/api/gio_hang.py` | `router_gio_hang` | `/gio-hang` | Giỏ khách hàng | 57 |
| 13 | `app/api/health.py` | `health_router` | `/health` | Kiểm tra kết nối | 45 |
| 14 | `app/api/hinh_anh_san_pham.py` | `router_hinh_anh` | `/hinh-anh` | Ảnh sản phẩm/upload quản trị | 54 |
| 15 | `app/api/kich_thuoc.py` | `router_kich_thuoc` | `/kich-thuoc` | Danh mục size | 51 |
| 16 | `app/api/kiem_tra_model.py` | `kiem_tra_model_router` | `/test` | Chẩn đoán đọc người dùng | 46 |
| 17 | `app/api/loai_ao.py` | `router_loai_ao` | `/loai-ao` | Danh mục loại áo | 49 |
| 18 | `app/api/mau_sac.py` | `router_mau_sac` | `/mau-sac` | Danh mục màu | 50 |
| 19 | `app/api/san_pham.py` | `router_san_pham` | `/san-pham` | Sản phẩm và dữ liệu liên quan | 52 |
| 20 | `app/api/thiet_ke.py` | `router_thiet_ke` | `/thiet-ke` | Bản và thành phần thiết kế | 56 |
| 21 | `app/api/vung_thiet_ke.py` | `router_vung_thiet_ke` | `/vung-thiet-ke` | Vùng in/giá in | 55 |

Prefix là tiền tố chung; endpoint hoàn chỉnh còn ghép với đường dẫn decorator trong file API.

### Import có tự gọi API không?

Không. Import thực hiện việc nạp module và lấy đối tượng. Nó không có nghĩa khách vừa gọi API hoặc hệ thống vừa đặt đơn. Định nghĩa hàm không đồng nghĩa chạy thân hàm.

Các module API có thể import tiếp database, Models và Services. Vì vậy lỗi thiếu thư viện, sai tên hoặc cấu hình được kiểm tra ở module phụ có thể khiến ứng dụng không nạp được. Lượt này chỉ đọc văn bản, không import ứng dụng để tránh nạp cấu hình thật.

Nhiều file đều có tên router nên cần bí danh rõ ràng. Nếu đưa tất cả vào cùng tên router, tên sau có thể thay tên trước, dẫn đến đăng ký nhầm. Đổi bí danh ở import mà quên đổi dòng include tương ứng gây NameError.

**Hỏi đáp:**

- `router as router_loai_ao` có đổi endpoint không? — Không; nó chỉ đặt tên dùng trong main.py.
- Import router đơn hàng có tạo đơn không? — Không; nghiệp vụ chạy khi có request tới endpoint phù hợp và vượt qua kiểm tra tương ứng.

## 4. Dòng 24–27: tạo ứng dụng

**Source: app/main.py, dòng 24–27.**

```python
app = FastAPI(
    title="T-shirt Design Ordering API",
    swagger_ui_parameters={"persistAuthorization": True},
)
```

### Giải thích từng dòng

- Dòng24: gọi lớp FastAPI để tạo đối tượng, dấu `=` gán cho biến app.
- Cặp ngoặc dòng24/27 bao các đối số, cho phép lời gọi trải nhiều dòng.
- Dòng25: `title=...` là đối số đặt tên; chuỗi là tên hiển thị trong tài liệu API, không phải tên database.
- Dòng26: swagger_ui_parameters truyền tùy chọn cho Swagger UI — giao diện tài liệu để xem/gọi API.
- `{"persistAuthorization": True}` là từ điển: khóa chuỗi persistAuthorization, giá trị boolean True nghĩa là bật. Dấu `:` nối khóa với giá trị, không phải chú thích kiểu tham số.
- Dấu phẩy cuối đối số và cặp ngoặc đóng là cú pháp Python hợp lệ.

### Biến/hằng số và nơi dùng

app là biến cấp module chứa ứng dụng, không phải đường dẫn thư mục. File không có hằng số tự định nghĩa riêng; các chuỗi/cờ được truyền trực tiếp. app được dùng tiếp để đăng ký handler và router. Các bí danh router cũng là tên cấp module nhưng được import.

README.md dòng81 có lệnh chạy sau:

```powershell
.\venv\Scripts\python.exe -B -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

- app.main chỉ module app/main.py.
- app sau dấu hai chấm là biến app ở dòng24.
- Uvicorn nạp ứng dụng để phục vụ HTTP qua ASGI — quy ước giao tiếp giữa máy chủ và ứng dụng Python bất đồng bộ.
- Cổng8000 do lệnh Uvicorn quyết định, không do phép gán app tạo ra.
- --reload dùng khi phát triển để nạp lại khi source đổi, không phải tạo lại database.

persistAuthorization yêu cầu Swagger UI duy trì thông tin xác thực sau tải lại. Nó không kéo dài hạn JWT, không tự đăng nhập người dùng và không bỏ kiểm tra quyền. Giao diện khách hàng dùng module xác thực riêng.

### Nếu xóa/sửa sai

- Bỏ app: decorator/include phía sau và Uvicorn không có đối tượng cần dùng.
- Đổi tên app nhưng giữ lệnh app.main:app/các dòng dùng app: tên không khớp, ứng dụng không nạp đúng.
- Đổi title: đổi nhãn tài liệu, không đổi bảng hoặc endpoint.
- Bỏ persistAuthorization: bỏ yêu cầu giữ xác thực của Swagger theo tùy chọn này, không xóa nghiệp vụ.
- Viết true thay True: Python không hiểu đó là boolean chuẩn; nếu tên true chưa được định nghĩa sẽ báo lỗi.

**Hỏi đáp:**

- Hai chữ app trong app.main:app có cùng vai trò không? — Không: đầu là gói, cuối là biến đối tượng.
- Dòng24 có mở cổng8000 không? — Không, cổng nằm trong lệnh chạy server.
- persistAuthorization giữ JWT hợp lệ mãi à? — Không, Backend vẫn kiểm token và hạn dùng.

## 5. Dòng 30–34: decorator và chữ ký hàm

**Source: app/main.py, dòng 30–34.**

```python
@app.exception_handler(RequestValidationError)
async def xu_ly_loi_du_lieu(
    yeu_cau: Request, loi: RequestValidationError,
) -> JSONResponse:
    """Tra loi 422 ma khong gui lai mat khau hoac body cua request."""
```

### Thẻ thông tin hàm

| Nội dung | Giá trị thực tế |
| --- | --- |
| Tên | xu_ly_loi_du_lieu |
| File/dòng | app/main.py dòng31–42, decorator dòng30 |
| Nhiệm vụ | Tạo phản hồi422 với danh sách lỗi đã lọc |
| HTTP Method/Endpoint | Không có riêng; đây là handler ngoại lệ, không phải endpoint |
| Decorator | @app.exception_handler(RequestValidationError) |
| Tham số yeu_cau | Request do framework cung cấp |
| Tham số loi | RequestValidationError do framework cung cấp |
| Đầu ra | JSONResponse với status_code422 |
| Schema Pydantic riêng | Không khai báo; lỗi đến từ khai báo dữ liệu endpoint/dependency |
| Depends/quyền | Không có trong chữ ký/thân handler này; nằm ở luồng API tương ứng |
| Hàm gọi | loi.errors(), jsonable_encoder(), tạo JSONResponse() |
| Ai gọi | FastAPI/Starlette qua cơ chế xử lý ngoại lệ đã đăng ký |
| Bảng truy cập | Không trực tiếp thao tác bảng nào |
| commit/rollback/refresh | Không có |

### Decorator @app.exception_handler(...)

Dấu @ gắn cơ chế đăng ký cho hàm phía dưới. Khi có RequestValidationError, framework dùng hàm đã đăng ký để tạo phản hồi. Đây không phải @app.get hay @router.post, nên không có URL để Frontend gọi tên hàm trực tiếp.

Không phải mọi lỗi đều đi vào handler này: HTTPException401/403/404/409 hoặc lỗi lập trình không tự động trở thành RequestValidationError.

### async def và chú thích kiểu

- def khai báo hàm; async def khai báo hàm bất đồng bộ.
- Gọi trực tiếp một hàm async theo Python thông thường tạo coroutine — đối tượng cần được hệ thống bất đồng bộ chờ/chạy để lấy kết quả. Framework đảm nhiệm việc này.
- Thân hàm hiện không có await vì chỉ xử lý dữ liệu trong bộ nhớ và tạo response. async không tự tăng tốc hay tự chạy database song song.
- `yeu_cau: Request` là chú thích kiểu, không phải gán giá trị. Tương tự với tham số loi.
- Dấu phẩy phân tách hai tham số. Chúng không có giá trị mặc định và không phải hai trường người dùng tự gửi trong JSON.
- `-> JSONResponse` chú thích kiểu trả về; lệnh return phía dưới mới tạo và trả đối tượng.
- Dấu `:` cuối dòng33 mở thân hàm; các dòng thụt lề thuộc thân hàm.

yeu_cau hiện không được đọc trong thân nhưng là một phần chữ ký framework truyền Request và lỗi. Tùy ý bỏ tham số có thể làm sai số đối số khi framework gọi handler.

### Docstring dòng34

Chuỗi ba dấu ngoặc kép là mô tả hàm, không phải lệnh lọc dữ liệu. Ý định là không trả mật khẩu/body gốc. Phần lọc thật ở dòng35–38. Hàm vẫn giữ msg: nếu một validator tự đưa dữ liệu nhạy cảm vào msg thì đoạn này không tự nhận diện/che nội dung đó; không khẳng định bảo đảm tuyệt đối chỉ nhờ comment.

## 6. Dòng 35–38: giải thích từng vòng trong biểu thức lọc lỗi

**Source: app/main.py, dòng 35–38.**

```python
    cac_loi = [
        {ten: chi_tiet[ten] for ten in ("type", "loc", "msg") if ten in chi_tiet}
        for chi_tiet in loi.errors()
    ]
```

Đây là đoạn rút gọn lồng nhau, cần đọc từ vòng ngoài vào vòng trong. Không cần thay bằng hàm viết lại để hiểu.

### 6.1. loi.errors()

loi là tham số lỗi nhận từ framework. Dấu chấm truy cập phương thức errors; cặp ngoặc gọi phương thức đó. Kết quả là danh sách thông tin lỗi. Một request có thể sai nhiều trường nên không mặc định chỉ có một lỗi.

### 6.2. Vòng ngoài tạo danh sách cac_loi

- Dòng35 mở dấu `[` và dòng38 đóng `]`: kết quả là danh sách Python.
- Dòng37 `for chi_tiet in loi.errors()` lấy từng phần tử lỗi, tạm gọi là chi_tiet.
- Với mỗi chi_tiet, Python tính biểu thức từ điển ở dòng36 rồi đưa vào danh sách.
- Danh sách cuối cùng gán cho biến cục bộ cac_loi, dùng ở dòng41.

Cách viết `[biểu thức for ...]` được gọi là list comprehension — tạo danh sách bằng biểu thức duyệt. Đây là giải thích cú pháp, không phải code thay thế đoạn source.

### 6.3. Vòng trong tạo từ điển cho từng lỗi

Đọc dòng36 bằng các bước:

1. `("type", "loc", "msg")` là tuple — bộ ba giá trị theo thứ tự. Đây là các tên trường được phép đưa vào phản hồi.
2. `for ten in (...)` lần lượt đặt ten bằng type, loc, msg.
3. `if ten in chi_tiet` kiểm tra khóa có tồn tại trong từ điển lỗi hiện tại không.
4. Nếu có, `chi_tiet[ten]` lấy giá trị theo khóa đó.
5. `ten: chi_tiet[ten]` thêm cặp khóa–giá trị vào từ điển mới `{...}`.
6. Từ điển đó trở thành một phần tử của danh sách do vòng ngoài tạo.

Đó là dictionary comprehension — tạo từ điển bằng biểu thức duyệt. File không có câu if/else đứng riêng hoặc while; điều kiện if nằm ngay trong biểu thức này.

### 6.4. Mỗi trường được giữ để làm gì?

| Trường | Ý nghĩa |
| --- | --- |
| type | Mã loại lỗi, ví dụ thiếu dữ liệu hoặc sai kiểu |
| loc | Vị trí lỗi: phần path/query/body và tên trường liên quan |
| msg | Thông báo mô tả lỗi |

Các trường khác của lỗi gốc không được chọn. Ví dụ input chứa đầu vào thô hoặc ctx chứa ngữ cảnh lỗi không được đưa nguyên vào danh sách mới.

loc là vị trí lỗi, không phải địa chỉ database. chi_tiet[ten] là đọc từ điển Python trong bộ nhớ, không phải truy vấn một bảng SQL.

### 6.5. Biến và phạm vi

- yeu_cau, loi: tham số của hàm.
- cac_loi: biến cục bộ giữ kết quả danh sách đã lọc.
- chi_tiet: tên tạm khi duyệt từng lỗi trong comprehension ngoài.
- ten: tên tạm khi duyệt ba khóa trong comprehension trong.

Những tên này không phải cột database hoặc biến toàn cục của hệ thống.

### 6.6. Vì sao phải có if ten in chi_tiet?

Nếu đọc chi_tiet[ten] khi không có khóa đó, Python có thể báo KeyError — lỗi khóa không tồn tại. Kiểm tra trước tránh tạo một lỗi mới trong lúc đang xử lý lỗi cũ.

### 6.7. Nếu xóa/sửa sai

| Thay đổi | Hệ quả |
| --- | --- |
| Gửi nguyên loi.errors() không lọc | Có nguy cơ trả dữ liệu đầu vào/ngữ cảnh không cần thiết |
| Bỏ điều kiện if | Nếu thiếu khóa thì có thể gây KeyError |
| Đổi sai tên type/loc/msg | Frontend có thể không lấy được dữ liệu để diễn giải lỗi như hiện tại |
| Chỉ lấy lỗi đầu tiên | Bỏ sót các lỗi khác của request |
| Gán cac_loi thành chuỗi thay danh sách | Đường xử lý Frontend kiểm detail là mảng không còn dùng đúng cấu trúc hiện tại |

**Hỏi đáp ngay sau đoạn lọc:**

- Có bao nhiêu vòng duyệt? — Hai: ngoài duyệt lỗi, trong duyệt ba khóa cho mỗi lỗi.
- Nếu một request có ba lỗi thì cac_loi thường có bao nhiêu phần tử? — Ba phần tử, mỗi phần tử là một từ điển đã lọc cho lỗi đó.
- `if ten in chi_tiet` có kiểm tra giá trị đúng/sai nghiệp vụ không? — Không; nó kiểm tra sự tồn tại của khóa trong từ điển. Việc dữ liệu hợp lệ đã được framework/Schema kiểm trước khi tạo lỗi.
- Vì sao không trả nguyên lỗi? — Giới hạn phản hồi ở thông tin cần thiết, tránh trả lại đầu vào thô hoặc ngữ cảnh không cần thiết.

## 7. Dòng 39–42: trả JSONResponse

**Source: app/main.py, dòng 39–42.**

```python
    return JSONResponse(
        status_code=422,
        content={"detail": jsonable_encoder(cac_loi)},
    )
```

### 7.1. return và đối tượng phản hồi

return kết thúc lần thực hiện hàm và trả về đối tượng tạo từ JSONResponse. Nó không phải in thông báo ra terminal. Framework lấy đối tượng này để gửi HTTP response về người gọi.

- JSONResponse(...) tạo phản hồi chứa JSON.
- status_code=422 là mã HTTP cho dữ liệu yêu cầu không hợp lệ trong trường hợp này.
- content=... nhận nội dung phản hồi.
- `{"detail": ...}` là từ điển có khóa detail, giá trị là danh sách lỗi đã lọc và chuyển đổi.

Không nhầm HTTP422 với HTTP200 có chuỗi báo lỗi trong body. Frontend đọc cả trạng thái lẫn nội dung để biết request thất bại.

### 7.2. jsonable_encoder dùng làm gì?

Hàm nhận cac_loi và chuyển giá trị Python sang dạng tương thích JSON, ví dụ tuple thành danh sách; những kiểu như ngày giờ được chuyển khi có mặt trong dữ liệu được hỗ trợ.

Nó không tạo status_code, không băm mật khẩu, không lọc bí mật hoặc truy vấn database. Việc chọn các trường nằm ở dòng35–38; JSONResponse mã hóa và tạo phản hồi HTTP.

Nếu bỏ jsonable_encoder, các giá trị cơ bản vẫn có thể được JSONResponse xử lý; không nên nói mọi phản hồi chắc chắn hỏng. Nhưng kiểu không tương thích JSON trực tiếp có thể gây lỗi mã hóa. Giữ bước này để chuẩn hóa dữ liệu trước khi tạo response.

### 7.3. Luồng hàm từ đầu tới cuối

1. FastAPI nhận request đến một endpoint đã đăng ký.
2. Quá trình kiểm dữ liệu phát hiện không hợp lệ và phát sinh RequestValidationError.
3. Framework chọn handler đã đăng ký ở dòng30.
4. Framework truyền Request và lỗi vào xu_ly_loi_du_lieu.
5. Hàm đọc loi.errors(), duyệt lỗi và lọc các trường type/loc/msg.
6. Hàm chuyển dữ liệu bằng jsonable_encoder và trả JSONResponse422.
7. Phản hồi đến Frontend; Frontend không cần biết tên hàm Python này.

Với lỗi kiểm tra dữ liệu xảy ra trước khi gọi endpoint, thân endpoint tương ứng không chạy. Không suy rộng thành “chưa có dependency nào chạy”: việc giải quyết dependency có thể đã thực hiện một số bước trước khi trả lỗi.

Không có câu try/except trong hàm này. Decorator đăng ký xử lý ngoại lệ qua framework, không phải một khối try/except Python viết ở đây. Handler này cũng không tự rollback các transaction của thành phần khác.

### 7.4. Ví dụ bám endpoint đang có

API chi tiết sản phẩm trong app/api/san_pham.py khai báo ma_san_pham kiểu int. Request `GET /san-pham/khong-phai-so` có chuỗi không chuyển thành số nguyên, nên tạo lỗi dữ liệu theo khai báo đó. Nếu đi qua proxy Frontend thì đường gọi là `/api/san-pham/khong-phai-so`; main.py không tự thêm /api.

Phản hồi dưới đây chỉ minh họa cấu trúc handler, **không phải kết quả HTTP vừa chạy**; nội dung msg cụ thể phụ thuộc phiên bản thư viện:

```json
{
  "detail": [
    {
      "type": "int_parsing",
      "loc": ["path", "ma_san_pham"],
      "msg": "Input should be a valid integer, unable to parse string as an integer"
    }
  ]
}
```

HTTP status: **422**. Thông báo tiếng Anh nghĩa là đầu vào cần số nguyên nhưng chuỗi hiện tại không chuyển được. Không có trường input chứa giá trị gốc trong danh sách được handler chọn trả.

Đây là dữ liệu minh họa để hiểu đầu vào/đầu ra, không phải code Python thay thế handler, không cần gọi API để kiểm thử trong buổi học.

**Frontend nhận ở đâu?** app/static/js/api.js dòng22–31 đọc JSON, kiểm tra detail là danh sách rồi dùng type/loc để tạo thông báo tiếng Việt. Frontend gọi endpoint sản phẩm, không gọi trực tiếp xu_ly_loi_du_lieu.

### 7.5. Câu hỏi sau hàm xu_ly_loi_du_lieu

| Câu hỏi giảng viên | Trả lời mẫu ngắn |
| --- | --- |
| Hàm này là GET hay POST? | Không có endpoint riêng. Đây là handler được framework gọi khi có RequestValidationError. |
| Request và loi có phải trường body người dùng gửi? | Không. Framework truyền hai đối tượng đó cho handler. |
| Tại sao async mà không await? | Chữ ký bất đồng bộ nhưng thân chỉ xử lý bộ nhớ/tạo response, không có thao tác bất đồng bộ khác để chờ. |
| Hàm đọc bảng nào? | Không trực tiếp truy cập bảng. |
| Vì sao giữ yeu_cau dù không đọc? | Nó thuộc chữ ký tiếp nhận Request và lỗi của cơ chế exception handler. |
| Nếu bỏ decorator? | Hàm vẫn được định nghĩa nhưng không đăng ký làm handler này; framework sẽ dùng cơ chế khác, thường là mặc định nếu không có thay thế. |
| Token hết hạn có đi vào hàm này không? | Không tự động. Phải xem lỗi và cách xử lý ở auth; không đồng nhất lỗi xác thực với RequestValidationError. |
| Vì sao dùng khóa detail? | Để phản hồi lỗi có cấu trúc Frontend hiện tại biết cách đọc. |
| Nếu bỏ return? | Hàm không trả JSONResponse dự kiến, đường xử lý ngoại lệ có thể không có response hợp lệ hoặc phát sinh lỗi. |
| Code này bảo đảm không lộ mọi bí mật không? | Không khẳng định tuyệt đối. Nó bỏ input/ctx và không trả nguyên body, nhưng vẫn cần giữ msg của validator an toàn. |

## 8. Dòng 45–62: đăng ký đầy đủ router

**Source: app/main.py, dòng 45–62.**

```python
app.include_router(health_router)
app.include_router(kiem_tra_model_router)
app.include_router(auth_router)
app.include_router(router_quan_tri)
app.include_router(router_loai_ao)
app.include_router(router_mau_sac)
app.include_router(router_kich_thuoc)
app.include_router(router_san_pham)
app.include_router(router_bien_the)
app.include_router(router_hinh_anh)
app.include_router(router_vung_thiet_ke)
app.include_router(router_thiet_ke)
app.include_router(router_gio_hang)
app.include_router(router_don_hang)

app.include_router(router_anh_tai_len)

app.include_router(router_thong_ke)
```

### 8.1. Cơ chế chung

app.include_router(ten_router) gọi phương thức include_router trên đối tượng app. Tham số là đối tượng router đã import, không phải chuỗi tên file. Các lời gọi ở cấp module nên chạy khi module nạp; file không tự định nghĩa hàm main() hoặc khối if __name__ == "__main__".

Bảng phần3 đã đối chiếu từng dòng import với dòng include. Đọc lần lượt không bỏ nhóm:

| Dòng | Nhóm đăng ký | Cần hiểu gì khi chỉ vào dòng này? |
| --- | --- | --- |
| 45 | health | Đăng ký nhóm có GET /health/database, chưa tự chạy kiểm tra |
| 46 | kiem_tra_model | Nhóm có GET /test/nguoi-dung dùng chẩn đoán |
| 47 | auth | Các đường dẫn xác thực |
| 48 | admin | Quản trị tài khoản |
| 49 | loai_ao | Danh mục loại áo |
| 50 | mau_sac | Danh mục màu |
| 51 | kich_thuoc | Danh mục kích thước |
| 52 | san_pham | Sản phẩm và các đường dẫn đọc liên quan |
| 53 | bien_the | Biến thể |
| 54 | hinh_anh | Ảnh sản phẩm, khác ảnh khách tải lên ở dòng60 |
| 55 | vung_thiet_ke | Vùng in/giá in |
| 56 | thiet_ke | Bản và thành phần thiết kế |
| 57 | gio_hang | Giỏ hàng |
| 58 | don_hang | Đơn và các đường dẫn nghiệp vụ liên quan |
| 59 | Dòng trống | Chỉ tách nhóm trình bày |
| 60 | anh_tai_len | Ảnh khách tải lên |
| 61 | Dòng trống | Không có lệnh |
| 62 | thong_ke | Đăng ký thống kê; đây là dòng cuối file |

### 8.2. Endpoint và quyền không nằm hết ở main.py

Các lời gọi không truyền thêm prefix hoặc dependencies. Endpoint đầy đủ và kiểm quyền phụ thuộc khai báo trong router/hàm/dependency tương ứng. Không kết luận “mọi router đều cần đăng nhập” hoặc “mọi router đều công khai” chỉ bằng main.py.

Đối chiếu trực tiếp các API chẩn đoán đang được đăng ký:

- app/api/health.py có GET /health/database, hiện không có dependency JWT tại router/endpoint; thực hiện SELECT1 khi được gọi, không đọc bảng nghiệp vụ cụ thể.
- app/api/kiem_tra_model.py có GET /test/nguoi-dung, hiện không có dependency JWT tại router/endpoint; đọc tối đa5người dùng từ bảng NguoiDung khi gọi và chọn các trường phản hồi, không trả mật khẩu. Đây là API chẩn đoán công khai trong source, không được mô tả nhầm thành API quản trị đã kiểm quyền.

Lượt này chỉ giải thích trạng thái source, không sửa quyền hoặc gọi các endpoint đó.

### 8.3. Include router khác gọi hàm nghiệp vụ

Dòng45 không tự chạy SELECT1. Khi nhận request tới đúng endpoint health, hàm endpoint mới thực hiện kiểm tra.

Dòng58 không tạo đơn, trừ tồn hoặc commit. Nghiệp vụ nằm trong API/Services tương ứng, được chạy theo request hợp lệ và các kiểm tra của chúng.

### 8.4. Nếu xóa/sửa sai

| Thay đổi | Hệ quả |
| --- | --- |
| Bỏ include nhưng giữ import | Nhóm không được đưa vào app qua dòng này; đường dẫn không còn đăng ký có thể trả404 |
| Giữ include nhưng bỏ import | NameError khi dùng tên router chưa định nghĩa |
| Truyền chuỗi thay đối tượng router | Sai loại đối tượng include_router cần, có thể lỗi khi khởi tạo/đăng ký |
| Import nhầm router có thật | Có thể đăng ký sai/lặp nhóm và thiếu nhóm mong muốn |
| Include trùng router | Có thể có route trùng/cảnh báo hoặc hành vi khó theo dõi, không phải nhân đôi nghiệp vụ hợp lệ |
| Đổi thứ tự khi route chồng lấp | Có thể đổi cách khớp đường dẫn; cần xét đường dẫn cụ thể, không phải đổi thứ tự nào cũng lỗi |

**Hỏi đáp:**

- Chỉ import router đã đủ chưa? — Với cấu trúc hiện tại, phải include để đưa nhóm vào app; import một mình chưa gắn đường dẫn vào ứng dụng này.
- Main có gọi dat_hang_tu_gio không? — Không; framework gọi endpoint khi có request phù hợp. Main đăng ký nhóm API.
- Quyền quan_tri được kiểm trong include ở đây à? — Không có Depends tại những lời gọi này; cần mở router/endpoint để xác định quyền.

## 9. Những thành phần không có trong main.py

Bảng này giúp trả lời đúng phạm vi file, không phải yêu cầu bổ sung chức năng.

| Thành phần được hỏi | Source hiện tại |
| --- | --- |
| Hàm tự định nghĩa | Chỉ xu_ly_loi_du_lieu |
| @app.get/@app.post endpoint riêng | Không có; các endpoint nằm trong router được include |
| Schema Pydantic tự khai báo | Không có |
| Biến ứng dụng | app |
| Biến/tham số handler | yeu_cau, loi, cac_loi; các tên duyệt chi_tiet, ten |
| Truy vấn SQLAlchemy | Không có trực tiếp |
| Bảng trực tiếp truy cập | Không có |
| add/delete/commit/rollback/refresh | Không có |
| Hàm startup/lifespan tự viết | Không có trong file |
| Base.metadata.create_all | Không có, không tự tạo bảng ở đây |
| Đọc .env trực tiếp | Không có trong main.py; module khác được import có thể nạp cấu hình |
| CORS middleware | Không cấu hình trong file này |
| Phục vụ static bằng app.mount | Không có; scripts/chay_frontend.mjs hiện phục vụ Frontend/proxy |
| Port8000/5173 | Do lệnh chạy Backend/script Frontend quy định, không ở phép gán app |
| try/except tự viết | Không có; decorator handler dùng cơ chế ngoại lệ của framework |

Khi giảng viên hỏi “commit ở đâu”, hãy mở API/Services của nghiệp vụ đang hỏi. Không nói main.py commit chỉ vì nó include router có chức năng ghi dữ liệu.

## 10. Hai thời điểm chạy code cần phân biệt

### Khi khởi chạy ứng dụng

```mermaid
flowchart TD
    A[Uvicorn nạp app.main:app] --> B[Thực hiện import dòng 1–21]
    B --> C[Tạo app dòng 24–27]
    C --> D[Định nghĩa và đăng ký handler dòng 30–42]
    D --> E[Chưa chạy thân handler để xử lý request]
    E --> F[Đăng ký router dòng 45–62]
    F --> G[Uvicorn phục vụ request bằng app đã cấu hình]
```

Sơ đồ tập trung vào thứ tự main.py. Module được import có thể nạp tiếp module khác nên lỗi phụ thuộc có thể xảy ra trước khi hoàn tất các bước.

### Khi có dữ liệu yêu cầu không hợp lệ

```mermaid
flowchart TD
    A[Request tới endpoint đã đăng ký] --> B[FastAPI giải quyết dependency và kiểm dữ liệu]
    B --> C{Dữ liệu hợp lệ?}
    C -- Có --> D[Tiếp tục luồng xử lý API tương ứng]
    C -- Không --> E[RequestValidationError]
    E --> F[Framework gọi xu_ly_loi_du_lieu]
    F --> G[loi.errors lấy từng lỗi]
    G --> H[Lọc type / loc / msg]
    H --> I[jsonable_encoder]
    I --> J[JSONResponse422 và detail]
    J --> K[Frontend api.js diễn giải lỗi]
```

Sơ đồ không khẳng định mọi dependency chỉ chạy sau kiểm dữ liệu; chúng có thể được giải quyết xen trong quá trình xử lý request. Handler không gọi nghiệp vụ để thay một request có dữ liệu sai.

## 11. Bảng liên kết để chỉ vào source và lần theo

| Điểm đang chỉ | Lần tới file/dòng | Câu hỏi được giải quyết |
| --- | --- | --- |
| app dòng24 | README.md dòng81; docs/FRONTEND.md phần chạy Backend | Ai nạp đối tượng ứng dụng? |
| router_loai_ao dòng17/49 | app/api/loai_ao.py dòng21 và các decorator phía dưới | Prefix/method/endpoint/quyền thật là gì? |
| RequestValidationError dòng30 | Kiểu path/query/body và Schema của endpoint gây lỗi | Vì sao dữ liệu bị từ chối? |
| cac_loi dòng35 | errors() của lỗi và bộ lọc dòng36 | Những dữ liệu nào được trả? |
| detail dòng41 | app/static/js/api.js dòng22–31 | Frontend nhận và chuyển lỗi thành thông báo ở đâu? |
| health_router dòng45 | app/api/health.py dòng13 | Đăng ký khác thực hiện SELECT1 ra sao? |
| kiem_tra_model_router dòng46 | app/api/kiem_tra_model.py dòng14 | Vì sao phải xem endpoint thật để kết luận quyền? |
| router_gio_hang dòng57 | app/api/gio_hang.py rồi app/services/gio_hang.py | Truy vấn/giá/transaction nằm ở đâu? |

Luồng tham chiếu không có nghĩa phải học nguyên tất cả file liên quan ngay. Mỗi file sẽ được phân tích riêng khi đến lượt, như bảng trong lộ trình.

## 12. Thử giải thích cả file bằng lời của mình

Trả lời mẫu khoảng một phút:

> Em đọc main.py từ trên xuống. Bốn dòng đầu lấy các thành phần FastAPI để tạo ứng dụng và trả lỗi. Tiếp theo em import16router, đặt bí danh để phân biệt tên giữa các module. Dòng24 tạo app mà Uvicorn nạp qua app.main:app. Dòng30 đăng ký handler cho RequestValidationError. Hàm này nhận Request và lỗi từ framework, duyệt từng lỗi rồi giữ type, loc, msg để trả JSONResponse422. Cuối file include_router đưa các nhóm endpoint vào ứng dụng. File không trực tiếp truy vấn hoặc commit database; các nghiệp vụ nằm trong API/Services tương ứng.

Không cần học thuộc nguyên văn. Hãy mở file và chỉ đúng dòng đang giải thích.

## 13. Năm câu vấn đáp tự trả lời

1. Ở dòng6, router và router_anh_tai_len có phải hai API khác nhau không? as làm gì, dòng nào dùng bí danh này?
2. Ở dòng24, đối tượng app được ai nạp? Đổi tên biến mà giữ lệnh Uvicorn sẽ gây chuyện gì?
3. Ở dòng31–33, ai truyền hai tham số? async def, dấu hai chấm của kiểu và -> JSONResponse nghĩa là gì?
4. Đọc dòng36 từ ngoài vào trong: hai vòng duyệt gì, chi_tiet[ten] làm gì và vì sao có if ten in chi_tiet?
5. Dòng58 có tạo đơn/trừ tồn/commit không? Nếu bỏ dòng này thì nhóm API đơn hàng bị ảnh hưởng thế nào?

Sau khi tự trả lời, đối chiếu phần3 về bí danh, phần4 về app, phần5–7 về handler, phần8 về include_router. Các đáp án ngắn sau từng phần dùng để kiểm tra lại, không thay việc tự diễn giải.

## 14. Đã đọc hết file đến đâu?

Đã đi hết dòng1–62: toàn bộ import, app, decorator, chữ ký hàm, các biến, hai comprehension, return và từng include_router đều được giải thích. Các dòng trống chỉ phân tách trình bày.

Tài liệu soạn từ việc đọc source, không import/chạy ứng dụng, không gọi API hoặc truy vấn database, không đọc .env, không chạy test. Ví dụ JSON chỉ minh họa cấu trúc, không phải phản hồi đã đo khi chạy. Không sửa code dự án.

Theo yêu cầu mở rộng toàn bộ lộ trình sau đó, các bài còn lại đã được xuất. Tiếp tục với [02_DATABASE.md](02_DATABASE.md) hoặc chọn file tại [lộ trình đầy đủ](00_LO_TRINH.md). Nội dung phân tích main.py ở trên được giữ nguyên.
