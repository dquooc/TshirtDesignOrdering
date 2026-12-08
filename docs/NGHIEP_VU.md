# Nghiệp vụ TshirtDesignOrdering

> Nghiệp vụ chính thức (07/12/2026): ba LoaiAo, mỗi loại có nhiều SanPham theo MaLoaiAo; danh sách4cột desktop; CTA truyền MaSanPham vào Studio để chọn màu/size/số lượng từ biến thể thật. Mục cập nhật cuối tài liệu thay các quy tắc cũ về đúng ba sản phẩm/tên áo nền.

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

- Các màn hình nghiệp vụ frontend đầy đủ và trình thiết kế trực quan chưa triển khai. Đã có nền tảng HTML/CSS/JavaScript, trang chủ, đăng nhập tối thiểu và khung theo vai trò ở giai đoạn 1; xem `FRONTEND.md`.
- Dọn tệp ảnh rời sau khi xóa bản ghi chưa triển khai; API upload đã hoàn thành, xem Task 1.
- Kiểm tra hình học cấp Backend chưa có. Giai đoạn 3 đã thống nhất pixel ảnh gốc cho thiết kế mới và kiểm tra bốn góc sau xoay ở Frontend; không tự chuyển dữ liệu cũ.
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

## Giai đoạn 3 — Quyết định Canvas (04/12/2026)

- Người dùng xác nhận “Đồng ý quy ước pixel ảnh gốc”: gốc trái/trên ảnh, X/Y thành phần ở góc trái/trên trước xoay, rộng/cao trước xoay; zoom hiển thị không đổi tọa độ lưu. Không suy ra cm hoặc tỷ lệ từ dữ liệu cũ.
- Frontend đọc vùng từ API, giới hạn hình học theo từng vùng kể cả xoay. Hiện chỉ dùng vùng `mat_truoc`/`mat_sau`; vùng ngực/tay chưa có mapping mặt nên không tự ánh xạ. Vùng phải nằm trong ảnh gốc thực tế.
- Mỗi vùng có thành phần tính phí một lần, vùng khác rỗng không tính phí; chưa cấu hình giá được hiển thị rõ. Backend quyết định giá chính thức khi thêm giỏ.
- Thành phần lưu theo schema hiện có. Nền áo/viền vùng không ghi vào thành phần khách. Metadata phiên bản pixel lưu trong hai trường chuỗi mặt áo có sẵn, không thêm cột/schema; bản thiếu metadata không tự chuyển đổi. Thiết kế không có thành phần chưa được lưu qua editor để tránh xung đột với quy tắc chuỗi mặt áo chưa ánh xạ của Backend.
- Bản xuất hiện trong đơn (kể cả hủy) bị khóa trên UI và Backend; có thể sao chép qua API hiện có, chỉnh bản mới. UI xem theo cấu hình hiện tại, không coi đó là preview sản xuất lịch sử.
- Lưu bản đã có giữ mã, cập nhật/thêm/xóa từng dòng. Chỉ thêm giỏ sau khi lưu thành công; bản đã đặt dùng lại mã cũ không sửa. Lỗi ghi từng phần hoặc kết quả POST không rõ không được tự retry hay báo thành công; yêu cầu tải lại đối chiếu.
- Đang thiếu hỗ trợ Backend: lưu toàn bản nguyên tử, cờ khóa trong GET, idempotency và version kiểm soát ghi đồng thời. Kiểm tra client không thay thế transaction/lock phía Backend. Chưa kiểm thử Canvas hoặc các API thật trong nhiệm vụ này.


## Task 3.3 — Quyết định tiếp nối (05/12/2026)

Người dùng yêu cầu bốn góc nhìn và sáu vị trí in. Mapping hiện tại của Task 3.1/3.2 gồm mặt trước → mat_truoc/nguc_trai/nguc_phai, mặt sau → mat_sau, hai tay theo phía người mặc. Mô tả giai đoạn cũ ở mục “Quyết định Canvas” chỉ dùng mat_truoc/mat_sau chưa phản ánh mapping ngực đã được chấp thuận và triển khai ở Task 3.1. Ghi nhận khác biệt tại đây, giữ lịch sử quyết định cũ.

Sau báo cáo schema ảnh, schema thành phần và hai CHECK SQL chưa hỗ trợ hai tay, người dùng chọn “Chỉ làm frontend Task 3.3, để Backend sau”. Hỗ trợ đầy đủ hai tay vẫn chờ thay đổi Backend/database được chấp thuận sau này và ảnh/vùng thật. Chi tiết vị trí ràng buộc ở mục Task 3.3 của TIEN_DO.md.

Frontend đã nối lưu cùng mã, mở lại và sao chép theo nghiệp vụ A/A1 hiện có. Bản từng đặt được khóa sửa trên UI bằng API đơn hàng, bao gồm đơn hủy; Backend giữ quyền quyết định khóa. Bản sao có mã riêng và thành phần độc lập do API sao chép tạo. Giữ quy ước pixel ảnh gốc, metadata trong trường chuỗi có sẵn và mã biến thể để mở lại đúng lựa chọn. Không tự chuyển đổi dữ liệu cũ thiếu ngữ nghĩa. Lưu không nguyên tử được báo rõ nếu thất bại một phần, yêu cầu tải lại đối chiếu trước khi ghi tiếp. Undo/Redo chỉ sửa nháp, đồng bộ khi nhấn Lưu. Giữ điều kiện có ít nhất một thành phần trước khi lưu đã chốt trước đây.


### Hoàn thiện Task 3.3 — 05/12/2026

Frontend chỉ xác nhận đã lưu sau khi mọi request cần thiết thành công và dữ liệu GET cuối khớp tên, metadata và toàn bộ thành phần dự định lưu. Nếu dữ liệu đọc lại sai lệch, giữ nháp, báo kết quả chưa đầy đủ và chặn ghi tiếp để người dùng mở lại đối chiếu. Đây là đối chiếu client trong hợp đồng hiện có; khả năng lưu nguyên tử và chống ghi đồng thời phía server vẫn còn thiếu. Quyết định xử lý Backend hai tay sau tiếp tục áp dụng.


## Task 3.5 và 4.1 — Hai tay áo, giỏ hàng (05/12/2026)

Yêu cầu mới cho phép sửa Backend và tạo migration hai tay áo, thay quyết định tạm hoãn Backend ở Task 3.3/3.4. Sau khi được báo cáo nội dung migration, người dùng xác nhận “Áp dụng migration trên database chính”. Đã áp dụng 18_1_HaiTayAo.sql vào TshirtDesignOrdering ngày 05/12/2026 theo Asia/Saigon, xác nhận hai CHECK đang bật/trusted.

