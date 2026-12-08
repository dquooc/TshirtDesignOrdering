# Hướng dẫn làm việc với TshirtDesignOrdering

## Khôi phục và duy trì ngữ cảnh

- Khi bắt đầu phiên mới, đọc file này, `docs/NGHIEP_VU.md` và `docs/TIEN_DO.md`.
- Tham khảo `docs/LICH_SU_PROMPT.md` khi cần biết yêu cầu gốc hoặc lý do của quyết định trước đó.
- Trước mọi nhiệm vụ thiết kế hoặc sửa giao diện, đọc và tuân thủ `docs/UI_UX.md`.
- Sau mỗi nhiệm vụ, cập nhật `docs/TIEN_DO.md` và thêm mục vào `docs/LICH_SU_PROMPT.md`.
- Khi người dùng thay đổi nghiệp vụ, cập nhật `docs/NGHIEP_VU.md` theo quyết định được chấp thuận.
- Giữ nội dung lịch sử đã có. Cập nhật file hiện có, tránh tạo tài liệu trùng hoặc ghi đè làm mất nội dung.
- Không tự ý thay đổi các quyết định đã thống nhất giữa những phiên làm việc.
- Khi tài liệu và source code mâu thuẫn, báo cáo khác biệt và vị trí cụ thể thay vì tự ý sửa.
- Không thực hiện lại chức năng đã hoàn thành nếu người dùng không yêu cầu.
- Ghi đúng trạng thái thực tế, tách phần đã triển khai, đang triển khai và chưa triển khai.
- Không bịa prompt cũ hoặc ngày thực hiện không còn xác định được. Ghi rõ giới hạn thông tin.
- Không lưu mật khẩu, token, JWT Secret, chuỗi kết nối chứa thông tin đăng nhập hoặc dữ liệu nhạy cảm vào tài liệu.

## Công nghệ và kiến trúc

- Backend dùng Python, FastAPI, SQLAlchemy và SQL Server.
- Frontend dùng HTML5, CSS3 và JavaScript thuần trong `app/static`, Fetch API, Be Vietnam Pro và Lucide Icons. Không tự thay bằng React/Vue/Angular/Bootstrap. Cách chạy qua proxy phát triển nằm trong `docs/FRONTEND.md`.
- Giữ cấu trúc `app/api`, `app/core`, `app/db`, `app/models`, `app/schemas`, `app/services` và `app/static`.
- API tiếp nhận request, phân quyền, gọi Services và trả response đối với các luồng đã tách nghiệp vụ.
- Services ưu tiên cho nghiệp vụ phức tạp như đơn hàng, giỏ hàng, tính giá, tồn kho, sao chép thiết kế và bảo toàn dữ liệu sản xuất.
- Không tự ý refactor các API CRUD đơn giản hoặc mở rộng phạm vi nhiệm vụ.
- Tránh circular import. Services không import router API.

## Quy chuẩn giao diện

- Tuân thủ `docs/UI_UX.md`: Modern Minimalist, nhận diện đen – xanh lá, hiện đại, tối giản và có chất streetwear.
- Dùng Be Vietnam Pro, bo góc 8–12px, khoảng cách theo hệ 8px. Button primary xanh lá/chữ đen; secondary nền tối/chữ trắng/viền xám hoặc xanh lá.
- Giữ trang khách hàng sáng, sạch; trang thiết kế có toolbar/panel tối và canvas sáng; dashboard có sidebar đen, card xám đậm và số liệu nhấn xanh lá.
- Dùng đúng mã màu đã chốt trong tài liệu UI/UX. Ít hiệu ứng, không lạm dụng gradient hoặc glassmorphism.
- Không tự đổi phong cách hoặc triển khai màn hình ngoài phạm vi được giao. Cập nhật tài liệu UI/UX khi người dùng chấp thuận thay đổi quy chuẩn.

## Quy ước code

- Tên biến, hàm và file tự viết dùng tiếng Việt không dấu theo cách đặt tên hiện có. Biến và hàm dùng `snake_case`, class dùng `PascalCase`.
- Comment và thông báo nghiệp vụ dùng tiếng Việt có dấu, ngắn gọn, dễ hiểu. Giữ các tên chuẩn do Python và thư viện quy định.
- Ưu tiên code đơn giản, ngắn gọn, dễ bảo trì và phù hợp đồ án thực tập.
- Tận dụng hàm, schema, model và dependency hiện có, tránh viết trùng logic.
- Tránh overengineering, tầng trung gian và helper không cần thiết. Không ép dùng chung hàm khi nghiệp vụ hoặc cơ chế khóa khác nhau.
- Tính tiền bằng `Decimal`, truy vấn giá chính thức từ backend.

### Code cơ bản cho đồ án — áp dụng lâu dài

