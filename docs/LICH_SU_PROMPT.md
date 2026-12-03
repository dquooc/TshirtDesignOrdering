# Lịch sử prompt TshirtDesignOrdering

Ngày ghi nhận 04/12/2026 theo Asia/Saigon.

Chỉ lưu các prompt quan trọng còn truy cập được trong phiên này và tệp đính kèm của Task 2. Nội dung trong khối văn bản là prompt gốc, phần mục tiêu/quyết định/kết quả là ghi nhận triển khai. Không suy dựng prompt của các commit trước hoặc các nhiệm vụ chưa có yêu cầu gốc.

Không có ngày thực hiện riêng đã được xác minh cho từng nhiệm vụ cũ; không suy ra ngày thực hiện từ ngày ghi nhận tài liệu. Các số dòng và số test là kết quả tại từng mốc, có thể khác mã hiện tại.

Các yêu cầu cũ chỉ áp dụng trong phạm vi nhiệm vụ tương ứng. Việc thêm Services và thay đổi schema về sau đã được người dùng giao hoặc chấp thuận riêng. Quy định kiểm thử hiện tại nằm trong AGENTS.md và mục cuối tài liệu này.

## 1. Rà soát toàn bộ dự án trước khi triển khai

Ngày thực hiện: chưa xác định được mốc riêng từ lịch sử còn truy cập. Ngày ghi nhận: 04/12/2026.

### Nội dung prompt gốc

```text
Hãy kiểm tra toàn bộ dự án TshirtDesignOrdering đang mở trong VS Code.



Tập trung vào:

1. Models, schemas, routers, services liên quan đến sản phẩm và đơn hàng.
2. Cách tính giá sản phẩm, giỏ hàng và tổng tiền hiện tại.
3. Chức năng xác nhận đơn hàng của nhân viên đã có hay chưa.
4. Cách phân quyền nhân viên bằng JWT.
5. Những bảng và cột SQL Server đang sử dụng.

Chỉ phân tích và báo cáo những gì đã có, những gì còn thiếu và file nào cần sửa.



**Chưa chỉnh sửa code và database trong task này.**
```

### Mục tiêu

Xác định đúng trạng thái ban đầu của dự án.

### Yêu cầu và ràng buộc

Chỉ phân tích và báo cáo, tập trung sản phẩm, đơn hàng, giá, nhân viên, JWT và SQL Server.

### Quyết định nghiệp vụ

Xác nhận cơ chế hiện có trước khi triển khai, tránh viết lại chức năng đã có.

### Kết quả thực hiện

Đã báo cáo 21 bảng dbo, xác nhận API cập nhật trạng thái đã có, giá checkout lấy từ biến thể và checkout áo thiết kế lúc đó còn bị chặn. 20 test giả lập đạt ở mốc rà soát ban đầu.

## 2. Task 2 hoàn thiện tính giá sản phẩm và đơn hàng

Ngày thực hiện: chưa xác định được mốc riêng từ lịch sử còn truy cập. Ngày ghi nhận: 04/12/2026.

### Nội dung prompt gốc

