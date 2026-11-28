# Xây dựng website hỗ trợ thiết kế và đặt áo thun theo yêu cầu

Đề tài đồ án thực tập chuyên ngành hướng tới xây dựng hệ thống cho phép khách hàng chọn mẫu áo, lưu nội dung thiết kế cá nhân và đặt hàng. Hệ thống phân quyền để nhân viên xử lý đơn hàng và quản trị viên quản lý danh mục sản phẩm, tài khoản nhân viên. Phiên bản trong repository hiện cung cấp API và giao diện kiểm thử Swagger UI.

## 1. Công nghệ sử dụng

| Thành phần | Công nghệ và vai trò |
| --- | --- |
| Backend | Python, FastAPI và Uvicorn |
| Kiểm tra dữ liệu | Pydantic và `email-validator` |
| Cơ sở dữ liệu | Microsoft SQL Server, truy cập qua SQLAlchemy, `pyodbc` và ODBC Driver for SQL Server |
| Xác thực và phân quyền | JWT Bearer với PyJWT, băm mật khẩu bằng Argon2 qua `pwdlib`. Quyền và trạng thái tài khoản được đọc từ cơ sở dữ liệu. |
| Cấu hình | `python-dotenv` đọc tệp `.env` tại thư mục gốc |
| Frontend | Chưa có mã nguồn HTML, CSS hoặc JavaScript dành cho người dùng. Có thể thử API trên Swagger UI do FastAPI phục vụ. |

## 2. Chức năng theo vai trò

| Vai trò | Chức năng đã triển khai ở tầng API |
| --- | --- |
| Khách hàng (`khach_hang`) | Đăng ký, đăng nhập, xem thông tin tài khoản. Xem danh mục, sản phẩm đang mở bán, biến thể, hình ảnh và vùng thiết kế. Tạo, xem và sửa bản thiết kế của mình. Thêm, sửa, xóa thành phần chữ, biểu tượng hoặc ảnh tham chiếu. Xem giỏ, thêm áo thường hoặc áo gắn thiết kế, đổi số lượng, xóa dòng hoặc làm trống giỏ. Đặt áo thường từ giỏ, áp dụng mã giảm giá nếu hợp lệ theo `ma_giam_gia`, xem danh sách và chi tiết đơn của mình. |
| Nhân viên (`nhan_vien`) | Đăng nhập, xem thông tin tài khoản, xem danh sách tóm tắt đơn hàng và chuyển đơn sang bước xử lý tiếp theo. API ghi lịch sử khi trạng thái thay đổi. |
| Quản trị viên (`quan_tri`) | Đăng nhập, xem thông tin tài khoản. Tạo, liệt kê, cập nhật thông tin và bật hoặc khóa tài khoản nhân viên. Tạo, cập nhật và đổi trạng thái loại áo, màu sắc, kích thước, sản phẩm và biến thể. Thêm, sửa, xóa thông tin ảnh sản phẩm, đặt ảnh chính, tạo, sửa và xóa vùng thiết kế. |

Các API đọc danh mục, sản phẩm, biến thể, hình ảnh và vùng thiết kế được mở công khai. `POST /auth/register` tạo tài khoản vai trò `khach_hang`.

## 3. Cấu trúc thư mục

```text
.
├── app/
│   ├── main.py          # Khởi tạo FastAPI và đăng ký các router
│   ├── api/             # Endpoint xác thực, sản phẩm, thiết kế, giỏ và đơn hàng
│   ├── core/            # Xử lý mật khẩu, JWT và kiểm tra quyền
│   ├── db/              # Cấu hình kết nối và phiên SQLAlchemy
│   ├── models/          # Ánh xạ các bảng SQL Server
│   └── schemas/         # Mô hình dữ liệu đầu vào và đầu ra của API
├── database/
│   └── 13_2_ThemSnapshotThietKe.sql
├── docs/                # Tài liệu nghiệp vụ và phân tích kỹ thuật
├── tests/               # Kiểm thử HTTP với phiên CSDL giả lập
├── requirements.txt
├── requirements-dev.txt
└── README.md
```

## 4. Cài đặt môi trường

Cần Python, Microsoft SQL Server và Microsoft ODBC Driver for SQL Server. Các lệnh dưới đây chạy từ thư mục gốc trên Windows PowerShell. Mã nguồn và bộ kiểm thử hiện có đã được kiểm tra bằng Python 3.13.

```powershell
python -m venv venv
.\venv\Scripts\python.exe -m pip install -r requirements.txt
```