- Bốn mặt thành phần mat_truoc, mat_sau, tay_trai, tay_phai. Ảnh sản phẩm nhận bốn góc này và tiếp tục nhận ben_hong/chi_tiet/khac. Không tự diễn giải ảnh ben_hong thành một bên tay.
- Sáu vị trí in ánh xạ ngực trái/phải vào mặt trước, các vị trí còn lại theo mặt cùng tên. API tạo/sửa thành phần kiểm tra đúng sản phẩm và góc, service tính giá và bảo toàn sản xuất cũng kiểm tra mapping. Dữ liệu cũ không tự chuyển đổi nếu sai mapping, thao tác mới có thể bị từ chối để làm rõ cấu hình.
- Giá lấy từ GiaBan và GiaIn của các mã vùng có thành phần, gồm hai tay, mỗi mã vùng một lần. Backend giữ Decimal và giá chính thức. Sao chép đọc toàn bộ thành phần cả bốn mặt sang mã mới. Bảo toàn sản xuất đọc mọi thành phần, vùng, ảnh tải lên/ảnh phụ và metadata ảnh theo góc hiện có, giữ trong DuLieuSanXuat của lần đặt đầu tiên. Snapshot cũ và dữ liệu đơn cũ giữ nguyên.
- Tận dụng ChiTietBanThietKe để lưu thành phần tay, metadata pixel của bốn góc nằm trong các trường chuỗi hiện có. Không cần cột tay mới hoặc đổi phiên bản dữ liệu sản xuất. Ảnh/vùng tay phải do quản trị cung cấp thật.
- Giỏ hàng dùng API PATCH số lượng tuyệt đối và DELETE dòng của chủ giỏ. Backend kiểm tra tồn tổng cùng biến thể, không trừ tồn khi sửa giỏ. Sau ghi, frontend GET lại giá hiện tại, số lượng, tổng tiền và cảnh báo giá thay đổi. Giá lúc thêm tiếp tục được giữ để so sánh theo nghiệp vụ cũ.
- Chỉ chuẩn bị nút đặt hàng cho 4.2, nút vẫn vô hiệu hóa có giải thích. Thanh toán và mã giảm giá chưa triển khai trong giao diện giỏ.


## Bổ sung quản lý danh mục đã ẩn — 06/12/2026

Theo yêu cầu bổ sung Task 6.2, quản trị viên được xem và sửa cả loại áo/màu sắc/kích thước đã ẩn, đồng thời ẩn hoặc khôi phục bằng API trạng thái hiện có. Ba GET /loai-ao/quan-tri/danh-sach, /mau-sac/quan-tri/danh-sach, /kich-thuoc/quan-tri/danh-sach kiểm tra quan_tri và trả toàn bộ; API đọc công khai vẫn chỉ trả danh mục đang hoạt động. Khôi phục chỉ đặt trang_thai=true trên danh mục được chọn, không tự khôi phục/ẩn sản phẩm hoặc biến thể liên quan. Không xóa bản ghi, không đổi cấu trúc database hoặc thêm vai trò. Tên vẫn duy nhất trên toàn bộ mục hiện/ẩn theo ràng buộc cũ, sửa mục ẩn không mặc nhiên đổi trạng thái.


## Quản trị sản phẩm, biến thể và tồn kho — 06/12/2026

Task 6.3 mở đọc toàn sản phẩm/biến thể (gồm ngừng kinh doanh) qua GET quản trị riêng; API công khai giữ lọc hoạt động. Thao tác ngừng/khôi phục chỉ đổi trạng thái đúng đối tượng, không cascade trạng thái biến thể hoặc xóa đơn hàng. Giá bán áo dùng GiaBan biến thể; sửa giá sản phẩm/biến thể không đổi DonGia/ThanhTien đã lưu của đơn cũ. Tổ hợp sản phẩm–màu–kích thước và SKU tiếp tục duy nhất theo API/ràng buộc có sẵn. Quản trị cập nhật tồn bằng số lượng tuyệt đối qua PATCH biến thể hiện có; không triển khai delta/sổ kho/version nguyên tử hoặc thay giao dịch checkout. GET đối chiếu trước ghi của frontend không bảo đảm loại bỏ cạnh tranh sau bước đọc. Không có DELETE sản phẩm/biến thể, không đổi cấu trúc database trong nhiệm vụ.


## Định hướng hiện tại — Thiết kế và đặt áo theo yêu cầu (06/12/2026)

Quyết định mới của người dùng thay luồng khám phá catalogue ở trang chủ: TDO tập trung vào ba áo nền **Áo thun cổ tròn, Áo Polo, Áo Oversize**. Màu sắc và kích thước là biến thể của áo nền; không tạo sản phẩm riêng cho từng màu/cỡ. Giá bán, tồn kho nằm ở biến thể; ảnh bốn góc và sáu vị trí in/GiaIn tiếp tục theo nghiệp vụ đã có. Không thay giao dịch đặt hàng, giá đơn cũ hoặc bảo toàn thiết kế.

- “Bắt đầu từ dáng áo” giữ giao diện/ảnh minh họa lookbook, chỉ ba card. Mỗi card có CTA Thiết kế ngay, lấy mã sản phẩm thật từ API và đi thẳng thiet_ke.html?san_pham=<mã>. Không có trang danh sách/chi tiết trung gian. Dáng thiếu sản phẩm, ngừng bán, sai loại hoặc trùng tên được ghi chưa sẵn sàng, không gán mã giả hay chọn đại một bản ghi.
- Do cấu trúc hiện tại chưa có trường định danh áo nền riêng, quy ước ghép bằng tên sản phẩm áo nền và tên loại tương ứng, so sánh không dấu/không phân biệt hoa thường. Quản trị giữ tên Áo thun cổ tròn / Áo Polo / Áo Oversize và đúng loại khi quản lý ba áo nền. Mã không cố định, đọc tại thời điểm tải API. Có nhiều sản phẩm cùng tên đang mở bán thì khóa lựa chọn đó để đối chiếu, không tự chọn theo mã nhỏ nhất.
- Bỏ section “Tìm chiếc áo của bạn”. Header dùng Dáng áo và Thiết kế ngay cùng dẫn /#dang-ao; các CTA khám phá/thiết kế còn lại trên trang chủ trỏ khu vực này nhưng giữ bố cục, nội dung và ảnh của section. Không nhập tài nguyên PrintStyle vào website.
- Editor cho chọn giữa ba áo nền thực tế. Đổi dáng mở nháp mới, không chuyển thành phần hoặc mã vùng từ áo cũ sang áo mới. Nếu có thay đổi chưa lưu, phải xác nhận trước; từ chối giữ lựa chọn/dữ liệu cũ. Không PATCH hay xóa bản đã lưu khi đổi dáng. Bản cũ mở bằng ?ban=<mã> vẫn đi theo luồng hiện có, kể cả sản phẩm ngoài ba áo nền; một lựa chọn chỉ xem cho áo của bản cũ không trở thành dáng kinh doanh mới.
- Chọn màu/cỡ/số lượng theo API biến thể/tồn kho thực tế. Giữ Canvas bốn góc, sáu vị trí, upload/chữ/lớp/Undo-Redo, lưu/mở lại/sao chép/tính giá/thêm giỏ của Task 3.x. Thiếu ảnh/vùng/biến thể phải thông báo, không sinh giả. Khách chưa đăng nhập đi qua đăng nhập rồi quay lại đúng editor; chỉ chấp nhận đường dẫn editor cùng origin, giữ phân quyền Backend.
- Quản trị vẫn quản lý toàn bộ dữ liệu, trạng thái, ảnh, vùng/giá in và biến thể, không xóa hoặc ép đổi dữ liệu cũ. Khả năng đọc/CRUD API cũ và các trang cũ được giữ cho dữ liệu hiện có; không bổ sung CHECK giới hạn ba sản phẩm hoặc đổi cấu trúc database. Quy tắc ba áo nền áp dụng cho điểm vào thiết kế mới trên trang chủ/editor.