```text
# TASK 2: HOÀN THIỆN CHỨC NĂNG TÍNH GIÁ SẢN PHẨM VÀ ĐƠN HÀNG

## 1. Bối cảnh dự án

Dự án: Website hỗ trợ thiết kế và đặt áo thun theo yêu cầu.

Công nghệ:
- Backend: FastAPI + Python + SQLAlchemy.
- Database: SQL Server (`TshirtDesignOrdering`).
- Frontend: HTML, CSS, JavaScript.

Theo kết quả Task 1, hệ thống hiện tại ĐÃ CÓ:

- API giỏ hàng tại `app/api/gio_hang.py`.
- API đặt hàng tại `app/api/don_hang.py`.
- Lấy giá bán từ `BienTheSanPham.GiaBan`.
- Tính thành tiền, tiền hàng, giảm giá và tổng thanh toán khi checkout.
- Lưu đơn giá vào `ChiTietDonHang` tại thời điểm đặt hàng.
- Phí vận chuyển hiện tại bằng `0.00`.
- Chức năng xác nhận đơn hàng của nhân viên đã tồn tại.

Vì vậy, KHÔNG viết lại những chức năng đang hoạt động đúng.

## 2. Nguyên tắc viết code

Đây là đồ án sinh viên, ưu tiên code đơn giản, dễ hiểu và dễ bảo vệ trước giảng viên.

Yêu cầu bắt buộc:

1. Tên biến và hàm sử dụng tiếng Việt không dấu, ví dụ: `don_gia`, `so_luong`, `thanh_tien`, `tien_hang`.
2. Comment bằng tiếng Việt có dấu, ngắn gọn, dễ hiểu.
3. Ưu tiên sử dụng hàm và cấu trúc đã có.
4. Không tạo thêm tầng service hoặc class không cần thiết.
5. Không lạm dụng design pattern hay kỹ thuật phức tạp.
6. Không viết code trùng lặp.
7. Không thay đổi tên API hiện tại nếu không cần thiết.
8. Không thay đổi database hoặc tạo migration.
9. Sử dụng `Decimal` để tính tiền, tránh sai số.
10. Chỉ sửa những file thực sự cần thiết.

Mục tiêu là code rõ ràng, ngắn gọn, có thể giải thích từng bước.

## 3. Yêu cầu thực hiện

### 3.1. Hoàn thiện API xem giỏ hàng

Hiện tại `GET /gio-hang` đã trả danh sách sản phẩm và đơn giá nhưng chưa có thành tiền từng dòng và tổng tiền giỏ hàng.

Hãy bổ sung:

- `thanh_tien` cho từng sản phẩm.
- `tong_so_luong` của giỏ hàng.
- `tien_hang` là tổng thành tiền tất cả sản phẩm.

Công thức:

`thanh_tien = don_gia * so_luong`

`tien_hang = tong(thanh_tien)`

Sửa tại:
- `app/api/gio_hang.py`
- `app/schemas/gio_hang.py`

Giữ nguyên dữ liệu và chức năng cũ để không làm hỏng API hiện tại.

### 3.2. Đồng bộ giá giỏ hàng với checkout

Task 1 phát hiện:

- Khi thêm sản phẩm vào giỏ, hệ thống lưu giá vào `ChiTietGioHang.DonGia`.
- Khi checkout, backend lấy lại giá mới từ `BienTheSanPham.GiaBan`.
- Vì vậy, giá hiển thị trong giỏ có thể khác giá lúc đặt hàng.

Hãy xử lý để khách hàng nhìn thấy số tiền dự kiến chính xác theo giá bán hiện tại trước khi đặt hàng.

Yêu cầu:

- Giá dùng để báo tổng tiền phải thống nhất với quy tắc checkout.
- Không tin đơn giá do frontend gửi.
- Không làm thay đổi giá của đơn hàng đã đặt.
- Không tự động ghi đè dữ liệu không cần thiết.
- Tận dụng logic hiện có, tránh viết hai cách tính giá khác nhau.
- Nếu giá đã thay đổi, cần có cách để khách hàng biết trước khi xác nhận đặt hàng.

Ưu tiên giải pháp đơn giản, dễ hiểu.

### 3.3. Rà soát chức năng tính tổng đơn hàng

Kiểm tra logic trong `app/api/don_hang.py`.

Công thức:

`thanh_tien = don_gia * so_luong`

`tien_hang = tong(thanh_tien)`

`tong_thanh_toan = tien_hang + phi_van_chuyen - tien_giam`

Đảm bảo:

1. Giá lấy từ `BienTheSanPham.GiaBan`.
2. Số lượng sản phẩm phải lớn hơn 0.
3. Tổng tiền tính bằng `Decimal`.
4. Mã giảm giá sử dụng đúng các điều kiện đang có trong database.
5. Không cho tiền giảm vượt quá tiền hàng.
6. Không cho tổng thanh toán âm.
7. Backend tự tính tiền.
8. Không cộng trùng `SanPham.GiaCoBan` và `BienTheSanPham.GiaBan`.

Nếu logic hiện tại đã đúng thì giữ nguyên, không sửa chỉ để viết lại.

### 3.4. Kiểm tra lưu đơn giá khi đặt hàng

Đảm bảo hệ thống tiếp tục:

- Lưu `DonGia`, `SoLuong`, `ThanhTien` vào `ChiTietDonHang`.
- Lưu `TienHang`, `PhiVanChuyen`, `TienGiam`, `TongThanhToan` vào `DonHang`.
- Giữ nguyên giá trị đơn hàng đã đặt khi quản trị viên thay đổi giá sản phẩm.
- Xử lý việc ghi dữ liệu trong cùng transaction.

Nếu đã thực hiện đúng thì không chỉnh sửa.

## 4. Những gì KHÔNG thực hiện

- Không tạo thêm bảng hoặc cột database.
- Không thay đổi công thức phí vận chuyển hiện tại (`0.00`).
- Không tự ý thiết lập mức phí mới.
- Không làm chức năng tính phí in hoặc phí thiết kế áo. Phần này thuộc Task 3.
- Không sửa chức năng xác nhận đơn hàng của nhân viên. Phần này thuộc Task 4.
- Không triển khai thanh toán trực tuyến.
- Không thay đổi chức năng đăng nhập, đăng ký, JWT và phân quyền.
- Không thay đổi logic chặn checkout đối với áo có bản thiết kế trong task này.
- Không tự động git commit hoặc git push.

## 5. Kiểm thử

Hãy kiểm tra:

1. Giỏ hàng chỉ có 1 sản phẩm.
2. Giỏ hàng có nhiều sản phẩm.
3. Thay đổi số lượng thì thành tiền thay đổi đúng.
4. Tổng tiền giỏ hàng được tính chính xác.
5. Giá biến thể thay đổi thì giá dự kiến được cập nhật đúng.
6. Đặt hàng không sử dụng mã giảm giá.
7. Đặt hàng có mã giảm giá hợp lệ.
8. Mã giảm giá không hợp lệ.
9. Frontend gửi giá sai nhưng backend vẫn tính đúng.
10. Giá đơn hàng đã đặt không thay đổi khi giá sản phẩm thay đổi.

Không tạo hoặc sửa dữ liệu thật trong database chỉ để chạy test. Ưu tiên test tự động với dữ liệu giả lập hoặc môi trường test riêng.

Chạy lại các test cũ để chắc chắn không gây lỗi chức năng đang có.

## 6. Báo cáo sau khi hoàn thành

Hãy trả lời bằng tiếng Việt, ngắn gọn:

1. **File đã sửa:** Ghi rõ tên file và nội dung thay đổi.
2. **Chức năng mới:** Đã bổ sung được gì.
3. **Chức năng giữ nguyên:** Những phần đã có và hoạt động đúng.
4. **Ví dụ tính tiền:** Minh họa với 2 sản phẩm.
5. **Kiểm thử:** Ghi kết quả thực tế, không tự nhận thành công nếu chưa chạy.
6. **Database:** Xác nhận có thay đổi hay không.
7. **Vấn đề còn lại:** Những phần chưa được xử lý.

Chỉ thực hiện Task 2. Không tự động chuyển sang Task 3.

**Ưu tiên cao nhất: Code đơn giản, dễ hiểu, tiếng Việt rõ ràng, không viết lại những gì đã có, không gây lỗi các chức năng hiện tại.**
```

### Mục tiêu

Bổ sung tổng tiền giỏ và thống nhất giá dự kiến với checkout.

### Yêu cầu và ràng buộc

Đọc nguyên văn tệp đính kèm. Dùng Decimal, không thay database, không phí in, không đổi JWT hay xác nhận đơn, kiểm tra bằng dữ liệu giả lập.

### Quyết định nghiệp vụ

GET giỏ dùng GiaBan hiện tại, giữ giá lưu trên dòng để thông báo thay đổi. Checkout và giá đơn cũ giữ cách lưu hiện có.

### Kết quả thực hiện

Đã bổ sung thành tiền, tổng số lượng, tiền hàng, giá lúc thêm và cờ thay đổi giá. Có 37 test đạt tại mốc này.

## 3. Review Task 14.1 và 14.2

Ngày thực hiện: chưa xác định được mốc riêng từ lịch sử còn truy cập. Ngày ghi nhận: 04/12/2026.

### Nội dung prompt gốc