- Viết code cơ bản, phù hợp trình độ sinh viên; dễ đọc, dễ hiểu và dễ giải thích khi bảo vệ.
- Dùng HTML, CSS, JavaScript thuần và Python/FastAPI theo kiến trúc hiện tại.
- Ưu tiên hàm thông thường, `if/else`, vòng lặp và kỹ thuật cơ bản. Không viết quá cô đọng gây khó hiểu.
- Không lạm dụng design pattern, abstraction hoặc kỹ thuật nâng cao. Không chia nhiều hàm/file nhỏ khi không cần thiết.
- Tên hàm, biến tự định nghĩa dùng tiếng Việt không dấu; comment tiếng Việt ngắn tại các đoạn nghiệp vụ quan trọng.
- Giao diện chuyên nghiệp nhưng source code đơn giản, dễ bảo trì. Không refactor chức năng đã hoàn thành chỉ để đổi phong cách code.
- Đơn giản hóa không được đánh đổi bảo mật, phân quyền, kiểm tra nghiệp vụ hoặc tính toàn vẹn dữ liệu.

## Dữ liệu và phạm vi thay đổi

- Không tự ý thay đổi database, Models, Schemas hoặc API contract khi chưa được chấp thuận. Yêu cầu hoặc chấp thuận rõ ràng trong phiên là căn cứ thực hiện, không yêu cầu lại cùng một quyền đã được cấp.
- Không DROP hoặc tạo lại database. Script khởi tạo chỉ dành cho database mới, migration dành cho database hiện có.
- Bảo toàn dữ liệu hiện có và đơn giá đơn hàng cũ. Không tự gán dữ liệu lịch sử còn thiếu.
- Giữ JWT, Argon2 và dependency phân quyền hiện tại.
- Giữ transaction, commit, rollback và cơ chế khóa tồn kho. Dùng cùng Session trong toàn bộ giao dịch đặt hàng.
- Các hàm tính giá, tồn kho và bảo toàn dữ liệu sản xuất không tự commit hoặc mở transaction riêng.
- Thêm giỏ chỉ kiểm tra tồn kho. Đặt hàng thành công mới trừ tồn.
- Giữ cơ chế khóa thiết kế đã đặt và dữ liệu sản xuất đã bảo toàn. Chi tiết nghiệp vụ nằm trong `docs/NGHIEP_VU.md`.
- Không tự động commit hoặc push GitHub.

## Kiểm thử và tiết kiệm thời gian

- Không tự động chạy test sau khi hoàn thành nhiệm vụ.
- Không chạy `pytest` hoặc toàn bộ test suite khi chưa được người dùng yêu cầu rõ ràng.
- Không tự động tạo thêm file test.
- Không chạy kiểm thử tích hợp SQL Server khi chưa được yêu cầu rõ ràng. Chấp thuận áp dụng migration không đồng nghĩa với chấp thuận kiểm thử tích hợp.
- Chỉ kiểm thử khi người dùng yêu cầu rõ ràng, theo đúng phạm vi và môi trường được chấp thuận.
- Theo mặc định, chỉ rà soát nhanh cú pháp, import và logic của những file vừa sửa.
- Chỉ đọc các file liên quan trực tiếp đến nhiệm vụ. Không quét toàn bộ source khi không cần thiết.
- Không lặp lại các bước phân tích hoặc kiểm tra đã đủ kết luận.
- Báo cáo ngắn gọn, đúng trọng tâm. Không khẳng định đã kiểm thử nếu chưa thực hiện.
- Khi dẫn kết quả kiểm tra cũ, ghi rõ đó là kết quả của nhiệm vụ trước, không phải lần chạy mới.


## Ảnh áo trắng và đổi màu trong Studio — áp dụng từ 07/12/2026

- Mỗi sản phẩm có thể dùng một bộ bốn ảnh áo trắng, ưu tiên ảnh chung MaBienThe=NULL; không bắt upload lặp theo màu hoặc size. Ảnh riêng đúng màu được ưu tiên khi chọn mới; các size cùng màu dùng chung ảnh.
- Màu mới lấy HEX thực tế từ MauSac qua biến thể hợp lệ. Chỉ áp dụng filter Fabric lên ảnh nền áo trắng đã tách nền; phải kiểm tra alpha/nền và độ trắng trước khi tô, không tô toàn ảnh có nền trắng/xám chưa tách.
- Không tự tách nền khi chưa được người dùng yêu cầu rõ. Khi được yêu cầu xử lý ảnh thật, tạo alpha offline, giữ nguyên kích thước/vị trí/RGB phần áo và giữ bản gốc. Không giả ảnh đúng màu hoặc đổi màu Canvas/chữ/ảnh khách/Art. Giữ tọa độ vùng Admin và dữ liệu thiết kế; không tạo file vật lý cho mỗi màu.
- Lưu màu, MaBienThe và cách hiển thị trong JSON thiết kế hiện có. Mở lại giữ HEX/ảnh nguồn/cách tô đã lưu; bản cũ chưa có thông tin màu không được tự tô lại hoặc tự ghi. Đổi màu chủ động là lựa chọn mới theo danh mục hiện tại.
- Màu mô phỏng chỉ tham khảo, không thay dữ liệu màu/giá/tồn kho chính thức. Ảnh không đủ điều kiện được báo rõ, vẫn thiết kế/lưu nháp; chưa xác nhận thêm giỏ cho mặt có thành phần nhưng không mô phỏng được màu yêu cầu.