Đã đọc database bằng SELECT trong lượt này: SanPham có 0 dòng; LoaiAo có ba loại hoạt động (1 cổ tròn, 2 polo, 3 oversize). Không dùng các mã loại này làm mã sản phẩm. Chuẩn bị database/19_1_BaAoNen.sql, **chưa thực thi**: chỉ thêm áo còn thiếu theo tên, gồm cả kiểm tra dữ liệu ngừng bán để không tạo trùng; kiểm tra database đích/loại/trùng tên/sai loại/giá, khóa và transaction, không UPDATE/DELETE dữ liệu cũ hoặc DDL. Phải điền giá cơ bản thực tế cho áo còn thiếu, không tự gán giá 0. Áo mới để ngừng kinh doanh; quản trị chủ động mở áo rồi cấu hình biến thể theo yêu cầu API hiện tại, ảnh/vùng in và GiaIn thực tế. Chưa có biến thể thì không thể thêm giỏ. Script không tạo màu/cỡ/biến thể/tồn/ảnh/vùng hoặc đưa dữ liệu tham khảo vào TDO.


## Quản trị sản phẩm theo bốn tab — 06/12/2026

Yêu cầu mới gom quản lý vào chi tiết sản phẩm, giữ ba áo nền kinh doanh cổ tròn/Polo/Oversize. Trang quản trị có ba thẻ áo nền và bảng dữ liệu hiện có; thêm mới qua giao diện chỉ nhận tên/loại tương ứng, kiểm tra trùng cả mục ngừng bán. Không gán sản phẩm khác thành áo nền, không xóa dữ liệu cũ. Khách hàng tiếp tục chọn dáng trên trang chủ để vào Canvas, không đổi luồng này.

Mỗi chi tiết có Thông tin chung, Biến thể, Hình ảnh, Vùng thiết kế. Thông tin dùng SanPham và API hiện có; trạng thái ngừng/khôi phục có xác nhận riêng. Biến thể dùng đúng BienTheSanPham với màu/cỡ từ danh mục, SKU bắt buộc, GiaBan decimal không âm, SoLuongTon nguyên không âm; trạng thái theo API. POST hiện tại mặc định đang kinh doanh, không nhận trang_thai; muốn ngừng dùng PATCH trạng thái sau khi tạo. PATCH thông tin biến thể chỉ hỗ trợ giá/tồn, không đổi màu/cỡ/SKU đã tạo. Không tự mở rộng hợp đồng API.

Tạo hàng loạt là tích các màu và cỡ quản trị chọn, giá/tồn ban đầu nhập thực tế. Có bảng xem trước, SKU gợi ý từ tiền tố nhập và mã thực tế; sửa SKU từng dòng trước khi gửi. Chỉ tạo tổ hợp còn thiếu, bỏ qua cả dòng ngừng kinh doanh; không cộng tồn, ghi đè giá hoặc tự khôi phục dòng đã có. Trước gửi đọc lại toàn bộ biến thể, kiểm tra SKU/tohop trùng; UNIQUE SKU và UNIQUE sản phẩm–màu–cỡ trong database vẫn quyết định cuối cùng. Các POST chạy tuần tự, cả lô không nguyên tử. Nếu lỗi, dừng lô, giữ mã/kết quả từng dòng; lần gửi tiếp đọc đối chiếu lại và không POST dòng đã có/thành công. Không tự retry. Dòng mất phản hồi giữ SKU cố định đến khi đối chiếu, không coi lỗi là thành công.

Ảnh và vùng in tái dùng chức năng6.4 ngay trong hai tab, không tạo một bộ CRUD khác. Ảnh đại diện là la_anh_chinh; ảnh theo màu qua ma_bien_the, chưa có ma_mau/trang_thai trên HinhAnhSanPham. Không tạo ẩn/khôi phục ảnh giả. Vùng dùng sáu vị trí và GiaIn hiện có, không sinh sáu vùng mẫu hoặc sửa giá/snapshot đơn cũ. Nút Sidebar Vùng thiết kế dẫn vào tab cùng trang; địa chỉ cấu hình cũ vẫn hoạt động cho liên kết đã có.

Lần SELECT sau reset trong nhiệm vụ này khác lần đọc trống trước: hiện có một SanPham mã14 tên “123”, ba LoaiAo đang hoạt động, 0 biến thể, 7 màu, 5 cỡ, 1 ảnh và 0 vùng. Giữ nguyên bản ghi14 và ảnh, không tự đổi tên/nhận làm áo nền. Kiểu cột/6 vị trí/4 góc và hai UNIQUE biến thể đã được đối chiếu với Models/Schemas/API. Script19_1 đã chuẩn bị tiếp tục chỉ bổ sung ba tên áo nền còn thiếu, giữ bản ghi khác, không tạo biến thể/tồn giả; chưa chạy và vẫn cần nhập giá cơ bản thực tế. Không thay database, bảng, Models, Schemas hoặc API.


## Chọn màu trong Canvas, đặt nhiều size chung một thiết kế — 07/12/2026

Yêu cầu mới giữ luồng trang chủ chọn cổ tròn/Polo/Oversize đi trực tiếp Canvas, không thêm bước chọn biến thể trung gian. Màu chọn bằng ô trực quan ngay trong studio, từ MauSac.ma_hex và các màu thực sự có biến thể đang kinh doanh. Thiếu mã màu hợp lệ hiện dấu hỏi/nhãn rõ, không tự gán một màu khác. Kích thước xem trước là lựa chọn tại chỗ, còn số lượng đặt là bảng từng size của màu đang chọn.