```text
# REVIEW TASK 14.1 VÀ 14.2 – ĐỒNG BỘ QUY TẮC CODE VỚI DỰ ÁN

Chỉ review, không sửa code.

1. Đọc AGENTS.md nếu có và Skills phù hợp.
2. Đọc toàn bộ app/api/gio_hang.py và app/api/don_hang.py.
3. Đọc các model, schema và dependency liên quan.
4. Kiểm tra code mới vừa thêm cho Task 14.1 và 14.2.
5. So sánh trực tiếp với cách triển khai các chức năng trước đó.

Kiểm tra:

- Có sử dụng đúng JWT và dependency phân quyền hiện tại không?
- Có sử dụng cùng SQLAlchemy Session không?
- Tên class, hàm, biến có đúng tiếng Việt không dấu không?
- Có tự tạo service/repository hoặc helper không cần thiết không?
- Có tự tạo schema trùng với schema hiện tại không?
- Có viết lại logic đã tồn tại không cần thiết không?
- Có giữ đúng thứ tự khóa và transaction của API giỏ hàng không?
- Có thay đổi dữ liệu, xóa hoặc gộp dòng ngoài phạm vi nghiệp vụ không?
- Response có nhất quán với schema và các API cũ không?
- Có thay đổi những API cũ không cần thiết không?

Riêng Task 14.1:

- Kiểm tra dữ liệu phản hồi có nhất quán với GET chi tiết đơn của khách.
- Chỉ khác biệt ở quyền truy cập và phạm vi xem đơn khi nghiệp vụ yêu cầu.

Riêng Task 14.2:

- Kiểm tra quy tắc gộp dòng theo biến thể và bản thiết kế.
- Nếu hai dòng phải gộp, kiểm tra số lượng, tồn kho và dòng được giữ lại.
- Kiểm tra quyền sở hữu giỏ hàng và bản thiết kế.
- Không thay đổi tồn kho hoặc dữ liệu bản thiết kế.

Báo cáo:

1. Những điểm code mới không thống nhất với quy tắc cũ.
2. Những điểm sai nghiệp vụ.
3. File và dòng cụ thể.
4. Đề xuất sửa tối thiểu.
5. Những phần đã đúng và cần giữ nguyên.

Không sửa code.\
Không sửa database.\
Không chạy test tự động.\
Không gọi POST/PATCH/DELETE thật.\
Không tự làm chức năng khác.
```

### Mục tiêu

Review cách triển khai hai task so với quy tắc cũ.

### Yêu cầu và ràng buộc

Chỉ đọc, không sửa hoặc chạy test, không gọi API ghi dữ liệu thật.

### Quyết định nghiệp vụ

Không suy đoán lỗi của phần code chưa có trong workspace.

### Kết quả thực hiện

Đã đối chiếu và báo chưa có phần triển khai 14.1/14.2 trong bản mã được lưu tại thời điểm review. Task 14.1 được người dùng giao riêng sau đó, Task 14.2 chưa có prompt triển khai trong ngữ cảnh.

## 4. Task 14.1 nhân viên xem chi tiết đơn

Ngày thực hiện: chưa xác định được mốc riêng từ lịch sử còn truy cập. Ngày ghi nhận: 04/12/2026.

### Nội dung prompt gốc

```text
# TASK 14.1 – NHÂN VIÊN XEM CHI TIẾT ĐƠN HÀNG

Chỉ thực hiện Task 14.1 trong dự án TshirtDesignOrdering.

## 1. Kiểm tra trước khi code

- Đọc AGENTS.md nếu có và Skills phù hợp.
- Đọc app/api/don_hang.py.
- Đọc app/schemas/don_hang.py.
- Đọc model DonHang, ChiTietDonHang, ThanhToan.
- Đọc dependency JWT và phân quyền.
- Kiểm tra router và database hiện tại.

Đặc biệt đọc và tham khảo API:



GET /don-hang/{ma_don_hang}



Đây là API xem chi tiết đơn của khách hàng đã có sẵn.

## 2. Yêu cầu triển khai

Tạo đúng một endpoint:



GET /don-hang/nhan-vien/{ma_don_hang}



Chức năng:

- Chỉ nhân viên đã đăng nhập được truy cập.
- Dùng yeu_cau_vai_tro("nhan_vien").
- Nhân viên xem chi tiết đơn để xử lý đơn hàng.
- Đơn không tồn tại trả 404.
- Thành công trả 200.

Dữ liệu phản hồi phải dùng lại schema ChiTietDayDuDonHang.



Giữ cùng cấu trúc:

- don_hang
- chi_tiet
- cac_phuong_thuc_thanh_toan

Yêu cầu:

- Tái sử dụng cách truy vấn và ánh xạ dữ liệu của API khách hàng.
- Nếu tách được phần đọc dữ liệu dùng chung thành một helper nhỏ mà không làm thay đổi hành vi API cũ thì được phép.
- Không tạo hai cách xử lý dữ liệu đơn hàng khác nhau.
- Không áp dụng bộ lọc chủ sở hữu của khách hàng cho API nhân viên.
- Nếu database có phân công đơn theo nhân viên, phải tuân thủ quyền thực tế.
- Không sửa giá, trạng thái, tồn kho hoặc thiết kế.
- Không tự đọc thiết kế gốc để coi là snapshot lịch sử.
- Không tự giả định cột snapshot đã tồn tại trong SQL Server.

## 3. Quy tắc code

Giữ đúng phong cách những API hiện có:

- FastAPI APIRouter.
- SQLAlchemy Session hiện tại.
- Dependency yeu_cau_vai_tro và lay_phien_csdl.
- Pydantic v2.
- Tên hàm, biến, class tự viết bằng tiếng Việt không dấu.
- Code đơn giản, dễ hiểu cho sinh viên.
- Không tạo service/repository.
- Không thêm schema trùng.
- Không viết lại router.
- Không thay đổi API cũ nếu không cần thiết.

## 4. Kiểm tra định tuyến

Kiểm tra các endpoint hiện tại:



GET /don-hang/nhan-vien/danh-sach\
PATCH /don-hang/nhan-vien/{ma_don_hang}/trang-thai\
GET /don-hang/cua-toi\
GET /don-hang/{ma_don_hang}



Đảm bảo không trùng route hoặc làm thay đổi hành vi endpoint hiện có.

## 5. Giới hạn

- Chỉ thêm một API GET cho nhân viên.
- Không sửa database.
- Không migration.
- Không sửa SQLAlchemy Models.
- Không gọi create_all().
- Không sửa API giỏ hàng.
- Không sửa chức năng đặt hàng.
- Không làm Task 14.2.
- Không viết hoặc chạy test tự động.
- Không thực hiện thao tác ghi dữ liệu thật.

## 6. Báo cáo

Sau khi hoàn thành:

1. File đã sửa.
2. Endpoint được thêm.
3. Dependency phân quyền.
4. Schema response.
5. Cách tái sử dụng logic đọc chi tiết đơn.
6. Những điểm chưa xác minh.
7. Cách kiểm tra thủ công trên Swagger.

Dừng sau Task 14.1.
```

### Mục tiêu

Cho nhân viên đọc chi tiết đơn để xử lý.

