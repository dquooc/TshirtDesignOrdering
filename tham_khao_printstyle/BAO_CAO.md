# Khảo sát công cụ thiết kế PrintStyle

Ngày khảo sát: 06/12/2026 (Asia/Saigon). Nguồn: https://printstyle.com.vn/tu-thiet-ke/?product_id=170

## Kết quả đã lưu

| Nhóm | Mẫu/màu | Số file | Loại nguồn |
| --- | --- | ---: | --- |
| ao_co_tron/ | Áo thun cổ tròn, 15 màu | 60 | Ảnh áo gốc, 500 × 500 px |
| ao_polo/ | Áo Thun Cổ Trụ, 10 màu | 40 | Ảnh áo gốc, 500 × 500 px |
| cac_mau_ao_khac/ | Không thấy mẫu khác trong bộ chọn đã khảo sát | 0 | Có README giải thích phạm vi |
| mau_thiet_ke/ban_medium_cong_khai/ | 345 Art theo danh mục website | 345 | Bản medium công khai, KHÔNG xác nhận là bản thiết kế nguồn |

Tổng 445 file ảnh, 36,916,086 byte (35.21 MiB). Tất cả file đã lưu nhận HTTP 200 với MIME ảnh, kiểm tra chữ ký PNG/JPEG và đối chiếu lại SHA-256 sau lưu. Có 441 nội dung SHA-256 khác nhau; giữ file riêng cho từng góc/màu/mẫu theo yêu cầu dù một số nguồn có nội dung trùng. Không xóa trùng hoặc thay ảnh của màu này bằng màu khác.

**Giới hạn quan trọng về Art:** các đường dẫn ghép từ file_name đã thử trả 404 (75 lần thử theo url + file_name và 2 lần đối chiếu path + file_name; nhật ký ở _khao_sat/). Không khẳng định đã kiểm tra mọi tổ hợp file nguồn của cả 345 Art. JavaScript công khai ghép art.url + art.medium vào imgMedium; đó là tệp đã tải. Phần lớn medium cao 300 px, một số nhỏ hơn. Không trình bày chúng như bản gốc độ phân giải cao hoặc file vector/in ấn. Không dùng bản thumbnail hoặc ảnh xuất từ Canvas thay thế. Muốn có file nguồn Art cần nguồn được chủ sở hữu cung cấp; lượt này không truy cập khu vực trả phí hoặc đăng nhập.

## Danh sách nguồn

- [danh_sach_tai_nguyen.csv](danh_sach_tai_nguyen.csv): từng file có tên sản phẩm/Art, màu, góc, URL nguồn, URL tải/redirect thực tế, đường dẫn cục bộ, loại nguồn, HTTP/MIME, kích thước, dung lượng, SHA-256, giá Art và ghi chú bản quyền. CSV có BOM UTF-8 để mở bằng Excel.
- [danh_sach_tai_nguyen.json](danh_sach_tai_nguyen.json): metadata đầy đủ, thêm thông số lớp ảnh của áo và nguồn cấu hình.
- [bang_mau.csv](bang_mau.csv), [bang_mau.json](bang_mau.json): đủ 25 lựa chọn màu; CSV trỏ tới bốn file ảnh riêng của mỗi màu.
- [_khao_sat/san_pham_cong_khai.json](_khao_sat/san_pham_cong_khai.json): response sản phẩm nhận khi mở Chọn sản phẩm.
- [_khao_sat/thu_vien_art.json](_khao_sat/thu_vien_art.json), [_khao_sat/danh_muc_art.json](_khao_sat/danh_muc_art.json): metadata Art và danh mục đầy đủ.
- [_khao_sat/doi_mau_71.json](_khao_sat/doi_mau_71.json), [_khao_sat/doi_mau_77.json](_khao_sat/doi_mau_77.json): ghi nhận đổi từng màu qua UI và URL ảnh DOM.
- _khao_sat/ còn có DOM, biến items, danh sách Network cùng JavaScript công khai đã quan sát; không lưu cookie hoặc dữ liệu đăng nhập.

## Công cụ, DOM và Network

Browser tích hợp lỗi khởi tạo; đã dùng Playwright cài trong thư mục tạm với Chrome riêng, không đổi dependency TDO. Không đăng nhập, không thêm giỏ/đặt mua/lưu thiết kế lên website, không chạy test. Các browser context đã đóng sau khảo sát.

Trang gốc nhúng iframe công khai: https://printstyle.com.vn/tshirtecommerce/index.php?product=71&parent=170 . Phân biệt mã WooCommerce 170 với mã thiết kế nội bộ 71; polo là 180/77. Bộ chọn hiển thị danh mục Tự thiết kế (id=6), hai mẫu Áo thun cổ tròn và Áo Thun Cổ Trụ. Đã chọn mẫu 77 qua phần tử product-box, giao diện tự chuyển mẫu, không cần ép nút ẩn. Không suy rộng rằng toàn website chỉ có hai sản phẩm.

Các request cấu hình quan sát được:

- /tshirtecommerce/ajax.php?type=categories
- /wp-admin/admin-ajax.php?action=woo_products_action (request công khai mà UI gọi, không phải truy cập trang quản trị)
- /tshirtecommerce/ajax.php?type=cateArts
- /tshirtecommerce/ajax.php?type=arts
- /tshirtecommerce/ajax.php?type=colors (bảng màu công cụ, không dùng bảng này thay danh sách màu áo)
- /tshirtecommerce/assets/js/cache_all_files.js

