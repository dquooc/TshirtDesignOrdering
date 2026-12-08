# Nền tảng Frontend — Giai đoạn 1

## Chạy giao diện

Từ thư mục gốc, mở hai terminal:

```powershell
# Terminal 1: dùng FastAPI đang chạy nếu đã có, không khởi động trùng.
venv/Scripts/python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000

# Terminal 2: Node.js 18+; không cần npm install.
node scripts/chay_frontend.mjs
```

Truy cập `http://127.0.0.1:5173/`. Dừng bằng Ctrl+C ở terminal tương ứng.
Không mở HTML bằng file:// hoặc Live Server: Fetch cần proxy `/api` của máy chủ phát triển. FastAPI hiện không mount Static hoặc cấu hình CORS; không sửa Backend trong giai đoạn này.

## Cấu trúc

```text
app/static/
  index.html
  dang_nhap.html
  css/chung.css
  js/api.js
  js/xac_thuc.js
  js/giao_dien.js
  js/trang.js
  hinh_anh/ao_minh_hoa.svg
  trang/khach_hang/tai_khoan.html
  trang/nhan_vien/tong_quan.html
  trang/quan_tri/tong_quan.html
scripts/chay_frontend.mjs
```

- `chung.css`: variables, button/input/card/dialog/table/badge, loading/empty/error/toast, responsive và bố cục.
- `api.js`: JSON/FormData, HTTP errors, timeout, Bearer token; không gửi token ra URL ngoài.
- `xac_thuc.js`: đăng nhập, đọc `/auth/me`, bảo vệ trang theo vai trò, đăng xuất.
- `giao_dien.js`: header/footer, sidebar/topbar, toast, trạng thái và modal dùng dialog native.
- `trang.js`: điều phối trang chủ, form đăng nhập và khởi tạo trang theo vai trò.

## API đã đối chiếu source

| API Backend | Request/response sử dụng |
| --- | --- |
| POST `/auth/login` | JSON `{email, mat_khau}` → `{access_token, token_type: "bearer"}` |
| GET `/auth/me` | Bearer → `ho_ten`, `vai_tro`, `trang_thai` và thông tin tài khoản theo schema |
| GET `/san-pham` | Mảng sản phẩm đang hoạt động; dùng `ten_san_pham`, `chat_lieu` |

Trình duyệt gọi `/api/...`; máy chủ phát triển bỏ tiền tố `/api` rồi chuyển đến FastAPI tại 127.0.0.1:8000. Đây là proxy frontend, không phải endpoint Backend mới. Chỉ các API trên được UI gọi tự động/theo thao tác đăng nhập.

JWT nằm trong sessionStorage của tab, không lưu mật khẩu, không thêm refresh token vì Backend chưa có. Vai trò luôn đọc từ `/auth/me`, không tin dữ liệu giải mã JWT ở client. 401 của phiên hiện tại xóa token và chuyển đăng nhập; 403, 422, lỗi mạng/503 hiển thị thông báo. Guard frontend chỉ hỗ trợ điều hướng; Backend vẫn quyết định phân quyền. Đăng xuất xóa token ở client, không thu hồi token phía server.

## Đường dẫn

- `/`: trang chủ sáng, header/footer đen, nhấn xanh lá.
- `/dang_nhap.html`: form tối thiểu để sử dụng nền tảng JWT.
- `/trang/khach_hang/tai_khoan.html`: điểm đến khách hàng sau đăng nhập.
- `/trang/nhan_vien/tong_quan.html`: khung nhân viên có guard.
- `/trang/quan_tri/tong_quan.html`: khung quản trị có guard.

Trang chủ chỉ hiển thị tối đa 6 sản phẩm thật. API danh sách chưa có ảnh/giá biến thể nên không bịa ảnh, giá hoặc dùng GiaCoBan như giá bán. SVG hero là minh họa được ghi rõ, không phải ảnh sản phẩm. Không hiển thị số liệu dashboard giả.

Be Vietnam Pro tải từ Google Fonts; Lucide dùng CDN phiên bản 0.468.0. Cần Internet để tải font/icon, có font hệ thống và nhãn chữ dự phòng. Máy chủ Node chỉ dành cho phát triển cục bộ; triển khai thực tế cần cấu hình phục vụ static/proxy và HTTPS riêng.

Chưa có trang nghiệp vụ đầy đủ, đăng ký, công cụ thiết kế, thanh toán hoặc mã giảm giá. Chưa kiểm thử trình duyệt, responsive thực tế hoặc kết nối HTTP theo yêu cầu không chạy test. Chỉ rà soát source và cú pháp.

## Giai đoạn 2 — Giao diện khách hàng (04/12/2026)

Phần mô tả giai đoạn 1 ở trên là lịch sử nền tảng. Giai đoạn 2 đã bổ sung:

- Trang chủ: hero thiết kế, danh mục loại áo, 6 sản phẩm đầu tiên đang mở bán ở khu vực nổi bật, hướng dẫn quy trình. Backend chưa có cờ sản phẩm nổi bật; không gọi đây là dữ liệu bán chạy.
- `/trang/khach_hang/san_pham.html`: ảnh thật, tên, giá từ biến thể thấp nhất; tìm tên và sắp xếp giá tại client; lọc loại áo qua API. Backend chưa hỗ trợ phân trang, không gửi tham số phân trang giả. Tải metadata tối đa 4 sản phẩm đồng thời, mỗi sản phẩm cần API biến thể và ảnh.
- `/trang/khach_hang/chi_tiet.html?id=<ma_san_pham>`: ảnh chung/ảnh của biến thể đã chọn, màu và kích thước hợp lệ, số lượng, giá và tồn thực tế; POST thêm giỏ áo thường chỉ gửi mã biến thể/số lượng. Giỏ hàng và checkout đầy đủ chưa nằm trong giai đoạn này.
- `/dang_ky.html`: đăng ký khách hàng, xác nhận mật khẩu tại client, trả về đăng nhập sau thành công. Đăng nhập có nút hiện/ẩn mật khẩu và điều hướng theo vai trò; lỗi validation được diễn đạt bằng tiếng Việt.
- `/trang/khach_hang/tai_khoan.html`: guard khách hàng, thông tin cá nhân chỉ xem, điều hướng danh sách bản thiết kế và đơn hàng thật. Không có API cập nhật hồ sơ khách hàng nên chưa tạo form lưu hồ sơ.
- Nút “Thiết kế ngay” dẫn tới chọn sản phẩm; “Thiết kế áo này” giải thích Canvas chưa có. Không tạo bản rỗng, không giả lập thiết kế, không phát sinh phí in.

### API mới được giao diện sử dụng

GET `/loai-ao`, `/san-pham?ma_loai_ao=...`, `/san-pham/{id}`, `/san-pham/{id}/bien-the`, `/san-pham/{id}/hinh-anh`, `/mau-sac`, `/kich-thuoc`; POST `/gio-hang/chi-tiet`, `/auth/register`; GET `/thiet-ke/cua-toi`, `/don-hang/cua-toi`. Tiếp tục dùng `/auth/login` và `/auth/me`.

### File giai đoạn 2

Mới: `js/san_pham.js`, `js/khach_hang.js`, `dang_ky.html`, `trang/khach_hang/san_pham.html`, `trang/khach_hang/chi_tiet.html` dưới `app/static`. Sửa `index.html`, `dang_nhap.html`, `trang/khach_hang/tai_khoan.html`, `css/chung.css`, `js/trang.js`, `js/giao_dien.js`, `js/api.js`. Giữ module JWT và máy chủ phát triển.

Ảnh dùng URL Backend trả về (HTTP/HTTPS hoặc tài nguyên Static); đường dẫn `/static` được ánh xạ về gốc phục vụ Static. Không tự công khai thư mục uploads. URL/tệp ảnh không tồn tại hoặc không được phục vụ sẽ hiển thị lỗi, không thay bằng ảnh giả. Giá từ biến thể được định dạng và so sánh theo phần trăm đồng bằng BigInt; không cộng/tính lại đơn giá nghiệp vụ trên frontend.

Không chạy test hoặc gọi API thật. Chỉ rà soát cú pháp/source; chưa xác minh hành vi trình duyệt, ảnh thực tế hoặc giao dịch giỏ/đăng ký trên SQL Server.

## Giai đoạn 3 — Canvas thiết kế (04/12/2026)

Đã thêm `/trang/khach_hang/thiet_ke.html`, nhận `san_pham`, `bien_the` hoặc `ban` trên URL. Chi tiết quy ước, API lưu, xử lý lỗi và các giới hạn tại `THIET_KE_CANVAS.md`. Các mô tả “Canvas chưa có” ở phần giai đoạn 1/2 bên trên là lịch sử, đã được thay bằng liên kết editor ở UI hiện tại.

File mới: `app/static/trang/khach_hang/thiet_ke.html`, `app/static/css/thiet_ke.css`, `app/static/js/thiet_ke.js`, `app/static/js/thiet_ke_canvas.js`, `app/static/js/thiet_ke_du_lieu.js`, `docs/THIET_KE_CANVAS.md`.

File sửa: `app/static/js/api.js` (đọc blob dùng JWT), `app/static/js/khach_hang.js` (liên kết editor), `app/static/trang/khach_hang/chi_tiet.html`, `app/static/index.html`, các tài liệu Frontend/nghiệp vụ/tiến độ/lịch sử.

Fabric.js cố định 5.3.0. Editor hỗ trợ mặt trước/sau theo API, ảnh thật, upload/ảnh đã có, văn bản, di chuyển/resize/xoay/xóa, lớp, Undo/Redo và thuộc tính; giá dự kiến theo các vùng dùng. Người dùng đã chấp thuận quy ước pixel ảnh gốc. Không hỗ trợ tự chuyển hệ tọa độ bản cũ hoặc tự gán vùng ngực/tay lên mặt áo.

API dùng: GET sản phẩm/biến thể/ảnh/vùng, màu/kích thước; GET/POST `/anh-tai-len`, GET `/anh-tai-len/{id}/tep`; GET/POST/PATCH `/thiet-ke` theo router hiện có, POST/PATCH/DELETE thành phần, POST sao chép; GET các đơn/chi tiết đơn để phát hiện bản từng đặt; POST thêm giỏ sau lưu. Không thêm endpoint Backend.

Chưa kiểm thử browser/API thật theo yêu cầu. API lưu nhiều request chưa có atomic save/idempotency; lỗi một phần yêu cầu tải lại đối chiếu. Các giới hạn khác đã liệt kê trong tài liệu Canvas.


## Giai đoạn 3.1 — Nền tảng Studio hiện tại (05/12/2026)

Mục này mô tả entry đang được nạp và thay mô tả hoạt động editor ở mục Giai đoạn 3 phía trên. Giữ lịch sử và mã chỉnh sửa nâng cao cũ để tham khảo, chưa bật chúng trong UI 3.1.

Truy cập qua máy chủ phát triển hiện có:
`http://127.0.0.1:5173/trang/khach_hang/thiet_ke.html`.
Liên kết từ chi tiết sản phẩm tiếp tục dùng `?san_pham=<ma_san_pham>&bien_the=<ma_bien_the>`. Cần đăng nhập khách hàng bằng module JWT hiện tại; trang không thay cơ chế xác thực.

### Nguồn và chức năng hiện tại

- HTML `trang/khach_hang/thiet_ke.html` nạp controller mới `js/thiet_ke_nen_tang.js`, CSS riêng `css/thiet_ke.css` và lớp `KhungNenTang` thêm trong `js/thiet_ke_canvas.js`.
- Tái sử dụng `api.js`, `xac_thuc.js`, `giao_dien.js`, `san_pham.js`, CSS chung và ảnh logo hiện tại. Không sửa các module này trong nhiệm vụ.
- Chọn sản phẩm, màu/cỡ theo biến thể thật; hiển thị giá và tồn kho. Nhận mã từ URL, kiểm tra lựa chọn hợp lệ, xử lý rỗng/lỗi và tải lại.
- Bốn nút góc nhìn; ảnh mặt trước/sau lấy đúng biến thể hoặc ảnh chung được ghi nhãn rõ. Không dùng ảnh biến thể khác hoặc tự suy ra bên tay từ ảnh bên hông.
- Vùng in lấy toàn bộ từ API, lọc theo góc: mặt trước gồm mat_truoc/nguc_trai/nguc_phai; mặt sau/tay trái/tay phải theo tên. Không hardcode tọa độ, kích thước, số bản ghi hoặc giá.
- Fabric.js cố định 5.3.0, Lucide 0.468.0. Canvas chỉ xem: nền áo và đường vùng in không tương tác và excludeFromExport, không thuộc danh sách thành phần.
- Giữ quy ước đã chốt: pixel ảnh áo gốc, gốc trên trái. Co giãn/zoom/căn giữa dùng viewport, tọa độ đối tượng giữ nguyên. Vùng vượt ảnh gốc bị báo lỗi cấu hình, không tự thu nhỏ hoặc đổi hệ tọa độ.
- Cấu trúc bộ nhớ `du_lieu_thiet_ke` có sản phẩm/biến thể/góc/vùng đang chọn, metadata kích thước ảnh theo góc và mảng thành phần riêng; bước sau sẽ dùng ma_vung_thiet_ke cùng góc nhìn cho mỗi thành phần. Chuyển góc không xóa mảng thành phần, nhưng UI 3.1 chưa tạo/khôi phục thành phần.
- Bảng giá hiển thị GiaBan của biến thể và GiaIn từng vùng. Chưa có thành phần nên chưa tính phí in; tổng dự kiến cho một áo chỉ gồm giá áo. Giá NULL báo chưa cấu hình. Không gọi API thêm giỏ hoặc tự quyết định giá chính thức.
- Dùng ảnh HTTP(S)/tệp Static thật. Đường dẫn data:/blob:/javascript: không được dùng ở màn hình này; ảnh lỗi/CORS/thiếu được báo rõ, không dùng mockup thay thế.

### API được đọc

GET `/san-pham`, `/san-pham/{id}`, `/san-pham/{id}/bien-the`, `/san-pham/{id}/hinh-anh`, `/san-pham/{id}/vung-thiet-ke`, `/mau-sac`, `/kich-thuoc`; guard hiện có đọc `/auth/me`. Các đường dẫn trên được module Fetch gửi qua proxy /api hiện tại. Không tạo endpoint mới.

### Giới hạn và hướng xử lý

Schema ảnh hiện cho phép mat_truoc/mat_sau/ben_hong/chi_tiet/khac, chưa định danh tay_trai/tay_phai. Vì vậy hai thumbnail tay vẫn có mặt trong UI, bấm sẽ nêu thiếu ảnh; có vùng tay trong API thì vẫn liệt kê vùng nhưng không vẽ chồng lên ảnh đoán. Không dùng anh_phu làm nền áo vì chưa có hợp đồng rõ cho ảnh nền và hệ tọa độ.

Schema thành phần hiện chỉ có mat_truoc/mat_sau. Để bật thiết kế tay ở bước sau cần đề xuất và được chấp thuận mở rộng hợp đồng ảnh/góc của thành phần; quản trị cần cung cấp ảnh từng góc/màu đúng hệ pixel và cấu hình vùng tương ứng. Chưa sửa Backend/DB để giải quyết các thiếu hụt này.

Upload, thêm chữ, kéo thả, Undo/Redo, lưu, sao chép, mở bản đã lưu và thêm giỏ chưa hoạt động ở entry 3.1. URL `?ban=...` báo rõ chưa hỗ trợ thay vì mở như bản mới; liên kết từ danh sách bản thiết kế do đó chưa dùng lại được trong UI này. `thiet_ke.js`, `thiet_ke_du_lieu.js` và `KhungThietKe` cũ vẫn được giữ nguyên mã nguồn, nhưng HTML không nạp controller cũ. Cần nối lại có chọn lọc theo nhiệm vụ sau; không coi các tính năng cũ là đã được kiểm chứng chỉ vì source còn tồn tại.

Chỉ kiểm tra cú pháp JavaScript bằng Node và đối chiếu DOM/import/source. Không chạy test, trình duyệt, API thật hoặc SQL Server trong nhiệm vụ này. Chưa xác minh ảnh/dữ liệu thực tế, CDN/CORS và responsive trên thiết bị.