### Yêu cầu và ràng buộc

Thêm đúng một GET, dùng schema cũ và dependency nhân viên, không chạy test hoặc đổi database.

### Quyết định nghiệp vụ

Nhân viên xem theo mã đơn, khách vẫn lọc chủ đơn. Database tại thời điểm kiểm tra chưa có phân công đơn theo nhân viên.

### Kết quả thực hiện

Đã thêm endpoint và helper dùng chung, kiểm tra cú pháp/diff. Không chạy test ở nhiệm vụ 14.1. Helper sau này được chuyển vào Services theo yêu cầu mới.

## 5. Refactor Services cho đơn hàng

Ngày thực hiện: chưa xác định được mốc riêng từ lịch sử còn truy cập. Ngày ghi nhận: 04/12/2026.

### Nội dung prompt gốc

```text
Hãy refactor Backend FastAPI của dự án TshirtDesignOrdering bằng cách bổ sung tầng Services.



**Mục tiêu:**

- Giảm độ dài của file API đơn hàng.
- Phân tách trách nhiệm giữa API và logic nghiệp vụ.
- Tăng khả năng đọc, bảo trì và tái sử dụng code.

**Yêu cầu thực hiện:**

1. Đọc và phân tích cấu trúc source code hiện tại trước khi chỉnh sửa.
2. Tạo thư mục app/services gồm:
   - **init**.py
   - don_hang.py: Xử lý nghiệp vụ đơn hàng.
   - tinh_gia.py: Tính giá và áp dụng mã giảm giá.
   - ton_kho.py: Kiểm tra, khóa và cập nhật tồn kho.
3. Chuyển các logic nghiệp vụ phù hợp từ app/api/don_hang.py sang Services.
4. API chỉ tập trung tiếp nhận yêu cầu, phân quyền, gọi Services và trả kết quả.
5. Giữ nguyên cách đặt tên biến, tên hàm và comment bằng tiếng Việt hiện tại.

**Ràng buộc bắt buộc:**

- Không thay đổi cấu trúc database.
- Không sửa Models và Schemas hiện tại.
- Không thay đổi JWT, Argon2 và cơ chế phân quyền.
- Không thay đổi đường dẫn API, HTTP Method, Request, Response và mã lỗi.
- Không làm mất logic nghiệp vụ hiện tại.
- Giữ nguyên Transaction, Commit, Rollback, UPDLOCK, HOLDLOCK và ROWLOCK.
- Sử dụng chung database session trong toàn bộ giao dịch đặt hàng.
- Không tạo transaction hoặc commit riêng lẻ trong các hàm xử lý tồn kho và tính giá.
- Không phát sinh circular import.
- Không tự ý refactor các API khác.
- Chưa bổ sung nghiệp vụ tính phí vùng in hoặc Snapshot trong lần refactor này.

**Sau khi hoàn thành:**

- Kiểm tra và chạy lại các test hiện có.
- Kiểm tra chức năng đặt hàng, tồn kho, giảm giá và phân quyền.
- So sánh hành vi API trước và sau refactor.
- Báo cáo danh sách file đã tạo, file đã sửa và số dòng code trước, sau.
- Báo cáo rõ các lỗi hoặc chức năng chưa kiểm thử được.
- Không tự động commit hoặc push lên GitHub.
```

### Mục tiêu

Tách API đơn hàng khỏi nghiệp vụ phức tạp.

### Yêu cầu và ràng buộc

Giữ contract, Session, transaction, hints khóa và logic cũ. Người dùng yêu cầu chạy test ở mốc này.

### Quyết định nghiệp vụ

Commit/rollback đặt tại service điều phối đơn, các hàm giá và tồn không mở transaction riêng.

### Kết quả thực hiện

Đã tạo ba module Services và __init__.py. API đơn giảm 463 xuống 92 dòng tại thời điểm bàn giao. 37 test đạt, 33 tình huống đối chiếu khớp và OpenAPI trước/sau giống nhau.

## 6. Refactor Services cho giỏ hàng

Ngày thực hiện: chưa xác định được mốc riêng từ lịch sử còn truy cập. Ngày ghi nhận: 04/12/2026.

### Nội dung prompt gốc

```text
Tiếp tục refactor tầng Services cho chức năng giỏ hàng, tương tự như chức năng đơn hàng vừa hoàn thành.



Yêu cầu:

- Phân tích toàn bộ app/api/gio_hang.py.
- Tạo app/services/gio_hang.py để xử lý logic nghiệp vụ giỏ hàng.
- Giữ lại app/api/gio_hang.py, chỉ tập trung tiếp nhận request, phân quyền, gọi Services và trả response.
- Tận dụng services/tinh_gia.py và services/ton_kho.py nếu có logic phù hợp để tái sử dụng.
- Không ép dùng chung các hàm nếu nghiệp vụ hoặc cơ chế khóa khác nhau giữa giỏ hàng và đơn hàng.
- Tránh trùng lặp code và circular import.
- Giữ nguyên cách đặt tên tiếng Việt.

Ràng buộc:

- Không thay đổi Database, Models, Schemas và Frontend.
- Không thay đổi endpoint, HTTP Method, Request, Response và mã lỗi.
- Giữ nguyên toàn bộ nghiệp vụ hiện tại.
- Giữ nguyên Transaction, Commit, Rollback và cơ chế khóa dữ liệu.
- Thêm giỏ hàng chỉ kiểm tra tồn kho, không trừ tồn kho.
- Không làm ảnh hưởng chức năng đơn hàng vừa refactor.
- Chưa bổ sung phí vùng in hoặc Snapshot.
- Không refactor các API khác.

Sau khi hoàn thành, chạy toàn bộ test hiện có, đối chiếu hành vi trước và sau refactor, kiểm tra OpenAPI và báo cáo số dòng code của từng file.



Nêu rõ những trường hợp chưa kiểm thử được trên SQL Server thật.



Không tự động commit hoặc push GitHub.
```

### Mục tiêu

Tách nghiệp vụ giỏ vào Services theo cùng kiến trúc.

### Yêu cầu và ràng buộc

Giữ contract, transaction và khóa, chỉ kiểm tra tồn khi thêm giỏ, chạy test theo yêu cầu tại mốc này.

### Quyết định nghiệp vụ

Giữ hàm khóa giỏ riêng vì khác cơ chế checkout, HTTP 204 được trả ở router.

### Kết quả thực hiện

