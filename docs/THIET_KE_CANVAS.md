# Công cụ thiết kế áo — Giai đoạn 3

## Truy cập

Chạy Frontend/FastAPI theo `FRONTEND.md`. Trang thiết kế yêu cầu JWT khách hàng:

- `/trang/khach_hang/thiet_ke.html`: chọn sản phẩm để tạo mới.
- `?san_pham=<id>&bien_the=<id>`: tiếp tục từ chi tiết sản phẩm.
- `?ban=<id>`: mở từ danh sách bản thiết kế trong tài khoản.

Fabric.js ghim **5.3.0**, nạp CDN cdnjs, cú pháp `fabric.Canvas`, `fabric.Image`, `fabric.Text` của bản 5. Không trộn API Promise của Fabric 6/7. Tham khảo [Fabric 5 Object](https://fabric5.fabricjs.com/docs/fabric.Object.html) và [Fabric 5 Image](https://fabric5.fabricjs.com/docs/fabric.Image.html). Dùng Design System hiện có, chỉ thêm stylesheet cho layout editor. CDN/font hoặc ảnh lỗi được báo rõ, không dựng ảnh giả.

## Quy ước tọa độ đã được người dùng chấp thuận

Ngày 04/12/2026 người dùng trả lời “Đồng ý quy ước pixel ảnh gốc”. X/Y của vùng và thành phần lấy từ góc trên trái ảnh áo nguyên bản. Thành phần dùng origin trái/trên, chiều rộng/cao trước xoay, góc theo độ. Canvas zoom để vừa màn hình; không nhân tỷ lệ hiển thị vào dữ liệu lưu. Giá trị hình học làm tròn hai chữ số thập phân đúng schema DECIMAL. Các góc của hình chữ nhật sau xoay đều phải nằm trong vùng được gán. Kéo/resize/xoay vượt giới hạn quay về vị trí hợp lệ gần nhất.

Không tự quy đổi dữ liệu cũ từ cm, phần trăm hay hệ tọa độ khác. Cấu hình vùng hiện có phải thực sự theo pixel của ảnh tương ứng; nếu vùng vượt ảnh thì editor chặn và yêu cầu kiểm tra cấu hình. Ảnh các màu có cùng kích thước chưa đồng nghĩa áo/vùng khớp hình học: quản trị viên cần dùng mockup cùng bố cục. Chưa có mapping biến thể–vùng ở Backend.

Editor hiện hỗ trợ `mat_truoc`, `mat_sau` khi có vùng và ảnh tương ứng từ API. `nguc_trai`, `nguc_phai`, `tay_trai`, `tay_phai` chưa được tự ánh xạ vì vùng chỉ có `vi_tri` còn schema thành phần chỉ cho hai mặt. Không hardcode kích thước hoặc tọa độ vùng.

## Dữ liệu lưu

Nguồn thành phần chính thức là ChiTietBanThietKe. Gửi đúng các trường schema: vùng, ảnh, loại, nội dung, mặt, X/Y, rộng/cao, góc, màu, font/cỡ chữ và thứ tự lớp. Nền áo và đường viền vùng chỉ là đối tượng trình bày, không ghi thành phần khách hàng.

Hai trường chuỗi hiện có `du_lieu_mat_truoc`/`du_lieu_mat_sau` chứa JSON metadata giống nhau với `he_toa_do: pixel_anh_goc_v1`, kích thước ảnh từng mặt trong `khung`, và mã biến thể chọn gần nhất. Đây là nội dung chuỗi của schema hiện có, không phải cột hoặc trường request mới; không lưu Fabric JSON vào danh sách thành phần. Dấu hiệu phiên bản giúp tránh tự diễn giải dữ liệu cũ. Bản cũ chưa có metadata bị chặn mở/chỉnh sửa Canvas; sao chép không tự chuyển đổi hệ tọa độ cũ.

Chỉ cho lưu/thêm giỏ thiết kế có ít nhất một thành phần. Backend hiện coi chuỗi dữ liệu mặt áo không rỗng nhưng không có thành phần là dữ liệu chưa ánh xạ (409); chưa hỗ trợ bản Canvas rỗng chứa metadata làm áo thường. Các vùng trống bên trong thiết kế có thành phần ở vùng khác vẫn có phí 0.

Lưu lần đầu POST bản, ghi mã trả về ngay vào URL; lần sau PATCH cùng bản. Thành phần có mã PATCH, mới POST, dòng bị xóa DELETE. Không xóa sạch rồi tạo lại tất cả. Undo/Redo lưu tối đa 60 bước trong bộ nhớ, gồm các mặt áo; sau lần lưu thành công bắt đầu lại lịch sử để tránh phục hồi mã thành phần đã xóa. Tên/biến thể không nằm trong Undo/Redo hình học.

## Bất biến, lỗi lưu và đồng thời

API GET thiết kế chưa trả `da_khoa` hoặc dữ liệu sản xuất. Editor đọc các đơn của khách và chi tiết từng đơn (kể cả đơn hủy) để nhận biết bản từng đặt. Bản đó chỉ xem và có nút sao chép. Màn hình này hiển thị theo cấu hình hiện tại, không tự nhận là preview lịch sử sản xuất. Dữ liệu sản xuất lịch sử vẫn ở API đơn hàng hiện có.

Backend tiếp tục chặn ghi bản đã đặt bằng khóa hiện tại và 409; trường hợp đặt đồng thời sau lúc tải vẫn được Backend bảo vệ. Chưa thể nhận biết ngay trạng thái chỉ có DuLieuSanXuat mà không có chi tiết đơn vì GET không trả trường này; Backend vẫn từ chối khi lưu.

Trước khi lưu bản có sẵn, so sánh nội dung GET mới với nội dung lúc đọc để phát hiện thay đổi từ phiên khác. Đây không phải optimistic lock nguyên tử. API hiện lưu từng dòng trong transaction riêng, nên chưa bảo đảm lưu toàn bản nguyên tử, chống lost update hoặc ngăn checkout ở giữa các request. Không sửa Backend để tự giải quyết trong giai đoạn này.

Nếu có lỗi sau khi bắt đầu ghi, dừng lưu/thêm giỏ và yêu cầu tải lại để đối chiếu phần đã lưu. Không tự retry POST có kết quả không rõ nhằm tránh trùng bản/dòng. Nếu request tạo bản bị mất response, tìm lại tại Tài khoản trước khi tạo mới. Nếu request thêm giỏ mất response, không bấm lại vì có thể cộng số lượng. Chưa có API idempotency cho các trường hợp này. Upload lỗi sau khi ảnh đã lưu có thể để ảnh chưa dùng trong thư viện, không tự xóa ảnh của khách.

## Giá và giỏ hàng

Giá dự kiến dùng giá biến thể và giá mỗi mã vùng có thành phần đúng một lần; tính bằng BigInt phần trăm đồng, không hardcode phí. NULL được hiển thị là chưa cấu hình, không coi là 0. Backend trả đơn giá chính thức trong response thêm giỏ. Biến thể/số lượng phải hợp lệ và không vượt tồn hiển thị; Backend kiểm tra lại tổng giỏ.

Với bản mới/chưa đặt: lưu thành công trước rồi POST `/gio-hang/chi-tiet` gồm mã bản, mã biến thể, số lượng. Bản đã đặt dùng mã cũ để đặt lại, không PATCH bản bất biến. Sao chép dùng POST `/thiet-ke/{id}/sao-chep`, mở mã mới với các dòng độc lập; không sao chép trạng thái chỉnh sửa chưa lưu trên client.

## Phạm vi và xác minh

Không thay Backend, Models, Schemas hoặc SQL. Không chạy test/pytest, không tạo file test, không gọi API ghi thật hoặc mở trình duyệt kiểm thử. Chỉ rà soát cú pháp/import và logic source. Chưa xác minh kéo thả/khôi phục/font/ảnh/CORS trên trình duyệt hoặc concurrency thực tế.

Chưa có API lưu toàn bản nguyên tử, idempotency, cờ khóa, hệ tọa độ có phiên bản cấp database, mapping mặt cho vùng ngực/tay. Chưa có crop, skew, flip, style chữ theo ký tự, nhóm đối tượng hoặc xuất file in; không giả lập các thuộc tính schema chưa hỗ trợ.


## Trạng thái entry sau Giai đoạn 3.1 — 05/12/2026

Các mục trên là mô tả mã editor nâng cao của giai đoạn trước, chưa kiểm chứng thực thi. Theo phạm vi mới chỉ xây nền tảng, HTML thiết kế hiện nạp `thiet_ke_nen_tang.js` và `KhungNenTang`; không nạp controller `thiet_ke.js`. Mã nâng cao cũ còn nguyên nhưng các thao tác ghi/chỉnh sửa đang bị khóa ở UI hiện tại. URL ban chưa mở lại bản đã lưu.

Hiện hỗ trợ chọn áo/biến thể, xem ảnh thật, đổi bốn góc, chọn vùng API, viewport zoom/căn giữa và bảng giá dự kiến. Mặt trước ánh xạ thêm nguc_trai/nguc_phai theo yêu cầu mới, thay giới hạn hiển thị ngực trước đây; không đổi dữ liệu cũ. Ảnh hai tay chưa có hợp đồng Backend phân biệt bên nên được thông báo thiếu, không suy đoán từ ben_hong/anh_phu. Component schema vẫn chỉ có hai mặt, chưa bật lưu thành phần tay.

Quy ước pixel ảnh gốc không đổi. Không tạo ảnh áo hoặc đường vùng in thành thành phần; không triển khai lưu/khôi phục dữ liệu thành phần trong 3.1. Xem phạm vi, API, giới hạn và cách truy cập hiện tại ở mục Giai đoạn 3.1 trong FRONTEND.md. Không chạy test hoặc kiểm thử trình duyệt/SQL Server lần này.