Ảnh nền khi chọn màu phải thuộc biến thể cùng màu trong sản phẩm: ưu tiên ảnh đúng biến thể/cỡ xem trước, sau đó ảnh của biến thể khác cùng màu, có nhãn nêu cỡ tham chiếu khác. Không lấy ảnh từ màu khác hoặc ảnh chung ma_bien_the=NULL vì cấu trúc hiện tại chưa xác định màu của ảnh chung. Thiếu ảnh góc nào phải thông báo góc đó và giữ nháp, không dựng hoặc tô lại ảnh áo. Đổi màu cập nhật cả bốn thumbnail và metadata ảnh từng góc; không đổi hình ảnh khách, chữ, font/màu chữ, tọa độ, kích thước, góc xoay, thứ tự lớp hoặc mã vùng. Khung mới khác kích thước gốc ở góc đã có thành phần thì không tự co giãn; giữ dữ liệu và yêu cầu kiểm tra ảnh. Bản chưa đặt vẫn đổi được màu khi ảnh hiện tại thiếu; lỗi ảnh không được tự khóa bản như đã đặt. Bản đã đặt giữ chỉ xem/sao chép theo nghiệp vụ cũ.

Một màu có bảng số lượng các size thực tế, cho nhập0 để không chọn, chỉ gửi size có lượng>0. Kiểm tra số nguyên <=INT và tồn mỗi biến thể, cộng cả số cùng biến thể đã có trong giỏ. Bảng dự kiến dùng tổng (GiaBan của từng biến thể + phí các mã vùng có thành phần tính một lần/áo) × số lượng của size đó. Không dùng giá áo cỡ xem trước để nhân toàn bộ số áo. Vùng theo sản phẩm, không tự quy đổi bố cục hoặc phí theo size. Số lượng là ý định đặt hàng/giỏ, không được biến thành các thành phần thiết kế hoặc tạo bản thiết kế riêng cho mỗi size.

Đã xác nhận Backend hỗ trợ dùng chung MaBanThietKe cho nhiều size: Model ChiTietGioHang lưu MaBienThe/MaBanThietKe độc lập, metadata database hiện chỉ có PK mã dòng giỏ, không UNIQUE MaBanThietKe; Schema nhận từng dòng. tinh_don_gia và _kiem_tra_thiet_ke_dat_hang kiểm tra chủ sở hữu/cùng sản phẩm, không ép ma_bien_the trong JSON xem trước bằng từng size đặt. Thêm giỏ gộp theo cặp biến thể–thiết kế; checkout tính giá/trừ tồn theo từng biến thể và bảo toàn một thiết kế dùng chung. ma_bien_the trong metadata editor tiếp tục là biến thể để khôi phục màu/cỡ xem trước, không phải giới hạn duy nhất size được đặt. Không cần sửa Backend/database/Schema hoặc sao chép bản theo size.

Frontend lưu một lần trước cả nhóm size, hoặc đối chiếu bản đã lưu chưa đổi; POST từng size qua /gio-hang/chi-tiet với cùng mã thiết kế và mã biến thể/số lượng tương ứng. API hiện không nguyên tử cả nhóm: dừng khi một dòng lỗi, báo những size đã xác nhận và phần chưa thêm. Dòng thành công đưa số lượng đặt về0 để lần gửi tiếp không cộng lại; không tự hoàn tác/xóa dòng đã có. Nếu mất phản hồi hoặc lỗi server sau khi gửi, khóa gửi lại và yêu cầu kiểm tra giỏ, không tự retry. Header cập nhật số lượng từ GET giỏ sau thao tác. Lưu/mở lại/sao chép và Undo/Redo của thành phần vẫn giữ, không có API ghi theo mỗi lần nhập số lượng hoặc đổi màu.


## Luồng dáng áo → sản phẩm cụ thể và công cụ chữ/Art — 07/12/2026

Quyết định mới này thay quy ước trước về đúng ba sản phẩm/tên áo nền và vào Canvas ngay từ card dáng. Hệ thống tập trung ba **loại/dáng**: Áo thun cổ tròn, Áo Polo, Áo Oversize; mỗi loại có thể có nhiều sản phẩm tên riêng. Màu và size vẫn là BienTheSanPham, không tạo sản phẩm theo từng màu/cỡ. Ghép dáng với LoaiAo đang hoạt động bằng tên chuẩn hiện có, sau đó lấy sản phẩm theo MaLoaiAo thực tế; không đối chiếu tên sản phẩm với tên dáng hoặc cố định mã. Loại trùng tên/chưa hoạt động có thông báo, không tự chọn mã.

Trang chủ chọn dáng → xem sản phẩm thật thuộc dáng → Thiết kế ngay vào ?san_pham=<mã>. Studio cũng có hai bộ chọn dáng/sản phẩm rõ ràng, không tự chọn sản phẩm đầu tiên. Đổi dáng hoặc sản phẩm mở nháp mới, cảnh báo thay đổi chưa lưu và giữ bản đã lưu. Bản cũ vẫn mở theo ?ban; không tự chuyển thành phần hoặc vùng sang sản phẩm khác. Quản trị được thêm nhiều sản phẩm trong ba loại, giữ chi tiết bốn tab và dữ liệu cũ; không áp dụng script19_1 hoặc đổi database trong nhiệm vụ này.

Panel phải chọn màu có biến thể hoạt động, cỡ xem trước và lượng từng size. Giữ nguyên cơ chế ảnh đúng màu/bốn góc, thiếu ảnh báo rõ; thành phần không mất khi đổi màu hoặc góc. Dùng chung một bản thiết kế cho nhiều size theo API hiện có. Tồn/giá chính thức và bất biến thiết kế đã đặt tiếp tục do Backend quyết định.

Chữ hỗ trợ nội dung tiếng Việt, font, cỡ, màu, đậm/nghiêng/gạch chân/căn trái-giữa-phải cho **toàn đối tượng**, hình học, nhân bản/xóa/sắp lớp. Căn lề thấy rõ với chữ nhiều dòng. Schema ChiTietBanThietKe chưa có bốn trường kiểu chữ, nhưng BanThietKe đã có chuỗi JSON DuLieuMatTruoc/DuLieuMatSau. Studio lưu thêm kieu_chu_theo_lop trong JSON hiện có, khóa là mat_thiet_ke:thu_tu_lop; mỗi lớp trong một mặt phải duy nhất trước khi lưu. Chi tiết vẫn chỉ gửi trường Schema thực tế. Khi mở/Undo/Redo/sao chép/xem snapshot, dùng cùng quy ước này; bản cũ không có kiểu giữ mặc định thường/căn trái, không tự ghi lại. Backend hiện giữ JSON nguyên chuỗi, chưa kiểm tra cấu trúc kiểu chữ theo trường riêng. Không sửa Schema/API/database.