Đã thêm services/gio_hang.py. API giảm 364 xuống 75 dòng tại mốc bàn giao. 37 test đạt, 39 tình huống đối chiếu khớp, OpenAPI giống nhau. Các file đơn hàng giữ nguyên trong lần refactor này.

## 7. Tính tiền áo theo từng vùng in

Ngày thực hiện: chưa xác định được mốc riêng từ lịch sử còn truy cập. Ngày ghi nhận: 04/12/2026.

### Nội dung prompt gốc

```text
Triển khai nghiệp vụ tính tiền áo theo từng vùng in cho dự án TshirtDesignOrdering.



**Quy tắc nghiệp vụ:**

- Giá áo lấy từ BienTheSanPham.GiaBan.
- Giá in lấy từ VungThietKe.GiaIn.
- Mỗi vùng in được sử dụng chỉ tính phí một lần, kể cả khi chứa nhiều hình ảnh, chữ hoặc biểu tượng.
- Vùng không có thành phần thiết kế thì không tính phí.
- Đơn giá = Giá bán biến thể + Tổng giá các vùng in được sử dụng.
- Thành tiền = Đơn giá × Số lượng.
- Backend tự truy vấn và tính giá, không tin giá do frontend gửi lên.
- Đơn hàng cũ giữ nguyên đơn giá đã lưu.

**Yêu cầu triển khai:**

1. Đọc toàn bộ code và database hiện tại, đặc biệt là các thay đổi sau refactor Services.
2. Bổ sung cột GiaIn kiểu DECIMAL, không âm, vào bảng VungThietKe nếu chưa có.
3. Kiểm tra khả năng bổ sung MaVungThietKe làm khóa ngoại trong ChiTietBanThietKe để xác định chính xác vùng in. Giữ dữ liệu cũ, không tự ý gán vùng cho dữ liệu chưa xác định được.
4. Đồng bộ Models, Schemas và file SQL khởi tạo database. Tạo script migration riêng, không DROP hoặc tạo lại database.
5. Cho phép quản trị viên thiết lập và cập nhật giá in bằng API vùng thiết kế hiện có.
6. Xây dựng hàm tính đơn giá dùng chung trong services/tinh_gia.py, sử dụng Decimal và loại bỏ các vùng in trùng lặp.
7. Tích hợp vào services/gio_hang.py và chuẩn bị sử dụng trong services/don_hang.py.
8. Kiểm tra vùng in, bản thiết kế và biến thể phải thuộc đúng sản phẩm.
9. Hiển thị giá áo, phí từng vùng in, đơn giá và tổng tiền trên frontend nếu giao diện liên quan đã có.

**Ràng buộc:**

- Giữ nguyên kiến trúc Backend hiện tại.
- Không hardcode giá in trong Python hoặc JavaScript.
- Không sửa các nghiệp vụ không liên quan.
- Giữ nguyên logic tồn kho, mã giảm giá, phân quyền và Transaction.
- Không gỡ cơ chế chặn đặt hàng áo thiết kế khi chưa có Snapshot an toàn.
- Không xóa dữ liệu cũ.
- Không tự động commit hoặc push GitHub.
- Không chạy kiểm thử tích hợp trên database chính.

Báo cáo đầy đủ các file đã sửa, thay đổi database, công thức tính tiền và những nghiệp vụ còn thiếu.
```

### Mục tiêu

Tính đơn giá từ giá áo và tập mã vùng sử dụng.

### Yêu cầu và ràng buộc

Đồng bộ model/schema/SQL, giữ dữ liệu cũ, không phí hardcode, không kiểm thử tích hợp database chính.

### Quyết định nghiệp vụ

Giữ NULL cho giá/vùng chưa xác định. API mới yêu cầu giá vùng và mã vùng. Chỉ báo giá khi có đủ dữ liệu. Người dùng xác nhận nguyên văn “Cho phép áp dụng migration” đối với script 15.1.

### Kết quả thực hiện

Đã áp dụng migration 15.1 sau xác nhận, tạo SQL khởi tạo, tích hợp báo giá, giữ checkout thiết kế bị chặn tại mốc này. 61 test giả lập đạt. Frontend liên quan chưa có nên không thêm giao diện.

## 8. Đặt hàng áo thiết kế và sao chép bản thiết kế

Ngày thực hiện: chưa xác định được mốc riêng từ lịch sử còn truy cập. Ngày ghi nhận: 04/12/2026.

### Nội dung prompt gốc

```text
Hoàn thiện nghiệp vụ đặt hàng áo thiết kế và sao chép bản thiết kế trong dự án TshirtDesignOrdering.



**Quy tắc nghiệp vụ:**

1. Khách hàng tạo bản thiết kế A và được phép chỉnh sửa khi chưa đặt hàng.
2. Khi đặt hàng thành công, giữ nguyên bản A để nhân viên sản xuất.
3. Nếu khách hàng muốn thiết kế tiếp, cung cấp hai lựa chọn:
   - Tạo bản thiết kế mới hoàn toàn.
   - Sao chép bản A thành bản A1 để tiếp tục chỉnh sửa.
4. Bản A1 có mã bản thiết kế riêng và các thành phần thiết kế độc lập.
5. Chỉnh sửa A1 không được ảnh hưởng đến bản A và đơn hàng cũ.
6. Khách hàng được phép đặt hàng lại bằng bản A.

**Yêu cầu Backend:**

- Tận dụng BanThietKe, ChiTietBanThietKe và ChiTietDonHang hiện có.
- Không tạo bảng Snapshot riêng.
- Bổ sung API sao chép bản thiết kế.
- Kiểm tra quyền sở hữu trước khi sao chép.
- Sao chép đầy đủ các thành phần, tọa độ, kích thước, góc xoay, thứ tự lớp, vùng in và tham chiếu hình ảnh.
- Chặn thêm, sửa, xóa các thành phần thuộc bản thiết kế đã đặt hàng.
- Bảo toàn hình ảnh và dữ liệu vùng in cần thiết cho sản xuất, kể cả khi quản trị viên thay đổi cấu hình sản phẩm.
- Đồng bộ cơ chế khóa giữa chỉnh sửa thiết kế và đặt hàng để tránh xung đột đồng thời.
- Lưu MaBanThietKe vào ChiTietDonHang khi đặt áo thiết kế.
- Sử dụng services/tinh_gia.py để tính giá áo và phí vùng in.
- Chỉ gỡ cơ chế chặn checkout áo thiết kế sau khi bảo đảm bản thiết kế được bảo toàn.

**Ràng buộc:**

- Giữ nguyên kiến trúc Backend hiện tại.
- Tận dụng tầng Services đã có.
- Không thay đổi nghiệp vụ tồn kho, giảm giá, JWT và phân quyền.
- Không tự ý thêm bảng hoặc cột database. Nếu cần thay đổi, phải giải thích và xin xác nhận trước.
- Không xóa dữ liệu cũ.
- Không tự động commit hoặc push GitHub.
- Không kiểm thử tích hợp trên database chính.

Sau khi hoàn thành, báo cáo các file đã sửa, API mới, luồng nghiệp vụ, những hạn chế còn tồn tại và kết quả kiểm tra.
```