Dùng SSMS để kiểm tra instance, cơ sở dữ liệu và quyền của tài khoản Windows chạy backend.

## 5. Cấu hình SQL Server

1. Dùng cơ sở dữ liệu của dự án đã có schema `dbo` tương thích với các model trong `app/models/`. Nếu chạy trên máy mới, cần có bản sao lưu hoặc script schema gốc của dự án để khởi tạo các bảng. Repository hiện chưa có script tạo đầy đủ schema, và ứng dụng không tự tạo bảng khi khởi động.
2. Tạo tệp `.env` ở thư mục gốc với cấu hình theo ví dụ. Đổi `DB_SERVER` và `DB_NAME` theo môi trường thực tế. Dùng khóa JWT ngẫu nhiên riêng cho môi trường đang chạy.

   ```dotenv
   DB_SERVER=.\SQLEXPRESS
   DB_NAME=TshirtDesignOrdering
   DB_DRIVER=ODBC Driver 18 for SQL Server
   JWT_SECRET_KEY=<khoa-ngau-nhien-cua-moi-truong>
   JWT_ALGORITHM=HS256
   JWT_ACCESS_TOKEN_EXPIRE_MINUTES=60
   ```

   Tên driver phải khớp với driver đã cài. Kết nối hiện dùng Windows Authentication (`Trusted_Connection=yes`) và bật `TrustServerCertificate=yes` cho môi trường cục bộ.

3. Sau khi bật backend, gọi `GET /health/database` để kiểm tra kết nối. Khi `SELECT 1` thành công, API trả về `{"status":"ok","database":"connected"}`. Kiểm tra này chỉ xác nhận kết nối, còn schema cần được đối chiếu với các model.

[Script bổ sung cột snapshot thiết kế](database/13_2_ThemSnapshotThietKe.sql) dành cho cơ sở dữ liệu `TshirtDesignOrdering` đã có bảng `dbo.ChiTietDonHang`. Script chạy thủ công, thêm cột JSON và ràng buộc kiểm tra, đồng thời giữ nguyên dữ liệu đơn cũ. Backend hiện chưa ghi snapshot, nên bước này không mở tính năng đặt áo thiết kế.

## 6. Chạy backend và frontend