Art gồm bốn họa tiết hình học TDO tự dựng; chuyển PNG 512×512 và upload bằng API AnhTaiLen hiện có, rồi thêm như thành phần hinh_anh có mã ảnh thật. Art không phải loại API mới và không dùng tài nguyên PrintStyle chưa rõ giấy phép. Áp dụng đầy đủ thao tác ảnh/vùng/giá/lưu/snapshot hiện có. Nếu upload đã xong nhưng thêm Canvas lỗi, ảnh vẫn ở thư viện; không thông báo thêm thành công hoặc tự upload lại. Tên & Số và QR chưa hỗ trợ, UI ghi rõ. Xem trước là ảnh màn hình mặt đang chọn, ẩn đường vùng/chọn đối tượng, không phải tệp sản xuất hoặc thành phần khách hàng.


## Xem trước ảnh chung khi Studio thiếu biến thể — 07/12/2026

Theo yêu cầu sửa lỗi Canvas, thay giới hạn trước “không dùng ảnh chung” bằng quy tắc: ảnh MaBienThe=NULL được dùng để **xem trước ảnh và vùng in theo đúng góc**, luôn ghi chưa xác định màu; không khẳng định ảnh đúng với màu đang chọn. Chế độ ảnh chung chỉ xem, giữ dữ liệu thiết kế có sẵn, không dùng làm căn cứ xác nhận thiết kế đúng màu để lưu/thêm giỏ. Không tô ảnh hoặc lấy ảnh góc/màu khác thay thế.

Khi mở sản phẩm, ưu tiên MaBienThe hợp lệ trên đường dẫn, nếu không có thì chọn biến thể mở bán hợp lệ đầu tiên cùng màu/size đang hoạt động. Các size cùng màu dùng chung bộ ảnh liên kết một biến thể trong màu đó, ưu tiên đúng biến thể xem trước; không cần upload lại từng size. Bản đã lưu vẫn kiểm tra đúng biến thể gốc khi phục hồi, không tự ghi dữ liệu mới nếu không còn phù hợp. Nếu chưa có biến thể, ghi rõ quản trị cần tạo tại Sản phẩm → Biến thể; không lấy danh mục màu/size làm biến thể giả.

Lần SELECT thực tế này: SanPham14 đã ngừng bán,15 đang bán; BienTheSanPham trống, MauSac7/KichThuoc5 đều hoạt động. Áo15 có4ảnh đúng4góc và4vùng, toàn bộ ảnh MaBienThe=NULL, MaSanPham khớp; API công khai trả cùng dữ liệu. Đây là nguyên nhân màu/size trống; code cũ còn loại ảnh chung và không dựng Canvas khi thiếu biến thể. Không sửa dữ liệu hoặc cấu trúc database.


## Nghiệp vụ chính thức và đối chiếu Admin → khách hàng — 07/12/2026

**Quyết định hiện hành, thay quy tắc cũ một sản phẩm/tên áo nền cho một dáng:** LoaiAo gồm cổ tròn, Polo, Oversize; mỗi loại có nhiều SanPham tên riêng. Khách chọn dáng → GET sản phẩm theo đúng MaLoaiAo → danh sách4cột desktop (tablet3/mobile2) → Thiết kế ngay truyền MaSanPham thực tế. Studio đọc sản phẩm/biến thể/ảnh/vùng của mã này; chọn màu/size/số lượng tại chỗ. Không ghép tên SanPham với tên LoaiAo, không cố định mã hoặc yêu cầu đúng3dòng SanPham.

Dữ liệu bán hàng cần đủ: SanPham/loại đang hoạt động, BienTheSanPham cùng sản phẩm có MaMau/MaKichThuoc hợp lệ, GiaBan và SoLuongTon thực tế. MauSac/KichThuoc chỉ là danh mục, tạo chúng hoặc upload ảnh không tự sinh biến thể. Studio ưu tiên biến thể hợp lệ trên URL, không có thì chọn biến thể hợp lệ đầu tiên; bản đã lưu vẫn phải khớp biến thể gốc, không tự ghi thay thế. Mục đã ngừng bán/ẩn được quản trị đọc nhưng khách hàng chỉ thấy dữ liệu công khai theo điều kiện API/Studio hiện có.

Ảnh đại diện là LaAnhChinh phục vụ thẻ sản phẩm, không phải trường LoaiAnh mới. Không dùng đại diện bất kỳ làm nền cho mọi góc/màu. Canvas và ảnh dòng giỏ ưu tiên ảnh đúng góc/biến thể, rồi ảnh của size khác cùng màu trong cùng sản phẩm. Chỉ cần gắn mỗi ảnh góc với một biến thể của màu tương ứng; các size cùng màu dùng chung. Ảnh MaBienThe=NULL chỉ tham khảo/chỉ xem trước, có nhãn chưa xác định màu; không tự suy màu hoặc tô ảnh. Có thể sửa liên kết ảnh đã lưu, không bắt upload lặp. Các CHECK hiện có đã hỗ trợ4góc và6vùng; vùng thiếu được ghi rõ, không tự tạo tọa độ/giá. Ngực trái/phải thuộc góc mặt trước.

Giá bán lấy GiaBan, GiaCoBan chỉ tham khảo; phí vùng lấy GiaIn, mỗi MaVungThietKe đang có thành phần tính một lần/áo. Studio dự kiến theo từng biến thể×lượng; giỏ/checkout dùng chung tinh_don_gia/tinh_tien_hang và Decimal ở Backend. Thêm giỏ kiểm tra tổng tồn cùng biến thể, chưa trừ; checkout kiểm tra/khóa/trừ tồn trong cùng giao dịch và lưu đơn giá, giữ snapshot thiết kế. Không đổi giá đơn cũ hoặc nhận giá do frontend quyết định.

SELECT trong lượt rà soát này:3loại đúng nghiệp vụ,2sản phẩm (14ngừng bán,15đang bán),0biến thể,7màu/5size hoạt động,5ảnh (4ảnh chung đúng4góc của15),4vùng của15. MaSanPham/MaBienThe và liên kết các danh mục không có dòng mồ côi/sai sản phẩm. Bốn vùng hiện có là trước/sau/hai tay; hai ngực chưa cấu hình. API công khai lọc MaLoaiAo trả1áo cổ tròn,0Polo/0Oversize; giá vùng khớp SQL. Đây là thiếu dữ liệu bán hàng, không phải API làm mất màu/size đã tạo. Không tự bổ sung dữ liệu hoặc chạy script19_1 (script chuẩn bị theo định hướng ba tên sản phẩm cũ, không phải điều kiện nghiệp vụ mới).