### Mục tiêu

Bảo toàn A sau đặt, cho phép đặt lại và sao chép A1 độc lập.

### Yêu cầu và ràng buộc

Giữ Services và các nghiệp vụ nền, xin xác nhận trước khi thêm cột, không kiểm thử tích hợp database chính.

### Quyết định nghiệp vụ

Đề xuất một cột JSON DuLieuSanXuat trên BanThietKe để giữ thành phần, vùng và nội dung ảnh. Người dùng xác nhận nguyên văn “Cho phép thêm cột và áp dụng migration”. Đặt lại dùng giá hiện tại, dữ liệu sản xuất của A giữ nguyên. Không dựng lịch sử còn thiếu cho đơn cũ.

### Kết quả thực hiện

Đã áp dụng migration 16.1, thêm API sao chép, khóa các đường sửa thiết kế, lưu MaBanThietKe, trả dữ liệu sản xuất trong chi tiết đơn. Lần kiểm thử cuối 80/80 test giả lập đạt. Chưa kiểm thử cạnh tranh khóa/rollback thực tế trên SQL Server.

## 9. Ngưng kiểm thử tự động

Ngày thực hiện: chưa xác định được mốc riêng từ lịch sử còn truy cập. Ngày ghi nhận: 04/12/2026.

### Nội dung prompt gốc

```text
ngưng test
```

### Mục tiêu

Dừng chạy test theo yêu cầu người dùng.

### Yêu cầu và ràng buộc

Không tiếp tục test sau chỉ dẫn này.

### Quyết định nghiệp vụ

Chỉ dẫn ngưng test được giữ cho phần còn lại của phiên, sau đó được cụ thể hóa trong prompt tài liệu ngữ cảnh.

### Kết quả thực hiện

Đã dừng test. Sau đó chỉ sửa một dòng tài liệu README còn mô tả checkout áo thường. Kết quả 80/80 là từ trước chỉ dẫn này.

## 10. Hoàn tất công việc và tạo hệ thống tài liệu ngữ cảnh

Ngày thực hiện và ghi nhận: 04/12/2026 theo ngữ cảnh phiên hiện tại.

### Nội dung prompt gốc

```text
Tiếp tục hoàn thành nhiệm vụ đang thực hiện. Không làm lại những phần đã hoàn thành.



Sau đó, bổ sung hệ thống tài liệu lưu ngữ cảnh dự án TshirtDesignOrdering để bảo đảm tính nhất quán giữa các phiên làm việc của Codex.

## 1. Tạo AGENTS.md tại thư mục gốc

Quy định chung:

- Giữ nguyên công nghệ và kiến trúc hiện tại của dự án.
- Backend sử dụng FastAPI, Python, SQLAlchemy và SQL Server.
- Frontend sử dụng HTML, CSS và JavaScript.
- Giữ nguyên cấu trúc API, Core, DB, Models, Schemas, Services và Static.
- Services ưu tiên cho nghiệp vụ phức tạp như đơn hàng, giỏ hàng, tính giá và tồn kho.
- Không tự ý refactor các API CRUD đơn giản.
- Đặt tên biến, hàm, file và comment bằng tiếng Việt theo quy ước hiện tại.
- Ưu tiên code đơn giản, ngắn gọn, dễ hiểu, dễ bảo trì và phù hợp đồ án thực tập.
- Tận dụng code hiện có, tránh trùng lặp.
- Không overengineering.
- Không tự ý thay đổi kiến trúc hoặc mở rộng phạm vi nhiệm vụ.
- Không tự ý thay đổi database, Models, Schemas hoặc API contract khi chưa được chấp thuận.
- Không DROP hoặc tạo lại database.
- Bảo toàn dữ liệu hiện có, JWT, Argon2, phân quyền, Transaction và cơ chế khóa tồn kho.
- Không tự động commit hoặc push GitHub.

## 2. Quy định kiểm thử và tiết kiệm thời gian

- Không tự động chạy test sau khi hoàn thành nhiệm vụ.
- Không chạy pytest hoặc toàn bộ test suite.
- Không tự động tạo thêm file test.
- Không chạy kiểm thử tích hợp SQL Server.
- Chỉ rà soát nhanh cú pháp, import và logic của những file vừa sửa.
- Chỉ kiểm thử khi người dùng yêu cầu rõ ràng.
- Chỉ đọc những file liên quan trực tiếp đến nhiệm vụ.
- Không quét toàn bộ source code nếu không cần thiết.
- Không lặp lại các bước phân tích đã thực hiện.
- Báo cáo ngắn gọn, đúng trọng tâm.
- Không khẳng định đã kiểm thử nếu chưa thực hiện.

## 3. Tạo docs/NGHIEP_VU.md

Lưu lại các quyết định nghiệp vụ đã thống nhất:

- Hệ thống có ba vai trò: khách hàng, nhân viên và quản trị viên.
- Giá áo lấy từ BienTheSanPham.GiaBan.
- Phí in lấy từ VungThietKe.GiaIn.
- Một vùng có nhiều thành phần thiết kế chỉ tính phí một lần.
- Vùng không sử dụng không tính phí.
- Backend chịu trách nhiệm tính giá chính thức.
- Thêm giỏ hàng chỉ kiểm tra tồn kho.
- Đặt hàng thành công mới trừ tồn kho.
- Đơn giá của đơn hàng cũ được giữ nguyên.
- Bản thiết kế A đã đặt hàng phải được bảo toàn để sản xuất.
- Khách hàng có thể tạo bản thiết kế mới hoặc sao chép A thành A1 để chỉnh sửa tiếp.
- Chỉnh sửa A1 không ảnh hưởng bản A.
- Không tạo bảng Snapshot riêng nếu có thể bảo toàn thiết kế bằng cấu trúc hiện tại.
- Các nghiệp vụ khác đã thống nhất trong phiên làm việc.

Phân biệt rõ nghiệp vụ đã triển khai, đang triển khai và chưa triển khai.

## 4. Tạo docs/TIEN_DO.md

Ghi lại:

- Kiến trúc hiện tại.
- Chức năng đã hoàn thành.
- Chức năng đang thực hiện.
- Chức năng chưa thực hiện.
- Các thay đổi database.
- Danh sách API hiện có.
- Những vấn đề còn tồn tại.
- Các file quan trọng đã chỉnh sửa.
- Công việc tiếp theo.
- Kết quả kiểm thử đã có và những phần chưa được kiểm thử.

## 5. Tạo docs/LICH_SU_PROMPT.md

Lưu lại các prompt quan trọng đã được sử dụng để triển khai dự án.



Mỗi mục gồm:

- Ngày thực hiện.
- Nội dung prompt gốc.
- Mục tiêu.
- Các yêu cầu và ràng buộc.
- Quyết định nghiệp vụ.
- Kết quả thực hiện.

Lưu cả prompt của nhiệm vụ đang thực hiện và prompt này.



Không bịa nội dung prompt cũ nếu không còn truy cập được. Không lưu mật khẩu, token, JWT Secret hoặc thông tin nhạy cảm.

## 6. Duy trì ngữ cảnh giữa các phiên

Bổ sung vào AGENTS.md các quy tắc bắt buộc:

- Khi bắt đầu phiên mới, đọc AGENTS.md, NGHIEP_VU.md và TIEN_DO.md để khôi phục ngữ cảnh.
- Tham khảo LICH_SU_PROMPT.md khi cần biết yêu cầu triển khai trước đó.
- Sau mỗi nhiệm vụ, tự động cập nhật TIEN_DO.md và LICH_SU_PROMPT.md.
- Khi người dùng thay đổi nghiệp vụ, cập nhật NGHIEP_VU.md.
- Không tự ý thay đổi các quyết định đã thống nhất giữa những phiên làm việc.
- Khi tài liệu và source code mâu thuẫn, báo cáo sự khác biệt thay vì tự ý sửa.
- Không thực hiện lại chức năng đã hoàn thành nếu không được yêu cầu.

Nếu các file tài liệu trên đã tồn tại thì cập nhật, không tạo file trùng lặp hoặc ghi đè làm mất nội dung cũ.



Hoàn thành nhiệm vụ hiện tại, tạo các tài liệu cần thiết và báo cáo ngắn gọn. KHÔNG CHẠY TEST.
```