Ảnh áo được lấy từ design.front/back/left/right và images_front/back/left/right của từng màu. Đã đối chiếu DOM khi nhấn tất cả 15 + 10 màu. Biến items.design lưu nhóm ảnh từng màu, vùng in ở items.area và tham số ở items.params. changeColor gọi design.item.designini(items,n) để dựng lại ảnh; cả 100 lớp ảnh khai báo is_change_color=0, change_bg_product='img'. Với hai mẫu này, màu dùng file ảnh riêng, không tạo màu mới từ ảnh nền trắng. Thư viện có nhánh hỗ trợ đổi màu trong mã chung nhưng không suy diễn rằng hai sản phẩm đang dùng nhánh đó.

Ánh xạ giữ nguyên nhãn website: front/Trước → mat_truoc, back/Sau → mat_sau, left/Trái → tay_trai, right/Phải → tay_phai. Không tự đảo trái/phải theo người mặc. File gốc 500 × 500 có thể được CSS hiển thị ở kích thước/vị trí khác; lượt này không co, cắt hoặc ghép theo Canvas. Một số URL cấu hình dùng HTTP hoặc tên miền printstyle.vn; cột URL trình duyệt ghi đường dẫn HTTPS thực sự mà Chrome dùng, giữ nguyên URL khai báo để truy vết.

## Toàn bộ màu áo đã quan sát

| Mẫu | Màu theo nhãn nguồn | Mã màu nguồn |
| --- | --- | --- |
| Áo thun cổ tròn | Trắng | #FFFFFF |
| Áo thun cổ tròn | Đen | #000000 |
| Áo thun cổ tròn | Xám | #C0C0C0 |
| Áo thun cổ tròn | Hồng Dâu | #FFC0CB |
| Áo thun cổ tròn | Xanh Biển | #D1EAFF |
| Áo thun cổ tròn | Xanh Cốm | #CCFF00 |
| Áo thun cổ tròn | Hồng Phấn | #DA70D6 |
| Áo thun cổ tròn | Vàng Canh | #FFFF00 |
| Áo thun cổ tròn | Vàng Mơ | #FFD700 |
| Áo thun cổ tròn | Xanh Chuối | #7FFF00 |
| Áo thun cổ tròn | Cam | #FF7F50 |
| Áo thun cổ tròn | Đỏ Tươi | #FF0000 |
| Áo thun cổ tròn | Xanh Thiên Thanh | #74D1ED |
| Áo thun cổ tròn | Xanh Bích | #0047AB |
| Áo thun cổ tròn | Xanh Đen | #29355C |
| Áo Thun Cổ Trụ | Trắng | #FCFCFC |
| Áo Thun Cổ Trụ | Đen | #000000 |
| Áo Thun Cổ Trụ | Lam | #E6E6FA |
| Áo Thun Cổ Trụ | Thiên Thanh | #D1EAFF |
| Áo Thun Cổ Trụ | Vàng Mơ | #FFFDD0 |
| Áo Thun Cổ Trụ | Xanh Ngọc | #7FFFD4 |
| Áo Thun Cổ Trụ | Cam | #FF7F50 |
| Áo Thun Cổ Trụ | Xanh Chuối | #50C878 |
| Áo Thun Cổ Trụ | Xanh Bích | #003399 |
| Áo Thun Cổ Trụ | Đỏ Tươi | #FF0000 |

Tên như “Vàng Canh” được giữ đúng dữ liệu nguồn, không tự sửa chính tả hoặc chuẩn hóa mã màu.

## Thư viện Thêm Art

Response công khai trả count=345 và đủ 345 phần tử; UI phân trang hiển thị 18 mẫu/lần với Show More Designs. Bộ dữ liệu chứa 180 mẫu giá 10.000₫, 164 mẫu giá 5.000₫, một mẫu giá 0. Giá là thông tin niêm yết của công cụ tại lúc khảo sát, không phải giấy phép sử dụng ảnh trong TDO.

| Danh mục nguồn | Số Art |
| --- | ---: |
| 12 con giáp | 24 |
| All clipart | 1 |
| Mẫu Thiết kế đẹp | 42 |
| Siêu nhân | 8 |
| Áo DL 2020 | 113 |
| Áo Du lịch hè | 35 |
| Áo Gia đình | 27 |
| Áo Nhóm Phượt | 13 |
| Áo Samurai | 13 |
| Áo Siêu anh hùng | 18 |
| Áo du lịch HOT | 41 |
| Áo đôi | 10 |

“All clipart” là nhãn gốc cho một bản ghi không phân loại, không tính trùng toàn thư viện. Các tên Art trùng nhau hoặc chỉ là “1” được giữ nguyên; mã clipart_id và tên file giúp phân biệt.

## Bản quyền và phạm vi sử dụng

Footer ghi: “© 2015–2026 PrintStyle - Bản quyền thuộc sở hữu CÔNG TY TNHH TM VÀ DV PRINTSTYLE”. Bằng chứng lưu tại [_khao_sat/ban_quyen_cong_khai.json](_khao_sat/ban_quyen_cong_khai.json). Chưa tìm thấy giấy phép ảnh cho phép tái sử dụng độc lập trong DOM/JSON đã khảo sát; chưa xác minh tác giả/quyền đối với từng Art. Liên kết “Điều khoản bản quyền” trong form upload trỏ # và chỉ cảnh báo quyền tải ảnh của người dùng, không cung cấp giấy phép cho thư viện này.

Tệp chỉ được lưu làm tham khảo trong thư mục này. Không đưa vào database/app/static/source chính của TDO, không dùng làm ảnh sản phẩm đã được cấp phép. Tải bằng response gốc, không chụp màn hình, ghép, resize, mã hóa lại hoặc đi qua image-tool/thumbs.php. Không vượt đăng nhập, quyền hạn hoặc cơ chế bảo vệ; chỉ lưu tài nguyên public trả HTTP 200. Thư mục mau_thiet_ke ghi rõ mức nguồn medium để người dùng quyết định sau khi đối chiếu quyền và chất lượng.