## Thiết kế nháp độc lập điều kiện đặt áo — 07/12/2026

Quyết định mới thay các quy tắc khóa chỉnh sửa trên ảnh chung/chưa có biến thể ở các mục trước: sản phẩm có ảnh nền và vùng in hợp lệ được thiết kế nháp ngay, không yêu cầu màu, size, số lượng hoặc tồn kho. Có thể thêm chữ/ảnh/Art, kéo/resize/xoay/xóa, lớp và Undo/Redo theo quyền hiện có. Ảnh chung vẫn ghi chưa xác nhận màu, không coi đúng mọi màu; bộ ảnh gắn một biến thể của màu dùng chung các size. Bản đã đặt/không rõ kết quả lưu vẫn giữ khóa bảo toàn.

Schema/Models/API BanThietKe và ChiTietBanThietKe thực tế không bắt buộc MaBienThe. Frontend không được thêm ràng buộc này: nháp hợp lệ được lưu qua API hiện có với ma_bien_the:null trong JSON metadata, giữ đủ vùng/hình học/kiểu/lớp. Khi mở lại null được nhận là chưa chọn áo đặt, không phải dữ liệu hỏng. Nếu lúc mở đã có biến thể mới, tự chọn màu hợp lệ đầu tiên nhưng đánh dấu lựa chọn mới chưa lưu; không tự PATCH database. Bản cũ đã có mã biến thể vẫn yêu cầu khôi phục đúng mã đó, không đổi âm thầm.

Chọn màu hợp lệ đầu tiên khi có dữ liệu; số lượng ban đầu0, khách nhập từngsize khi muốn đặt. Chỉ điều kiện đặt áo mới yêu cầu màu/biến thể/lượng/tồn/giá hợp lệ và lưu thiết kế đầy đủ. Không khóa thiết kế/lưu nháp vì thiếu các dữ liệu bán hàng này. Thêm giỏ giữ kiểm tra quyền, vùng, giá, tồn cộng số đã có trong giỏ và khóa gửi lặp; Backend quyết định giá/tồn cuối cùng. Không thay Schema hoặc database.


## Studio thao tác tự do, kiểm tra vùng khi lưu/đặt áo — 07/12/2026

Quyết định mới thay cơ chế từ chối hoặc trả đối tượng về vị trí hợp lệ ngay trong lúc chỉnh sửa. Chữ, ảnh tải lên và Art được kéo, resize, xoay hoặc nhập thuộc tính ra ngoài vùng in khi thiết kế nháp. Không cắt nội dung tại biên vùng, không tự đổi MaVungThietKe, tọa độ hoặc kích thước vùng Admin. Các điều kiện về quyền, bản đã đặt, dữ liệu hình học hữu hạn/kích thước dương vẫn giữ.

Đối tượng vượt vùng được viền đỏ và ghi cảnh báo trong thuộc tính/danh sách lớp; trở về vùng thì tự hết cảnh báo. Nháp vượt vùng được giữ trong bộ nhớ, lịch sử Undo/Redo và khi đổi mặt/màu; không tự sửa hoặc tự lưu nháp chưa hợp lệ vào database. Quy tắc áp dụng bốn mặt và sáu vị trí theo mã vùng của từng thành phần.

Trước lưu hoặc thêm giỏ, bắt buộc kiểm tra bốn góc của từng đối tượng sau xoay trên toàn bộ bốn mặt. Phát hiện lỗi thì dừng trước thao tác ghi thiết kế/thêm giỏ, mở đúng mặt và chọn đúng lớp cần sửa, thông báo mặt/nội dung hoặc mã ảnh/mã vùng. Bản đã lưu không thay đổi cũng được kiểm tra lại trước thêm giỏ. Giữ nguyên kiểm tra nghiệp vụ Backend hiện có; nhiệm vụ này không bổ sung kiểm tra hình học mới ở Backend hoặc thay Schema/database.


## Bộ ảnh áo trắng dùng chung và mô phỏng màu — 07/12/2026

Quyết định mới thay quy tắc trước “không tô ảnh chung” trong Studio. Mỗi SanPham chỉ cần một bộ ảnh trắng đúng bốn góc mat_truoc, mat_sau, tay_trai, tay_phai; ưu tiên lưu như ảnh chung MaBienThe=NULL bằng chức năng quản trị hiện có. Không cần tạo ảnh theo từng màu hoặc từng size. Ảnh gắn một biến thể trắng có HEX #FFFFFF cũng có thể làm bộ nền dùng chung. LoaiAnh, liên kết ảnh và cấu trúc database giữ nguyên.

Khi chọn màu qua biến thể thực tế: ưu tiên ảnh riêng đúng góc và cùng màu (dùng chung giữa các size), nếu không có thì dùng áo trắng. Chỉ tô khi đọc được pixel, ảnh có alpha trong suốt phù hợp và phần áo chủ yếu trắng trung tính. Không tô ảnh có nền trắng/xám chưa tách hoặc suy màu từ tên file. Kiểm tra pixel chỉ sàng lọc đầu vào, không tự tách nền/nhận diện mọi phần vải; quản trị cần cung cấp ảnh tách nền đúng. Không có ảnh đủ điều kiện thì hiện ảnh gốc kèm thông báo chưa đổi màu, không giả là áo đúng màu.

Filter Fabric chỉ tác động ảnh nền, giữ độ sáng/nếp nhăn và bóng trong ảnh ở mức mô phỏng; không đổi Canvas/chữ/ảnh tải lên/Art/vùng in. Màu vải thực có thể khác màu màn hình. Đổi màu không đổi tọa độ, kích thước, lớp hay thành phần theo bốn mặt. Preview và thumbnail dùng cùng ảnh đã tô, không sinh file ảnh vật lý. Khi không có biến thể vẫn được thiết kế nháp trên ảnh gốc theo quy tắc đã có.

JSON DuLieuMatTruoc/DuLieuMatSau lưu mau_ao gồm ma_mau, ma_hex chuẩn hóa từ MauSac, ten_mau và doi_mau_tu_anh_trang; giữ ma_bien_the như trước. Mỗi khung theo góc lưu ma_hinh_anh và to_mau. Mở lại dùng HEX/ảnh nguồn/cách tô đã lưu; không âm thầm đổi sang ảnh mới hoặc HEX vừa sửa trong danh mục. Mã ảnh không còn truy cập được phải thông báo. Bản cũ chưa có metadata màu giữ cách xem cũ, không tự tô hoặc PATCH; đổi màu chủ động mới chuyển sang nghiệp vụ ảnh trắng. Bản đã đặt vẫn chỉ xem/sao chép theo nghiệp vụ cũ.