### Mục tiêu

Đóng gói ngữ cảnh ổn định cho các phiên Codex tiếp theo.

### Yêu cầu và ràng buộc

Tạo/cập nhật bốn tài liệu, lưu prompt gốc còn truy cập được, không chạy test và không làm lại phần hoàn thành.

### Quyết định nghiệp vụ

Giữ trạng thái triển khai đã có. Quy tắc mới ưu tiên đọc đúng phạm vi, chỉ kiểm thử khi được yêu cầu rõ ràng, cập nhật tài liệu sau mỗi nhiệm vụ.

### Kết quả thực hiện

Đã tạo AGENTS.md, NGHIEP_VU.md, TIEN_DO.md và tài liệu này. Danh sách API được trích tĩnh từ router. Chỉ kiểm tra nội dung tài liệu, không chạy test, không thay đổi code hay database trong nhiệm vụ tài liệu.

## Task 1 — Quản lý ảnh tải lên (04/12/2026)

Đã thêm POST/GET `/anh-tai-len`, GET `/{ma_anh}/tep`, DELETE `/{ma_anh}`. JWT khách hàng và quyền sở hữu; tối đa 5MiB, JPG/JPEG/PNG được giải mã, kiểm tra và mã hóa lại; tên UUID và tạo file độc quyền. Dùng lại AnhTaiLen, không đổi database. Xóa bị chặn nếu có tham chiếu thiết kế; chỉ xóa bản ghi, giữ tệp vật lý để bảo toàn tham chiếu chuỗi lịch sử. Chưa có tác vụ dọn tệp rời. Thêm Pillow và python-multipart vào requirements. Không chạy test.

## Task 2 — Hủy đơn (04/12/2026)

Đã thêm POST `/don-hang/{ma_don_hang}/huy` cho chủ đơn chờ xác nhận và POST `/don-hang/nhan-vien/{ma_don_hang}/huy` cho nhân viên hủy đơn chờ xác nhận/đã xác nhận/đang xử lý. Body gồm `ly_do`. Khóa đơn UPDLOCK,HOLDLOCK; hoàn tồn gộp theo biến thể, khóa UPDLOCK,ROWLOCK theo mã tăng dần, cùng transaction với trạng thái và lịch sử. Gọi lại đơn đã hủy không hoàn thêm. Chặn đơn đã có lịch sử in/giao. Giữ dữ liệu đơn, thiết kế, thanh toán và mã giảm giá; chưa xử lý hoàn tiền. Chưa đổi database. API lưu yêu cầu hủy đang chờ quyết định bổ sung cột; hiện khách liên hệ nhân viên ngoài hệ thống. Không chạy test.

### Hoàn tất yêu cầu hủy

Người dùng trả lời: “Cho phép tạo và áp dụng migration”. Đã áp dụng `17_1_YeuCauHuyDonHang.sql`, thêm duy nhất `DonHang.LyDoYeuCauHuy NVARCHAR(500) NULL`, metadata xác nhận 1000 byte. Không sửa dữ liệu cũ. Đồng bộ model, schema chi tiết đơn và SQL khởi tạo. Đã có POST `/don-hang/{ma_don_hang}/yeu-cau-huy`, GET `/don-hang/nhan-vien/yeu-cau-huy`, POST `/don-hang/nhan-vien/{ma_don_hang}/tu-choi-huy`. Nhân viên chấp nhận bằng API hủy đã thêm; từ chối xóa yêu cầu chờ, ghi lịch sử cùng trạng thái. Lý do tối đa 450 đơn vị UTF-16 để giữ đầy đủ cả tiền tố trong lịch sử 500. Chặn chuyển trạng thái khi yêu cầu còn chờ. Không chạy test.

## Task 3 — Thống kê (04/12/2026)

