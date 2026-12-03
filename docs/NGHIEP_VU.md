# Nghiệp vụ TshirtDesignOrdering

Cập nhật ngày 04/12/2026 theo múi giờ Asia/Saigon. Nội dung ghi nhận các quyết định có trong phiên làm việc hiện tại.

## Đã triển khai

### Vai trò và quyền truy cập

- Có ba vai trò `khach_hang`, `nhan_vien`, `quan_tri`.
- JWT xác thực tài khoản. Vai trò và trạng thái tài khoản được đọc từ database qua dependency hiện có.
- Khách hàng thao tác trên giỏ và bản thiết kế của mình, xem các đơn thuộc tài khoản mình.
- Nhân viên xem danh sách, chi tiết đơn và cập nhật trạng thái để xử lý đơn.
- Quản trị viên quản lý nhân viên, danh mục, sản phẩm, biến thể, ảnh và vùng thiết kế.
- Các API đọc danh mục và sản phẩm được mở công khai.

### Giá áo và phí vùng in

- Giá áo lấy từ `BienTheSanPham.GiaBan`. Không cộng thêm `SanPham.GiaCoBan` vào giá này.
- Phí in lấy từ `VungThietKe.GiaIn`.
- Vùng được sử dụng khi có dòng `ChiTietBanThietKe` tham chiếu qua `MaVungThietKe`.
- Một mã vùng có nhiều hình ảnh, chữ hoặc biểu tượng chỉ tính phí một lần cho một áo.
- Hai mã vùng khác nhau vẫn là hai vùng dù có cùng tên vị trí. Vùng không có thành phần không tính phí.
- `don_gia = gia_ao + tong_phi_cac_vung_in_duoc_su_dung`.
- `thanh_tien = don_gia * so_luong`.
- `tien_hang = tong(thanh_tien)`.
- `tong_thanh_toan = tien_hang + phi_van_chuyen - tien_giam`.
- Dùng `Decimal`. Backend truy vấn và tính giá chính thức, không nhận giá do frontend tự quyết định.
- Giá dự kiến của giỏ dùng giá hiện tại. Response có giá áo, phí in, danh sách phí vùng, đơn giá, thành tiền, tổng số lượng và tiền hàng.
- `don_gia_luc_them` là giá lưu trên dòng giỏ từ lần thêm hoặc gộp gần nhất. `gia_da_thay_doi` so sánh giá hiện tại với giá đó.
- Mã giảm giá kiểm tra trạng thái, thời hạn, giá trị đơn tối thiểu và lượt dùng. Hỗ trợ phần trăm và số tiền, áp trần nếu có, tiền giảm không vượt tiền hàng.
- Phí vận chuyển hiện là `0.00`. Chưa có quyết định thiết lập mức phí khác.
- Vùng mới phải có giá không âm. Giá `0` được chấp nhận khi được thiết lập rõ ràng. `NULL` ở vùng cũ nghĩa là chưa cấu hình giá.
- Thành phần mới phải gửi mã vùng thuộc đúng sản phẩm của thiết kế. Thiết kế, biến thể và vùng in phải cùng sản phẩm, thiết kế phải đúng chủ sở hữu.
- Thành phần chưa xác định vùng, vùng đang dùng chưa có giá, hoặc dữ liệu mặt áo dạng chuỗi chưa có thành phần tương ứng khiến báo giá trả `409`.
- Danh sách thành phần là nguồn xác định vùng sử dụng. Backend chưa tự chuyển chuỗi dữ liệu mặt áo thành thành phần.

### Giỏ hàng, đơn hàng và tồn kho