Có thể lưu nháp cùng lựa chọn màu khi ảnh chưa tô được, nhưng không xác nhận thêm giỏ nếu mặt có thành phần vẫn lỗi đổi màu. Màu/size/số lượng/GiaBan/GiaIn/tồn kho và MaBienThe gửi giỏ tiếp tục theo API hiện có; không đổi giá hoặc dữ liệu đơn cũ. Nhiệm vụ chỉ thay Studio, không sửa Backend/Schema/database hoặc các trang xem dữ liệu sản xuất.


## Xử lý bộ ảnh thực của sản phẩm15 — 07/12/2026

Theo yêu cầu rõ của người dùng, đã tách nền xám offline trên bốn ảnh hiện có của sản phẩm15, không giao cho Studio tự xóa nền khi khách chọn màu. Tạo PNG mới hậu tố _trong_suot, giữ ảnh cũ, nguyên khung1254×1254/vị trí và RGB; chỉ thay alpha bằng mặt nạ phần áo. Đã cập nhật DuongDanAnh của bốn bản ghi13–16 trong cùng transaction; không đổi MaHinhAnh, MaSanPham, liên kết biến thể, các vùng29–32, giá/tồn hoặc cấu trúc database. Những bản lưu tham chiếu URL cũ vẫn có ảnh gốc trên ổ cứng.

SQL/API/browser trước xử lý cùng trả ảnh RGBA nhưng alpha toàn255/nền xám. HEX xanh dương #0000FF đã nhận đúng, server ảnh gửi Cache-Control:no-store; nguyên nhân thực tế là chưa có file tách nền, không phải màu hoặc cache. Sau xử lý API trỏ URL mới, Chrome đọc alpha góc0 và hash bằng file thật; bốn màu trắng/đen/đỏ/xanh dương được quan sát bằng module Fabric5.3.0 hiện có trên Chrome. Không đổi giao diện hoặc thuật toán Canvas.


## Clip phần hiển thị theo vùng in — 07/12/2026

Quyết định mới thay phần “không cắt nội dung tại biên vùng” ở các mục trước: khi chỉnh trong Studio, ảnh/chữ/Art vẫn kéo, resize, xoay tự do và giữ toàn bộ tọa độ/kích thước/nguồn gốc, nhưng phần nằm ngoài đúng MaVungThietKe bị ẩn bằng clipPath. Không cắt file ảnh hoặc biến đổi vùng Admin. Quy tắc áp dụng bốn mặt/sáu vị trí. Khung chọn/cảnh báo đỏ là chỉ dẫn chỉnh sửa, không phải nội dung in.

Backend hiện lưu hình học và vùng, chưa có hợp đồng in một phần ảnh hay hình học clipping trong Schema chi tiết. Studio vì vậy vẫn chặn lưu/thêm giỏ khi bất kỳ thành phần nào chưa nằm hoàn toàn trong vùng, thông báo phần ngoài chỉ được ẩn lúc xem, rồi chọn đúng mặt/lớp cần sửa. Việc ẩn không làm đối tượng trở thành dữ liệu in hợp lệ. Giữ kiểm tra Backend đang có; kiểm tra hình học bắt buộc hiện nằm ở Frontend, nhiệm vụ này không thêm kiểm tra server mới.

JSON bản lưu mới có gioi_han_hien_thi=vung_in_v1; chi tiết vẫn chỉ lưu trường Schema cũ, không gửi Fabric.clipPath hoặc ảnh đã cắt. Backend giữ JSON này cùng vùng/ảnh/hình học trong dữ liệu sản xuất. Bố cục sản xuất có marker mới được vẽ bằng clip từ vùng đã bảo toàn, không truy vấn vùng hiện tại. Snapshot cũ không có marker giữ cách hiển thị cũ; không sửa dữ liệu thiết kế/đơn lịch sử. Đổi màu áo và UndoRedo tiếp tục độc lập với mask hiển thị.


## In phần giao giữa đối tượng và vùng in — 08/12/2026

Quyết định hiện hành thay yêu cầu trước phải nằm trọn vùng khi lưu/đặt áo: chữ, ảnh tải lên và Art được vượt vùng nhưng phải có phần giao có diện tích với đúng MaVungThietKe sau xoay. Chỉ chạm cạnh/điểm hoặc hoàn toàn ngoài vùng không đủ để in, cần chỉnh lại. Kiểm tra là hình chữ nhật bao đối tượng sau xoay, không suy diện tích mực từ pixel trong suốt/glyph. Không tự co/dời đối tượng hoặc cắt file ảnh. Giữ nguồn, X/Y (kể cả âm nếu có phần giao), rộng/cao/góc/lớp và clip phần hiển thị theo vùng.

Bản mới lưu quy_tac_vung_in=phan_giao_v1, gioi_han_hien_thi=vung_in_v1 và vung_cat theo mã vùng trong JSON DuLieuMatTruoc/DuLieuMatSau hiện có. vung_cat gồm vị trí, X/Y/rộng/cao của các vùng sản phẩm, không chứa giá tự quyết định hoặc ảnh đã cắt. Khi mở lại, Studio dựng đúng clip đã lưu. Không tự chuyển bản cũ hoặc sửa database khi mở. Nếu Admin đổi vùng của thiết kế chưa đặt, Studio yêu cầu xác nhận trước khi cập nhật vùng cắt để lưu; hình học khách hàng vẫn giữ nguyên. Backend đối chiếu vùng lưu với cấu hình thật, chặn nếu cấu hình đã thay đổi hoặc bị giả mạo.

Frontend và Backend cùng kiểm tra giao giữa hình chữ nhật xoay và vùng chữ nhật trên bốn trục, sai số1e-6pixel; không chỉ kiểm tra góc hoặc bounding box chưa xoay. API tạo/cập nhật thành phần, Services giá/giỏ/đặt hàng và bảo toàn sản xuất dùng quy tắc này. Giữ kiểm tra chủ sở hữu, đúng sản phẩm/mặt, ảnh thuộc khách, dữ liệu hợp lệ, khóa thiết kế đã đặt và transaction tồn kho. Giá áo/GiaIn vẫn từ database bằng Decimal, mỗi vùng có thành phần chỉ tính một lần.