```powershell
.\venv\Scripts\python.exe -B -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

- Mở [Swagger UI](http://127.0.0.1:8000/docs) để xem và gọi thử các API.
- Mở [OpenAPI JSON](http://127.0.0.1:8000/openapi.json) để xem đặc tả API.

Frontend dành cho khách hàng, nhân viên và quản trị viên chưa có trong repository. Swagger UI chạy cùng backend nên có thể truy cập ngay từ trình duyệt.

## 7. Sử dụng phiên bản hiện tại

1. Mở Swagger UI và kiểm tra kết nối cơ sở dữ liệu. Dùng cơ sở dữ liệu kiểm thử khi gọi API ghi dữ liệu.
2. Đăng ký khách hàng qua `POST /auth/register` hoặc dùng tài khoản nhân viên hay quản trị viên đang hoạt động trong cơ sở dữ liệu. Đăng nhập tại `POST /auth/login`, sao chép `access_token` vào **Authorize** rồi kiểm tra vai trò bằng `GET /auth/me`.
3. Với tài khoản khách hàng, lấy mã sản phẩm và biến thể từ nhóm `san-pham`. Để thử thiết kế, tạo bản thiết kế rồi thêm thành phần qua nhóm `thiet-ke`. Để thử đặt hàng, thêm biến thể áo thường qua `POST /gio-hang/chi-tiet`, gửi thông tin người nhận tại `POST /don-hang` rồi xem kết quả qua `GET /don-hang/cua-toi` hoặc API chi tiết.
4. Với tài khoản nhân viên, gọi `GET /don-hang/nhan-vien/danh-sach` để lấy mã đơn và dùng API cập nhật trạng thái để chuyển sang bước kế tiếp theo trình tự `cho_xac_nhan` → `da_xac_nhan` → `dang_xu_ly` → `dang_in` → `dang_giao` → `da_giao`.
5. Với tài khoản quản trị viên, dùng nhóm `admin` để quản lý nhân viên. Dùng các nhóm danh mục và sản phẩm để cấu hình loại áo, màu, kích thước, biến thể, ảnh và vùng thiết kế.

## 8. API chính

| Phương thức và đường dẫn | Quyền | Mục đích |
| --- | --- | --- |
| `GET /health/database` | Công khai | Kiểm tra kết nối SQL Server |
| `POST /auth/register`, `POST /auth/login`, `GET /auth/me` | Công khai với đăng ký và đăng nhập. `/auth/me` yêu cầu token. | Đăng ký, đăng nhập và xem thông tin tài khoản |
| `GET /loai-ao`, `GET /mau-sac`, `GET /kich-thuoc`, `GET /san-pham` | Công khai | Xem danh mục và sản phẩm đang hoạt động |
| `GET /san-pham/{ma_san_pham}` và các đường dẫn con `/bien-the`, `/hinh-anh`, `/vung-thiet-ke` | Công khai | Xem chi tiết sản phẩm và dữ liệu liên quan |
| `GET /thiet-ke/cua-toi`, `POST /thiet-ke`, `GET` và `PATCH /thiet-ke/{ma_ban_thiet_ke}` | Khách hàng | Liệt kê, tạo, đọc và cập nhật bản thiết kế của mình |
| `POST /thiet-ke/{ma_ban_thiet_ke}/chi-tiet`, `PATCH` và `DELETE /thiet-ke/chi-tiet/{ma_chi_tiet}` | Khách hàng | Thêm, sửa và xóa thành phần thiết kế |
| `GET` và `DELETE /gio-hang`, `POST /gio-hang/chi-tiet`, `PATCH` và `DELETE /gio-hang/chi-tiet/{ma_chi_tiet}` | Khách hàng | Xem và quản lý giỏ hàng |
| `POST /don-hang`, `GET /don-hang/cua-toi`, `GET /don-hang/{ma_don_hang}` | Khách hàng | Đặt áo thường từ giỏ, xem danh sách và chi tiết đơn |
| `GET /don-hang/nhan-vien/danh-sach`, `PATCH /don-hang/nhan-vien/{ma_don_hang}/trang-thai` | Nhân viên | Xem danh sách đơn và cập nhật trạng thái |
| `GET` và `POST /admin/nhan-vien`, `PATCH /admin/nhan-vien/{ma_nhan_vien}`, `PATCH /admin/nhan-vien/{ma_nhan_vien}/trang-thai` | Quản trị viên | Liệt kê, tạo, cập nhật và bật hoặc khóa tài khoản nhân viên |
| `POST /loai-ao`, `POST /mau-sac`, `POST /kich-thuoc`, `POST /san-pham`, `POST /bien-the`, `POST /hinh-anh`, `POST /vung-thiet-ke` | Quản trị viên | Tạo danh mục, sản phẩm, biến thể, thông tin ảnh và vùng thiết kế |

Các endpoint cập nhật danh mục, sản phẩm, biến thể, ảnh và vùng thiết kế được liệt kê đầy đủ trong Swagger UI. `GET /test/nguoi-dung` là endpoint chẩn đoán nội bộ đang được đăng ký công khai và cần được rà soát trước khi triển khai rộng rãi.

## 9. Kiểm thử

```powershell
.\venv\Scripts\python.exe -m pip install -r requirements-dev.txt
.\venv\Scripts\python.exe -B -m unittest discover -s tests -v
```

Bộ kiểm thử hiện có bao phủ xác thực, phân quyền, xử lý lỗi dữ liệu và phản hồi kiểm tra kết nối với phiên SQLAlchemy giả lập.

## 10. Trạng thái phát triển và định hướng

| Hạng mục | Trạng thái hiện tại | Định hướng hoàn thiện |
| --- | --- | --- |
| Giao diện website | Chưa có frontend riêng | Xây dựng giao diện theo ba vai trò và kết nối API. |
| Thiết kế áo | API lưu bản thiết kế và thành phần hai mặt. Thành phần ảnh dùng ID của ảnh đã có trong CSDL. | Hoàn thiện trình chỉnh sửa trực quan, tải ảnh và kiểm tra thành phần theo vùng in. |
| Đặt hàng | Đã có API đặt áo thường. API trả `409` nếu giỏ chứa áo gắn thiết kế. | Lưu snapshot tại thời điểm đặt để hỗ trợ đặt áo thiết kế. |
| Thanh toán và vận chuyển | API đặt hàng ghi nhận phương thức thanh toán. Nhân viên cập nhật trạng thái đơn thủ công. | Hoàn thiện tích hợp cổng thanh toán và dịch vụ vận chuyển. |
| Khởi tạo và kiểm thử | Backend cần schema SQL Server có sẵn. Bộ test hiện tại dùng dữ liệu giả lập. | Bổ sung quy trình khởi tạo từ schema gốc và kiểm thử tích hợp cho thiết kế, giỏ hàng, đặt hàng. |