Tham khảo API Fabric dùng cho viewport: [Fabric 5 Canvas](https://fabric5.fabricjs.com/docs/fabric.Canvas.html), [StaticCanvas.setViewportTransform](https://fabric5.fabricjs.com/docs/fabric.StaticCanvas.html#setViewportTransform).


## Task 3.2 — Canvas tương tác (05/12/2026)

Tiếp tục entry và bố cục 3.1, thêm module `js/thiet_ke_tuong_tac.js` với `KhungTuongTac extends KhungNenTang`. Controller nền tảng dùng lớp này; không khởi tạo Canvas thứ hai hoặc nạp editor nâng cao cũ. Các mô tả “chỉ xem/khóa upload và chữ” ở 3.1 là lịch sử, được thay bằng phạm vi dưới đây.

- Upload từ bộ chọn hoặc kéo thả vào panel, từng tệp JPG/JPEG/PNG tối đa 5 MiB. Gửi FormData trường `tep` qua POST `/anh-tai-len`; Backend kiểm tra nội dung thật, 25 triệu pixel và kích thước sau chuẩn hóa. GET `/anh-tai-len` liệt kê ảnh của chủ JWT; GET `/anh-tai-len/{id}/tep` đọc blob có JWT. Blob URL chỉ dùng trong trình duyệt, không đưa vào payload. Không tự gọi DELETE ảnh.
- Thư viện có loading/rỗng/lỗi và tải lại. Upload chỉ báo thành công khi POST thành công; mất kết nối/timeout báo kết quả chưa rõ, yêu cầu đối chiếu thư viện trước khi gửi lại. Upload là thao tác ghi ảnh được yêu cầu; không lưu bản thiết kế.
- Chọn ảnh thêm vào vùng hiện tại, giữ tỷ lệ gốc, căn giữa và thu nhỏ vừa vùng. Văn bản dùng Fabric IText, sửa bằng nhấp đúp hoặc panel; tiếng Việt, font Be Vietnam Pro/Arial/Georgia/Courier New, cỡ và màu. Đậm/nghiêng/căn lề chưa có trường trong Schema nên chưa mở; không nhét thuộc tính vào nội dung/JSON để vượt hợp đồng.
- Chọn, kéo, resize, xoay, nhân bản thành phần, xóa, sắp lớp, căn giữa vùng; nhập X/Y/rộng/cao/góc/thứ tự. Ảnh giữ tỷ lệ khi nhập rộng hoặc cao. Delete bỏ qua input/textarea/select/contenteditable và lúc đang sửa IText. Danh sách lớp chỉ hiện góc hiện tại, bỏ nền/viền.
- Mỗi dòng có khóa tạm riêng và ma_vung_thiet_ke cố định; chuyển vùng chọn không chuyển thành phần. Tái dùng helper hình học kiểm tra bốn góc sau xoay, trả về vị trí hợp lệ trước nếu thao tác vượt vùng. Pixel ảnh gốc và viewport zoom giữ như 3.1.
- Mảng thành phần giữ các mặt trong RAM; vẽ lại chỉ mặt hiện tại. Đổi biến thể có ảnh khác kích thước khi đã thiết kế sẽ báo lỗi và giữ nháp, không tự quy đổi tọa độ. Đổi sản phẩm cảnh báo bỏ nháp; rời trang có cảnh báo của trình duyệt khi có thành phần. Refresh/đóng tab có thể mất bản nháp.
- Giá dự kiến cập nhật theo biến thể và tập mã vùng có thành phần, mỗi vùng một lần. Xóa hết thành phần một vùng sẽ bỏ phí vùng đó.
- `du_lieu_chuan_bi()` chuẩn bị metadata pixel và thông tin BanThietKe, whitelist các trường ChiTietBanThietKe bằng helper hiện có; không đưa khóa client, Fabric JSON, nền áo hoặc viền vùng vào chi tiết. Chưa gọi API lưu thiết kế; Task 3.3 phải kiểm tra lại toàn bản và tích hợp lưu.

Giữ bốn nút góc nhìn/sáu loại vùng nhưng ảnh hai tay và schema mặt tay vẫn thiếu như 3.1; không tạo thành phần tay trên ảnh giả. Ngực trái/phải gắn mã vùng riêng, mat_thiet_ke là mat_truoc. Chưa mở bản đã lưu, sao chép bản, Undo/Redo, lưu hoặc thêm giỏ. Nhân bản thành phần trong RAM khác với sao chép bản thiết kế bằng API.

File mới: app/static/js/thiet_ke_tuong_tac.js. File sửa: app/static/js/thiet_ke_nen_tang.js, app/static/trang/khach_hang/thiet_ke.html, app/static/css/thiet_ke.css. Không sửa lớp nền tảng/helper nghiệp vụ cũ, Backend hay trang chủ.

Chỉ rà soát source, cú pháp JS và ID/import. Không chạy test, trình duyệt, API thật hoặc SQL Server. Chưa xác minh IME tiếng Việt, touch, kéo/xoay và upload qua mạng trên thiết bị thật. Tham khảo [Fabric 5 IText](https://fabric5.fabricjs.com/docs/fabric.IText.html).


## Task 3.3 — Lưu, mở lại, sao chép và lịch sử Canvas (05/12/2026)

Entry vẫn là thiet_ke.html → thiet_ke_nen_tang.js → KhungTuongTac của Task 3.2. Đã nối helper luu_ban hiện có, không bật controller thiet_ke.js cũ. Danh sách tài khoản đã dùng GET /thiet-ke/cua-toi và liên kết ?ban=<mã>, nay mở được trên entry studio.

- Lưu lần đầu POST /thiet-ke, các lần sau PATCH /thiet-ke/{mã}. Giữ mã dòng riêng khỏi lịch sử Undo; POST/PATCH/DELETE thành phần theo các endpoint có thật. Payload whitelist chỉ gồm thành phần khách ở mọi mặt được hỗ trợ, giữ mã vùng, chữ/ảnh và hình học. Lưu metadata pixel, kích thước ảnh từng mặt và mã biến thể trong hai trường chuỗi có sẵn.
- Kiểm tra toàn bộ thành phần, vùng, ảnh gốc của các mặt đang dùng trước khi ghi. Bản rỗng tiếp tục bị chặn theo quyết định Canvas trước đó. Khóa thao tác khi lưu; có đang lưu, đã lưu, chưa lưu, lỗi lưu và beforeunload cho thay đổi chưa lưu.
- API chưa lưu nguyên tử. Một request ghi thất bại hoặc phản hồi chưa rõ có thể để lại dữ liệu một phần; UI báo lỗi và khóa lưu lại, yêu cầu mở bản từ Tài khoản để đối chiếu. Giữ mã bản ngay khi POST trả về. Helper đọc dấu vết trước khi cập nhật và kiểm tra đơn hàng; đây chưa phải kiểm soát đồng thời nguyên tử phía server.
- Mở bản bằng GET /thiet-ke/{mã} kiểm tra chủ sở hữu ở Backend, khôi phục đúng sản phẩm/biến thể, font/màu, tọa độ/kích thước/góc/lớp theo mặt. Chỉ đọc dữ liệu khi mở. Bản cũ thiếu metadata pixel, mã biến thể, vùng/kích thước hoặc loại thành phần chưa hỗ trợ được báo rõ và khóa chỉnh sửa. Không tự chọn biến thể thay thế hoặc chuyển đổi dữ liệu cũ.
- Phát hiện bản từng đặt bằng danh sách và chi tiết đơn hiện có, gồm cả đơn hủy. Bản đã đặt chỉ xem theo cấu hình ảnh/vùng hiện tại; công cụ bị khóa, có “Thiết kế tiếp từ mẫu này”. POST /thiet-ke/{mã}/sao-chep với body {} tạo bản độc lập rồi điều hướng sang mã mới. Kết quả sao chép chưa rõ chặn bấm lại và hướng dẫn kiểm tra Tài khoản.
- Undo/Redo tối đa 40 thao tác (41 trạng thái) cho toàn bộ mảng thành phần. Ghi khi kết thúc kéo/resize/xoay, sửa chữ, thêm/xóa/nhân bản/sắp lớp/đổi thuộc tính. Ctrl+Z, Ctrl+Shift+Z, Ctrl+Y tránh input, textarea, select, contenteditable và nhập chữ Fabric. Chuyển góc giữ lịch sử, không gọi API ghi từ Undo/Redo.

Hai tay áo tiếp tục chờ Backend theo lựa chọn người dùng “Chỉ làm frontend Task 3.3, để Backend sau”. Bốn nút góc và ánh xạ sáu vị trí vẫn có, các tay thiếu ảnh/hợp đồng được thông báo. Giỏ hàng dành Task 3.4.

Chỉ rà soát tĩnh và cú pháp, không chạy test, browser hay API thật. Chưa xác minh tương tác/IME/touch, mạng, ảnh và schema SQL Server thực tế. Font hiển thị phụ thuộc font có sẵn/tải được trên thiết bị. GET thiết kế chưa có cờ dữ liệu sản xuất, nên UI dựa vào đơn hàng; Backend vẫn là nơi khóa cuối cùng và trả 409 khi cần.


### Hoàn thiện tích hợp Task 3.3 — 05/12/2026

Bổ sung khóa điều khiển khi đang tải/khôi phục hoặc công cụ đang bận, ghi lịch sử chữ trước đổi góc và đồng bộ tên chuẩn hóa sau lưu. Trạng thái khóa tạm tách khỏi chi_xem để việc khôi phục bản có thể sửa vẫn kiểm tra vùng in. Helper lưu kiểm tra mã response và đối chiếu dữ liệu đọc lại toàn bản, gồm số lượng/mã dòng, toàn bộ trường thành phần, tên và metadata, trước khi báo thành công. Sai lệch được báo theo trường hợp lưu chưa đầy đủ và yêu cầu tải lại đối chiếu. Lượt này chỉ rà soát tĩnh/cú pháp, chưa xác minh browser/API thật và không chạy test.


## Task 3.4 — Giá và thêm giỏ (05/12/2026)

Studio hiện có input số lượng, giá áo, phí từng vùng/tổng phí, đơn giá và tổng tiền dự kiến. Phí tính theo tập ma_vung_thiet_ke trên toàn bộ mảng thành phần, gồm mọi góc có dữ liệu, vùng rỗng tính 0. Tái dùng helper tiền BigInt, không gửi giá từ client. Hỗ trợ tạo/lưu hai tay vẫn chờ Backend như đã ghi ở 3.3.

Nút thêm giỏ xác thực lại khách hàng, kiểm tra số nguyên/tồn mới nhất gồm số áo cùng biến thể đã ở giỏ, lưu qua Task 3.3 rồi POST /gio-hang/chi-tiet với ba trường ma_ban_thiet_ke, ma_bien_the, so_luong. Bản khóa từng đặt được dùng lại mã đã lưu khi mở hợp lệ và dấu vết không đổi. Khóa điều khiển trong lúc xử lý; chặn lặp cùng trạng thái đã thêm và chặn retry trong phiên khi POST không rõ kết quả. Tải lại số lượng Header qua GET /gio-hang, hiển thị đơn giá Backend và thành tiền vừa thêm. GET Header lỗi sau POST thành công được báo riêng trong kết quả thêm, không gửi POST lần nữa.

Đường dẫn mới /trang/khach_hang/gio_hang.html nạp /js/gio_hang.js, guard khách hàng và đọc GET /gio-hang. Có giá hiện tại từng dòng, mức phí từng vùng, giá lúc thêm khi thay đổi, tổng tiền hàng và số áo, tải lại/đi tiếp. Từ studio chuyển sang giỏ có ?ban=<mã> để quay về bản đã lưu. Trang giỏ đang chỉ xem; sửa/xóa/checkout là phần chưa triển khai. Header chung và homepage được giữ nguyên, số áo sau thêm cập nhật ở Header studio.

Chỉ rà tĩnh/cú pháp, không chạy test hoặc browser/API thật. API thêm giỏ chưa có idempotency phía server, API lưu chưa nguyên tử. Kết quả không rõ cần mở giỏ đối chiếu trước khi thêm lại. GET giỏ có thể trả lỗi cho dữ liệu cũ thiếu vùng/giá, giao diện hiển thị lỗi từ Backend.


## Task 3.5 — Đồng bộ hai tay áo (05/12/2026)

thiet_ke_nen_tang.js lấy ảnh tay_trai/tay_phai từ API đúng biến thể hoặc ảnh chung theo cách chọn ảnh sẵn có. Bỏ giới hạn lưu/mở lại chỉ hai mặt trong controller. Cùng KhungTuongTac hiện có để thêm ảnh/chữ, di chuyển/resize/xoay, lưu mọi mặt, mở lại và Undo/Redo. Sáu vị trí vẫn lấy từ API, metadata pixel ảnh gốc cho bốn góc tiếp tục dùng trường chuỗi có sẵn. Thiếu ảnh tay đúng bên hoặc vùng cấu hình thì hiển thị lý do, không dùng ảnh bên hông thay thế. Migration 18_1_HaiTayAo.sql đã áp dụng sau xác nhận, Backend cần nạp source mới nếu tiến trình đang chạy chưa tự reload.

## Task 4.1 — Giỏ hàng tương tác (05/12/2026)

Giữ route gio_hang.html và gio_hang.js từ 3.4, bổ sung css/gio_hang.css chỉ dùng cho trang giỏ. Bố cục hai cột, sản phẩm bên trái/tóm tắt bên phải; từ 900px xếp một cột. Card sáng, nhãn áo trơn/thiết kế, ảnh đúng biến thể hoặc ảnh chung thật, tên áo/màu/cỡ/SKU và liên kết mở bản thiết kế. Đọc tên/ảnh qua GET /san-pham/{id}, /san-pham/{id}/hinh-anh và màu/cỡ qua /mau-sac, /kich-thuoc. Metadata lỗi có nhãn thiếu/mã tham chiếu, không thay bằng sản phẩm/ảnh giả. Tải metadata sản phẩm tối đa bốn sản phẩm đồng thời.

Giá áo, phí từng vùng gồm hai tay, đơn giá, thành tiền, số áo và tiền hàng dùng response GET /gio-hang. Cảnh báo gia_da_thay_doi hiển thị giá lúc thêm và giá hiện tại. Header trang giỏ có số áo và cập nhật sau thao tác, khi giỏ trống là 0.

Nút −/+ và input gửi PATCH /gio-hang/chi-tiet/{id} với so_luong tuyệt đối, nút Xóa gọi DELETE cùng đường dẫn. Số lượng nguyên 1..2147483647, giảm ở 1 bị khóa, dùng Xóa để bỏ dòng. Backend kiểm tra tổng tồn cho mọi dòng cùng biến thể. Khóa toàn bộ điều khiển lúc ghi, GET lại sau thành công để cập nhật giá/tổng. Lỗi ghi không rõ kết quả hoặc GET sau ghi lỗi yêu cầu tải lại đối chiếu, không tự retry ghi hoặc giữ tổng giả. Các dòng cũ có thể vẫn hiển thị trong trạng thái lỗi nhưng bị khóa, tóm tắt và Header chuyển chưa xác định.

Nút tiến hành đặt hàng được chuẩn bị cho Task 4.2 và còn disabled. Chưa nối checkout/thanh toán/mã giảm giá. Chỉ rà soát tĩnh/cú pháp/import, không chạy test hoặc mở browser/API nghiệp vụ thật, chưa xác minh responsive/tương tác trên thiết bị.


## Task 4.2 — Đặt hàng (05/12/2026)

Route /trang/khach_hang/dat_hang.html nạp /js/dat_hang.js và /css/dat_hang.css. Giỏ hàng mở nút tiến hành đặt khi có dữ liệu và không bận/lỗi đối chiếu. Trang đặt nền nội dung trắng, desktop hai cột giao hàng trái/tóm tắt phải và một cột từ 900px. Guard khách hàng, điền tên/điện thoại từ /auth/me, các trường bám giới hạn TaoDonHang. Backend hiện không có API đọc địa chỉ lưu sẵn.

GET /gio-hang cung cấp giá áo/phí vùng/đơn giá/số lượng/thành tiền/tổng. Tên/màu/cỡ đọc từ API sản phẩm/màu/kích thước, có fallback mã tham chiếu khi metadata lỗi. Phí vận chuyển dự kiến 0 theo service hiện tại. Trước POST, đọc lại giỏ và kiểm tra tồn tổng biến thể, nếu giỏ/giá đổi thì cập nhật và yêu cầu kiểm tra lại. POST /don-hang chỉ gửi bốn trường giao hàng và phuong_thuc_thanh_toan:'cod'. Lựa chọn cod bắt buộc được hiển thị là Thanh toán khi nhận hàng, không tích hợp thanh toán hoặc mã giảm giá.

Khóa form/nút lúc gửi, giữ trường nhập khi lỗi, không có lệnh client trừ tồn/xóa giỏ. Dấu gửi theo tài khoản trong sessionStorage chặn retry sau mạng/timeout/5xx hoặc reload giữa lúc gửi, khách đối chiếu đơn trước khi mở lại nút. Không lưu nội dung trường cá nhân trong bộ nhớ phiên. Cơ chế này không thay thế idempotency/version Backend và không đồng bộ khóa giữa thiết bị.

Khi thành công hiển thị thông tin đơn từ response, đọc GET /don-hang/{id} để lấy các dòng đã lưu, GET /gio-hang để cập nhật Header. Lỗi đọc sau tạo không đổi thành thất bại đặt đơn. URL ?don=<id> dùng làm trang xem đơn, chỉ GET và được API kiểm tra chủ sở hữu, refresh không POST lại. Có nút Xem đơn hàng/tiếp tục mua sắm. Chi tiết đơn chỉ dùng đơn giá và thành tiền lịch sử được API trả, không tự tách lại phí theo giá hiện tại.

Chỉ rà cú pháp/ID/import/source, không chạy test/browser/API thật, chưa xác minh giao diện và giao dịch thực tế. Giữ nguyên Backend/database và homepage.


## Task 4.3 — Quản lý đơn cá nhân (05/12/2026)

Route /trang/khach_hang/don_hang.html (?don=<id>, tùy chọn trang_thai=<giá trị Schema>) dùng js/don_hang.js và css/don_hang.css. Liên kết Đơn hàng của tôi ở tài khoản và Xem đơn hàng của checkout 4.2 mở route này. URL xem đơn ?don của trang đặt hàng cũ tiếp tục chỉ đọc như trước.

Danh sách GET /don-hang/cua-toi, chi tiết GET /don-hang/{id}, lọc client theo đúng Schema. Hiển thị đơn giá/thành tiền đã lưu, người nhận/địa chỉ và phương thức thanh toán trả về, tổng tiền có khoản giảm đã lưu nếu đơn cũ có. Không có chức năng áp mã hoặc thanh toán mới. API chưa trả lịch sử và trường phương thức nhận hàng riêng, giao diện ghi rõ và chỉ dùng ngày đặt/cập nhật/trạng thái hiện tại có thật.

Hủy trực tiếp cho đơn chờ xác nhận, yêu cầu hủy cho đơn đã xác nhận/đang xử lý chưa có yêu cầu chờ. Dialog xác nhận với lý do tối đa 450 theo Schema, POST đúng /huy hoặc /yeu-cau-huy. Khóa khi gửi, đọc lại danh sách/chi tiết sau thành công, lỗi kết quả chưa rõ yêu cầu tải lại đối chiếu. Backend hoàn tồn và ghi trạng thái, frontend chỉ hiển thị kết quả API.

js/xem_san_xuat.js xem dữ liệu du_lieu_san_xuat có trong dòng đơn. Có bảng mọi thành phần và bố cục bốn góc bằng Fabric.StaticCanvas 5.3.0, ảnh nhúng đã bảo toàn, tọa độ/vùng/lớp theo metadata pixel. Không thao tác ghi. Thiếu metadata/ảnh/font được báo, bảng dữ liệu vẫn có. Dữ liệu bảo toàn hiện không chứa ảnh nền áo, bố cục là hình in trên nền trắng với vùng hướng dẫn, không khẳng định đó là ảnh áo sản xuất lịch sử. Có liên kết Studio hiện tại được ghi nhãn riêng.

Đặt lại dòng thiết kế có snapshot dùng mã cũ, biến thể cũ và số lượng chọn để POST /gio-hang/chi-tiet sau kiểm tra tồn/giỏ, giá hiện tại từ Backend, cập nhật Header. Thiếu snapshot/biến thể ngừng bán không giả thiết kế thay thế, có thể mở Studio sao chép. Lỗi thêm giỏ không rõ kết quả chặn gửi tiếp trong trang, không tự retry. Chưa kiểm chứng giao diện/API thật, chỉ rà cú pháp/source, không chạy test.


## Task 5.1 — Layout/Dashboard nhân viên (05/12/2026)

Entry /trang/nhan_vien/tong_quan.html được nâng từ khung giai đoạn 1, nạp js/nhan_vien_tong_quan.js và css/nhan_vien.css. Layout chung nằm trong js/nhan_vien_layout.js, tái dùng Fetch/JWT/yeu_cau_vai_tro/dang_xuat/formatter/icon/helper trạng thái hiện có. Không nạp trang.js hoặc bo_cuc_noi_bo cũ trên entry này để tránh hai bộ khởi tạo. Trang quản trị và khách hàng không thay đổi.

Các trang nhân viên sau có thể dùng cùng stylesheet và gọi khoi_tao_layout_nhan_vien(), cung cấp body data-trang-nhan-vien và các khung nv-cho/nv-khung/nv-noi-dung/nv-nen-menu, data-nv-sidebar (id nv-sidebar)/data-nv-header như tong_quan.html. Helper xác thực vai trò nhan_vien qua /auth/me trước khi dựng layout và hiển thị nội dung. Sai vai trò chuyển về trang tương ứng, thiếu phiên chuyển đăng nhập. Backend vẫn kiểm tra quyền ở các endpoint. Không dựa vào vai trò giải mã từ JWT.

Sidebar đen, nội dung sáng, mục hiện tại aria-current; Đơn hàng/Sản xuất/Giao hàng/Yêu cầu hủy hiện disabled với nhãn Chưa mở. Tài khoản chỉ xem thông tin thực tế trong dialog và Đăng xuất dùng helper có sẵn. Header có tên/email, mobile menu overlay có bàn phím và quản lý focus.

Dashboard chỉ gọi GET /don-hang/nhan-vien/danh-sach và GET /don-hang/nhan-vien/yeu-cau-huy sau guard. Tổng hợp tại client vì chưa có API thống kê riêng cho nhân viên. Chờ xác nhận = cho_xac_nhan; đang sản xuất = dang_xu_ly + dang_in; đang giao = dang_giao; yêu cầu hủy lấy nguồn API yêu cầu chờ. Người dùng đã chọn hiển thị Đang giao thay Chờ giao vì Backend chưa có trạng thái chờ giao. Các mã nhóm/nhãn đối chiếu đúng Schema, không tạo trạng thái mới hay số liệu mẫu.

Bảng chứa các đơn chưa hoàn tất cho_xac_nhan/da_xac_nhan/dang_xu_ly/dang_in/dang_giao và yêu cầu hủy, gộp theo mã đơn, sắp ngày đặt cũ nhất, có bộ lọc công việc. Chỉ xem tổng quan, không gọi GET chi tiết từng đơn hoặc các request xử lý. Hai nguồn tải song song độc lập bằng allSettled, nguồn lỗi giữ dấu —/nhãn chưa tải, phần còn thành công vẫn được xem. Dữ liệu giữa hai GET không có cùng snapshot/transaction; nút làm mới đọc lại cả hai nguồn. Không gọi API /thong-ke hoặc endpoint quản trị.

File mới css/nhan_vien.css, js/nhan_vien_layout.js, js/nhan_vien_tong_quan.js; sửa trang/nhan_vien/tong_quan.html. Chỉ rà cú pháp/ID/import/source, không chạy test hoặc browser/API thật. Chưa xác minh dữ liệu/vai trò/responsive trên môi trường chạy thực tế. Không sửa Backend/database hoặc thêm chức năng xử lý đơn.


## Task 5.2 — Danh sách và xác nhận đơn nhân viên (05/12/2026)

Route /trang/nhan_vien/don_hang.html, tùy chọn ?don=<id>, nạp nhan_vien_don_hang.js/css và layout 5.1. Sidebar Đơn hàng đã mở, có aria-current; mã đơn ở Dashboard dẫn tới chi tiết trên trang này. Các mục sản xuất/giao hàng/yêu cầu hủy vẫn ghi Chưa mở.

API sử dụng GET /don-hang/nhan-vien/danh-sach, GET /don-hang/nhan-vien/{id}, PATCH /don-hang/nhan-vien/{id}/trang-thai. Sau guard nhan_vien mới gọi dữ liệu. Danh sách summary chưa có số áo, tên khách hàng, tìm kiếm hoặc phân trang server. Client lấy số áo và tên người nhận từ chi tiết, tải theo lô tối đa bốn request, chỉ giữ metadata nhỏ cho bảng; dữ liệu thiết kế đầy đủ chỉ giữ cho đơn đang xem. API chi tiết có mã tài khoản và tên người nhận, không có tên chủ tài khoản. UI ghi đúng hai trường này và tìm mã đơn/tên người nhận có bỏ dấu, không gán người nhận thành tên chủ tài khoản.

Lọc trạng thái theo các giá trị Schema hiện có, sắp ngày mới/cũ hoặc tiền cao/thấp bằng helper tiền BigInt, phân trang client 10/20/50. Không gửi tham số phân trang/tìm kiếm chưa có trong API. Trong lúc bổ sung người nhận/số áo có tiến độ, request lỗi hiển thị thiếu thông tin/dấu — và cảnh báo tìm tên chưa đầy đủ. Không hiển thị số 0 giả khi chưa tải.

Chi tiết có tài khoản/người nhận/địa chỉ/ghi chú/phương thức đã lưu, các dòng sản phẩm/màu/cỡ/số lượng/đơn giá/thành tiền đã lưu và bản thiết kế. Tái dùng xem_san_xuat.js cho dữ liệu bảo toàn chỉ đọc, không mở Studio của khách hoặc thêm xử lý sản xuất. Bản cũ thiếu snapshot được báo rõ.

Chỉ mở xác nhận cho cho_xac_nhan chưa có yêu cầu hủy chờ. Dialog xác nhận, đọc lại điều kiện trước PATCH {trang_thai:'da_xac_nhan'}, Backend quyết định hợp lệ cuối cùng. Khóa thao tác lúc gửi/không cho đóng dialog khi ghi, lỗi chưa rõ hoặc trạng thái đã đổi yêu cầu tải lại chi tiết, không tự retry PATCH hay chuyển bước khác. Sau thành công đọc lại danh sách và chi tiết. Dashboard đọc lại khi quay về/hiện tab, đồng thời nhận storage event từ marker tdo_nhan_vien_don_cap_nhat (chỉ mã đơn/thời điểm) để cập nhật nếu đang mở tab khác. Storage bị chặn vẫn có cơ chế tải lại khi quay lại Dashboard. Nguồn GET không có snapshot đọc nguyên tử.

Giới hạn số API: để tìm người nhận trên toàn bộ danh sách và có số áo, hiện cần một GET chi tiết cho mỗi đơn. Response chi tiết kèm dữ liệu sản xuất có thể lớn dù cache bảng chỉ giữ thông tin nhỏ; API phân trang và tên khách hàng cần thay đổi Backend ở nhiệm vụ khác nếu được giao. Chỉ rà cú pháp/ID/import/source, không chạy test/browser/API thật, chưa xác minh mạng/responsive/quyền trên môi trường chạy.


## Task 5.3 — Quản lý sản xuất nhân viên (05/12/2026)

Trang /trang/nhan_vien/san_xuat.html (tùy chọn ?don=<id>) dùng layout/guard nhan_vien hiện có, CSS bảng/chi tiết của 5.2 và phần bổ sung nhan_vien_san_xuat.css. Sidebar Sản xuất được kích hoạt; Dashboard dẫn đơn da_xac_nhan/dang_xu_ly/dang_in sang phiếu sản xuất, đơn có yêu cầu hủy vẫn dẫn tới chi tiết đơn. Giữ nền sáng, sidebar đen, nhấn #7CFF4F; không thêm thư viện hiệu ứng.

GET /don-hang/nhan-vien/danh-sach lấy summary rồi lọc đúng ba trạng thái sản xuất tại client, tìm mã đơn, sắp ngày cũ/mới và phân trang 10/20/50. Chỉ GET /don-hang/nhan-vien/{id} cho đơn được chọn, không đọc chi tiết tất cả đơn để dựng bảng. Phiếu hiển thị sản phẩm/biến thể, màu, size, số áo từng dòng/tổng số áo, ghi chú và trạng thái hiện tại. Luồng ba bước chỉ đánh dấu bước hiện tại, không suy diễn lịch sử đã hoàn thành.

Tái dùng tao_xem_san_xuat với tùy chọn thứ ba {cong_cu:true}. Viewer giữ nguồn chi_tiet[].du_lieu_san_xuat, có bốn góc và tên sáu vị trí in theo vùng đã bảo toàn, bảng nội dung ảnh/chữ, mã vùng, tọa độ, kích thước, góc xoay, font/màu/cỡ chữ và thứ tự lớp. Chỉ trang sản xuất bật phóng bố cục 100/150/200%, dialog xem ảnh nhúng ở kích thước gốc và tải ảnh nhúng/ảnh preview có sẵn. Các nơi gọi viewer bằng hai tham số giữ chế độ cũ. Không lấy dữ liệu thiết kế hiện tại, không giả nền áo, không xuất ảnh dàn trang/tệp in vật lý. Thiếu snapshot/ảnh/metadata báo rõ và giữ bảng dữ liệu đọc được; tải ảnh không tái tạo phần còn thiếu. Font hiển thị phụ thuộc thiết bị/font tải được.

Chỉ PATCH /don-hang/nhan-vien/{id}/trang-thai với da_xac_nhan → dang_xu_ly (Bắt đầu sản xuất) hoặc dang_xu_ly → dang_in (Chuyển sang đang in). Dialog ghi rõ hai trạng thái, khóa thao tác lúc ghi, GET đối chiếu trạng thái/yêu cầu hủy trước PATCH, kiểm tra mã/trạng thái response. Backend tiếp tục kiểm tra quyền, khóa và quy trình. Lỗi hoặc kết quả chưa rõ yêu cầu đọc lại phiếu, không tự retry PATCH. Thành công đọc lại danh sách/chi tiết và phát marker tdo_nhan_vien_don_cap_nhat cho Dashboard hiện có; không lưu nội dung đơn hoặc ảnh vào storage. Có loading/lỗi/thử lại/rỗng, chống response cũ ghi đè lần đọc mới và làm mới khi phục hồi trang/nhận thay đổi ở tab khác.

Backend chưa có tiến độ từng áo/phần trăm hoặc trạng thái in xong riêng: dang_in kế tiếp là dang_giao, bước giao hàng chưa mở ở Task 5.3. Yêu cầu hủy chờ chặn chuyển bước, chưa có xử lý hủy trên trang này. Danh sách vẫn tải đầy đủ summary vì API chưa phân trang server. Không sửa Backend/database, không chạy test/browser/API thật; chỉ rà cú pháp, ID/import/asset và logic tĩnh. Chưa xác minh HTTP, hiển thị font, tải ảnh và responsive thực tế.


## Task 5.3 — Gộp xử lý đơn hàng nhân viên (06/12/2026, hiện hành)

Theo yêu cầu mới, mục này thay phạm vi màn hình sản xuất riêng ngày 05/12/2026 phía trên. Chức năng nằm tại /trang/nhan_vien/don_hang.html của Task 5.2, có ?don=<id>. Sidebar chỉ còn một mục Quản lý đơn hàng cho xác nhận/sản xuất/giao hàng, bỏ hai mục Sản xuất và Giao hàng. Dashboard luôn dẫn mã đơn về trang chung; các card/nhóm lọc sản xuất và đang giao vẫn dùng trạng thái thực tế. URL san_xuat.html cũ chỉ chuyển hướng về don_hang.html, giữ query; module sản xuất cũ chỉ còn chuyển hướng, CSS riêng đã gỡ sau khi chuyển kiểu dáng viewer vào nhan_vien_don_hang.css.

Chi tiết bật công cụ viewer bảo toàn hiện có {cong_cu:true}: bốn góc mat_truoc/mat_sau/tay_trai/tay_phai, sáu vị trí có cả nguc_trai/nguc_phai, ảnh/chữ và thông số từng thành phần. Có phóng bố cục, xem/tải ảnh nhúng khi dữ liệu có sẵn; không lấy thiết kế hiện tại hoặc tạo nền áo thay lịch sử. Snapshot cũ thiếu vẫn báo rõ.

Chỉ hiện nút bước tiếp theo theo service: cho_xac_nhan → da_xac_nhan → dang_xu_ly → dang_in → dang_giao → da_giao. Không có chọn trạng thái tùy ý/quay lùi; da_giao và da_huy chỉ xem. Yêu cầu hủy khác NULL chặn chuyển bước đúng Backend; xử lý yêu cầu hủy vẫn chưa triển khai. Dùng nguyên GET danh sách/chi tiết và PATCH /don-hang/nhan-vien/{id}/trang-thai với trường trang_thai, không đổi contract.

Dialog ghi rõ mã đơn/trạng thái cũ/mới; giữ đích thao tác đã xác nhận, GET kiểm tra trạng thái cũ và yêu cầu hủy trước PATCH, khóa gửi lặp/đóng lúc ghi. Lỗi hoặc kết quả chưa rõ khóa tiếp đến khi đọc lại chi tiết; không tự retry ghi. Thành công GET lại danh sách/chi tiết và phát marker Dashboard hiện có. Trang chung đọc lại khi quay về bằng BFcache/nhận storage event; nếu đang đọc/ghi hoặc mở dialog thì chờ làm mới để không đổi dữ liệu đang xác nhận. Guard nhan_vien giữ nguyên.

Giới hạn API trước đó còn giữ: không có tên chủ tài khoản/phân trang server/tiến độ từng áo/mốc in xong riêng/lịch sử trạng thái trong response; đọc thêm chi tiết để tìm người nhận và đếm áo. Giao hàng chỉ cập nhật trạng thái có sẵn, chưa tích hợp hãng vận chuyển. Không có phân hệ nhà sản xuất, bảng hoặc vai trò mới. Chỉ rà tĩnh/cú pháp/ID/import/asset, không chạy test/browser/API thật, không sửa Backend/database hoặc commit/push.


## Task 5.4 — Xử lý yêu cầu hủy nhân viên (06/12/2026)

Route /trang/nhan_vien/yeu_cau_huy.html, tùy chọn ?don=<id>, dùng chung nhan_vien_don_hang.js/CSS, layout/guard nhan_vien và viewer thiết kế bảo toàn hiện có. Sidebar Yêu cầu hủy đã mở; mã đơn đang có yêu cầu hủy trên Dashboard dẫn đến trang này. Trang Quản lý đơn hàng cũng có nút xử lý trong chi tiết khi đơn còn yêu cầu hợp lệ.

Ở chế độ yêu cầu hủy, GET /don-hang/nhan-vien/yeu-cau-huy trả thông tin đơn/người nhận/lý do; không cần GET từng đơn để dựng danh sách. Chỉ GET /don-hang/nhan-vien/{id} khi chọn chi tiết. Bảng có mã đơn, tài khoản/người nhận, trạng thái, lý do, tổng tiền; tìm mã/tên người nhận, lọc da_xac_nhan/dang_xu_ly, sắp theo ngày đặt hoặc tổng tiền và phân trang client. API không có tên chủ tài khoản hoặc thời gian gửi yêu cầu riêng: UI ghi đúng nhãn và không lấy ngay_cap_nhat/ngay_dat làm thời gian yêu cầu. Có loading/lỗi/thử lại/rỗng, giữ dấu thiếu dữ liệu thay vì số liệu giả.

Sau khi xem chi tiết có thể Chấp nhận hủy hoặc Từ chối yêu cầu. Dialog hiển thị quyết định, mã đơn, lý do khách và ô lý do xử lý bắt buộc 1..450 đơn vị UTF-16 theo HuyDonHang; kiểm tra chuỗi không chỉ khoảng trắng. Chấp nhận POST /don-hang/nhan-vien/{id}/huy; từ chối POST /don-hang/nhan-vien/{id}/tu-choi-huy; body chỉ {ly_do}. Không PATCH da_huy hoặc tự sửa tồn. Backend hủy/hoàn tồn trong transaction có khóa, đơn da_huy không hoàn thêm; Backend tiếp tục kiểm tra lịch sử in/giao khi chấp nhận. Từ chối chỉ đóng yêu cầu, giữ trạng thái đơn.

Trước POST đọc lại chi tiết, đối chiếu mã/trạng thái/lý do khách/ngay_cap_nhat với dữ liệu đã xác nhận. Khóa nút/form, không cho đóng dialog khi ghi, chặn thao tác lặp và không tự retry POST. Lỗi hoặc phản hồi chưa rõ khóa quyết định đến khi đọc lại; lý do nhập giữ trong dialog khi lỗi. Kiểm tra response đúng mã và kết quả, sau thành công GET lại danh sách/chi tiết và phát marker tdo_nhan_vien_don_cap_nhat để Dashboard/trang đơn/trang yêu cầu đang mở đọc lại. Không lưu nội dung lý do/đơn vào storage. Hàng đợi làm mới chờ cả hai dialog để không đổi dữ liệu giữa xác nhận. Yêu cầu đã xử lý biến mất khỏi danh sách chờ, đơn không còn đủ điều kiện không có nút xử lý.

Giới hạn Backend: chưa có mã/phiên bản yêu cầu hủy hoặc thao tác nhận quyết định kèm điều kiện version. GET đối chiếu và POST vẫn có cửa sổ cạnh tranh; đặc biệt endpoint hủy nhân viên không yêu cầu còn yêu cầu chờ trong transaction, nên frontend không thể bảo đảm xử lý đúng phiên yêu cầu khi người khác xử lý đồng thời. Cơ chế hoàn tồn một lần vẫn do khóa/idempotency có sẵn của Backend. Không sửa API trong Task này. Chưa có lịch sử xử lý trả qua API, chưa triển khai hoàn tiền/khôi phục lượt giảm giá. Chỉ rà cú pháp/ID/import/asset/logic tĩnh; không chạy test/browser/API nghiệp vụ thật, không sửa Backend/database hoặc commit/push.


## Task 6.1 — Layout và Dashboard quản trị (06/12/2026)

Nâng trang /trang/quan_tri/tong_quan.html từ khung nền tảng sang Dashboard, nạp quan_tri_layout.js, quan_tri_tong_quan.js, quan_tri.css và quan_tri_tong_quan.css. Tái dùng cấu trúc menu/mobile/account từ nhân viên trong file riêng, guard yeu_cau_vai_tro('quan_tri') gọi /auth/me trước nội dung và các API báo cáo. Không sửa CSS/JS/HTML khách hàng hoặc nhân viên. Sidebar đủ chín mục được yêu cầu, ngoài Tổng quan/Đăng xuất các mục nghiệp vụ ghi Chưa mở và disabled; Header có tài khoản thực tế và dialog chỉ xem.

Chỉ ba GET thống kê hiện có: /thong-ke/tong-quan, /thong-ke/gia-tri-don-da-giao và /thong-ke/ton-kho. Form truyền tu_ngay/den_ngay tới hai báo cáo đầu, nhom_theo=ngay|thang|nam tới báo cáo giá trị, nguong_sap_het tới tồn kho. Mặc định toàn thời gian, nhóm tháng, ngưỡng 5 đúng mặc định Backend; không đặt số liệu mẫu. Kiểm tra thứ tự ngày/ngưỡng trước đọc và khóa form lúc tải.

Card tổng đơn/khách và trạng thái/top 5/số áo từ tổng quan. Số sản phẩm hiện tại là số dòng theo_san_pham của API tồn kho (query Backend gồm cả sản phẩm không có biến thể), không lấy số top 5 hay chỉ sản phẩm mở bán. Card giá trị đơn đã giao cộng cac_ky bằng BigInt tiền lẻ, hiển thị theo formatter hiện có, không tính lại giá đơn từ giá hiện tại. Biểu đồ SVG so sánh kỳ với mức cao nhất trong phạm vi; chỉ lấy kỳ API trả, 12 kỳ/trang, kèm bảng giá trị và số đơn chính xác. Nhóm dựa ngày đặt chứ không phải ngày giao; luôn phân biệt với doanh thu thực thu vì Backend chưa có xác nhận thanh toán.

Cảnh báo lấy het_hang/sap_het_hang do API quyết định, gồm cả biến thể ẩn; lọc nhóm và phân trang 10 dòng tại client. API chỉ có mã màu/cỡ nên hiển thị mã tham chiếu, không bịa tên. Tồn kho và tổng sản phẩm luôn là hiện tại, không áp bộ lọc ngày. Các nguồn đọc song song độc lập allSettled, lỗi một nguồn không bỏ báo cáo nguồn khác; chưa tải/lỗi dùng —, dữ liệu rỗng có thông báo và retry/làm mới. Không tự giả kỳ trống là 0; 0 từ dữ liệu rỗng hợp lệ được hiển thị đúng. Các GET không cùng snapshot transaction.

Giới hạn: API tải toàn bộ kỳ/biến thể, client phân trang hiển thị; chưa có doanh thu thực thu, tồn lịch sử hoặc tên màu/cỡ trong báo cáo tồn. Bộ lọc khách theo ngày tạo, đơn theo ngày đặt, tồn hiện tại được ghi rõ. Chỉ layout/Dashboard, chưa CRUD hoặc trang thống kê đầy đủ. Rà cú pháp JavaScript, ID/import/asset và logic tĩnh; không chạy test/browser/API thật, chưa xác minh responsive/quyền/HTTP trên môi trường chạy. Không sửa Backend/database/bảng hoặc commit/push.


## Task 6.2 — Danh mục sản phẩm quản trị (06/12/2026)

Trang /trang/quan_tri/danh_muc.html dùng layout 6.1, module quan_tri_danh_muc.js và CSS riêng. Sidebar Danh mục được mở/active; guard quan_tri trước khi đọc dữ liệu. Ba tab Loại áo/Màu sắc/Kích thước có URL ?tab=loai_ao|mau_sac|kich_thuoc, bàn phím mũi tên/Home/End, tìm tên/mã bỏ dấu và phân trang client 10/20/50. Chỉ tải nhóm đang xem, response lần đọc cũ không ghi đè nhóm mới. Có tải/lỗi/thử lại/rỗng và số mục thực tế.

Đối chiếu API thật: GET/POST /loai-ao, /mau-sac, /kich-thuoc; PATCH /{id} sửa và PATCH /{id}/trang-thai đổi trạng thái. Ba GET chỉ trả trang_thai=true. Không có DELETE ở ba router, nên thao tác hiển thị đúng là Ẩn có dialog xác nhận và gửi {trang_thai:false}, không gọi xóa vật lý, không sửa/xóa sản phẩm hoặc biến thể liên quan. Chưa có danh sách quản trị xem mục đã ẩn; trang này chưa triển khai phục hồi mục ẩn dù PATCH trạng thái có hỗ trợ true theo mã.

Modal thêm/sửa chỉ dùng trường Schema: loại áo ten_loai_ao (100), mo_ta (1000), hinh_anh (500); màu ten_mau (100), ma_hex (20); kích thước ten_kich_thuoc (20), chieu_rong_cm/chieu_dai_cm (Decimal(6,2)), can_nang_goi_y (100). Tên bắt buộc/không chỉ khoảng trắng; kiểm tra độ dài, số đo tối đa bốn số nguyên/hai thập phân và gửi chuỗi decimal, không thêm ràng buộc dương mà Schema chưa có. Trường tùy chọn để trống là NULL khi tạo/đổi rõ ràng; khi sửa chỉ gửi trường thay đổi, giữ nguyên giá trị cũ không chỉnh. Ảnh loại áo là đường dẫn có sẵn, chưa thêm upload. Ô màu chỉ vẽ từ hex hợp lệ 3/4/6/8 ký tự; mã cũ khác vẫn được giữ và hiển thị nguyên văn, không tự đổi màu hoặc siết Schema.

Trước ghi đọc lại danh sách: kiểm tra trùng tên trong nhóm đang hiện (không phân biệt hoa/thường, giữ dấu), loại mã đang sửa ra khỏi đối chiếu; kiểm tra trường sắp sửa chưa bị thay đổi để giảm ghi đè dữ liệu cũ. Backend vẫn quyết định unique/collation, gồm cả tên đã ẩn: lỗi 409 hiển thị trong modal. API ẩn không kiểm tra sử dụng qua FK vì không xóa bản ghi, không bịa thông báo đã xóa hoặc tự cascade. Mọi lỗi Backend được hiển thị nguyên ý.

Khóa nút/form/đóng trong lúc ghi, không tự retry POST/PATCH. Lỗi mạng/5xx/kết quả không rõ yêu cầu đóng modal và đọc lại danh sách trước thao tác tiếp; giữ dữ liệu nhập khi lỗi. Thành công kiểm tra mã response và GET cập nhật; lỗi GET sau ghi báo đã lưu/ẩn nhưng chưa đọc lại, không gửi ghi lần nữa. API chưa có idempotency/version hoặc GET theo mã/GET danh mục ẩn, nên kiểm tra trùng/đồng thời client chỉ bổ sung cho Backend. Không tự đổi Backend/database để bù thiếu DELETE. Chỉ rà cú pháp, ID/import/asset/logic tĩnh; không chạy test/browser/API thật, chưa xác minh CRUD/quyền/modal/responsive thực tế, không commit/push.


## Bổ sung 6.2 — Danh mục đang hiện/đã ẩn (06/12/2026, hiện hành)

Thay giới hạn thiếu danh sách mục ẩn của mục 6.2 trước. Được người dùng cho phép thêm ba GET quản trị: /loai-ao/quan-tri/danh-sach, /mau-sac/quan-tri/danh-sach, /kich-thuoc/quan-tri/danh-sach. Chỉ quan_tri đọc được toàn bộ, dùng nguyên Schema trả về. GET công khai /loai-ao, /mau-sac, /kich-thuoc giữ điều kiện chỉ đang hoạt động và không thêm cơ chế đọc ẩn công khai.

quan_tri_danh_muc.js dùng endpoint quản trị cho tải, kiểm tra tên trùng và đối chiếu trước ghi. Bộ lọc Tất cả (mặc định)/Đang hiện/Đã ẩn áp dụng cùng tìm kiếm/phân trang cho cả ba tab, giữ bộ lọc khi đổi tab hoặc sau ghi. Có cột trạng thái/badge; nút Sửa luôn có ở cả hai trạng thái, nút trạng thái là Ẩn hoặc Khôi phục theo giá trị boolean thực tế.

Dialog ghi rõ hành động/đối tượng, cố định đích bằng đảo trạng thái đã xác nhận; GET lại kiểm tra tên và trạng thái trước PATCH /{id}/trang-thai. Gửi false để ẩn, true để khôi phục, dùng API cũ và kiểm tra response đúng mã/đích. Giữ khóa gửi lặp/lỗi chưa rõ phải đọc lại, không tự retry hoặc đảo chiều nếu nguồn đã đổi. GET cập nhật sau thành công và thông báo khi đối tượng nằm ngoài bộ lọc hiện tại. Sửa dữ liệu không tự khôi phục mục ẩn. Không thay trạng thái hoặc dữ liệu sản phẩm/biến thể liên quan, không xóa/migration.

Rà cú pháp AST/JS, quyền route và ID/asset tĩnh, không test/browser/HTTP thật. Chưa có version/idempotency hoặc phân trang server, các hạn chế đồng thời đã ghi trước vẫn còn.


## Task 6.3 — Sản phẩm, biến thể, giá bán và tồn kho (06/12/2026)

Mở Sidebar Sản phẩm (/trang/quan_tri/san_pham.html) và Tồn kho (/trang/quan_tri/ton_kho.html), dùng layout/guard quan_tri 6.1 và Design System hiện hành. Cả hai trang nạp quan_tri_san_pham.js; modal thêm/sửa/đổi trạng thái biến thể dùng chung module quan_tri_bien_the.js. Không viết luồng cập nhật tồn riêng hoặc đổi thư viện/frontend nền tảng.

API công khai đang lọc hoạt động, nên theo chấp thuận Task 6.3 bổ sung ba GET có dependency quan_tri: /san-pham/quan-tri/danh-sach trả đầy đủ sản phẩm, /bien-the/quan-tri/danh-sach trả đầy đủ biến thể/giá/tồn (kể cả sản phẩm/biến thể ngừng bán), /san-pham/quan-tri/{id}/hinh-anh chỉ đọc ảnh sẵn có để hiển thị đại diện cho cả sản phẩm ngừng bán. Giữ nguyên GET công khai và toàn bộ API ghi, không sửa Schema/Model/database. Ảnh chỉ xem, chưa có nút tạo/sửa/xóa ảnh/vùng thiết kế. Đọc ảnh tối đa bốn request song song theo trang đang xem, cache trong lượt đọc và bỏ response cũ; thiếu/lỗi ảnh có nhãn thật.

Trang sản phẩm hiển thị ảnh thật, tên/mã, loại áo, số biến thể (gồm ngừng bán), tồn tổng cộng bằng BigInt từ toàn bộ biến thể, trạng thái. Tìm tên/mã, lọc loại áo/trạng thái Tất cả/Đang kinh doanh/Ngừng kinh doanh, phân trang client 10/20/50. ?san_pham=<id> mở chi tiết ngay trong trang với mô tả/chất liệu/giá cơ bản và danh sách biến thể. Modal thêm/sửa theo TaoSanPham/CapNhatSanPham: tên tối đa 200 UTF-16, chất liệu 150, loại áo hợp lệ, mô tả và gia_co_ban Decimal(18,2) không âm. Giá cơ bản được ghi rõ là tham khảo; giá áo dùng gia_ban của biến thể. PATCH chỉ trường đổi, giữ nguyên giá trị cũ chưa sửa. Loại áo đang ẩn được giữ khi sửa bản cũ, tạo/đổi sang loại mới theo kiểm tra Backend.

Biến thể tạo qua POST /bien-the với ma_san_pham/ma_mau/ma_kich_thuoc/ma_sku/gia_ban/so_luong_ton. Chỉ thêm khi sản phẩm và màu/cỡ còn hoạt động, SKU bắt buộc tối đa 100 ký tự. Đọc lại toàn bộ biến thể và chặn trùng SKU/tổ hợp kể cả bản đã ngừng; Backend có kiểm tra và UNIQUE cũ. Sửa chỉ gửi gia_ban và/hoặc so_luong_ton đã đổi qua PATCH /bien-the/{id}, không đổi tổ hợp/SKU mà Schema không hỗ trợ. Giá gửi chuỗi decimal chính xác tối đa 16 chữ số phần nguyên/hai thập phân, tồn nguyên 0..2147483647. Đổi trạng thái sản phẩm/biến thể dùng PATCH /{id}/trang-thai sẵn có, modal xác nhận và đích boolean cố định. Không có thao tác DELETE; đơn hàng và dữ liệu liên quan được giữ. Khôi phục sản phẩm không tự khôi phục biến thể đã ngừng.

Trang tồn dùng cùng dữ liệu và module biến thể, hiển thị sản phẩm/SKU/tên màu/cỡ/giá bán/tồn/trạng thái biến thể, ghi rõ sản phẩm cha ngừng bán. Tìm tên/mã/SKU, lọc loại áo/trạng thái và tồn: còn >0, sắp hết 0<tồn<=ngưỡng, hết =0; ngưỡng mặc định 5 có thể chỉnh. Bao gồm hàng ngừng kinh doanh để đối chiếu tồn vật lý. Nút Cập nhật tồn dùng cùng modal ở chế độ chỉ tồn, chỉ PATCH so_luong_ton, không gửi giá chưa sửa.

Trước sửa/đổi trạng thái đọc lại và đối chiếu ngay_cap_nhat, giá/tồn/trạng thái. Khóa form/nút/đóng trong lúc gửi; lỗi mạng/5xx/kết quả không rõ yêu cầu đóng và đọc lại, không tự retry POST/PATCH. Thành công kiểm tra mã/đích và đọc cập nhật danh sách/chi tiết; lỗi đọc lại được báo riêng. Năm nguồn đọc độc lập allSettled, thiếu nguồn giữ dấu —/mã tham chiếu và khóa ghi đến khi đọc đủ. Giá đơn đã đặt không bị tính lại: chỉ ghi SanPham/BienTheSanPham, không ghi đơn, giỏ hay tự trừ/hoàn tồn.

Giới hạn: API tồn hiện tại là đặt số lượng tuyệt đối, chưa có version/compare-and-swap nguyên tử hoặc sổ điều chỉnh; GET đối chiếu không loại bỏ cửa sổ cạnh tranh với checkout trước PATCH. Backend vẫn giữ cơ chế khóa/transaction hiện có, không thay luồng tồn của đặt hàng trong Task này. API tải toàn bộ sản phẩm/biến thể/danh mục rồi lọc/phân trang client; các GET không cùng snapshot. Chưa xác minh CRUD/quyền/ảnh/mobile/HTTP trên môi trường thật. Chỉ rà AST/cú pháp JS/ID/import/asset/logic tĩnh; không test/browser/API thật, không commit/push.


## Task 6.4 — Hình ảnh, vùng thiết kế và giá in (06/12/2026)

Trang /trang/quan_tri/vung_thiet_ke.html (tùy chọn ?san_pham=<id>) dùng layout quản trị hiện có, nạp quan_tri_vung_thiet_ke.js/CSS riêng. Mở Sidebar Vùng thiết kế. Chọn/tìm sản phẩm kể cả ngừng kinh doanh, hai tab Hình ảnh và Vùng thiết kế & giá in; hỗ trợ bàn phím tab/mũi tên, responsive và guard quan_tri trước API dữ liệu. Quy tắc code cơ bản của người dùng được thêm lâu dài vào AGENTS.md; module mới dùng hàm thông thường/vòng lặp, tên Việt không dấu và comment nghiệp vụ, không refactor module cũ.

Ảnh: tái dùng GET /san-pham/quan-tri/{id}/hinh-anh của 6.3 và nguồn biến thể/màu quản trị. Danh sách có thumbnail thật, mã/góc/màu/SKU/phạm vi ảnh chung hoặc biến thể, lọc góc/màu; ảnh lỗi/thiếu được báo rõ. POST /hinh-anh và PATCH /hinh-anh/{id} lưu đường dẫn, loai_anh và ma_bien_the đúng Schema; không thêm endpoint upload. Modal có xem trước/kích thước gốc; nhận bốn góc mat_truoc/mat_sau/tay_trai/tay_phai cùng ben_hong/chi_tiet/khac có sẵn. Mã ảnh đại diện là la_anh_chinh, không phải loại ảnh mới: thao tác riêng có dialog xác nhận và PATCH /hinh-anh/{id}/anh-chinh, Backend giữ một ảnh chính cho sản phẩm. Không giả trạng thái ẩn/khôi phục vì Model/Schema ảnh không có trang_thai; không thay bằng DELETE, không xóa ảnh trong Task này.

Vùng: thêm tối thiểu GET /san-pham/quan-tri/{id}/vung-thiet-ke với dependency quan_tri, dùng nguyên Schema để đọc cả sản phẩm ngừng bán. Không thay GET công khai hay API ghi. POST /vung-thiet-ke và PATCH /vung-thiet-ke/{id} theo schema hiện có: ma_san_pham/vi_tri/gia_in/toa_do_x/toa_do_y/chieu_rong/chieu_cao/anh_phu (ma_san_pham chỉ tạo). Sáu vị trí in, ngực trái/phải ánh xạ về ảnh mặt trước, hai tay về ảnh đúng bên, không suy từ ben_hong hoặc anh_phu. Nhiều mã vùng có thể cùng vị trí theo nghiệp vụ cũ; client chỉ chặn trùng chính xác vị trí + X/Y/rộng/cao, không cấm chồng lấn hoặc áp duy nhất một vùng/vị trí.

Giao diện hiển thị khung theo tỷ lệ trên ảnh thật, các nhãn/mã vùng và kích thước pixel gốc; không lưu tỷ lệ hiển thị hoặc khung UI vào dữ liệu. Modal sửa số liệu có preview theo ảnh cùng góc. Khi tạo/đổi hình học, kiểm tra X/Y không âm, rộng/cao dương, tối đa 8 chữ số nguyên/hai thập phân, vùng nằm trong mọi ảnh sản phẩm cùng góc (gồm các biến thể). Thiếu/lỗi ảnh cùng góc chặn lưu hình học, không dùng ảnh giả/ảnh phụ thay. Khi thêm/đổi URL hoặc loại ảnh cũng kiểm tra vùng hiện tại của góc đó không vượt kích thước ảnh mới; không tự sửa tọa độ cũ cho vừa ảnh. Bố cục áo giữa ảnh các màu vẫn cần quản trị đối chiếu trực quan, kích thước pixel đúng không chứng minh áo nằm cùng vị trí.

Giá: nút Sửa giá chỉ PATCH gia_in, không đòi sửa hình học/ảnh hoặc khôi phục dữ liệu cũ. Decimal(18,2) không âm gửi dạng chuỗi chính xác, so sánh giá không qua Number; NULL vùng cũ hiển thị Chưa cấu hình, không coi là 0. Giá 0 phải nhập rõ. Sửa đầy đủ vùng/ảnh chỉ gửi trường đổi, giữ thuộc tính cũ không chỉnh; không tự chuyển cm/phần trăm thành pixel. Backend báo giá vẫn lấy GiaIn hiện tại của từng mã vùng sử dụng một lần; đơn mới/đặt lại tính giá hiện tại theo nghiệp vụ cũ. DonGia/ThanhTien và DuLieuSanXuat đã bảo toàn không bị cập nhật trong task này, module snapshot/checkout/tính giá không sửa.

Các thao tác ghi có khóa gửi/đóng lúc chờ, GET đối chiếu bản đã mở trước PATCH và kiểm tra mã response. Lỗi/kết quả chưa rõ khóa ghi đến khi tải lại; không tự retry POST/PATCH. Thành công GET đọc lại ảnh/vùng, lỗi đọc sau ghi được báo riêng. Chỉ thêm một GET quản trị; không đổi database/Models/Schemas hoặc tạo trạng thái. Quyền cuối cùng do Backend.

Giới hạn: ảnh nhập từ đường dẫn có sẵn, chưa upload/ẩn/khôi phục ảnh; không DELETE vùng/ảnh. Kiểm tra hình học/trùng vùng ở client, Backend cũ chưa có kiểm tra biên ảnh/ràng buộc trùng nguyên tử và API chưa có version/idempotency, GET trước PATCH không loại bỏ cạnh tranh. Ảnh URL từ xa có thể xem được nhưng cơ chế bảo toàn sản xuất hiện tại có thể từ chối URL từ xa khi checkout; cần tài nguyên cục bộ phù hợp. Thay hình học có thể làm thiết kế chưa đặt cần đối chiếu lại, không sửa bản cũ tự động. Chỉ rà AST/cú pháp JS/ID/import/asset/logic tĩnh; không chạy test/browser/API thật, chưa xác minh hiển thị/HTTP/phân quyền/ảnh/mobile thực tế. Không commit/push.


## Task 6.5 — Khách hàng và tài khoản nhân viên (06/12/2026)

Mở hai mục Sidebar /trang/quan_tri/khach_hang.html và /trang/quan_tri/nhan_vien.html, dùng cùng quan_tri_tai_khoan.js/CSS, layout 6.1 và guard quan_tri. Danh sách đủ mã/họ tên/email/điện thoại/ngày tạo/trạng thái, tìm mã/tên/email/điện thoại có bỏ dấu, lọc Tất cả/Đang hoạt động/Đã khóa và phân trang client 10/20/50. Chi tiết ?tai_khoan=<id> đọc API riêng đúng vai trò, hiển thị thêm ngày cập nhật và thông tin tài khoản có trong Schema. Có tải/lỗi/thử lại/rỗng, không gọi /test/nguoi-dung để làm quản trị.

Backend tận dụng /admin có dependency quan_tri. GET /admin/nhan-vien bổ sung ngay_tao/ngay_cap_nhat vào response quản trị, vẫn giữ các trường cũ. Thêm GET /admin/khach-hang, GET /admin/khach-hang/{id}, GET /admin/nhan-vien/{id}, PATCH /admin/khach-hang/{id}/trang-thai. Response ThongTinTaiKhoanQuanTri kế thừa thông tin công khai tài khoản và hai mốc ngày, không có mat_khau/hash; /auth/me và Schema trả về cũ giữ nguyên. List query chọn rõ trường an toàn, chi tiết dùng response_model giới hạn trường. Khóa/mở khách chỉ cập nhật khách theo mã và vai_tro, khóa hàng UPDLOCK/HOLDLOCK, cùng commit/rollback; không thể dùng mã quản trị/nhân viên thay thế. Không có DELETE tài khoản hoặc thao tác xóa dữ liệu liên quan.

Nhân viên dùng nguyên POST /admin/nhan-vien, PATCH /admin/nhan-vien/{id} và PATCH /admin/nhan-vien/{id}/trang-thai hiện có. Modal tạo nhập họ tên/email/điện thoại/mật khẩu ban đầu/nhập lại; chỉ gửi bốn trường TaoNhanVien, không gửi vai_tro, không cho tạo quan_tri. Backend gán nhan_vien cố định, dùng bam_mat_khau và pwdlib[argon2] hiện tại. Public /auth/register vẫn chỉ tạo khach_hang, không mở tự đăng ký nhân viên. Modal sửa chỉ họ tên/điện thoại đúng CapNhatNhanVien; email chỉ đọc, không đổi mật khẩu hoặc vai trò bằng chức năng này. Thêm kiểm tra UTF-16 họ tên ở Schema nhân viên để không vượt NVARCHAR(150), chặn tên chỉ trắng, password repr=False; không đổi database.

Mật khẩu chỉ nằm trong input/lần gửi; không log, lưu storage hoặc thêm vào dữ liệu bảng/chi tiết. Xóa ô mật khẩu sau lần gửi/đóng modal/pagehide và bỏ trường mật khẩu khỏi object tạm sau khi xong. Backend trả response_model không có mật khẩu/hash; handler RequestValidationError sẵn có trong main.py chỉ trả type/loc/msg, không gửi lại input/body (đã đọc, không sửa). Email trùng toàn tài khoản do Backend/unique xử lý; client đối chiếu danh sách nhân viên mới nhất và hiển thị 409 khi trùng với khách/quản trị hoặc bị cạnh tranh.

Khóa/mở cả hai vai trò có dialog mã/tên/email và quyết định cụ thể. GET chi tiết đối chiếu trước PATCH, chỉ gửi trang_thai boolean đã xác nhận; khóa form/nút/đóng khi gửi, lỗi/kết quả chưa rõ buộc tải lại, không tự retry. Theo dependency auth hiện tại, tài khoản đã khóa bị chặn cả đăng nhập và API xác thực bằng trạng thái database dù JWT chưa hết hạn; không xóa đơn/thiết kế hoặc tự đổi trạng thái đơn. Thành công GET danh sách/chi tiết, lỗi đọc sau ghi được báo riêng. Marker tdo_quan_tri_tai_khoan_cap_nhat chỉ mã/thời điểm để các tab quản lý tài khoản cập nhật, không lưu PII hoặc mật khẩu.

Giới hạn: chưa sửa email nhân viên/đặt lại mật khẩu vì API hiện có không hỗ trợ; khách chỉ xem và khóa/mở theo phạm vi, không sửa hồ sơ thay khách. Danh sách đọc đầy đủ rồi tìm/lọc/phân trang client, chưa có version/idempotency/lịch sử khóa; GET trước PATCH không loại hết cạnh tranh. Chỉ rà AST/cú pháp JS/ID/import/asset/route/schema/logic tĩnh, không chạy test/import Backend/browser/API thật, chưa xác minh HTTP/quyền/modal/mobile thực tế. Không database/bảng/role mới/commit/push.


## Task 6.6 — Thống kê và báo cáo quản trị (06/12/2026)

Mở Sidebar Thống kê tại /trang/quan_tri/thong_ke.html, dùng layout quản trị và cùng quan_tri_tong_quan.js/quan_tri_tong_quan.css của Dashboard. Chỉ thêm CSS báo cáo quan_tri_thong_ke.css và phần hiển thị khi data-trang-quan-tri=thong-ke; không tạo luồng tải API hoặc module biểu đồ trùng. Dashboard vẫn dùng cùng ba nguồn đã có, không đổi Backend/Schema/database.

GET /thong-ke/tong-quan cung cấp tổng đơn, số đơn từng trạng thái, số khách, số áo đã giao và top 5 theo số áo thuộc đơn đã giao. Trang báo cáo có biểu đồ thanh tỷ trọng trạng thái với nhãn số đơn/phần trăm và bảng chi tiết. Chỉ vẽ trạng thái API trả, không tạo trạng thái mới hoặc gán 0 cho nguồn lỗi. Top 5 dùng số lượng và giá trị dòng hàng đã lưu, ghi rõ trước khoản giảm cấp đơn và chỉ gồm đơn đã giao.

GET /thong-ke/gia-tri-don-da-giao dùng bộ lọc từ/đến ngày, nhóm ngày/tháng/năm, biểu đồ cột SVG và bảng giá trị/số đơn theo từng kỳ (bảng mở sẵn ở trang báo cáo). Cộng giá trị bằng BigInt tiền lẻ qua formatter VNĐ hiện có, không tính lại đơn từ giá sản phẩm. Ngày phạm vi hiển thị dd/mm/yyyy, nhãn kỳ theo cách Việt Nam. Không tự bù kỳ thiếu bằng số liệu giả. Luôn phân biệt giá trị đơn đã giao với doanh thu thực thu; chưa có xác nhận thanh toán nên không dựng chỉ số thực thu. Bộ lọc ngày dựa ngày đặt đơn, khách dựa ngày tạo tài khoản; sản phẩm và tồn không theo ngày.

GET /thong-ke/ton-kho dùng ngưỡng sắp hết theo form, cung cấp tồn tổng theo sản phẩm, từng biến thể và hai nhóm cảnh báo. Báo cáo bổ sung tổng số áo tồn (BigInt), số biến thể, số sản phẩm tổng tồn=0 và số sản phẩm 0<tổng tồn<=ngưỡng. Ghi rõ sản phẩm chưa có biến thể cũng có tồn tổng 0; không gọi đó là biến thể hết hàng. Ngưỡng để tổng hợp sản phẩm lấy từ lần API đã đọc, không dùng giá trị form chưa áp dụng. Cảnh báo biến thể dùng nguyên het_hang/sap_het_hang từ API, không suy ra từ tổng sản phẩm.

Bảng tồn chi tiết chọn Sản phẩm/Biến thể, lọc tất cả/còn/sắp hết/hết, tìm tên/mã/SKU và phân trang client 10/20/50. Sản phẩm có mã/tên/số biến thể/tổng tồn/ghi chú; biến thể có mã/sản phẩm/SKU/mã màu-cỡ/tồn/trạng thái. API không trả tên màu/cỡ nên giữ mã tham chiếu. Tồn gồm cả biến thể ngừng bán. Nguồn lỗi có thông báo riêng, retry/làm mới và dấu thiếu dữ liệu, không coi lỗi là 0; tải/busy/khóa bộ lọc nhất quán cho cả Dashboard và báo cáo. Guard quan_tri và quyền của API giữ nguyên.

Giới hạn: chỉ tổng hợp các trường API có; không có tồn lịch sử, thực thu, số sản phẩm theo ngày tạo hoặc API phân trang. Sản phẩm hết/sắp hết trong báo cáo là tính từ tồn tổng hiện tại theo định nghĩa được ghi ngay cạnh số liệu, khác cảnh báo từng biến thể. Các nguồn GET độc lập không cùng snapshot; dữ liệu tải toàn bộ rồi phân trang hiển thị. Không xuất báo cáo Excel/PDF hoặc mở rộng thanh toán. Chỉ rà cú pháp JS/ID/import/asset/logic và phương thức GET tĩnh, không test/browser/API thật; chưa xác minh biểu đồ/quyền/HTTP/responsive thực tế, không commit/push.


## Bổ sung Task 6.4 — Upload ảnh sản phẩm trực tiếp (06/12/2026)

Form Thêm/Sửa sản phẩm tại san_pham.html và hộp thoại Tải ảnh từ máy tại vung_thiet_ke.html dùng chung quan_tri_tai_anh.js và quan_tri_tai_anh.css. Chọn nhiều tệp hoặc kéo thả, xem trước kích thước thật, chọn một ảnh đại diện và góc mat_truoc/mat_sau/tay_trai/tay_phai. Tệp sai đuôi/rỗng/quá 5MB được báo riêng, phải bỏ tệp lỗi rõ ràng trước khi lưu; ảnh không xem trước được hoặc vượt 25 triệu điểm ảnh bị chặn. Backend kiểm tra lại nội dung, không tin MIME hoặc kiểm tra client.

Ảnh theo màu được chọn qua ma_bien_the đúng Schema (màu rồi biến thể/cỡ/SKU); không tự tạo ma_mau trên bảng ảnh. Ảnh dùng chung có ma_bien_the=null. Sản phẩm mới chưa có biến thể tải ảnh chung trước; sau khi tạo biến thể có thể thêm ảnh riêng trong form Sửa hoặc trang Vùng thiết kế. Ảnh đã lưu có thumbnail và liên kết sang chức năng sửa ảnh/đặt đại diện hiện có. Schema chưa có trạng thái ảnh nên không tạo ẩn/khôi phục hoặc dùng xóa thay ẩn.

API mới POST /hinh-anh/tai-len dùng multipart/form-data và dependency quan_tri. Các trường tep, ma_san_pham; loai_anh mặc định mat_truoc (Literal Schema hiện có), ma_bien_the tùy chọn, la_anh_chinh mặc định false, ma_luot_tai UUID tùy chọn. Response ThongTinHinhAnhSanPham hiện có. Frontend gửi từng ảnh tuần tự và luôn giữ cùng ma_luot_tai khi thử lại ảnh mất phản hồi. Backend khóa sản phẩm, kiểm tra biến thể thuộc sản phẩm, dùng mã UUID tạo tên không ghi đè; cùng lượt tải/sản phẩm/nội dung trả lại bản ghi đã có. Không tự đổi lại đại diện khi gửi lại lượt cũ. Khác nội dung/metadata đã lưu bị từ chối; tệp còn lại sau ngắt kết nối chỉ được dùng lại nếu nội dung chuẩn hóa trùng khớp.

Service tep_anh.py tách phần kiểm tra từ upload khách hàng sẵn có: đọc tối đa 5MB+1, đối chiếu đuôi với decoder Pillow, verify/load, giới hạn 25 triệu điểm ảnh, mã hóa lại bỏ metadata/nội dung đính kèm và kiểm tra lại 5MB sau chuẩn hóa. Upload sản phẩm nhận JPG/JPEG/PNG/WEBP tĩnh, sửa chiều theo EXIF trước lưu; API khách hàng vẫn chỉ nhận JPG/JPEG/PNG và giữ quyền riêng tư/thư mục riêng. Không bổ sung thư viện. Backend kiểm tra biên vùng in cùng góc trên ảnh mới, không tự co vùng cũ.

File mới nằm trong app/static/hinh_anh/san_pham, tạo thư mục khi upload. Bổ sung MIME .webp=image/webp vào scripts/chay_frontend.mjs để máy chủ phát triển phục vụ WEBP (trước đó loại này bị chặn). Cần khởi động lại tiến trình Node đang chạy để nhận cấu hình này. Database chỉ lưu đường dẫn app/static/hinh_anh/san_pham/<uuid>.<đuôi> ở HinhAnhSanPham. Bộ hiển thị ảnh hiện có ánh xạ về /hinh_anh/san_pham/... nên danh sách quản trị, trang khách hàng và Canvas dùng trực tiếp, không sửa trang chủ. Cơ chế bảo toàn sản xuất hiện có đọc được đường dẫn cục bộ này; không sửa snapshot/giá đơn cũ. Khi triển khai phải giữ thư mục ảnh này bền vững, cho tiến trình Backend ghi và phục vụ qua static hiện tại; không công khai uploads/khach_hang. Không ghi đè hoặc tự dọn ảnh đã lưu.

Tạo sản phẩm trước rồi upload theo mã trả về; giữ ban_sp ngay sau POST thành công. Nếu ảnh thất bại, modal giữ nguyên mã sản phẩm, tệp và trạng thái từng ảnh, báo thông tin sản phẩm đã lưu nhưng ảnh chưa đủ. Lần lưu tiếp bỏ qua ảnh thành công, không POST lại sản phẩm, ảnh mất phản hồi thử lại cùng mã lượt tải; khóa metadata ảnh chưa rõ để tránh gửi thành nội dung khác. Không tự retry. Đặt đại diện thay ảnh cũ có xác nhận; khóa gửi/đóng khi đang ghi và cảnh báo rời trang có ảnh chưa lưu. Tạo sản phẩm/loạt ảnh không phải một transaction; không báo hoàn tất khi một ảnh thất bại. Đóng hàng đợi hoặc tải lại trang làm mất mã thử lại phía client, cần kiểm tra danh sách ảnh trước khi chọn lại tệp.

Chỉ rà AST Python, cú pháp JavaScript, ID/asset/import và logic tĩnh. Không chạy test, browser, API hoặc upload thật; chưa xác minh multipart/WEBP/quyền/preview/kéo thả trên môi trường chạy. Không đổi Models/Schemas/database hoặc dữ liệu đơn cũ, không commit/push.


## Luồng chọn ba áo nền vào editor — 06/12/2026

Thêm js/dang_ao.js dùng chung trang chủ/editor: ba tên dáng và ảnh lookbook đã có; ghép /san-pham và /loai-ao công khai theo tên chuẩn/đúng loại/đang hoạt động. Không hardcode mã sản phẩm, không chọn tùy tiện sản phẩm đầu tiên theo loại, chặn tên trùng. Quy ước tên do nghiệp vụ mới chấp thuận; nếu quản trị đổi tên áo nền hoặc có trùng tên thì cần đối chiếu để mở lại lựa chọn, không đoán mã. Không có endpoint/Schema/Models mới.

index.html giữ “Bắt đầu từ dáng áo” và thêm #dang-ao, bỏ riêng “Tìm chiếc áo của bạn”; các liên kết khám phá/thiết kế dẫn anchor mới. khach_hang.js chỉ thay hàm trang_chu: luôn dựng ba card lookbook, CTA Thiết kế ngay và thông báo thiếu/lỗi, lấy URL thiet_ke.html?san_pham=<mã API>. Không tải tám sản phẩm hoặc đi trang danh sách/chi tiết để chọn dáng. CSS chỉ bổ sung CTA/lý do/anchor/trạng thái, giữ ảnh và hình thức card cũ. giao_dien.js đổi Header/menu Footer sang Dáng áo và anchor mới, không đổi bố cục hoặc JWT.

Trang đang dùng thiet_ke_nen_tang.js; thiet_ke.js là file cũ không được sửa trong nhiệm vụ này. Bộ chọn của module đang dùng lấy đúng ba áo nền và biến thể thực tế. Đổi dáng đi sang URL nháp mới, không dùng mã ban cũ, không PATCH/xóa bản cũ và không chép mã vùng sang sản phẩm khác. Thay đổi tên/chữ/hình/biến thể chưa lưu dùng chua_luu() hiện có; exitEditing trước khi hỏi, hủy thì giữ mã đang chọn. Xác nhận xong chỉ bỏ nhắc beforeunload cho lượt đổi đã đồng ý; pageshow từ bfcache khôi phục cảnh báo. Luồng ?ban vẫn mở dữ liệu gốc qua API sở hữu, không lọc mất bản cũ vì ngoài danh sách kinh doanh. Khóa bản đặt hàng, sao chép, giá, thêm giỏ, bốn góc/sáu vị trí và lịch sử Canvas giữ nguyên.

xac_thuc.js/trang.js bổ sung quay lại editor sau đăng nhập, chỉ nhận cùng origin và đúng pathname editor, áp dụng khach_hang; vai trò khác về màn hình theo quyền. Hết phiên ở editor cũng giữ URL trở lại, không mở chuyển hướng ngoài. Không đổi API auth hoặc nội dung token. Trang quản trị sản phẩm chỉ thêm hướng dẫn ba áo nền/màu-cỡ qua biến thể, giữ khả năng quản lý các bản ghi khác.

Đã đọc SELECT database hiện tại: chưa có SanPham, ba LoaiAo đang hoạt động. Vì vậy chưa có mã sản phẩm để nhấn thiết kế ngay trong dữ liệu thật; giao diện ghi chưa sẵn sàng. Chuẩn bị database/19_1_BaAoNen.sql, chưa chạy. Script yêu cầu giá cơ bản thực tế cho áo thiếu, không ghi đè/khôi phục áo cũ và không tạo biến thể/ảnh/vùng giả. Áo thêm ở trạng thái ngừng kinh doanh; cần mở chủ động trong quản trị trước khi thêm biến thể theo API hiện có. Cần đủ biến thể, ảnh từng góc, vùng và giá in để dùng đầy đủ editor.

Chỉ rà cú pháp JS, ID/asset/import/luồng điều hướng và logic SQL bằng source, không chạy test hoặc script ghi SQL, không gọi API nghiệp vụ/browser để kiểm thử. Chỉ có truy vấn SELECT dữ liệu phục vụ yêu cầu kiểm tra database, không phải kiểm thử tích hợp. Không sửa Backend/Models/Schemas/database hoặc dữ liệu thiết kế/đơn cũ, không commit/push.


## Quản trị sản phẩm: bốn tab và biến thể hàng loạt — 06/12/2026

san_pham.html có ba thẻ áo nền và chi tiết bốn tab. quan_tri_san_pham.js giữ danh sách/tồn/CRUD đã có, chỉ dựng lại chi tiết và điều phối tab qua ?san_pham=<mã>&tab=thong-tin|bien-the|anh|vung. Không hardcode mã; tên chuẩn dùng cac_dang_ao/ten_chuan hiện có. Giao diện thêm chỉ bổ sung ba áo nền, chặn sai loại/tên trùng kể cả ngừng; các bản ghi khác vẫn xem/sửa để đối chiếu. Thông tin/biến thể/ảnh/vùng cùng trang, Sidebar Vùng thiết kế là lối tắt tab; không đổi trang khách hàng/Canvas trong lượt này.

quan_tri_bien_the.js giữ modal đơn và trạng thái cho cả chi tiết/tồn kho. Thêm factory tao_bien_the_hang_loat cùng file, dùng chung tien_chuan/ton_chuan/doc_cac_bien_the. Đọc màu/cỡ đang hoạt động, tích hai lựa chọn; SKU gợi ý tiền tố-maSP-maMau-maCo, sửa từng dòng, kiểm tra ASCII 1–100 ký tự cho SKU lô đúng VARCHAR100. Không tự chọn giá/tồn ngoài dữ liệu quản trị nhập; tồn0 là giá trị nhập rõ, không script seed. Xem trước bỏ qua tổ hợp đã có kể cả ngừng, khóa thông số đến khi chọn lại. Trước gửi GET lại toàn biến thể quản trị, kiểm tra SKU và tổ hợp, POST tuần tự /bien-the, đối chiếu response mã/màu/cỡ/SKU/giá/tồn/trạng thái. Giữ dòng đã tạo hoặc đã có, kết quả chưa rõ giữ SKU, lần gửi tiếp đối chiếu rồi chỉ tạo phần thiếu. Không gửi API sau mỗi sửa ô SKU, không tự retry, không cập nhật tồn của dòng cũ. Lô không nguyên tử; báo từng dòng/số đã tạo/bỏ qua/chưa xác nhận và lỗi đọc lại, không báo đủ khi lỗi.

Theo Schema/API thực tế, biến thể mới mặc định hoạt động; trạng thái dùng PATCH /bien-the/{id}/trang-thai có xác nhận. PATCH thông tin chỉ giá/tồn; màu/cỡ/SKU chỉ đặt lúc tạo, sửa modal cho biết rõ hạn chế. Không thêm trường vào request hoặc Backend chỉ để giả định có tính năng.

quan_tri_vung_thiet_ke.js được bọc thành factory tao_quan_ly_anh_vung; trang cũ tự khởi tạo như trước. Trang sản phẩm tải HTML cùng origin của vung_thiet_ke.html bằng fetch/DOMParser rồi chỉ lấy các panel/dialog cần thiết, không chạy script trong tài liệu hoặc sao chép layout. Dùng đúng module ảnh/upload/đặt đại diện/vùng/giá của6.4, không lặp HTML CRUD. Khi nhúng, ẩn bộ chọn sản phẩm/tab phụ và nhận mã/nguồn dữ liệu từ chi tiết; khóa ghi phối hợp với trang cha, chặn khi dữ liệu cha thiếu hoặc chưa đối chiếu. Đọc lại sau ghi làm mới thumbnail, biến thể mới được nhận khi mở tab ảnh. Mọi GET/ghi vẫn theo API quản trị có sẵn và Backend phân quyền quan_tri. Form sửa thông tin không còn phụ thuộc GET ảnh; upload trong thêm mới vẫn dùng chung bộ chọn cũ.

DB sau reset hiện có #14 “123”, không phải ba áo nền đúng tên; không tự đổi/xóa. Chưa có biến thể/vùng, ảnh1, danh mục màu7/cỡ5. Script database/19_1_BaAoNen.sql chỉ cập nhật ghi chú đối chiếu, chưa chạy, không INSERT biến thể/tồn; cần điền giá thực trước khi bổ sung áo nền và mở/cấu hình theo quy trình hiện có. Không đổi Models/Schemas/API/database. Chỉ đọc SELECT metadata/dữ liệu theo yêu cầu, rà cú pháp/ID/import/asset/logic tĩnh; không test/browser/API ghi/commit/push. Chưa xác minh tương tác tab/modal/upload/lô trên môi trường chạy. Giới hạn: thiếu API lô nguyên tử/version/idempotency và đổi SKU/màu/cỡ, ảnh chưa có trạng thái, tạo trùng tên áo nền đồng thời vẫn cần đối chiếu vì chưa có UNIQUE tên sản phẩm ở Backend.


## Studio: bảng màu và nhiều size chung bản thiết kế — 07/12/2026

Chỉ sửa trang/khach_hang/thiet_ke.html, css/thiet_ke.css và js/thiet_ke_nen_tang.js; không viết lại KhungTuongTac/KhungNenTang. Trang chủ đã có URL thiet_ke.html?san_pham=<mã API>, giữ nguyên và không thêm trang trung gian. Màu vẫn lấy API công khai /mau-sac, biến thể /san-pham/{id}/bien-the. Ô swatch hiển thị ma_hex 3/6 ký tự hex có/không #, tên/aria-pressed/title; không rõ mã hiện ?, không giả một màu áo. Select màu được giữ ẩn làm giá trị nội bộ để tái dùng luồng cũ. Chỉ có các màu lấy từ biến thể đang hoạt động.

anh_goc ưu tiên ảnh của biến thể xem trước rồi ảnh gắn biến thể khác cùng màu/cùng sản phẩm; loại trừ ảnh chung chưa có ma_bien_the và ảnh màu khác. cap_nhat_anh_mau kiểm tra bốn góc, bỏ mã ảnh màu cũ, tải ảnh thật và cập nhật metadata đúng màu; giữ kích thước khung cũ và báo lỗi nếu góc có thành phần nhưng kích thước mới khác. Thiếu ảnh không xóa thanh_phan hoặc lịch sử. ve_goc vẫn dựng lại bằng Canvas cũ, không dịch/scale/copy thành phần theo áo. kiem_tra_toan_ban và thêm giỏ chặn khi góc đã dùng không có ảnh/khung đúng màu. Mở dữ liệu đã lưu nhưng ảnh thiếu vẫn giữ trạng thái sửa/chỉ xem theo quyền/đơn thực tế, không tự biến lỗi ảnh thành bản đã đặt.

Bảng size tạo từ biến thể cùng màu hiện tại; Map ma_bien_the→chuỗi số lượng giữ lựa chọn trong bộ nhớ, input0 bỏ qua. Cỡ xem trước vẫn là select hiện tại, không quyết định đơn giá cho size khác. Đổi màu không reset component/history; số lượng mỗi màu được nhớ khi quay lại màu đó. Số lượng không ghi vào BanThietKe, khi mở mới mặc định cỡ xem trước1 nếu còn tồn, các cỡ khác0. Nhập số lượng không gọi API và không đánh dấu sửa thành phần. Giá dự kiến cộng phí các mã vùng đã dùng một lần/áo rồi nhân GiaBan riêng từng size bằng BigInt tiền lẻ; tổng lỗi là —, không hiển thị một tổng một phần giả.

Đối chiếu Backend/Model/Schema và SELECT metadata ChiTietGioHang xác nhận không có UNIQUE thiết kế/dòng nên dùng chung một mã được. Backend giá/checkout chỉ yêu cầu đúng chủ/cùng sản phẩm, JSON ma_bien_the chỉ phục vụ xem trước; snapshot giữ thiết kế một lần và các dòng đơn vẫn có biến thể riêng. Không cần thêm bảng/cột/endpoint hoặc sửa service.

them_vao_gio chụp các size chọn, GET biến thể/giỏ để đối chiếu tồn cả giỏ, lưu thiết kế đúng một lần cho nhóm (bản đã lưu chưa đổi chỉ GET đối chiếu), POST tuần tự từng MaBienThe + cùng MaBanThietKe + số lượng. Chỉ tin đơn giá response chính thức để báo tổng đã thêm. Sau ack mới đưa lượng dòng đó về0; lỗi giữa chừng giữ lượng còn lại và báo các size đã thành công. Nếu POST timeout/500/phản hồi không hợp lệ, gio_chua_ro chặn mọi gửi lại để người dùng kiểm tra giỏ; không tự retry, không tự xóa/rollback các dòng đã thêm. GET giỏ cập nhật Header cả sau thành công hoặc lỗi một phần; luôn có lối mở giỏ. Backend vẫn kiểm tra tồn/giá/quyền và chỉ checkout mới trừ tồn.

Giới hạn: API thêm cả nhóm không nguyên tử/idempotent; bộ nhớ số lượng không bền qua tải lại; không tự quy đổi thiết kế theo size; ảnh chung chưa định màu phải được quản trị liên kết đúng biến thể, không suy màu từ ảnh. Bản đã đặt không đổi màu/thiết kế, muốn sửa dùng sao chép; vẫn đặt nhiều size cùng màu bằng bản chung nếu ảnh/khung hợp lệ. Chỉ rà cú pháp/ID/import/asset/logic và SELECT metadata theo yêu cầu kiểm tra Backend, không test/browser/API ghi. Chưa xác minh tương tác, stock cạnh tranh hoặc HTTP thực tế.


## Hoàn thiện Studio: dáng → sản phẩm, chữ và Art — 07/12/2026

- dang_ao.js bổ sung nhom_theo_dang/doc_nhom_dang_ao, nhóm bằng MaLoaiAo; tên ba dáng chỉ dùng nhận diện loại, sản phẩm tên riêng. Home khach_hang.js giữ card lookbook nhưng chọn nhóm rồi tải thẻ sản phẩm bằng tai_cac_the/ve_the, đổi liên kết thành editor trực tiếp. Chặn kết quả tải cũ khi đổi nhóm nhanh. Không dùng helper ghép một tên sản phẩm cho một dáng ở luồng mới.
- thiet_ke_nen_tang.js và HTML thêm select dang-ao trước san-pham; ?loai mở bộ chọn sản phẩm trong loại, ?san_pham mở đúng áo, ?ban phục hồi bản đã lưu. Đổi sản phẩm/dáng điều hướng nháp mới sau cảnh báo, không PATCH bản cũ. Đồng bộ tối thiểu quản trị: cho thêm sản phẩm tên riêng trong ba loại, card nhóm theo loại, không viết lại CRUD/bốn tab.
- Màu và cỡ xem trước chuyển sang panel phải cùng bảng size/giá. CSS thể hiện size có lượng và hàng đang nhập. Giữ map MaBienThe, xử lý ảnh đúng màu/bốn góc/khung, tồn/GiaBan và thêm nhiều size cùng thiết kế đã có.
- thiet_ke_tuong_tac.js thêm kiểu chữ toàn đối tượng và chờ font đậm/nghiêng, cập nhật Fabric IText, kiểm tra bounds trước nhận thay đổi. Nhân bản deep-copy dữ liệu kiểu để sửa độc lập. Undo/Redo giữ nguyên lịch sử khoảng40 thao tác, gồm các thuộc tính mới; không API theo mỗi thao tác. Xem trước dialog raster Canvas mặt hiện tại, tạm ẩn vùng và bỏ chọn rồi phục hồi, không ghi API/history.
- thiet_ke_du_lieu.js thêm bộ đọc/chuẩn hóa kiểu và map kieu_chu_theo_lop theo mặt:lớp trong JSON metadata bản thiết kế. Kiểm tra lớp duy nhất trước khi gửi; whitelist chi tiết không thêm trường lạ. luu_ban hiện có vẫn đối chiếu toàn bộ JSON và chi tiết đọc lại mới báo thành công. Snapshot/copy Backend giữ JSON và lớp, không phụ thuộc mã chi tiết mới. xem_san_xuat.js đọc cùng map từ snapshot, không tìm thiết kế đang sửa để thay thế. Bản cũ thiếu map hiển thị kiểu thường; không ghi khi mở.
- Mới thiet_ke_art.js: bốn SVG hình học tự dựng → PNG512 qua canvas.toBlob → POST /anh-tai-len với tep → them hinh_anh bằng mã trả về. Không thêm thư viện/endpoint/type Art; tái dùng quyền ảnh, kéo/resize/xoay/lớp/vùng/lưu/giá. API thành công nhưng thêm lỗi được báo ảnh còn trong thư viện, không tự retry. Không dùng tài nguyên tham khảo.

Giới hạn: chưa có cột/validation Backend riêng cho kiểu chữ; client khác sửa chi tiết phải cập nhật metadata tương ứng. Căn lề theo khung chữ nhiều dòng, không rich-text từng ký tự. Art là ảnh raster, không sửa đường vector sau thêm. Tên & Số/QR chưa mở. Ảnh đúng màu, biến thể và vùng thật phải được quản trị cung cấp. Preview theo zoom màn hình, không xuất file sản xuất. API lưu/giỏ nhiều request vẫn chưa nguyên tử; giữ cơ chế báo thiếu/chưa rõ và khóa gửi lại. Lượng size nằm trong bộ nhớ/giỏ như trước.

Chỉ rà cú pháp8 module JS, import/ID/asset3 trang và logic source; không chạy test/browser/API nghiệp vụ hoặc SELECT/ghi database ở nhiệm vụ này. Không sửa Backend/Models/Schemas/DDL/commit/push; chưa xác minh tương tác trình duyệt thực tế.


## Sửa nạp Fabric.js5.3.0 nội bộ — 07/12/2026

### Nguyên nhân và xử lý

Đối chiếu HTTP thực tế: URL cũ https://cdnjs.cloudflare.com/ajax/libs/fabric.js/5.3.0/fabric.min.js trả200 nhưng nội dung khai báo fabric.version="5.1.0" (312266byte, SHA256 f3a3763020189d69b8d2b64197172682b6d90f8f90fcac52d799b0cf64a9870a). Bản minified trong tagGitHub v5.3.0 cũng cùng byte. Studio kiểm tra đúng5.3.0 nên chặn, thông báo cũ dễ bị hiểu là lỗi mạng. Không nới guard hoặc sửa giả chuỗi version.

Lấy package fabric@5.3.0 từ registry NPM chính thức, đối chiếu package.json/repository và SHA512 của toàn bộ tarball với dist.integrity. Chỉ lấy package/dist/fabric.min.js và LICENSE, không npm install/chạy script gói. Lưu nguyên file tại app/static/libs/fabric.min.js:313283byte, version5.3.0, SHA25648f8f0915beb512fc7fe1b48c0eeb075dd0803c790efdfd75cd007f9c3eea2ca. Giữ MIT ở fabric.LICENSE.txt và nguồn/hash tại fabric.NGUON.md.

Thay script thành /libs/fabric.min.js, classic không async/defer, trước module thiết kế. Áp dụng cho thiet_ke.html và ba trang dùng cùng Fabric để xem thiết kế: khach_hang/don_hang.html, nhan_vien/don_hang.html, nhan_vien/yeu_cau_huy.html. Sửa riêng thông báo lỗi trong thiet_ke_nen_tang.js thành kiểm tra file nội bộ. Giữ phiên bản, Canvas, auth, dữ liệu/lưu/giá và toàn bộ công cụ. Fabric không còn tải từ CDN; font và Lucide vẫn giữ nguồn hiện có, không khẳng định toàn bộ trang chạy offline.

### Chẩn đoán thực tế và giới hạn

Node Frontend đang chạy tại127.0.0.1:5173 đã phục vụ /libs/fabric.min.js HTTP200, Content-Type:text/javascript;charset=utf-8; response khớp từng byte/SHA256 với file lưu. HTML từ Node dùng đúng script nội bộ trước module. Máy chủ đã hỗ trợ .js đúng MIME và đọc file mỗi request, không cần sửa/restart scripts/chay_frontend.mjs.

GET qua proxy /api: sản phẩm2, loại áo3, màu7, kích thước5, tất cả200. Sản phẩm14 và15 đều trả0 biến thể đang kinh doanh. Áo cổ tròn15 có4ảnh chung (trước/sau/hai tay, chưa gắn biến thể), cả4filePNG HTTP200 và4vùng thực tế. Sản phẩm14 có1ảnh với URL404 và0vùng. Không tự tạo biến thể/tồn/vùng hoặc gán màu cho ảnh chung để lấp giới hạn. Sau guard/Fabric, code vẫn tải danh mục rồi sản phẩm/biến thể/ảnh/vùng bằng luồng cũ; với dữ liệu hiện tại phải hiển thị “Chưa có biến thể mở bán”, chưa thể xác minh chọn màu/size và dựng áo đúng màu đầy đủ.

Đã rà cú pháp file vendor/module và thứ tự script bốn HTML, thực hiện các GET chẩn đoán read-only nêu trên. Hai công cụ trình duyệt/Computer Use đều lỗi khởi tạo kernel (Windows sandbox helper setup refresh), chưa kiểm tra được trực tiếp UI/window.fabric/Canvas runtime. Không chạy test tự động/test suite, không viết test, không gọi API ghi/đăng nhập giả, không sửa Backend/database/Models/Schemas, không commit/push. Các thay đổi trước được giữ nguyên.


## Sửa Canvas ảnh chung/biến thể mặc định — 07/12/2026

Chỉ sửa js/thiet_ke_nen_tang.js: tách anh_dung_mau (ảnh gắn biến thể cùng màu, dùng chung các size) và anh_goc (ưu tiên đúng màu, sau đó ảnh chung đúng sản phẩm/góc). cap_nhat_anh_mau/thumbnail/ve_goc nhận ảnh chung, không return chỉ vì thiếu biến thể. Nhãn ảnh chung/chưa xác định màu/chỉ xem luôn rõ; giữ kiểm tra kích thước và vùng, không viết lại engine Canvas hoặc quy đổi tọa độ. Quyền chỉnh đối tượng, lưu và giỏ vẫn kiểm tra ảnh đúng màu; xem ảnh chung không biến thành khóa bản đã đặt hoặc làm mất thành phần/history. Có thể đổi màu/góc để về ảnh hợp lệ và chỉnh tiếp.

Biến thể chỉ nhận bản đang bán có màu/size hoạt động trong danh mục thật. Ưu tiên mã URL hợp lệ, còn lại chọn dòng đầu tiên; URL không còn hợp lệ có ghi chú, còn mo_ban vẫn yêu cầu đúng biến thể metadata trước phục hồi. Không có biến thể thì select/bảng màu/size giải thích cần quản trị tạo, giá/giỏ không giả lập. Chọn một ảnh gắn size bất kỳ của màu tương ứng đã đủ dùng chung cùng màu; ảnh chung có thể sửa liên kết trong quản trị, không phải upload lại cho mỗi size.

Đã SELECT chỉ đọc sáu bảng theo yêu cầu và GET API hiện có:2sản phẩm (1đang bán),0biến thể,7màu/5size hoạt động,5ảnh (4của áo15),4vùng của áo15. API công khai đúng sản phẩm, trả0biến thể/4ảnhchung/4vùng. Bốn ảnh1254×1254, vùng theo mặt đều nằm trong khung. Nguyên nhân là dữ liệu thiếu biến thể cộng điều kiện ảnh ở frontend, không phải API mất ảnh/vùng hay sai MaSanPham. Không hardcode các mã này trong code.

Rà cú pháp module và logic nguồn, đọc metadata ảnh, không test tự động/tạo test/gọi API ghi/ghi database/commit/push. Chưa xác minh UI trực tiếp ở lượt này (công cụ trình duyệt lỗi khởi tạo ở lượt trước); dữ liệu thật vẫn chưa có biến thể để kiểm tra tương tác màu/size có hàng. Không sửa Backend/Models/Schemas hoặc cấu trúc database.


## Đồng bộ dữ liệu Admin → trang chủ → Studio → giỏ/đặt hàng — 07/12/2026

- dang_ao.js bỏ ghep_dang_ao/doc_dang_ao cũ (đã đối chiếu không còn caller), chỉ giữ nhóm LoaiAo và SanPham theo MaLoaiAo. Khách hàng không phụ thuộc tên sản phẩm chuẩn hay đúng ba sản phẩm. khach_hang.js đọc lại GET /san-pham?ma_loai_ao=<mã> mỗi lần chọn dáng, không giữ mã sản phẩm từ snapshot ban đầu khi Admin thêm/ngừng bán. CTA vẫn truyền đúng MaSanPham vào Studio. Lưới dùng chung4/3/2cột, không sửa style.
- san_pham.js thêm ba hàm cơ bản: anh_dai_dien cho thẻ; anh_theo_mau cho ảnh đúng sản phẩm/góc và màu, ưu tiên đúng biến thể rồi dùng chung size cùng màu; anh_chung_theo_goc cho fallback chưa xác định màu. Admin thumbnail/home/Studio/giỏ dùng đúng mục đích; Canvas không lấy đại diện khác góc. Giỏ đọc thêm danh sách biến thể của từng sản phẩm để tìm ảnh cùng màu khácsize; ảnh chung có chú thích rõ. Checkout hiện hiển thị thông tin/giá, không có logic lấy ảnh màu khác thay thế.
- Studio giữ default biến thể hợp lệ/chọn màu-size-lượng, preview ảnh chung/khóa xác nhận màu khi chưa có ảnh riêng của lượt sửa trước. Bổ sung tên các vùng trong6vịtrí chưa cấu hình, không vẽ giả hoặc ép phải tạo cả6trước khi dùng vùng đã có. Không viết lại Fabric/Canvas, lưu/Undo/Redo/bốn góc hoặc giá/giỏ.
- Quản trị sản phẩm báo ngay thiếu biến thể, chưa hoạt động, màu/size đã ẩn, hết hàng hoặc chưa đọc đủ dữ liệu; có thao tác về tab Biến thể. Panel ảnh/vùng báo thiếu góc/vùng và ảnh chung chưa xác định màu. Upload giải thích đại diện/ảnh nền và có thể sửa liên kết ảnh cũ, không upload cho mỗi size. Không chặn quá trình cấu hình từng bước hoặc tự sinh dữ liệu.

Đã đọc Models/Schemas/API và Services giá/giỏ/tồn/đặt hàng; SELECT bảy bảng cùng liên kết/CHECK và GET API theo từng MaLoaiAo. Không cần sửa Backend/Schema/database: API hiện trả đúng dữ liệu đã lưu và trạng thái. Giá Studio dùng BigInt phần trăm đồng, Backend dùng Decimal cùng GiaBan/GiaIn, mỗi mã vùng một lần; giỏ/checkout gọi cùng dịch vụ, giá đơn cũ giữ nguyên. Dữ liệu hiện0biến thể nên chưa có GiaBan/tồn thật hoặc dòng giỏ/đơn để xác minh một giao dịch giá đầy đủ; không lấy GiaCoBan làm giá thay hoặc tạo mẫu để kiểm tra.

Sửa8moduleJS: dang_ao, san_pham, khach_hang, thiet_ke_nen_tang, gio_hang, quan_tri_san_pham, quan_tri_vung_thiet_ke, quan_tri_tai_anh. Rà cú pháp/import của8file và logic nguồn; không chạy test tự động, không API ghi/SQL ghi/commit/push. Chưa xác minh UI/giao dịch đầu cuối; Browser helper lỗi ở lượt trước và vẫn không có biến thể thật. Các thay đổi có sẵn được giữ.


## Studio bố cục công cụ theo nhu cầu — 07/12/2026

Sửa trang/khach_hang/thiet_ke.html, css/thiet_ke.css, js/thiet_ke_nen_tang.js, js/thiet_ke_tuong_tac.js; mới js/thiet_ke_bo_cuc.js. Giữ Fabric5.3.0 nội bộ và các ID/payload/API/lưu/khôi phục/copy/UndoRedo/giá/giỏ đang có, không đổi Backend/Schema/database.

thiet_ke_bo_cuc quản lý panel bằng hidden, focus/close/Escape, trạng thái nút, danh sách sản phẩm từ options của selector thật. Thông tin sản phẩm/bảng kích thước nhận dữ liệu từ luồng tải sản phẩm hiện có; số đo lấy ThongTinKichThuoc.chieu_rong_cm/chieu_dai_cm, chỉ các size thuộc biến thể. Thiết kế của tôi đọc GET /thiet-ke/cua-toi và mở ?ban, lỗi/rỗng/tải lại rõ, guard/quyền sở hữu giữ API hiện có. Khi chọn đối tượng mới, callback khi_chon mở panel thuộc tính và đóng panel công cụ; đóng thuộc tính không làm mất selection, có nút mở lại.

KhungTuongTac bổ sung các thao tác nhỏ dựa trên dữ liệu/kiem_tra_vung cũ: nudge1px, centerngang/dọc theo hình đã xoay, xoay15/về0, khóa tỷ lệ ảnh và chọn tất cả lớp hiện tại. Nhóm ActiveSelection chỉ chọn/xóa, khóa chuyển hình học để không ghi nhầm tọa độ tương đối hoặc vượt vùng; xóa nhóm bỏ selection trước, chuẩn lại lớp và dùng lịch sử/lưu hiện có. Chọn1đối tượng mới mở thuộc tính. Lockratio là trạng thái UI trong bộ nhớ, không thêm trường Schema; width/height thực vẫn lưu như cũ. Kiểu chữ tiếp tục lưu trong JSON thiết kế đã triển khai; không thêm field bold/italic trực tiếp vào API chi tiết. Tên&số/QR chưa mở.

Select kich-thuoc giữ hidden để đảm bảo biến thể xem/khôi phục nội bộ; không yêu cầu bước chọn cỡ riêng. Panel phải hiện lượng/tồn/GiaBan từngsize và giá áo theo khoảng thực tế, phí/tổng theo logic cũ. Đổi màu/mặt không reset thanh_phan/history; quyền readonly bản đã đặt và preview ảnh chung vẫn áp dụng, không mở chỉnh chỉ vì thay layout. Preview vẫn ẩn đường vùng trước xuất ảnh màn hình rồi phục hồi.

Áp dụng premium-frontend-ui ở phân cấp, tương tác/focus/disabled và khoảng cách, ưu tiên yêu cầu gọn/thuầnJS hơn gợi ý thư viện animation của skill. Áp dụng checklist web-design-reviewer và chụp trước/sau bằng Chrome headless có sẵn với profile riêng khi CUA lỗi sandbox. Khảo sát DOM/ảnh giao diện PrintStyle công khai, không sao chép source/ảnh/logo. Review375/768/1280/1920px chỉ HTML/CSS/icon thực, không chạy module ứng dụng/giảJWT/dữ liệu mẫu. Vì vậy không khẳng định tương tác đăng nhập/lưu/giỏ/đa chọn đã kiểm chứng runtime. Chỉ rà cú pháp3JS/ID/asset/CSS/logic nguồn, không test tự động/Backend/database/commit/push.


## Sửa khóa Studio và lưu nháp không có biến thể — 07/12/2026

Sửa js/thiet_ke_nen_tang.js và css/thiet_ke.css. cap_nhat_luu chỉ đặt khung.chi_xem theo khóa bản đã đặt/kết quả lưu chưa rõ, không theo bien_the_chon/anh_dung_mau. KhungTuongTac vẫn kiểm tra ảnh/vùng/giới hạn hình học trước thêm/chỉnh, nên có ảnh chung/vùng hợp lệ là thiết kế được. UndoRedo không dựa size/qty. Điều kiện nút Lưu/kiem_tra_toan_ban dùng ảnh nền thực đang hiển thị, không đòi ảnh xác nhận màu hoặc MaBienThe. Giỏ vẫn kiểm tra biến thể/lượng/stock/giá và lưu trước gửi; ảnh chung có chú thích, không giả ảnh màu.

Đã đọc Schema/Model/API: bản thiết kế liên kết sản phẩm và các chi tiết vùng/ảnh, không cột MaBienThe bắt buộc. ma_bien_the trong metadata editor có thể null. mo_ban nhận null, giữ khung/thành phần/kiểu và mở nháp; mã dương cũ vẫn kiểm tra đúng biến thể gốc. Nếu nháp null được tự chọn một biến thể mới khi mở, baseline dùng mã null đã lưu nên lựa chọn mới ở trạng thái chưa lưu; không ghi API lúc mở. Các API lưu nguyên whitelist/đối chiếu đọc lại/khóa bản đã đặt, không đổi hợp đồng. Lưu nháp mới vẫn phải có thành phần hợp lệ, quyền chủ sở hữu và vùng đúng sản phẩm.

Tự chọn màu đầu tiên hiện có, không tự gán số lượng1; cácsize mặc định0 và giữ số đã nhập qua đổi màu như trước. Thu gọn thông báo màu/common image và nội dung thường trực. CSS thông báo p trực tiếp trong lưới màu/size span toàn hàng, tránh bị ép một ô. Toolbar dọc2cột không cuộn y, mobile giữ hàng ngang; panel context tránh đè toolbar. Không sửa engine Fabric/Backend/DB. Chỉ rà cú pháp/ID/import/CSS và logic nguồn, không test tự động/API ghi hay lưu/mở thật trong lượt này.


## Header và bộ đếm Giỏ hàng dùng chung — 07/12/2026

`js/gio_hang_chung.js` quản lý URL giỏ, tạo nút Header, đọc giỏ và hiển thị tổng số áo. Nguồn dữ liệu là `GET /gio-hang` → `tong_so_luong`, không phải độ dài `chi_tiet`. `giao_dien.js` thêm một nút Giỏ hàng vào Header chung; Studio dùng liên kết tĩnh cùng nhãn/icon và khởi tạo bộ đếm qua cùng module. Không còn popup Giỏ hàng chưa triển khai hoặc nút giỏ tự ghép thêm trong module từng trang.

Các module giỏ/đặt hàng/đơn hàng/Studio dùng `tai_gio_hang()` để đọc giỏ và `cap_nhat_dem_gio()` để cập nhật Header sau thao tác. Trang chi tiết sản phẩm và controller thiết kế cũ cũng gọi hàm cập nhật sau thêm giỏ. Giữ kiểm tra quyền, tồn kho, giá chính thức, khóa gửi lặp và xử lý kết quả chưa rõ đang có. Mọi liên kết mở giỏ dùng `/trang/khach_hang/gio_hang.html`.

Bộ đếm hỗ trợ đang tải, số áo thực, chưa đăng nhập và lỗi đọc. Lỗi chỉ hiện ?/hướng dẫn kiểm tra, không giả số 0 cho giỏ khách hàng khi API thất bại. Khôi phục trang từ bộ nhớ lịch sử sẽ đọc lại số áo. CSS Header chung chỉ bổ sung căn hàng/responsive cho các trang ngoài trang chủ; không sửa CSS hoặc bố cục trang chủ. Chỉ rà cú pháp/import/logic nguồn trong lượt này, chưa xác minh tương tác trình duyệt với tài khoản thật.


## Cảnh báo vùng in thay giới hạn cứng — 07/12/2026

`thiet_ke_tuong_tac.js` bỏ kiểm tra từ chối hình học trong ghi thao tác, nhập hình học, sửa chữ và toolbar dịch/xoay. Hàm vẽ lại chấp nhận nháp đang vượt vùng để đổi mặt/màu và Undo/Redo không mất dữ liệu. Vẫn kiểm tra số hữu hạn, kích thước dương và nội dung chữ; giữ khóa bản đã đặt/quyền/tạm khóa hiện có.

`ve_canh_bao()` dùng sự kiện after:render của Fabric 5.3 để vẽ viền đỏ theo biến đổi đối tượng và viewport; không thêm object/lớp hoặc stroke vào nội dung khách hàng. Panel/tay nắm/lớp phản ánh cùng kết quả `nam_trong_vung`, không sửa dữ liệu vùng in. Không thêm clipPath. Preview trong `thiet_ke_nen_tang.js` tạm ẩn cảnh báo cùng khung vùng và phục hồi sau xuất ảnh.

`kiem_tra_toan_ban()` vẫn kiểm tra vùng/mặt/bốn góc sau xoay trước gọi lưu, thêm chọn lớp lỗi và chuyển mặt bằng `danh_dau_thanh_phan()`. Nhánh thêm giỏ dùng bản đã lưu không đổi cũng gọi kiểm tra này; nhánh có sửa đi qua lưu như trước. Payload, API, lịch sử và Backend giữ nguyên. Chỉ rà cú pháp hai module và logic nguồn; chưa xác minh tương tác Canvas bằng trình duyệt trong nhiệm vụ này.


## Mô phỏng màu áo từ bộ ảnh trắng — 07/12/2026

Thêm `js/thiet_ke_mau_ao.js`: chuẩn hóa HEX 3/6 ký tự và tạo Fabric.Image có filter ColorMatrix. Trước tô đọc alpha/pixel ảnh thật, kiểm tra phần trong suốt, viền trong suốt, hình phủ alpha không phải một hình chữ nhật nền kín và tỷ lệ pixel trắng trung tính. Kết quả kiểm tra lưu trong bộ nhớ theo URL, không lưu file hoặc database. CORS/ảnh chưa tách nền/không đủ trắng có thông báo riêng. Đây là sàng lọc đầu vào, không phải công cụ tự xóa nền hoặc phân đoạn vải.

ColorMatrix nhân RGB gốc theo HEX, giữ 10% ánh sáng để màu đen/tối còn thấy nếp; kênh alpha giữ nguyên. `thiet_ke_canvas.js` chỉ gọi helper cho vai_tro anh_ao. `thiet_ke_tuong_tac.js` truyền lựa chọn ảnh xuống lớp nền, không đổi xử lý thành phần, vùng, cảnh báo đỏ hoặc lịch sử. Không filter toàn Canvas/ảnh khách/Art. CSS thumbnail nhận cả img và canvas lọc trong bộ nhớ.

`thiet_ke_nen_tang.js` ưu tiên ảnh riêng đúng màu và cùng size/màu như trước; nếu thiếu thì lấy ảnh chung trắng hoặc ảnh thuộc biến thể trắng #FFFFFF. Tiền tải bốn ảnh để kiểm tra/tô, dùng cùng kết quả cho thumbnail và Canvas. Ảnh chưa đủ điều kiện giữ gốc và nhãn Chưa đổi màu; nháp vẫn chỉnh/lưu được, thêm giỏ bị khóa khi mặt đang dùng có lỗi tô. Preview xuất trực tiếp Canvas đã có màu, không thêm upload hoặc file theo mỗi màu.

Lưu trong JSON hiện có: `mau_ao:{ma_mau,ma_hex,ten_mau,doi_mau_tu_anh_trang}`, `ma_bien_the` và `khung[goc].{ma_hinh_anh,to_mau}` cùng dữ liệu tọa độ cũ. Mở bản mới có metadata dùng lại HEX/nguồn/cách tô; đổi màu chủ động bỏ ảnh/HEX đã cố định để đọc lựa chọn mới từ danh mục. Bản cũ thiếu mau_ao không tự tô lại. Thiếu ảnh nguồn hoặc biến thể gốc tiếp tục có lỗi rõ, không lấy màu khác thay thế. Backend vẫn nhận payload theo Schema, các key mới chỉ ở chuỗi JSON đã được hỗ trợ.

Đã rà cú pháp và đường dẫn import bốn module: thiet_ke_mau_ao/canvas/tuong_tac/nen_tang. Chưa kiểm chứng tương tác, alpha của bộ ảnh đang nằm trong database hoặc lưu/mở bằng phiên khách hàng thật trong lượt này. Không chạy test tự động, gọi API ghi, sửa Backend/database hoặc commit/push.


## Sửa kích thước nguồn và fallback sau đổi màu — 07/12/2026

Đọc API thật sản phẩm15:35biến thể đang kinh doanh,7màu×5size; bốn ảnh13–16 là PNG RGBA1254×1254. Đọc pixel trực tiếp: toàn bộ alpha255, không có pixel trong suốt, bốn góc nền xám. Vùng29 là X440/Y300/rộng370/cao650, điểm phải810/dưới950 nằm trong ảnh; các vùng30–32 cũng trong1254×1254. Vì vậy thông báo chưa đổi màu có nguyên nhân dữ liệu ảnh chưa tách nền; không phải thiếu HEX hoặc cần sửa tọa độ trong database.

Code trước dùng getElement() của Fabric làm thumbnail DOM, rồi sửa referrerPolicy/thuộc tính hiển thị trên cùng HTMLImage nguồn và đọc naturalWidth/Height lại khi vẽ. Đã bỏ liên kết dùng chung này: thumbnail luôn là canvas riêng vẽ từ nguồn, không gắn ảnh/Fabric nguồn vào DOM hoặc sửa thuộc tính tải ảnh gốc. Đây là điểm xử lý vòng đời ảnh có nguy cơ làm mất kích thước trong lúc đổi màu; chưa quan sát lại trực tiếp trạng thái lỗi29 trên trình duyệt ở lượt này.

`kich_thuoc_anh_goc()` dùng naturalWidth/Height khi IMG đã complete, hoặc width/height bitmap của Canvas, từ chối nguồn chưa tải xong thay vì suy ra0 hoặc lấy kích thước CSS. Preload giữ rong_goc/cao_goc riêng; vùng/khung lưu kiểm tra theo ảnh gốc. Fabric.Image khởi tạo width/height gốc; sau ColorMatrix kiểm tra lại kích thước bitmap và object. Zoom chỉ nằm ở viewport, không đổi vùng hoặc payload.

Nếu filter lỗi ở lúc vẽ, lớp nền quay về ảnh gốc và ghi loi_mau; không để lỗi filter làm mất Canvas/thành phần. Bản nháp/UndoRedo/lưu/mở giữ hình học và metadata đang có; không thêm clipPath hoặc lấy hình chữ nhật vùng in làm mặt nạ vải. Ảnh chưa tách nền hiện nguyên gốc cùng cảnh báo, không tự xóa nền hoặc tô cả nền xám.

Sửa ba module thiet_ke_mau_ao/canvas/nen_tang. Chỉ rà cú pháp/import/logic nguồn, GET API/JS qua Node và đọc pixel file ảnh; không test tự động/API ghi/database/commit/push. CUA lỗi khởi tạo nên chưa xác minh tương tác Canvas, lưu/mở hoặc kích thước viewport thực tế trong phiên khách hàng. Không khẳng định đã tái hiện và đo đầy đủ runtime lỗi29. Để có màu mô phỏng thật cần bộ PNG trắng đã tách nền hoặc mặt nạ vải hợp lệ; dữ liệu ảnh hiện tại chưa đáp ứng.


## Đã thay bộ PNG nền xám bằng PNG alpha thật — 07/12/2026

Không sửa JS/CSS/HTML trong nhiệm vụ này. Đọc trực tiếp SQL Server HinhAnhSanPham của sản phẩm15 và đối chiếu file, API, Chrome: ảnh13–16 trước xử lý đều1254×1254/alpha255. Browser nhận #0000FF đúng và trả lỗi ảnh chưa trong suốt; Cache-Control:no-store, hash ảnh tải trùng file cũ. Đây là nguyên nhân áo vẫn trắng khi chọn xanh, không phải UI hoặc cache HTTP.

Đã xử lý alpha offline bằng mặt nạ theo đường bao/tinh chỉnh mép, giữ nguyên toàn bộ RGB, khung và vị trí. Bốn file mới trong app/static/hinh_anh/san_pham/:

- b85f5304b2955df58ae0cca6e5b34d26_trong_suot.png — mặt trước, ảnh13.
- a8b98f88d74d5f74a0f4cfe7a3ce0ab8_trong_suot.png — tay trái, ảnh14.
- 903956a217205dfaaddbf1726135571f_trong_suot.png — tay phải, ảnh15.
- 7662d5e36caf583993964dacf8a15e67_trong_suot.png — mặt sau, ảnh16.

Đã cập nhật bốn đường dẫn trong một transaction có đối chiếu mã/sản phẩm/góc/đường cũ; giữ tất cả file gốc và các trường khác. Mỗi PNG1254×1254 có alpha0..255, RGB từng pixel bằng ảnh gốc. Không crop/resize/dời áo hoặc sửa tọa độ vùng. Sau cập nhật, SQL/API cùng URL mới; hash SHA256 Chrome tải bằng file mới trên ổ cứng, alpha góc0, server vẫn no-store.

Quan sát thủ công bằng nút màu trong phiên Chrome riêng: dùng module thiet_ke_mau_ao.js và Fabric5.3.0 thật, ảnh/HEX/vùng từ API, bốn Canvas và thumbnail. Đã xem trắng #FFFFFF, đen #000000, đỏ #FF0000, xanh dương #0000FF: đủ bốn góc đổi màu, nền không bị tô, kích thước vẫn1254×1254, vùng đúng vị trí. Ảnh chụp và manifest ở .tmp/xu_ly_anh_ao_15/. Đây là khung kiểm tra module render, không phải phiên Studio khách hàng đăng nhập; không giả JWT, không mock API và không lưu bản thiết kế/giỏ/đơn để kiểm tra. Chưa xác minh lại luồng lưu/giỏ.

Trang Studio đang mở cần tải lại để lấy danh sách đường dẫn mới từ API; không phải sửa cache hoặc thêm cache-buster trong code. Không test suite tự động, không Backend/Schema/DDL/refactor/commit/push. OpenCV/Pillow chỉ dùng offline để xử lý tài nguyên, không thêm dependency vào ứng dụng.


## ClipPath hiển thị theo vùng Admin — 07/12/2026

Sửa bốn module: thiet_ke_canvas/tuong_tac/nen_tang và xem_san_xuat. `khung_cat_vung()` trong thiet_ke_canvas tạo Rect có absolutePositioned:true, origin trái/trên, stroke0 từ tọa độ/kích thước pixel gốc. Mỗi đối tượng có clip riêng, không dùng chung object mask và không đưa mask vào Canvas/lịch sử/lớp khách. Thiếu vùng hợp lệ dùng mask rỗng để không lộ nội dung chưa xác định vùng.

KhungTuongTac gắn clip khi tạo/vẽ lại chữ/ảnh/Art/nhân bản. Clip không sửa src, cropX/Y, d.toa_do_x/y, kích thước hoặc góc; các thao tác hiện có giữ nguyên. Đổi mặt/màu và UndoRedo tạo lại clip từ MaVungThietKe; ảnh nền áo đổi màu không nhận clip. Preview dùng native Canvas đã clip, chỉ tạm ẩn viền vùng/cảnh báo/selection như trước.

Lưu gửi hình học/ảnh đầy đủ qua whitelist Schema, thêm gioi_han_hien_thi:'vung_in_v1' trong JSON hiện có. kiem_tra_toan_ban vẫn kiểm tra bốn góc sau xoay trên mọi mặt trước lưu/thêm giỏ, kể cả bản đã lưu không đổi. Không tự lưu thiết kế vượt vùng chỉ vì phần vượt đã được che. Backend chưa có hợp đồng in phần clipping, API chi tiết và Services giá/snapshot hiện cũng chưa kiểm tra hình học nằm trọn vùng ở cấp server; không thay Backend trong lượt này hoặc coi đây là tính năng cắt in đã hỗ trợ.

xem_san_xuat chỉ áp cùng clip cho snapshot có marker mới, lấy vùng từ du_lieu.vung_in đã bảo toàn, xác nhận đúng mã và góc; không lấy cấu hình Admin hiện tại. Thiếu vùng báo lỗi, không thay dữ liệu. Snapshot không có marker giữ cách xem lịch sử; ảnh tải xuống vẫn là nguồn đã bảo toàn, không bị cắt vật lý. Dữ liệu sản xuất/backend snapshot giữ marker JSON và toàn bộ chi tiết như trước.

Đã rà cú pháp/import4module và luồng nguồn preview/lưu/snapshot/history/màu. Không test tự động hoặc tạo test, không chạy lại kiểm tra màu/ảnh của nhiệm vụ trước, không gọi API ghi hoặc sửa database/Backend/commit/push. Chưa xác minh clipping bằng tương tác Canvas trực tiếp trong lượt này.


## Đồng bộ phần giao Frontend/Backend — 08/12/2026

Nguyên nhân trong source: Studio vẫn gọi nam_trong_vung trước lưu/giỏ dù đã có clipPath; API chi tiết trước đó chỉ kiểm tra vùng đúng sản phẩm/mặt, chưa kiểm tra giao hình học. Models DECIMAL10,2 và Schema ToaDoVaKichThuoc không chặn số âm; CHECK thật không ép nằm trọn vùng. Giữ nguyên Models/Schemas/database.

Thêm co_giao_vung trong thiet_ke_du_lieu.js, dùng cùng phép chiếu bốn trục với app/services/vung_in.py: hai trục ảnh và hai trục đối tượng xoay. Diện giao phải dương trên mọi trục (epsilon1e-6); chạm cạnh/điểm không tính. Không cần thư viện hình học mới. KhungTuongTac.hop_le và kiểm tra toàn bản chuyển sang quy tắc này; đỏ/lỗi chỉ khi không có phần giao, phần vượt có giao được clip và lưu bình thường. Dữ liệu ảnh/hình học/font/màu/lớp nguyên vẹn, Art vẫn là hình ảnh có mã tải lên thật.

JSON mới: quy_tac_vung_in:'phan_giao_v1', vung_cat:{<ma_vung>:{vi_tri,toa_do_x,toa_do_y,chieu_rong,chieu_cao}}, cùng gioi_han_hien_thi:'vung_in_v1' đã có. Không gửi Fabric.clipPath hoặc tạo ảnh đã cắt. Giữ cấu hình các vùng sản phẩm để mở lại được khi lần lưu nhiều request bị gián đoạn; phí vẫn chỉ dựa các vùng có thành phần. Mở lại dùng vùng lưu để dựng clip, không tự đổi crop theo cấu hình mới. Trước lưu đọc lại API vùng, nếu vùng đang dùng đã đổi thì xác nhận cập nhật; không dời/co nội dung. Thiết kế chưa đặt có vùng đã đổi được đánh dấu cần lưu; bản chỉ xem đã đặt giữ clip cũ.

Backend vung_in kiểm tra JSON hai mặt cùng quy tắc/cấu hình, đối chiếu vùng cắt với vùng thật (không tin tọa độ cắt khách tự gửi), kiểm tra phần giao. API POST/PATCH chi tiết gọi sau kiểm tra quyền/vùng; tính giá gọi cho giỏ/checkout; bảo toàn sản xuất gọi trước chốt snapshot. Không mở Session hoặc commit riêng. Bản đã có snapshot theo quy tắc mới được kiểm hình học bằng vùng snapshot, không thay vùng cũ bằng cấu hình hiện tại; GiaIn hiện hành và Decimal tính tiền giữ nguyên. Bản lịch sử không marker không bị thay dữ liệu; API không metadata cắt cần lưu lại trong Studio trước khi in một phần.

Renderer xem_san_xuat dùng cùng clip từ vung_in đã bảo toàn, được chia sẻ bởi trang đơn hàng khách và nhân viên. Với quy tắc mới không hiển thị ảnh preview cũ có thể được sao chép từ mẫu; bố cục dựng từ snapshot là nguồn đối chiếu. Ảnh gốc nhúng vẫn giữ nguyên và có thể tải như trước. Giỏ hàng giữ liên kết mở Studio đúng metadata; giỏ/đặt hàng dùng cùng kiểm tra Backend, không thêm logic giá/hình học riêng vào từng trang. Không thêm thumbnail thiết kế inline hoặc trang mới.

Sửa8file: JS thiet_ke_du_lieu/tuong_tac/nen_tang/xem_san_xuat; Python api/thiet_ke, services/tinh_gia/san_xuat, mới services/vung_in. Đã rà cú pháp4JS, AST4Python, import/đồ thị Services và logic; chỉ SELECT CHECK metadata database. Không test tự động/file test/API ghi/migration/commit/push. Chưa xác minh lưu/đặt hàng hoặc tương tác bằng phiên người dùng trong lượt này. Backend đang bật --reload; cần tải lại Studio để nạp JS mới. API lưu nhiều request vẫn không nguyên tử như luồng hiện có.

## Studio nhận và chuyển vùng ngực — 08/12/2026

Nguyên nhân source: KhungNenTang vẽ Rect vùng với evented:false nhưng chưa có hit-test trên Canvas; KhungTuongTac.ghi chỉ đổi hình học, không cập nhật mã vùng; clipPath chỉ dựng lúc tạo/vẽ lại. Vì vậy kéo thành phần lên ngực vẫn cắt theo vùng ban đầu.

Đã sửa thiet_ke_canvas.js (khung chọn nét liền, khung khác nét đứt theo zoom), thiet_ke_tuong_tac.js (hit-test pixel ảnh gốc, chọn/chuyển vùng rõ ràng, phát hiện vùng duy nhất theo tâm khi kéo/đổi X/Y/dịch bằng nút, gắn lại clip ngay), thiet_ke_nen_tang.js (đồng bộ dropdown/callback và giữ mã chọn khi vẽ lại), cùng hướng dẫn ngắn trong thiet_ke.html. Giữ cơ chế đặt giữa/thu tỷ lệ thành phần mới, Undo/Redo theo thành phần và chỉ đồng bộ API khi lưu. Chồng lấp không tự đoán, chọn vùng rõ ràng để chuyển; không dùng chỉ số mảng làm mã vùng.

Đã đối chiếu Models/Schemas/API: PATCH chi tiết nhận ma_vung_thiet_ke, kiểm sản phẩm/góc nhìn và phần giao; Services tính giá dùng set mã vùng, snapshot giữ mã/vùng/hình học; renderer sản xuất clip theo vùng snapshot. Các phần này đáp ứng nên không sửa Backend/database. Mở lại/Undo dựng clip từ mã vùng đã lưu, không tự gán lại vùng cũ. Rà cú pháp ba JS đạt; chưa kiểm chứng thao tác/lưu/đơn hàng trên trình duyệt, không chạy test tự động, không commit/push.

## Upload tự động xóa nền và ảnh Studio thật — 08/12/2026

Bổ sung app/services/xoa_nen_anh.py, API upload gọi sau bước kiểm ảnh hiện có. rembg[cpu]==2.0.89 đã cài trong venv và ghi requirements.txt; dùng Python3.11–3.13. Mô hình isnet-general-use tải cục bộ trong .cache/rembg (đã tải ở máy này), bản gốc theo hash ở du_lieu_noi_bo/anh_san_pham_goc. Hai thư mục được .gitignore bỏ qua. Máy mới cần cài requirements và tải mô hình lần đầu có mạng; lỗi thư viện/mô hình/alpha được báo, không thay bằng ảnh giả. Tham khảo API thư viện chính thức: https://github.com/danielgatis/rembg. Chỉ dùng mask, không đổi RGB/hình học. Chế độ xóa nền giữ hướng pixel gốc, không áp dụng xoay EXIF tự động.

quan_tri_tai_anh.js dùng chung checkbox và ảnh xem trước từ đường dẫn đã lưu; api.js thêm thoi_gian_cho tùy chọn, riêng upload dùng180giây. Proxy scripts/chay_frontend.mjs cũng tăng đúng route upload lên180giây; request khác giữ thời gian cũ. Đã nạp lại proxy tại5173, OpenAPI Backend có tu_dong_xoa_nen. Giữ khóa gửi lặp và không gửi lại ảnh đã thành công; mất phản hồi vẫn cần đối chiếu như trước. Không thêm endpoint/bảng/cột.

Đã xử lý mới4Polo, giữ4cổ tròn đã có alpha; tổng8ảnh Studio và8bản sao lưu. Đổi4DuongDanAnh của ảnh17–20, nguyên1254×1254/RGB;3snapshot sản xuất không đổi hash. Chưa có sản phẩm/ảnh Oversize. Bằng chứng/sổ đường dẫn/screenshot tại .tmp/xoa_nen_san_pham/, ảnh gốc vẫn còn ở đường cũ.

Đã quan sát thủ công trắng/đen/đỏ/navy bằng Chrome riêng, module Fabric5.3.0 đang dùng và ảnh/HEX thật từ API, đủ bốn góc/thumbnail của hai sản phẩm. PNG mới tải được, không tô nền, vùng giữ tọa độ. Đây là khung quan sát renderer, không phải kiểm thử toàn bộ Studio có đăng nhập hoặc upload trong phiên Admin. CUA không khởi tạo được nên dùng Chrome DevTools riêng; đã đóng Chrome sau quan sát. Rà AST3Python/cú pháp JS/proxy; không test tự động/commit/push. Cần tải lại trang quản trị/Studio đang mở để nhận JS và đường dẫn mới.


## Xem trước đồng thời bốn mặt Studio — 08/12/2026

Thay chụp riêng mặt đang sửa bằng bốn bản dựng Fabric.StaticCanvas độc lập từ bản sao dữ liệu thành phần chưa lưu. thiet_ke_nen_tang.js dùng bitmap nền đã xử lý màu của từng góc, kích thước pixel gốc, thứ tự lớp và renderer doi_tuong hiện có. Renderer thiet_ke_tuong_tac.js nhận thêm danh sách vùng tùy chọn để khôi phục clipPath đúng mặt/ngực và vùng cắt đã lưu; các lời gọi chỉnh sửa giữ mặc định cũ. Không gọi lưu, đổi mặt, đổi lựa chọn, zoom hoặc lịch sử Canvas chính; không vẽ khung vùng/cảnh báo/tay nắm vào bản xem.

thiet_ke.html và thiet_ke.css dùng modal rộng tối đa1200px, cao tối đa90vh, tiêu đề/nút Đóng cố định và nội dung cuộn riêng. Lưới2cột desktop/tablet,1cột<=600px; ảnh không bị ép chiều cao để vừa cả bốn mặt. Bấm ảnh mở bản pixel gốc, cuộn xem chi tiết; Về4mặt/Escape trả về lưới, Escape tiếp theo đóng. Chặn phím chỉnh sửa lan tới Canvas phía sau, khóa cuộn trang nền, trả focus khi đóng. Blob URL chỉ nằm trong trình duyệt và được giải phóng khi đóng; kết quả dựng muộn bị bỏ qua nếu đã đóng/mở lượt khác.

Mặt chưa thiết kế hiển thị áo trơn nếu có ảnh; thiếu ảnh/vùng/thành phần không tải được báo riêng từng mặt. Màu chưa mô phỏng được hiện ảnh nguồn và cảnh báo; ảnh chung chưa xác nhận màu có nhãn rõ. Không thay ảnh bằng dữ liệu giả, không ghi Backend/database. Rà cú pháp JS đạt; không chạy test tự động hoặc kiểm chứng giao diện/tương tác bằng trình duyệt trong lượt này.


## Xóa bản thiết kế cá nhân — 08/12/2026

Thêm ban_thiet_ke_chung.js dùng chung nút Lucide trash-2, xác nhận native, gọi DELETE /thiet-ke/{ma}, khóa nút/aria-busy và thông báo khi kết quả chưa rõ. khach_hang.js thêm cột thao tác trong danh sách thiết kế tại Tài khoản, đọc lại danh sách sau xóa; giữ xử lý loading/rỗng/lỗi và không chuyển tab ngoài ý muốn nếu khách đã đổi tab.

thiet_ke_bo_cuc.js thêm nút xóa riêng cạnh mỗi liên kết bản; thiet_ke_nen_tang.js xử lý khóa thao tác trong lúc xóa, chặn đồng thời lưu/thêm giỏ/upload, báo lỗi Backend và tải lại danh sách. Nếu mã vừa xóa là ban_luu.ma, dùng location.replace về thiet_ke.html không có tham số để mở chọn dáng/sản phẩm, bỏ cảnh báo rời nháp đã được xác nhận xóa. Xóa bản khác không đổi Canvas đang mở. CSS thiet_ke.css chỉ bổ sung hàng thiết kế và nút gọn. Không xóa dữ liệu thiết kế theo suy đoán ở Frontend; Backend quyết định điều kiện409.

API chỉ xóa bản chưa dùng; chưa có chức năng ẩn bản đã đặt do Schema không hỗ trợ. Đã rà node --check bốn JS và AST hai Python; không chạy test tự động, không gọi API DELETE để thử trên dữ liệu thật, chưa xác minh toàn luồng bằng trình duyệt.


## Admin chọn dáng rồi chọn sản phẩm — 08/12/2026

Đã sửa quan_tri_san_pham.js, quan_tri_vung_thiet_ke.js và quan_tri_san_pham.css. Nguyên nhân từ source: ve_ao_nen có nhánh một sản phẩm gọi mo_chi_tiet, còn đổi dropdown/card nhiều sản phẩm chỉ lọc danh sách, giữ ma_chon và bảng cũ. doi_tab_chi_tiet dùng ma_chon toàn cục sau await, chưa có mã lượt ở lớp tích hợp để bỏ kết quả của lựa chọn trước.

Ba card thống nhất Xem sản phẩm; đối chiếu tên dáng với danh mục API để lấy MaLoaiAo, sau đó lọc bằng mã loại. Không dựa tên sản phẩm hay hardcode mã. Thiếu/trùng loại thì khóa nút và báo; không tự chọn mã đầu tiên. Card được chọn có nền/viền xanh và aria-pressed, đồng bộ hai chiều với dropdown. Bấm card hoặc đổi loại đóng chi tiết, bỏ san_pham/tab khỏi URL; kể cả chỉ một sản phẩm vẫn chờ khách quản trị chọn dòng/nút Chi tiết. Giữ tìm kiếm/trạng thái/phân trang và các thao tác CRUD cũ.

Bấm dòng (trừ nút thao tác bên trong) hoặc Chi tiết mở đúng tên/mã dưới danh sách, focus tiêu đề và cuộn nhẹ, tôn trọng reduced-motion. Đổi sản phẩm xóa nội dung bốn tab trước, về Thông tin chung; mở URL có san_pham/tab hợp lệ vẫn khôi phục lựa chọn và loại áo tương ứng. Khi chưa chọn thì chi tiết ẩn. Biến thể lấy mã sản phẩm của chính panel, không tham chiếu lựa chọn toàn cục trong callback lọc.

Luot_chi_tiet và mã sản phẩm chụp trước await bảo vệ tải tab; HTML nhúng dùng chung một promise để tránh form/dialog trùng. Module ảnh/vùng có bo_chon_san_pham để vô hiệu hóa API/preview cũ, xóa danh sách/ảnh/bộ lọc; chỉ lượt còn hiệu lực mới cập nhật cache và mở panel. Cho đổi dáng/sản phẩm trong lúc đọc; khóa thao tác ghi tới khi đúng dữ liệu sẵn sàng. Không sửa API/Backend/database hoặc trang khách hàng. Đã rà cú pháp hai JS; chưa kiểm chứng trình duyệt/chọn nhanh thực tế, không chạy test tự động.