Đã thêm ba API GET dành riêng `quan_tri`: `/thong-ke/tong-quan`, `/thong-ke/gia-tri-don-da-giao`, `/thong-ke/ton-kho`. Tổng quan gồm tổng đơn, nhóm trạng thái, khách hàng, top 5 và tổng số áo đã giao; đơn hủy không vào sản phẩm bán chạy. Lọc `tu_ngay`, `den_ngay` bao gồm hai đầu theo ngày đặt đơn/ngày tạo khách. Giá trị đơn đã giao lấy tổng thanh toán lưu sẵn, nhóm `nhom_theo=ngay|thang|nam`, không gọi là doanh thu thực thu vì chưa có xác nhận thanh toán. Giá trị dòng top sản phẩm là thành tiền đã lưu trước giảm giá cấp đơn. Tồn hiện tại tổng hợp theo sản phẩm/biến thể, gồm cả hàng ẩn, ngưỡng sắp hết tùy chọn mặc định 5; không lọc tồn quá khứ vì chưa có sổ biến động. Dùng SUM/COUNT/GROUP BY tại SQL Server, không thêm bảng. Không chạy test.

## Prompt gốc cho ba task (ghi nhận 04/12/2026)

### Nội dung prompt gốc

```text
Đọc AGENTS.md, docs/NGHIEP_VU.md và docs/TIEN_DO.md để tiếp tục phát triển dự án TshirtDesignOrdering.

Chỉ triển khai 3 nhóm chức năng sau, theo đúng thứ tự.

### TASK 1: Quản lý ảnh tải lên

- Rà soát chức năng AnhTaiLen hiện tại, không viết lại nếu đã có.
- Cho phép khách hàng upload ảnh từ thiết bị.
- Giới hạn dung lượng tối đa 5MB.
- Hỗ trợ JPG, JPEG và PNG.
- Kiểm tra định dạng và nội dung tệp thực tế.
- Tạo tên file duy nhất, không ghi đè file cũ.
- Lưu ảnh trên server và lưu đường dẫn trong database.
- Kiểm tra quyền sở hữu ảnh thông qua JWT.
- Cho phép khách hàng xem danh sách ảnh của mình.
- Chỉ cho phép xóa ảnh nếu không làm ảnh hưởng đến bản thiết kế và đơn hàng.
- Bảo đảm tương thích với nghiệp vụ sao chép bản thiết kế và bảo toàn dữ liệu sản xuất hiện tại.

### TASK 2: Hủy đơn hàng

Quy tắc nghiệp vụ:

- Đơn chờ xác nhận: khách hàng được phép tự hủy.
- Đơn đã xác nhận hoặc đang xử lý nhưng chưa in: khách hàng phải yêu cầu nhân viên xử lý hủy.
- Đơn đang in, đang giao hoặc đã giao: không cho khách hàng tự hủy.
- Nhân viên chỉ được hủy đơn theo điều kiện nghiệp vụ phù hợp.
- Khi hủy đơn chưa đưa vào sản xuất, hoàn lại số lượng tồn kho theo từng biến thể.
- Không hoàn áo đã in vào tồn kho áo trơn.
- Không cho hủy nhiều lần gây cộng tồn kho trùng lặp.
- Ghi lịch sử thay đổi trạng thái đơn hàng.
- Giữ nguyên thông tin đơn hàng và bản thiết kế đã đặt.
- Không xóa đơn hàng khỏi database.
- Bảo đảm Transaction, Commit, Rollback và khóa tồn kho nhất quán.
- Nếu database chưa hỗ trợ trạng thái hoặc yêu cầu hủy cần thiết, báo cáo và xin xác nhận trước khi sửa.

### TASK 3: Thống kê và báo cáo

Xây dựng các API thống kê dành cho quản trị viên:

- Tổng số đơn hàng.
- Số lượng đơn hàng theo từng trạng thái.
- Doanh thu theo ngày, tháng, năm.
- Tổng số khách hàng.
- Top 5 sản phẩm bán chạy.
- Tổng số lượng sản phẩm đã bán.
- Thống kê tồn kho theo sản phẩm và biến thể.
- Danh sách biến thể sắp hết hàng hoặc hết hàng.
- Cho phép lọc thống kê theo khoảng thời gian.

Quy tắc thống kê:

- Doanh thu chỉ tính đơn đã giao và đã thanh toán thành công.
- Nếu chưa triển khai xác nhận thanh toán, thống kê riêng giá trị đơn đã giao, không gọi đó là doanh thu thực thu.
- Không tính đơn đã hủy vào doanh thu và sản phẩm bán chạy.
- Lấy giá trị đơn hàng đã lưu, không tính lại theo giá sản phẩm hiện tại.
- Sử dụng SQLAlchemy với SUM, COUNT, GROUP BY để tổng hợp dữ liệu.
- Tận dụng database hiện tại, không tạo thêm bảng thống kê nếu không cần thiết.

### Ràng buộc chung

- Giữ nguyên kiến trúc Backend hiện tại.
- Tận dụng Models, Schemas, API và Services đang có.
- Chỉ bổ sung Services nếu nghiệp vụ thực sự phức tạp.
- Code tiếng Việt theo quy ước hiện tại.
- Ưu tiên code ngắn gọn, dễ hiểu, dễ bảo vệ.
- Không tự ý sửa database khi chưa được chấp thuận.
- Không refactor các chức năng đã hoàn thành.
- Không triển khai thêm mã giảm giá hoặc thanh toán trong nhiệm vụ này.
- Không chạy test, pytest hoặc viết thêm file test.
- Chỉ rà soát nhanh cú pháp, import và logic vừa thay đổi.
- Không tự động commit hoặc push GitHub.

Sau mỗi TASK, cập nhật docs/TIEN_DO.md, docs/NGHIEP_VU.md và docs/LICH_SU_PROMPT.md.

Báo cáo ngắn gọn các chức năng đã hoàn thành, API mới, file đã sửa và những vấn đề còn tồn tại.
```

### Mục tiêu, ràng buộc và quyết định

Thực hiện ba task theo thứ tự, dùng lại kiến trúc và Session hiện tại, không chạy test. Người dùng chấp thuận thêm và áp dụng `DonHang.LyDoYeuCauHuy NVARCHAR(500) NULL`. Không thêm bảng. Giữ tệp ảnh vật lý khi xóa bản ghi để bảo toàn tham chiếu chuỗi cũ; chưa dọn tệp rời. Chỉ tính giá trị đơn đã giao, chưa gọi là doanh thu thực thu. Tồn kho là tồn hiện tại.

### Kết quả

Đã triển khai 12 cặp phương thức/đường dẫn mới, migration 17.1 đã áp dụng. Đã rà soát AST 10 file Python thay đổi và import ứng dụng thành công, không gọi API, không chạy test. Đã cài Pillow và python-multipart trong venv. Chi tiết file, API và hạn chế nằm tại mục bàn giao ba task của TIEN_DO.md. Kết quả test cũ không áp dụng cho code mới này.
