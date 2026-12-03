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
| Khách hàng (`khach_hang`) | Đăng ký, đăng nhập, xem thông tin tài khoản. Xem danh mục, sản phẩm đang mở bán, biến thể, hình ảnh và vùng thiết kế. Tạo, xem và sửa bản thiết kế của mình. Thêm, sửa, xóa thành phần chữ, biểu tượng hoặc ảnh tham chiếu. Xem giỏ, thêm áo thường hoặc áo gắn thiết kế, đổi số lượng, xóa dòng hoặc làm trống giỏ. Đặt áo thường hoặc áo thiết kế đủ dữ liệu từ giỏ, sao chép thiết kế, áp dụng mã giảm giá nếu hợp lệ theo `ma_giam_gia`, xem danh sách và chi tiết đơn của mình. |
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
│   ├── schemas/         # Mô hình dữ liệu đầu vào và đầu ra của API
│   └── services/        # Nghiệp vụ giỏ hàng, đơn hàng, tính giá và tồn kho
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

1. Với database mới, chạy `database/01_KhoiTaoDatabase.sql` để tạo 20 bảng nghiệp vụ và các ràng buộc. Với database đã có dữ liệu, chạy riêng `database/15_1_ThemGiaInVaVungThanhPhan.sql` để thêm giá in và tham chiếu vùng cho thành phần. Chạy tiếp `database/16_1_BaoToanBanThietKe.sql` để bổ sung dữ liệu sản xuất trên bản thiết kế. Các migration giữ NULL cho dữ liệu cũ chưa xác định. Ứng dụng không tự tạo hoặc cập nhật bảng khi khởi động.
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

[Script bổ sung cột snapshot thiết kế](database/13_2_ThemSnapshotThietKe.sql) dành cho cơ sở dữ liệu `TshirtDesignOrdering` đã có bảng `dbo.ChiTietDonHang`. Script chạy thủ công, thêm cột JSON và ràng buộc kiểm tra, đồng thời giữ nguyên dữ liệu đơn cũ. Luồng hiện tại dùng `BanThietKe.DuLieuSanXuat` theo migration 16.1. Script 13.2 được giữ làm tài liệu phương án cũ.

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
| `POST /don-hang`, `GET /don-hang/cua-toi`, `GET /don-hang/{ma_don_hang}` | Khách hàng | Đặt áo thường hoặc áo thiết kế đủ dữ liệu từ giỏ, xem danh sách và chi tiết đơn |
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
| Đặt hàng | Hỗ trợ áo thường và thiết kế có đủ vùng, giá và tài nguyên. Bản đã đặt được khóa. | Hoàn thiện giao diện và kiểm thử cạnh tranh khóa trên database kiểm thử. |
| Thanh toán và vận chuyển | API đặt hàng ghi nhận phương thức thanh toán. Nhân viên cập nhật trạng thái đơn thủ công. | Hoàn thiện tích hợp cổng thanh toán và dịch vụ vận chuyển. |
| Khởi tạo và kiểm thử | Backend cần schema SQL Server có sẵn. Bộ test hiện tại dùng dữ liệu giả lập. | Bổ sung quy trình khởi tạo từ schema gốc và kiểm thử tích hợp cho thiết kế, giỏ hàng, đặt hàng. |

## 11. Tính giá theo vùng in

Quản trị viên gửi `gia_in` khi tạo vùng qua `POST /vung-thiet-ke`, hoặc cập nhật bằng `PATCH /vung-thiet-ke/{ma_vung_thiet_ke}`. Giá phải không âm và có tối đa hai chữ số thập phân. Giá bằng 0 được chấp nhận khi quản trị viên thiết lập rõ ràng.

Mỗi thành phần mới gửi `ma_vung_thiet_ke` qua API thiết kế. Backend kiểm tra vùng thuộc đúng sản phẩm của bản thiết kế. Có thể dùng API sửa thành phần để gán vùng cho thành phần cũ. Database giữ `MaVungThietKe = NULL` cho dữ liệu cũ chưa xác định, và `GiaIn = NULL` cho vùng chưa được cấu hình giá.