- Thêm giỏ chỉ kiểm tra tồn, không trừ tồn. Đặt hàng thành công mới trừ tồn và xóa các dòng của giỏ đã đặt.
- Khi thêm, dòng có cùng biến thể và cùng bản thiết kế được cộng số lượng, kể cả hai giá trị thiết kế cùng `NULL` đối với áo thường.
- Dòng cùng biến thể nhưng khác thiết kế được giữ riêng. Kiểm tra tồn dùng tổng số lượng của mọi dòng cùng biến thể trong giỏ.
- Khi thêm, các dòng hiện có được sắp theo mã tăng dần và dòng khớp đầu tiên nhận thêm số lượng. Luồng này không tự dọn các dòng trùng cũ.
- API cập nhật dòng giỏ hiện chỉ cập nhật số lượng. Task 14.2 đổi thiết kế của dòng giỏ chưa được triển khai trong phiên này.
- Checkout dùng giá hiện tại và lưu `DonGia`, `SoLuong`, `ThanhTien` vào chi tiết đơn. Đơn giá và tổng tiền đơn cũ giữ nguyên khi giá bán thay đổi.
- Toàn bộ ghi đơn, thanh toán ban đầu, lịch sử trạng thái, trừ tồn, xóa dòng giỏ và bảo toàn thiết kế dùng cùng Session và cùng transaction.
- Các hàm tính giá, tồn kho và bảo toàn thiết kế không tự mở transaction hay commit riêng.
- Checkout khóa khách hàng trước. Khóa thiết kế, khóa biến thể và các truy vấn giữ khóa được giữ đến cuối giao dịch. Biến thể được khóa theo mã tăng dần.
- Tồn kho checkout dùng `UPDLOCK, ROWLOCK`, có `HOLDLOCK` khi đọc sản phẩm. API giỏ có cơ chế kiểm tra và khóa riêng, không ép dùng hàm trừ tồn của checkout.
- Luồng trạng thái hiện có `cho_xac_nhan` → `da_xac_nhan` → `dang_xu_ly` → `dang_in` → `dang_giao` → `da_giao`.
- Cập nhật trạng thái ghi lịch sử người thay đổi. Gửi lại cùng trạng thái không ghi thêm lịch sử. Chuyển sai bước trả `409`.
- `da_huy` được xử lý qua API hủy riêng với hoàn tồn và ghi lịch sử; xem Task 2 bên dưới.

### Bảo toàn và sao chép thiết kế

- Khách hàng tạo A và được sửa trước khi đặt hàng.
- Lần đặt đầu tiên giữ dữ liệu sản xuất trong `BanThietKe.DuLieuSanXuat`, sau khi người dùng đã chấp thuận bổ sung cột này.
- Dữ liệu sản xuất gồm các thành phần, tọa độ, kích thước, góc xoay, thứ tự lớp, cấu hình vùng, ảnh tải lên, ảnh phụ và ảnh xem trước. Nội dung ảnh được nhúng để không phụ thuộc đường dẫn có thể thay đổi.
- `ChiTietDonHang.MaBanThietKe` tham chiếu A. Bản A và các thành phần bị khóa khi đã xuất hiện trong đơn hoặc đã có dữ liệu sản xuất.
- Khóa áp dụng cả cập nhật thông tin bản thiết kế và thêm, sửa, xóa thành phần. Trả `409` và hướng dẫn sao chép để sửa tiếp.
- Bản từng đặt vẫn giữ khóa khi đơn bị hủy, nhằm bảo toàn lịch sử.
- Sửa thiết kế, sao chép và checkout cùng khóa khách hàng trước rồi khóa bản thiết kế, tránh thay đổi đồng thời qua các API này.
- Khách hàng có hai lựa chọn để thiết kế tiếp, tạo bản mới qua API hiện có hoặc sao chép A thành A1.
- `POST /thiet-ke/{ma_ban_thiet_ke}/sao-chep` kiểm tra quyền sở hữu, trả `201` cùng mã bản mới và các thành phần có mã riêng.
- Body `{}` giữ tên nguồn với mã mới. Có thể gửi `ten_ban_thiet_ke` để đặt tên A1.
- Sao chép đầy đủ các trường thành phần, gồm mã vùng và tham chiếu ảnh. A1 chưa có dữ liệu sản xuất, có thể chỉnh sửa độc lập, không ảnh hưởng A.
- A1 tiếp tục tham chiếu vùng và ảnh hiện có. Dữ liệu sản xuất của A vẫn độc lập với các tham chiếu đó.
- Cho phép đặt lại A đã được bảo toàn. Giá đơn mới dùng giá biến thể và giá vùng hiện tại, còn dữ liệu sản xuất của A giữ nguyên. A1 dùng cấu hình và giá hiện tại tại lần đặt đầu tiên của A1.
- Nhân viên đọc `chi_tiet[].du_lieu_san_xuat` từ API chi tiết đơn để sản xuất. Dữ liệu của đơn cũ chưa bảo toàn được trả `NULL`, không suy diễn lịch sử.
- Không tạo bảng Snapshot riêng. Cột sản xuất nằm trên bảng `BanThietKe` đã có. Script 13.2 là phương án cũ, không phải phụ thuộc của luồng hiện tại.
- Ảnh dạng `data:image/...` hoặc tệp trong `uploads/`, `app/static/` có thể được nhúng. URL từ xa, tệp thiếu hoặc SVG có tài nguyên ngoài khiến checkout trả `409`.
- Bản thuộc đơn cũ chưa có dữ liệu sản xuất vẫn bị khóa sửa và chưa được đặt lại trực tiếp. Có thể sao chép để tạo bản mới. Không tự dựng lại lịch sử từ cấu hình hiện tại.