Snapshot đơn mới giữ JSON vùng cắt, vùng/ảnh/hình học gốc. Đơn hàng khách hàng và giao diện nhân viên dùng renderer snapshot đã có clip; không lấy vùng hiện tại hoặc ảnh preview cũ của bản mẫu thay bố cục cần in. Khi đặt lại bản đã bảo toàn theo quy tắc mới, kiểm tra phần giao bằng vùng snapshot, giá in vẫn theo dữ liệu giá hiện hành. Snapshot cũ không bị viết lại hay đổi phiên bản. Bản cũ chưa có metadata cắt tiếp tục xem theo cách cũ; muốn lưu/in một phần phải mở Studio và lưu để ghi quy tắc mới. API cũ không metadata vẫn nhận hình nằm trọn vùng; dữ liệu sản xuất lịch sử được giữ nguyên.

Không thêm bảng/cột/CHECK hoặc endpoint. Models/Schemas hiện có đã cho lưu tọa độ âm và JSON; CHECK thật của ChiTietBanThietKe chỉ giới hạn loại thành phần/mặt. Không migration hoặc ghi lại bản thiết kế/đơn cũ trong nhiệm vụ này.

## Chọn và chuyển vùng in trong cùng mặt áo — 08/12/2026

Studio cho chọn vùng bằng khung trên áo hoặc danh sách Vùng in. Khi đang chọn một thành phần, chọn vùng đích rõ ràng sẽ đổi MaVungThietKe/clipPath của thành phần đó, không đổi ảnh gốc, tọa độ, kích thước hoặc góc xoay. Nếu chưa chọn lớp, vùng được chọn dùng cho lần thêm chữ/ảnh/Art tiếp theo; thành phần mới được đặt giữa vùng và thu tỷ lệ ban đầu vừa vùng theo logic hiện có.

Khi kéo hoặc dịch chuyển tọa độ, chỉ tự chuyển khi tâm đối tượng nằm trong đúng một vùng của cùng góc nhìn. Nếu tâm thuộc nhiều vùng chồng lấp hoặc ngoài mọi vùng, giữ mã vùng hiện tại; có hướng dẫn chọn vùng đích rõ ràng khi chồng lấp. Không đoán vùng ngực theo vị trí hay tên sản phẩm, không chuyển sang mặt áo khác. Chọn khung lồng nhau ưu tiên nét viền được bấm, sau đó vùng nhỏ hơn. Ngực trái/phải vẫn có mat_thiet_ke=mat_truoc.

Giữ nghiệp vụ in phần giao: clip theo đúng mã vùng, hoàn toàn ngoài vùng thì cảnh báo/chặn lưu như trước. Mã vùng mới nằm trong dữ liệu thành phần, Undo/Redo và API lưu; phí chỉ tính một lần mỗi mã vùng thực sự dùng. Backend hiện có đã kiểm đúng sản phẩm/góc nhìn, hỗ trợ PATCH mã vùng và giữ vùng cắt trong snapshot sản xuất; không thay Schema/database hoặc sửa bản cũ khi mở.

## Tự động xóa nền ảnh áo sản phẩm — 08/12/2026

Admin có checkbox Tự động xóa nền cho từng ảnh upload. Mặc định bật cho ảnh nền Studio, tự bỏ chọn khi đánh dấu ảnh đại diện nếu người dùng chưa tự đổi lựa chọn; ảnh đại diện vẫn có thể bật lại. API /hinh-anh/tai-len nhận tu_dong_xoa_nen tùy chọn; nếu không gửi thì mặc định theo la_anh_chinh. Chỉ quan_tri được upload như trước. Bộ ảnh áo trắng dùng chung cho bốn góc, không cần ảnh theo màu hoặc size; ảnh riêng đúng màu vẫn được ưu tiên trong Studio.

Backend kiểm định dạng/nội dung/5MB như trước rồi sao lưu đúng byte tải lên ở du_lieu_noi_bo/anh_san_pham_goc (không phục vụ công khai). Khi bật xóa nền, giữ nguyên chiều rộng/cao/hướng pixel gốc, dùng rembg CPU/isnet-general-use chỉ lấy mặt nạ alpha rồi gắn vào RGB gốc bằng Pillow. Không crop, resize, căn giữa hoặc tô lại áo. Ảnh đã có alpha phù hợp được bỏ qua nhận diện lại. Kết quả PNG được kiểm tra alpha/kích thước/dung lượng; lỗi thì báo rõ nhóm nguyên nhân, không ghi ảnh mới vào database, không ghi đè ảnh gốc. Tệp xử lý dùng tên riêng theo cơ chế upload hiện có; giữ cơ chế mã lượt tải khi mất phản hồi.

Dữ liệu thực tế lượt này: SanPham chỉ có cổ tròn15 và Polo16, tám ảnh Studio. Bốn ảnh cổ tròn13–16 đã trong suốt, giữ nguyên; tách nền bốn ảnh Polo17–20 và cập nhật đúng bốn đường dẫn trong một transaction. Cả tám ảnh có bản sao lưu, bốn PNG mới nguyên1254×1254 và RGB không đổi. Chưa có sản phẩm/ảnh Oversize nên không tạo dữ liệu thay thế. Ba DuLieuSanXuat đã bảo toàn có hash giữ nguyên; không sửa vùng in, biến thể, giá, bản thiết kế hoặc đơn cũ, không thay cấu trúc database.


## Khách hàng xóa bản thiết kế — 08/12/2026

DELETE /thiet-ke/{ma_ban_thiet_ke} yêu cầu JWT, vai trò khach_hang và bản thuộc chính tài khoản; mã không tồn tại hoặc không thuộc quyền đều trả404. Bản chưa được dùng trong giỏ hoặc đơn được xóa cùng ChiTietBanThietKe trong một transaction. Giữ cùng thứ tự khóa khách hàng rồi bản thiết kế với các luồng sửa/giỏ/đặt hàng; lỗi thì rollback toàn bộ, không xóa một phần.

Có ChiTietGioHang tham chiếu thì trả409, yêu cầu bỏ bản khỏi giỏ trước. Có ChiTietDonHang (kể cả đơn đã hủy) hoặc DuLieuSanXuat thì trả409 và giữ nguyên bản, các thành phần, dữ liệu sản xuất/đơn/lịch sử. Models/Schema hiện không có trạng thái ẩn riêng; DaLuu là trạng thái lưu, không tái sử dụng làm cờ ẩn. Chưa hỗ trợ ẩn bản đã đặt; không thêm cột/bảng. Không xóa AnhTaiLen hoặc file ảnh vì có thể được dùng ở bản khác.

Hai danh sách cá nhân tại Tài khoản và Studio có nút Xóa bản thiết kế, xác nhận “Bạn có chắc chắn muốn xóa bản thiết kế này? Thao tác này không thể hoàn tác.”. Chỉ cập nhật sau phản hồi thành công; mất phản hồi yêu cầu tải lại danh sách để đối chiếu. Xóa bản đang mở trong Studio thì kết thúc nháp đó và về chọn sản phẩm, không tự tạo lại bản đã xóa.