Đơn giá dự kiến bằng `BienTheSanPham.GiaBan + tổng GiaIn của các mã vùng có thành phần`. Mỗi mã vùng chỉ tính một lần cho một áo. Thành tiền bằng đơn giá nhân số lượng. `GET /gio-hang` trả `gia_ao`, `phi_in`, `cac_vung_in`, `don_gia`, `thanh_tien` và tổng `tien_hang`. Các phép tính dùng `Decimal` và giá truy vấn từ CSDL.

Khi có thành phần chưa xác định vùng, vùng đang dùng chưa cấu hình giá, hoặc chỉ có dữ liệu mặt áo dạng chuỗi mà chưa có thành phần tương ứng, báo giá trả `409`. Cần xác định vùng và giá trước khi báo tổng tiền. Danh sách `ChiTietBanThietKe` là nguồn xác định vùng được sử dụng, backend chưa tự phân tích hoặc chuyển dữ liệu mặt áo dạng chuỗi thành thành phần.

Checkout áo thiết kế lưu dữ liệu sản xuất trên bản thiết kế trong cùng transaction với đơn hàng. Giá và tiền của đơn hàng đã đặt được đọc từ đơn hàng đã lưu. Repository hiện chưa có giao diện khách hàng để hiển thị bảng phí vùng in, có thể xem dữ liệu qua Swagger UI.


## 12. Đặt áo thiết kế và sao chép

Khách hàng tạo bản A qua `POST /thiet-ke` và chỉnh sửa khi chưa đặt. Checkout dùng giá hiện tại từ `services/tinh_gia.py`, lưu `MaBanThietKe` trong chi tiết đơn và giữ dữ liệu sản xuất một lần tại `BanThietKe.DuLieuSanXuat`. Dữ liệu này gồm thành phần, vùng in, ảnh xem trước, ảnh phụ và nội dung ảnh tải lên. Nhân viên đọc `chi_tiet[].du_lieu_san_xuat` trong API chi tiết đơn để sản xuất.

Các API thêm, sửa, xóa thành phần và cập nhật bản thiết kế trả `409` khi bản đã có trong đơn hoặc đã giữ dữ liệu sản xuất. Đơn bị hủy cũng giữ khóa để bảo toàn lịch sử. Khách hàng có thể tạo bản mới hoàn toàn hoặc gọi `POST /thiet-ke/{ma_ban_thiet_ke}/sao-chep` với body `{}` hay `{"ten_ban_thiet_ke":"A1"}`. API trả `201` với mã bản mới và các thành phần mới. Bản sao giữ tham chiếu vùng và ảnh, tọa độ, kích thước, góc xoay, nội dung và thứ tự lớp, đồng thời có thể chỉnh sửa độc lập. Khi gửi `{}`, bản sao giữ tên cũ và có mã mới.

Có thể đặt lại A. Giá dùng giá biến thể và giá vùng hiện tại, dữ liệu sản xuất của A vẫn giữ nguyên. A1 cũng dùng cấu hình và giá vùng hiện tại cho lần đặt đầu tiên. Dữ liệu sản xuất là nguồn cho quy cách vùng và nội dung ảnh của bản A đã đặt, các chuỗi dữ liệu mặt áo được giữ nguyên để tham chiếu.

Checkout, sao chép và chỉnh sửa cùng khóa khách hàng trước rồi khóa bản thiết kế, dùng chung Session và commit cùng giao dịch. Chỉ ghi dữ liệu sản xuất khi có thể giữ đủ ảnh. Ảnh `data:image/...` được lưu nội dung, ảnh cục bộ trong `uploads/` hoặc `app/static/` được đọc và nhúng. Tệp không tồn tại, URL từ xa, hoặc SVG phụ thuộc tài nguyên ngoài trả `409` để khách hàng bổ sung tài nguyên trước khi đặt.

Bản thuộc đơn cũ chưa có dữ liệu sản xuất vẫn bị khóa sửa. Backend không dựng lại lịch sử từ cấu hình hiện tại, nên yêu cầu đặt lại trực tiếp bản này trả `409`. Có thể sao chép thành bản mới, xác nhận vùng và tài nguyên rồi đặt. Dữ liệu cũ được giữ nguyên khi migration.