## Đang triển khai

Không có nghiệp vụ mới đang triển khai tại lần cập nhật này. Luồng đặt áo thiết kế, sao chép và bộ tài liệu ngữ cảnh đã được bàn giao. Các thiếu hụt dưới đây không tự trở thành nhiệm vụ được phép thực hiện.

## Chưa triển khai hoặc còn thiếu dữ liệu

- Frontend khách hàng, nhân viên, quản trị viên và trình thiết kế trực quan. Công nghệ dự kiến là HTML, CSS, JavaScript.
- Dọn tệp ảnh rời sau khi xóa bản ghi chưa triển khai; API upload đã hoàn thành, xem Task 1.
- Kiểm tra mọi thành phần nằm trong hình học vùng in, do chưa thống nhất đầy đủ hệ tọa độ và đơn vị.
- Tự ánh xạ thiết kế cũ chưa có mã vùng hoặc chỉ có chuỗi dữ liệu mặt áo.
- Phục hồi dữ liệu sản xuất lịch sử còn thiếu, cần thông tin và quyết định rõ ràng từ người dùng.
- Task 14.2 cập nhật bản thiết kế trên dòng giỏ, nếu sau này được yêu cầu.
- Hoàn tiền hoặc khôi phục lượt mã giảm giá chưa triển khai; hủy đơn và hoàn tồn đã có.
- Tích hợp cổng thanh toán, vận chuyển và công thức phí vận chuyển mới.
- Kiểm thử cạnh tranh khóa, deadlock và rollback thực tế trên môi trường SQL Server kiểm thử.

## Cách thay đổi quyết định

Thực hiện theo yêu cầu hoặc chấp thuận rõ ràng của người dùng, cập nhật tài liệu này cùng tiến độ và lịch sử prompt. Nếu source và tài liệu khác nhau, báo cáo vị trí và khác biệt trước khi tự chọn cách sửa.

## Task 1 — Quản lý ảnh tải lên (04/12/2026)

Đã thêm POST/GET `/anh-tai-len`, GET `/{ma_anh}/tep`, DELETE `/{ma_anh}`. JWT khách hàng và quyền sở hữu; tối đa 5MiB, JPG/JPEG/PNG được giải mã, kiểm tra và mã hóa lại; tên UUID và tạo file độc quyền. Dùng lại AnhTaiLen, không đổi database. Xóa bị chặn nếu có tham chiếu thiết kế; chỉ xóa bản ghi, giữ tệp vật lý để bảo toàn tham chiếu chuỗi lịch sử. Chưa có tác vụ dọn tệp rời. Thêm Pillow và python-multipart vào requirements. Không chạy test.

## Task 2 — Hủy đơn (04/12/2026)

Đã thêm POST `/don-hang/{ma_don_hang}/huy` cho chủ đơn chờ xác nhận và POST `/don-hang/nhan-vien/{ma_don_hang}/huy` cho nhân viên hủy đơn chờ xác nhận/đã xác nhận/đang xử lý. Body gồm `ly_do`. Khóa đơn UPDLOCK,HOLDLOCK; hoàn tồn gộp theo biến thể, khóa UPDLOCK,ROWLOCK theo mã tăng dần, cùng transaction với trạng thái và lịch sử. Gọi lại đơn đã hủy không hoàn thêm. Chặn đơn đã có lịch sử in/giao. Giữ dữ liệu đơn, thiết kế, thanh toán và mã giảm giá; chưa xử lý hoàn tiền. Chưa đổi database. API lưu yêu cầu hủy đang chờ quyết định bổ sung cột; hiện khách liên hệ nhân viên ngoài hệ thống. Không chạy test.

### Hoàn tất yêu cầu hủy

Người dùng trả lời: “Cho phép tạo và áp dụng migration”. Đã áp dụng `17_1_YeuCauHuyDonHang.sql`, thêm duy nhất `DonHang.LyDoYeuCauHuy NVARCHAR(500) NULL`, metadata xác nhận 1000 byte. Không sửa dữ liệu cũ. Đồng bộ model, schema chi tiết đơn và SQL khởi tạo. Đã có POST `/don-hang/{ma_don_hang}/yeu-cau-huy`, GET `/don-hang/nhan-vien/yeu-cau-huy`, POST `/don-hang/nhan-vien/{ma_don_hang}/tu-choi-huy`. Nhân viên chấp nhận bằng API hủy đã thêm; từ chối xóa yêu cầu chờ, ghi lịch sử cùng trạng thái. Lý do tối đa 450 đơn vị UTF-16 để giữ đầy đủ cả tiền tố trong lịch sử 500. Chặn chuyển trạng thái khi yêu cầu còn chờ. Không chạy test.

## Task 3 — Thống kê (04/12/2026)

Đã thêm ba API GET dành riêng `quan_tri`: `/thong-ke/tong-quan`, `/thong-ke/gia-tri-don-da-giao`, `/thong-ke/ton-kho`. Tổng quan gồm tổng đơn, nhóm trạng thái, khách hàng, top 5 và tổng số áo đã giao; đơn hủy không vào sản phẩm bán chạy. Lọc `tu_ngay`, `den_ngay` bao gồm hai đầu theo ngày đặt đơn/ngày tạo khách. Giá trị đơn đã giao lấy tổng thanh toán lưu sẵn, nhóm `nhom_theo=ngay|thang|nam`, không gọi là doanh thu thực thu vì chưa có xác nhận thanh toán. Giá trị dòng top sản phẩm là thành tiền đã lưu trước giảm giá cấp đơn. Tồn hiện tại tổng hợp theo sản phẩm/biến thể, gồm cả hàng ẩn, ngưỡng sắp hết tùy chọn mặc định 5; không lọc tồn quá khứ vì chưa có sổ biến động. Dùng SUM/COUNT/GROUP BY tại SQL Server, không thêm bảng. Không chạy test.

### Giới hạn bàn giao ba task

Upload giới hạn 5MiB (5 × 1024 × 1024 byte), tối đa 25 triệu điểm ảnh; tên lưu UUID, không giữ metadata ảnh gốc. Đọc ảnh qua JWT chỉ hỗ trợ tệp trong `uploads/khach_hang`. Xóa bản ghi không dọn file vật lý. Chưa có hoàn tiền hoặc hoàn lượt giảm giá khi hủy. Tất cả ba task chỉ rà soát cú pháp/import/logic; chưa kiểm thử HTTP hay giao dịch đồng thời trên SQL Server.
