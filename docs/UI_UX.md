# Quy chuẩn UI/UX TshirtDesignOrdering

Thống nhất ngày 04/12/2026. Tài liệu này là quy chuẩn cho các nhiệm vụ giao diện sau; chưa phải xác nhận giao diện đã được triển khai.

## Phong cách tổng thể

- Giữ bố cục và tinh thần Modern Minimalist.
- Đen và xanh lá là màu nhận diện chính.
- Hiện đại, tối giản, thời trang, có chất streetwear nhưng vẫn dễ dùng.
- Ưu tiên phân cấp nội dung rõ, khoảng trống hợp lý và thao tác dễ nhận biết.
- Ít hiệu ứng; không lạm dụng gradient hoặc glassmorphism.

## Bảng màu chính

| Vai trò | Màu |
| --- | --- |
| Background chính | `#0F0F0F` |
| Surface | `#171717` |
| Surface phụ | `#1F1F1F` |
| Border | `#2A2A2A` |
| Text chính trên nền tối | `#F5F5F5` |
| Text phụ trên nền tối | `#BDBDBD` |
| Accent Green | `#7CFF4F` |
| Accent Green Hover | `#6BE63F` |
| Danger | `#EF4444` |
| Warning | `#F59E0B` |

Bảng màu nền/surface/text trên áp dụng cho các khu vực tối. Trang khách hàng vẫn giữ nền sáng theo yêu cầu riêng bên dưới; không chuyển toàn bộ website sang dark mode. Mã màu nền sáng và chữ trên nền sáng chưa được chốt riêng trong nhiệm vụ này; khi triển khai cần chọn cặp màu dễ đọc, không dùng chữ trắng trên nền sáng.

## Quy chuẩn thành phần

- Font: **Be Vietnam Pro**.
- Bo góc: **8–12px**.
- Khoảng cách theo hệ **8px**, ví dụ 8, 16, 24, 32, 40, 48px.
- Button primary: nền `#7CFF4F`, chữ đen; hover dùng `#6BE63F`.
- Button secondary: nền tối, chữ trắng, viền xám hoặc xanh lá.
- Dùng xanh lá cho điểm nhấn, CTA và trạng thái active; không phủ xanh mọi thành phần.
- Dùng Danger cho lỗi/thao tác nguy hiểm, Warning cho cảnh báo; kèm nội dung rõ nghĩa.
- Giữ chữ, nút và trạng thái tương tác dễ nhận biết trên nền tương ứng.

## Áp dụng theo khu vực

### Trang khách hàng

- Giữ phong cách sáng, sạch, tối giản.
- Dùng đen và xanh lá làm màu nhấn cho header, nút, badge và CTA.
- Giữ sản phẩm và nội dung mua hàng làm trọng tâm.

### Trang thiết kế áo

- Giao diện tối hơn, toolbar và panel màu đen/xám.
- Canvas trung tâm sáng rõ để quan sát áo và thành phần thiết kế.
- Trạng thái active và chỉ dẫn vùng in dùng xanh lá.
- Màu đánh dấu vùng in là chỉ dẫn UI, không tự đổi màu nội dung thiết kế hoặc dữ liệu sản xuất.

### Trang nhân viên và quản trị

- Dashboard tối giản, sidebar đen.
- Card thống kê nền xám đậm.
- Số liệu nổi bật bằng xanh lá.
- Bảng dữ liệu, bộ lọc và thao tác giữ phân cấp rõ, nhất quán với quy chuẩn chung.

## Duy trì giữa các phiên

- Đọc tài liệu này trước khi thiết kế hoặc sửa giao diện.
- Giữ HTML, CSS và JavaScript theo kiến trúc đã thống nhất; quy chuẩn UI không tự cho phép thay framework hoặc mở rộng nhiệm vụ.
- Chỉ triển khai các màn hình được giao. Không tự code toàn bộ giao diện từ tài liệu này.
- Khi người dùng thay đổi phong cách, cập nhật tài liệu này, tiến độ và lịch sử prompt.
- Nếu yêu cầu mới mâu thuẫn với quy chuẩn, nêu rõ khác biệt; không tự thay toàn bộ phong cách.

## Trạng thái

Đã thống nhất quy chuẩn. Chưa triển khai giao diện trong nhiệm vụ này; không sửa Backend/database và không chạy test.

## Áp dụng giai đoạn 1 — 04/12/2026

Đã triển khai nền tảng và trang chủ theo quy chuẩn. Màu khu vực sáng sử dụng: nền #F7F7F5, surface #FFFFFF, chữ #171717, chữ phụ #60605D, viền #DDDDD8. Chữ nhấn lớn trên nền sáng dùng xanh đậm #487E30 để dễ đọc; CTA vẫn dùng #7CFF4F/chữ đen. Các giá trị này là lựa chọn triển khai giai đoạn 1, không thay bảng màu nhận diện. Các trang nghiệp vụ đầy đủ và trình thiết kế chưa triển khai. Chưa kiểm thử hiển thị trong trình duyệt.


## Trang chủ Premium Minimalist Streetwear — 04/12/2026

Theo yêu cầu thiết kế lại và tiếp tục sau gián đoạn quota, trang chủ dùng mẫu “MẶC CHẤT RIÊNG” đã tạo làm chuẩn. Đây là cập nhật có chủ đích so với quy chuẩn khách hàng nền sáng: hero, header, quy trình và footer đen; khu vực danh mục/sản phẩm vẫn sáng. Không đổi phong cách các trang nghiệp vụ.

- Container tối đa 1440px, gutter 32px desktop/16px mobile; không dùng zoom hoặc transform scale để thu nhỏ trang.
- Hero hai cột, ảnh editorial lớn, chữ Be Vietnam Pro 800, tiêu đề desktop 72–112px để gần tỷ lệ mẫu đã thống nhất; mobile 56–80px. Đây là điều chỉnh so với mức 56–80px của brief ban đầu theo yêu cầu tiếp tục tăng tỷ lệ giống mẫu.
- Hero desktop clamp 640px/76svh/880px; màn hình thấp ưu tiên đủ chỗ cho chữ và CTA. Tablet và mobile có breakpoint riêng, không ép chiều cao viewport trên điện thoại.
- Header logo rõ, menu, tài khoản giữ xác thực cũ; nút giỏ hàng mở thông báo chưa có trang giỏ, không trỏ URL giả hoặc hiển thị số lượng giả.
- Danh mục dùng ảnh sản phẩm thuộc đúng loại từ API; nếu thiếu/lỗi ảnh hiển thị placeholder typography có nhãn thật, không dùng ảnh AI để giả sản phẩm.
- Lưới tối đa 8 sản phẩm, 4 cột desktop, 2 cột từ 800px; khung ảnh 3:4, không viền card, tên và giá giữ API. Không gọi các mẫu đầu tiên là bán chạy.
- Footer wordmark T/SHIRT/ lớn và liên kết có thật. Không gradient, shadow hay animation trang trí mới. Button bo góc theo nền tảng; khung ảnh editorial vuông cạnh.
- Ảnh hero đã tạo bằng imagegen ở nhiệm vụ trước: `app/static/hinh_anh/thoi_trang_trang_chu.png`; nhãn ảnh cảm hứng AI, không phải hàng trong catalogue. Không tạo concept hoặc ảnh mới trong lần tiếp tục.
- CSS riêng `app/static/css/trang_chu.css` chỉ nạp tại trang chủ; giữ chung.css và các màn hình khác. Chưa kiểm thử browser/responsive thực tế theo yêu cầu không chạy test.


## Hiệu chỉnh tỷ lệ trang chủ — 04/12/2026 (quy chuẩn hiện hành)

Yêu cầu mới giảm cảm giác poster, chỉ chỉnh UI hiện có. Các thông số dưới đây thay thế kích thước hero/header trong mục trước; vẫn giữ Premium Minimalist Streetwear và #7CFF4F.

- Header desktop min-height 76px, logo 32px (mobile 28px); màn hình hẹp vẫn cho menu xuống hàng để đủ chỗ thao tác.
- Container căn giữa tối đa 1440px, khoảng lề ngang desktop 32px mỗi bên và mobile 16px; không scale trang.
- Hero desktop hai cột 45:55, gap 32px; chiều cao ảnh clamp(520px, 64svh, 600px), có fallback vh. Nội dung có thể tự tăng chiều cao khi cần để không cắt chữ.
- Tiêu đề clamp(72px, 6vw, 88px), line-height 1.18 và padding đứng .08em cho dấu tiếng Việt. Ưu tiên hai dòng “MẶC CHẤT” / “RIÊNG.”; dòng đầu được phép ngắt tự nhiên khi thiếu rộng. Tablet 48–64px, mobile 40–60px.
- Mô tả cách tiêu đề 16px, CTA cách mô tả 24px, nút chính cao tối thiểu 50px. Không đổi nội dung CTA hoặc đường dẫn.
- Ảnh hero giữ nguyên, object-fit cover và object-position 50% 0% để ưu tiên giữ đầu người mẫu; tablet cao 480px, mobile dùng tỷ lệ 4:5.
- Khoảng trống đầu danh mục ngay sau hero 40px để lộ nội dung tiếp theo trên màn hình desktop phổ biến. Giữ ảnh danh mục API, placeholder rõ ràng, lưới sản phẩm và footer hiện có.
- Chỉ rà soát source, không chạy test hoặc kiểm thử browser; chưa xác nhận crop ảnh/hiển thị font trên thiết bị thực tế.


## Custom Fashion — định hướng chốt ngày 04/12/2026

Mục này thay thế định hướng editorial và nền sáng của trang chủ ở các mục lịch sử phía trên. Giữ logo T/SHIRT/, Be Vietnam Pro, premium minimal; nền toàn trang chủ #0F0F0F, surface #171717, chữ #F5F5F5 và nhấn #7CFF4F. Không chuyển catalogue sang nền trắng/kem. Không áp dụng thay đổi này sang các trang khác khi chưa có yêu cầu.

- Hero tập trung áo tùy chỉnh, không dùng người mẫu toàn thân. Hai cột cân đối, ảnh cao 400–500px desktop; mobile ảnh 4:3, object-fit contain để thấy cả áo.
- Heading “Tự thiết kế áo. In đậm dấu ấn riêng.” dùng clamp 40–60px desktop, line-height 1.18; mô tả rõ chọn áo, thêm hình/chữ và đặt in. CTA giữ nguyên đường dẫn.
- Ảnh mockup riêng: app/static/hinh_anh/mockup_ao_tuy_chinh.png, tạo bằng imagegen tích hợp; có caption minh họa AI, không dùng thay ảnh catalogue. Giữ ảnh người mẫu cũ trên đĩa, chỉ bỏ tham chiếu ở hero.
- Ngay dưới hero có 4 mục: Chọn áo / Tự thiết kế / In theo yêu cầu / Giao tận nơi; trình bày thoáng, biểu tượng Lucide, không badge hoặc số liệu quảng cáo.
- Danh mục giữ ảnh đúng loại từ API. Sản phẩm giữ 4 cột desktop, 2 cột mobile/tablet, tỷ lệ 3:4; tên trắng, giá xanh lá. Thiếu ảnh/lỗi API dùng placeholder rõ ràng trên surface tối, không giả dữ liệu.
- Quy trình gồm Chọn áo / Thiết kế / Đặt hàng / Nhận áo. Nội dung hướng dẫn không tạo thêm chức năng giao dịch, thanh toán hoặc vận chuyển.
- Giữ header 76px desktop và container 1440px. Không chạy test hoặc kiểm thử browser; chỉ rà soát source.


## Phân vùng đen – trắng — 04/12/2026 (cập nhật mới nhất)

Theo yêu cầu mới, thay thế quy tắc nền tối toàn trang chủ ở mục Custom Fashion phía trên:
- Header, Hero và 4 lợi ích giữ nền đen; không thay nội dung hoặc tỷ lệ.
- Từ “Bắt đầu từ dáng áo” qua sản phẩm đến hết quy trình đặt áo dùng một nền trắng #FFFFFF liền mạch, rộng toàn viewport. Container nội dung giữ nguyên, không dùng gradient chuyển tiếp.
- Chữ chính #171717, chữ phụ #606060. Card trắng, border #E5E5E5, placeholder/khung ảnh #F5F5F5; giữ ảnh thật và trạng thái lỗi.
- Giá và số bước dùng xanh đậm #287A16 để dễ đọc trên trắng; token nhận diện #7CFF4F giữ nguyên cho CTA và các vùng tối. Đây là màu chữ tương phản, không thay màu thương hiệu.
- Footer trở lại nền đen, không kế thừa token của vùng nội dung sáng. Các trang khác không đổi.


### Banner và chiều ngang — 05/12/2026

Banner hiện hành là ảnh người dùng cung cấp 6922d9dd-c25e-4261-afe4-6322eb44b889.png (1672×941). Ảnh width 100%, height auto, không ép figure theo khung 4:3 hoặc cao cố định; caption theo dòng tự nhiên. Giữ hero hai cột desktop và một cột mobile. Không che tràn ngang ở html/body; kiểm soát bằng kích thước nội dung và wrapping. Scrollbar ẩn bằng CSS riêng trang chủ, vẫn giữ cuộn dọc auto.


### Logo TDO — 05/12/2026

Người dùng cung cấp app/static/hinh_anh/logo.png và yêu cầu thay bằng ảnh có sẵn. Logo hiển thị hiện hành là TDO từ nguyên tệp này, thay chữ T/SHIRT/ ở header/footer chung, sidebar nội bộ và header editor. Không chỉnh nét chữ, màu hay slogan bên trong ảnh; giữ tỷ lệ gốc. Yêu cầu làm mềm logo trước đó chưa thực hiện trên tài nguyên, theo hướng dẫn mới dùng ảnh đã có.


### Màn hình đầu tiên nền đen — 05/12/2026

Theo yêu cầu mới, Header, Hero và 4 lợi ích phải phủ tối thiểu chiều cao viewport đầu tiên. Danh mục nền trắng chỉ xuất hiện khi cuộn xuống; thay thế mục tiêu để lộ đầu danh mục ngay trên màn hình đầu ở các ghi chú trước. Dùng min-height theo viewport, cho phép nội dung cao hơn trên màn hình nhỏ, không khóa cuộn hoặc phóng ảnh. Giữ banner, logo, màu thương hiệu và Footer đen.


### Ảnh minh họa dáng áo — 05/12/2026

Theo yêu cầu bổ sung ba ảnh vào “Bắt đầu từ dáng áo”, dùng tài nguyên sẵn có cotton-basic-hd.png / polo-premium-hd.png / oversize-hd.png cho ba loại tương ứng từ API. Đây là ảnh minh họa danh mục, không thay ảnh hàng hóa trong lưới sản phẩm. Ưu tiên trường hinh_anh của loại áo khi được cấu hình; không gán ảnh theo thứ tự hoặc mã loại. Giữ khung hiện tại và object-fit: contain để thấy đủ áo. Quy tắc này bổ sung nguồn ảnh minh họa danh mục vào quy chuẩn chỉ lấy ảnh sản phẩm trước đó.


### Danh mục và sản phẩm Premium Minimalist Custom Fashion — 05/12/2026

Yêu cầu mới thay thế quy tắc card trắng có border/padding trong mục Phân vùng đen – trắng:
- Giữ nền nội dung trắng; card không nền riêng, không viền, không padding ngoài hoặc shadow. Chỉ vùng ảnh có một nền #F2F2F2, bo 8px.
- Hai loại khung ảnh cùng tỷ lệ 4:5, ảnh căn giữa, object-fit contain, đệm trong 16px, giữ đủ tay/gấu áo. Không dùng CSS kéo giãn hoặc cắt ảnh để che icon.
- Ba ảnh danh mục dùng bản PNG alpha chỉnh từ ảnh sẵn có bằng imagegen tích hợp: cotton-basic-tach-nen.png, polo-premium-tach-nen.png, oversize-tach-nen.png trong app/static/hinh_anh/sanpham. Đã bỏ nền cũ và icon chia sẻ/bookmark của ảnh polo; giữ file gốc. Đây là ảnh minh họa danh mục, không gán sang sản phẩm thiếu ảnh.
- Tên nằm ngoài vùng ảnh, căn trái; mũi tên bên phải. Hover chuột phóng ảnh 4% và đổi mũi tên sang #7CFF4F; không phóng ảnh khi prefers-reduced-motion hoặc thiết bị không hỗ trợ hover. Focus bàn phím vẫn có outline rõ.
- Danh mục 3 cột trên desktop/tablet, 1 cột từ 600px trở xuống; sản phẩm 4 cột desktop, 2 cột từ 800px. Gap ngang 24px desktop, sản phẩm 16px mobile.
- Khoảng đầu section sản phẩm 64px desktop/40px mobile, cuối 64px/56px. Đầu danh mục vẫn 24px sau màn hình đen. Header/Hero/Footer không đổi.
- Ảnh hàng hóa thiếu/lỗi vẫn có thông báo rõ; không dùng hình minh họa danh mục thay ảnh thật để che lỗi API.


### Thu nhỏ danh mục dáng áo — 05/12/2026

Theo phản hồi card quá lớn, riêng ảnh danh mục đổi từ 4:5 sang 4:3, cao tối đa 320px. Ảnh áo vẫn contain, căn giữa và đủ hình; nhãn 17px desktop, cách ảnh 12px. Quy tắc này thay tỷ lệ danh mục trong mục trước; ảnh sản phẩm vẫn 4:5. Giữ nền xám #F2F2F2, hover, số cột và phần giao diện khác.


### Trải nghiệm khám phá khi cuộn — 05/12/2026

Giữ nguyên Header, Hero, 4 lợi ích, danh mục, lưới sản phẩm và Footer. Sau lưới sản phẩm bổ sung Before/After và cảm hứng; thay quy trình 4 bước cũ bằng timeline 3 bước nhưng giữ id quy-trinh cho liên kết menu.

- Before/After: “Một chiếc áo. Vô hạn cá tính.”, hai lớp dùng cùng ảnh cotton-basic-tach-nen.png và cùng kích thước/vị trí. Lớp sau thêm họa tiết SVG, clip-path theo tỷ lệ. Có kéo chuột/cảm ứng bằng Pointer Events, thanh range native dùng bàn phím và aria-valuetext. touch-action: pan-y giữ cuộn dọc trên điện thoại. CTA tới trang chọn áo để thiết kế.
- Cảm hứng: “Bạn thuộc phong cách nào?” với Streetwear, Minimal, Creative. Ba mockup cùng ảnh áo nền và họa tiết SVG đen/xanh; một nền #F2F2F2, không khung lồng nhau. Hình cao tối đa 340px desktop, 300px mobile, hover scale 1.04 khi có chuột và không yêu cầu giảm chuyển động. Ghi rõ nội dung minh họa, không phải sản phẩm trong catalogue.
- Timeline “Từ ý tưởng đến dấu ấn”: Chọn chiếc áo / Thêm dấu ấn / Mặc chất riêng. Desktop ảnh và nội dung xen kẽ, đường timeline giữa; mobile đường bên trái, ảnh và chữ theo thứ tự từng bước. Ảnh cao 280px desktop/240px tablet/mobile, không dùng khung cao toàn màn hình.
- IntersectionObserver chỉ reveal một lần bằng opacity và translateY(16px), 450ms. Khi không có JS/Observer, nội dung vẫn hiển thị. prefers-reduced-motion tắt reveal và hover zoom; thay đổi tùy chọn được xử lý ngay.
- HTML/CSS/JS thuần, không animation library, không scroll hijacking, không tạo ảnh raster hoặc endpoint mới. Họa tiết minh họa nằm trong defs SVG dùng lại qua use; không phải dữ liệu thiết kế đã lưu, không tự chuyển sang editor hoặc đặt hàng.


### Sản phẩm cuối trang và nút kéo trực tiếp — 05/12/2026

Theo yêu cầu mới, thứ tự nội dung trắng là Danh mục → Before/After → Cảm hứng → Timeline → Tìm chiếc áo của bạn → Footer đen. Chuyển section sản phẩm hiện có, giữ id san-pham và dữ liệu API. Before/After bỏ thanh range bên dưới; nút tròn xanh trên ảnh là điều khiển role=slider, kéo chuột/cảm ứng qua Pointer Events và hỗ trợ phím mũi tên, PageUp/PageDown, Home/End. Có aria-valuenow/aria-valuetext, focus rõ; giới hạn nút tròn trong ảnh ngay cả ở hai đầu. Giữ dòng hướng dẫn ngắn bên dưới, không còn thanh trượt thứ hai.


### Thứ tự chốt và ảnh minh họa đa dạng — 05/12/2026

Thay thứ tự/màu ở các ghi chú trước: Header → Hero → 4 lợi ích trắng → Before/After → Phong cách → Timeline → Danh mục dáng áo → Sản phẩm → Footer đen.

Thanh lợi ích có nền #FFFFFF, chữ #171717, chữ phụ #606060, icon #287A16. Bọc nền trắng riêng trong khối mở đầu, giữ cấu trúc giãn chiều cao Hero. Yêu cầu mới này thay quyết định cũ phủ đen cả màn hình đầu tiên. Giữ ảnh, nội dung, CTA, typography Hero và logo TDO.

Before/After: khung tối đa 480px desktop, 380px mobile; cả hai lớp cùng scale tĩnh 1.18, cùng tâm, vẫn khớp vị trí. Giữ nút tròn kéo, không thêm range dưới.

Ba ảnh phong cách AI riêng: áo đen Streetwear, áo trắng Minimal, áo olive Creative; khung vuông, ảnh nằm tuyệt đối trong khung để điểm cắt hoạt động đúng. Ba ảnh timeline riêng: chọn áo và mẫu màu, sắp họa tiết cạnh áo, người mặc áo in. Tài nguyên trong app/static/hinh_anh/kham_pha, có chú thích AI minh họa, không giả ảnh hàng hóa hoặc khách hàng/giao diện thực tế.

Padding section khám phá 32px desktop/24px mobile; đầu danh mục/sản phẩm 48px desktop/40px mobile; cuối timeline 24px/16px. Giữ responsive và reduced-motion.


### Khôi phục lợi ích nền đen — 05/12/2026

Theo phản hồi mới nhất, thanh 4 lợi ích trở lại nền #0F0F0F, chữ #F5F5F5, chữ phụ #BDBDBD và icon #7CFF4F, nối liền Hero đen. Quy tắc này thay riêng yêu cầu lợi ích trắng ở mục ngay trước; thứ tự section, ảnh và các khu vực nội dung trắng bên dưới giữ nguyên. Màn hình mở đầu gồm Header, Hero và lợi ích cùng nền đen.


### Tỷ lệ phong cách và timeline — 05/12/2026

Cập nhật riêng hai section theo yêu cầu, thay tỷ lệ vuông/ảnh timeline cao cố định ở mục trước:
- Phong cách: container căn giữa tối đa 1200px, 3 cột desktop/tablet, gap 32px desktop/24px tablet. Ảnh 4:5, rộng khoảng 379px khi container đạt tối đa. Tiêu đề dùng clamp 28–36px (desktop khoảng 32–36px). Giữ nguyên ba ảnh hiện có và hover/reduced-motion.
- Timeline: container căn giữa tối đa 1160px, ảnh rộng tối đa 480px, tỷ lệ 4:3, tự tính chiều cao; ở desktop đủ rộng đạt 480×360px. Ảnh contain, không kéo giãn hoặc cắt nội dung. Giữ ảnh/nội dung xen kẽ, đường timeline giữa và căn dọc nội dung theo ảnh.
- Số thứ tự có đường kính 40px desktop, 36px tablet/mobile; khoảng tách nền trắng bằng outline, không cộng border làm vòng tròn lớn hơn kích thước đã chốt.
- Mobile từ 600px trở xuống: hai container dùng lề ngang 16px, phong cách xếp một cột như trước; timeline đường bên trái, ảnh và nội dung xếp theo bước. Không cố định chiều cao ảnh trên mọi màn hình.
- Chỉ thay CSS liên quan hai section. Giữ nguyên Header/Hero/banner/logo, lợi ích nền đen, Before/After, thứ tự, các ảnh và các section khác.


### Container nội dung thống nhất — 05/12/2026

Yêu cầu mới thay các container 1200px/1160px riêng trong mục trước. Tất cả section nội dung trang chủ dùng chung class .khung: tối đa 1440px, khoảng lề ngang 32px desktop và 16px mobile theo quy tắc chung; căn giữa và tiêu đề thẳng cùng trục. Không đặt giới hạn chiều rộng riêng theo section để giảm ảnh. Phần phong cách giữ 3 cột desktop/tablet, responsive một cột mobile như trước, khung ảnh 4:3 và contain để không cắt các ảnh dọc gốc. Timeline giữ ảnh 4:3 rộng tối đa 480px bên trong container chung, ảnh/nội dung xen kẽ, đường timeline giữa. Giữ ảnh, nội dung, màu, thứ tự và các phần còn lại.


### Nền ảnh mềm và category lookbook — 05/12/2026

Theo yêu cầu nâng phần hiển thị ảnh, bổ sung ngoại lệ có chủ đích cho khung media ở ba section; không đổi container chung hoặc thứ tự:
- Phong cách và timeline dùng chung .khung-anh-mem: nền #F5F5F2, padding clamp(20px, 2vw, 28px), bo 22px, shadow 0 4px 20px với alpha .035. Không thêm viền ngoài.
- Bên trong là .anh-trong-khung không có nền hoặc border riêng, tỷ lệ 4:3, bo 12px, ảnh contain/căn giữa. Khung đệm rộng hơn ảnh để tạo khoảng thở, không kéo giãn. Giữ nguyên sáu ảnh và chú thích.
- Timeline giữ ảnh bên trong rộng tối đa 480px; max-width nền đệm bằng 480px cộng hai lần padding (tối đa 536px), vẫn nằm trong cột và container chung. Giữ bố cục xen kẽ, timeline giữa và responsive mobile.
- “Bắt đầu từ dáng áo” vẫn lấy loại và liên kết từ API. Ba dáng áo hiện tại giữ nguyên. Nền ảnh #F3F3F1, bo 24px, padding ảnh 20–28px, shadow rất nhẹ; khung tỷ lệ 6:5, cao tối đa 400px thay khung ngắn trước. Card ngoài không viền, không nền lồng.
- Tên dáng áo clamp 17–20px, cách ảnh 20px; mũi tên 18px, nét 1.6. Khi có chuột và không yêu cầu giảm chuyển động: card nâng 3px, áo scale 1.025, bóng tăng rất nhẹ, mũi tên #7CFF4F. Reduced-motion tắt chuyển động; focus bàn phím giữ rõ.
- Không áp dụng style này cho lưới sản phẩm, Header/Hero, Before/After hoặc Footer. Không thay text lớn, ảnh hoặc chức năng. Ghi chú mới này thay các thông số bo góc/nền/chiều cao media tương ứng trong lịch sử.


### Mở rộng nền ảnh phong cách tới mép khung — 05/12/2026

Theo đính chính của người dùng, riêng 3 ảnh Streetwear/Minimal/Creative cần mở rộng nền nhiếp ảnh thật để phủ kín khung; không giữ ảnh dọc nhỏ nằm trong mảng đệm trơn. Tạo bản mở rộng nền ngang bằng imagegen tích hợp, tỷ lệ 9:7, lưu riêng phong_cach_*_mo_rong.png. Giữ chủ đề áo và tông nền/ánh sáng của ảnh gốc.

Ba card phong cách giữ kích thước khung, bo 22px và shadow hiện có. CSS cho ảnh mở ra mép padding của khung, object-fit cover, clip theo bo góc ngoài; không co toàn bộ section hay thay vị trí tiêu đề. Các quy tắc media-frame đệm/contain của timeline và category không đổi. Yêu cầu này thay cách hiển thị ba ảnh phong cách trong mục ngay trước.


### Sửa ảnh chỉ phủ mép trái — 05/12/2026

Ảnh phong cách đang mở rộng bằng calc vượt vùng bên trong nên cần max-width: none riêng tại .anh-cam-hung img. Quy tắc img {max-width:100%} trong chung.css vẫn giữ cho các ảnh khác. Không thay tài nguyên hoặc kích thước khung. Ảnh ba card phải trùng bốn mép khung khi không hover, clip theo bo góc ngoài.


## Studio thiết kế — Giai đoạn 3.1 (05/12/2026)

Áp dụng riêng trang thiết kế, không sửa trang chủ hoặc nhận diện. Premium Minimalist Custom Design Studio: topbar và hai panel tối, Canvas trung tâm xám sáng; TDO hiện có, Be Vietnam Pro, Lucide đồng nhất và xanh #7CFF4F. Công cụ gọn, chữ nội dung 12–13px, nút khoảng 38–40px; tooltip cho công cụ và nhãn cho điều khiển.

Desktop: topbar, panel trái 240px, vùng làm việc co giãn, panel phải 256px; màn hình lớn tăng nhẹ panel. Hai panel có cuộn riêng; vùng giữa cuộn được khi màn hình thấp. Tablet đưa panel phải xuống dưới, mobile xếp Canvas trước rồi các panel, topbar xuống dòng. Đây là CSS responsive đã triển khai, chưa xác minh bằng trình duyệt trong nhiệm vụ này.

Bốn thumbnail: mặt trước, mặt sau, tay trái và tay phải theo phía người mặc. Chỉ dùng ảnh thật từ API; góc thiếu ảnh hiện trạng thái rõ. Vùng in nét đứt lấy từ API, vùng đang chọn có lớp xanh nhạt; không dựng vùng mặc định. Thu phóng/căn giữa thay viewport theo pixel ảnh gốc.

Theo yêu cầu mới, mặt trước hiển thị các vị trí mat_truoc/nguc_trai/nguc_phai; các góc khác ánh xạ vị trí cùng tên. Đây là ánh xạ hiển thị, không tự chuyển đổi dữ liệu cũ hoặc tạo bản ghi vùng. Nút upload/chữ/Undo/Redo/lưu/thêm giỏ và thuộc tính thành phần tạm khóa trong UI 3.1, có giải thích phạm vi; không hiển thị thành công giả. Focus bàn phím rõ, trạng thái được thông báo, hỗ trợ prefers-reduced-motion.


### Phạm vi công cụ Studio 3.2 — 05/12/2026

Giữ bố cục 3.1, bổ sung khu kéo thả upload, thư viện thumbnail gọn, danh sách lớp có trạng thái xanh và nhóm thuộc tính chữ trong panel hiện tại. Công cụ nhân bản/xóa/sắp lớp/căn giữa dùng Lucide có nhãn/tooltip. Upload, chữ và thuộc tính thành phần được mở khi có Canvas/vùng hợp lệ; lưu bản, sao chép bản, mở lại, Undo/Redo, thêm giỏ vẫn chưa mở. Không sửa trang chủ hoặc Design System. Đây là cập nhật phạm vi chức năng cho các mô tả chỉ xem ở mục 3.1 trước đó.


## Giai đoạn 5.1 — Layout và Dashboard nhân viên (05/12/2026)

Theo yêu cầu giai đoạn 5, riêng không gian nhân viên chuyển sang sidebar đen #0F0F0F, Header trắng #FFFFFF và nội dung xám sáng #F7F7F5, chữ #171717/phụ #60605D, viền #E3E5E1. Đây là cập nhật được người dùng yêu cầu cho nhân viên, thay mô tả dashboard/card tối tương ứng ở quy chuẩn ban đầu; trang quản trị và khách hàng giữ quy chuẩn riêng đã có.

Premium Minimalist Admin Dashboard dùng Be Vietnam Pro, Lucide 0.468.0, hệ khoảng cách 8px, bo 8–12px, CTA/trang đang chọn xanh #7CFF4F chữ đen. Sidebar 240px desktop, Header 80px, nội dung thoáng với tiêu đề 28–36px; số liệu 28–40px có tabular-nums. Một card chờ xác nhận nền #171717, số xanh, ba card còn lại trắng. Không hiển thị chỉ số tăng trưởng/biểu đồ hoặc trạng thái kết nối giả.

Dashboard gồm chờ xác nhận, đang sản xuất (đang xử lý + đang in), đang giao theo trạng thái dang_giao đã được người dùng chọn và yêu cầu hủy đang chờ. Card dùng dữ liệu API thật, chưa tải hoặc lỗi là dấu —. Bảng công việc và bộ lọc nằm trong một surface trắng, dữ liệu thiếu từng nguồn có thông báo cụ thể. Thao tác xử lý đơn thuộc nhiệm vụ sau.

Sidebar có Tổng quan/Đơn hàng/Sản xuất/Giao hàng/Yêu cầu hủy/Tài khoản/Đăng xuất. Tổng quan có aria-current, các trang nghiệp vụ chưa mở được ghi Chưa mở và disabled. Tài khoản mở dialog chỉ xem dữ liệu auth/me. Mobile từ 960px trở xuống có menu overlay, Escape/đóng/nền tối, khóa nền và focus trap; chuyển kích thước trở lại desktop khôi phục menu cố định. Card hai cột từ 1100px, bảng cuộn ngang, header/nút xếp gọn từ 600px. Đây là CSS/logic đã triển khai, chưa xác minh trình duyệt trong nhiệm vụ này.

Áp dụng premium-frontend-ui từ SKILL.md được chỉ định trong giới hạn Dashboard và Design System TDO: phân cấp chữ, khoảng thở, tương tác/focus, responsive và hiệu năng. Yêu cầu Dashboard tối giản của người dùng được ưu tiên khi chọn mức hiệu ứng. Không thêm thư viện chuyển động, hero hoặc màn hình ngoài nhiệm vụ.


## Giai đoạn 6.1 — Layout và Dashboard quản trị (06/12/2026)

Theo yêu cầu mới, không gian quản trị dùng sidebar #0F0F0F, Header #FFFFFF, nội dung #F7F7F5, surface trắng, chữ #171717/phụ #60605D, viền #E3E5E1 và điểm nhấn #7CFF4F. Thay mô tả nền nội dung/card tối của quản trị trong quy chuẩn ban đầu; giữ lịch sử và không đổi khách hàng/nhân viên. Tái dùng cấu trúc layout responsive/focus/menu của nhân viên vào file quản trị riêng, không sửa layout nguồn.

Sidebar có Tổng quan, Danh mục, Sản phẩm, Tồn kho, Vùng thiết kế, Khách hàng, Nhân viên, Thống kê, Đăng xuất. Chỉ Tổng quan có href/aria-current ở Task này; bảy mục nghiệp vụ còn lại disabled và ghi Chưa mở. Header có tên/email/quyền tài khoản và dialog xem thông tin; không thêm mục ngoài sidebar đã yêu cầu. Mobile 960px có overlay, Escape, focus trap và khóa nền; card còn hai cột từ 1100px, báo cáo một cột từ 1200px, bảng/biểu đồ cuộn ngang.

Bốn card tổng đơn/khách/sản phẩm hiện tại/giá trị đơn đã giao, card giá trị nền #171717 và chữ xanh. Biểu đồ cột SVG xanh có bảng số liệu chính xác đi kèm, tối đa 12 kỳ/trang và không tự thêm kỳ trống. Có số đơn theo trạng thái, số áo đã giao/top sản phẩm và cảnh báo tồn kho có phân trang. Giá trị đơn đã giao luôn ghi rõ chưa phải doanh thu thực thu; không có tăng trưởng/số mẫu giả. Nguồn lỗi hiển thị dấu — và lỗi riêng, không biến lỗi thành 0. Dùng Be Vietnam Pro/Lucide và spacing/bo góc sẵn có; áp dụng premium-frontend-ui ở phân cấp chữ, khoảng thở, tương tác/focus và responsive, không thêm hero/animation library hoặc hiệu ứng ngoài phạm vi.


## Luồng ba dáng áo — 06/12/2026

Theo thay đổi nghiệp vụ mới, giữ nguyên card/ảnh minh họa lookbook, nền mềm, kích thước, bố cục responsive và tương tác của “Bắt đầu từ dáng áo”; section có anchor #dang-ao. Chỉ ba tên Áo thun cổ tròn, Áo Polo, Áo Oversize. Bổ sung dòng CTA Thiết kế ngay nhỏ, xanh đậm dễ đọc trên trắng. Card có mã sản phẩm hoạt động đúng loại mới là liên kết vào editor trực tiếp; card chưa cấu hình vẫn giữ hình/thứ tự, có CTA disabled và lý do rõ. Khi API lỗi vẫn ba card, kèm thử lại; không thay bằng ảnh giả.

Bỏ riêng section “Tìm chiếc áo của bạn”. Các section còn lại không thay ảnh, text, thứ tự hay phong cách; chỉ điều hướng CTA liên quan về chọn dáng. Header đổi Sản phẩm thành Dáng áo, cả Dáng áo/Thiết kế ngay dẫn /#dang-ao. Footer giữ bố cục và đồng bộ liên kết dáng áo. Anchor chừa khoảng Header bằng scroll-margin-top.

Editor giữ bố cục/công cụ studio hiện tại, đổi nhãn chọn sản phẩm thành Dáng áo và liên kết quay lại khu vực này. Có ba lựa chọn, mục chưa sẵn sàng disabled; bản lưu cũ có thêm lựa chọn chỉ xem nếu áo không thuộc ba dáng. Dòng chú thích giải thích đổi dáng mở bản mới và giữ bản lưu. Cảnh báo xác nhận thay đổi chưa lưu trước khi điều hướng, không xác nhận thành công giả. Không viết lại Canvas hoặc sửa diện mạo các panel.


## Chi tiết quản trị áo nền bốn tab — 06/12/2026

Trang sản phẩm giữ layout quản trị, thêm ba thẻ áo nền theo dữ liệu thật (kể cả ngừng bán), sau đó là bảng dữ liệu hiện có. Thiếu áo nền có nút bổ sung, trùng tên hoặc sai loại có cảnh báo. Không tự ẩn dữ liệu ngoài ba dáng; không dùng ảnh giả làm ảnh sản phẩm. Phong cách đen/trắng/xám sáng/xanh #7CFF4F, card12px, khoảng24px.

Chi tiết có tab Thông tin chung / Biến thể / Hình ảnh / Vùng thiết kế, nền trắng, tab đang chọn nền đen/chữ xanh. Có aria-selected/tabindex/tabpanel và điều hướng mũi tên/Home/End, responsive tab xuống dòng. Thông tin là lưới hai cột, sửa bằng modal tại chỗ; biến thể có bảng màu/cỡ/SKU/giá/tồn/trạng thái và hai thao tác thêm đơn/lô. Modal lô có chọn nhiều màu/cỡ, giá/tồn/tiền tố SKU, bảng SKU và kết quả từng dòng, chặn thay thông số sau xem trước trừ khi chọn lại rõ ràng. Ảnh/vùng dùng giao diện6.4 được hiển thị ngay trong tab, không lặp Header/Sidebar/bộ chọn sản phẩm. Giữ trang cũ để tương thích liên kết.


## Studio chọn màu và số lượng theo size — 07/12/2026

Giữ Canvas và bố cục/panel TDO, không có trang chọn biến thể mới. Panel trái có lưới ba cột ô màu với swatch từ ma_hex hợp lệ, tên màu, title và aria-pressed; đang chọn viền/chữ xanh #7CFF4F, focus rõ. Mã trống/sai có dấu hỏi và giải thích. Chỉ dựng các màu có biến thể mở bán; màu hết tồn vẫn có thể xem, các size hết hàng ghi tồn0.

Có select “Cỡ dùng để xem trước” ngay trong studio, không phải bước đặt hàng trung gian. Panel giá bên phải có hàng size, input số lượng riêng, giá biến thể/tồn thực tế/thành tiền, tổng số áo và tổng tiền. Input0 là không chọn; invalid có viền đỏ/thông báo, tổng thiếu dữ liệu là dấu —. Giá áo/đơn giá ở đầu panel ghi rõ là cỡ xem trước để không nhầm với tổng nhiều size.

Cả bốn thumbnail thay đúng màu; thiếu ảnh được ghi rõ, giữ nền Canvas trống có lý do và giữ danh sách lớp. Ảnh từ cỡ khác cùng màu có nhãn tham chiếu; không thay bằng ảnh chung chưa xác định màu. Mất ảnh/khung không làm mất nháp hoặc tự co nội dung. Có phản hồi tiến độ từng size khi thêm giỏ, khóa nút/đầu vào lúc gửi; kết quả một phần và chưa rõ có thông báo riêng, liên kết giỏ và tiếp tục thiết kế. Không có thông báo hoàn tất cả nhóm khi một size lỗi.


## Studio chọn sản phẩm cụ thể và chỉnh chữ — 07/12/2026

Thay luồng một sản phẩm cho một dáng: giữ hình/style ba card “Bắt đầu từ dáng áo”, card trở thành nút chọn có aria-pressed, tiếp theo là danh sách sản phẩm thuộc dáng với ảnh/giá thực tế và CTA Thiết kế ngay. Header tiếp tục dẫn #dang-ao; các section còn lại giữ nguyên. Danh sách có loading/lỗi/rỗng, chặn kết quả cũ khi chọn dáng nhanh.

Studio giữ ba cột và Canvas Fabric hiện có. Trái: Chọn sản phẩm gồm 1.Dáng áo và 2.Sản phẩm cụ thể, vùng in, tải ảnh/Ảnh của tôi, thêm văn bản, Art, lớp và liên kết bản thiết kế của tôi. Phải: swatch màu có nhãn/viền đang chọn, cỡ xem trước, thuộc tính đối tượng và bảng lượng/giá từng size. Hàng có lượng>0 nhấn tên xanh; hàng đang nhập có nền/viền xanh, input lỗi giữ viền đỏ. Chuyển mặt giữ màu.

Panel chữ chỉ hiện khi chọn chữ, có textarea/font/cỡ/màu, checkbox Đậm/Nghiêng/Gạch chân và select căn lề; góc xoay ở nhóm hình học chung. Chú thích áp dụng toàn đối tượng và lưu kiểu qua JSON hiện có. Thay đổi vượt vùng bị từ chối và giữ dữ liệu hợp lệ trước đó. Art là details gồm bốn họa tiết tự dựng, có tên/preview/nút bị khóa khi chưa sẵn sàng. Tên & Số, QR ghi chưa hỗ trợ. Nút mắt mở dialog xem trước mặt hiện tại, có nút đóng/Esc, không vẽ đường vùng hoặc tay nắm; đây là ảnh màn hình theo mức zoom hiện tại. Giữ đen/trắng/#7CFF4F, responsive và các nút Undo/Redo/zoom/lưu/giỏ đang có.


## Lưới sản phẩm cố định — 07/12/2026

Danh sách sản phẩm dùng chung luoi-san-pham: bốn cột desktop>1024px, ba cột tablet601–1024px, hai cột mobile<=600px, gap20px. Ít sản phẩm không giãn card, điền từ trái sang phải. Khung ảnh4:5, object-fit:contain/căn giữa, không phóng ảnh sản phẩm khi hover; tên/chất liệu/giá xuống dòng gọn và CTA cuối card. Quy tắc không áp vào lưới ba dáng áo, Canvas hoặc bảng quản trị.


## Nhãn ảnh chung và thiếu biến thể trong Studio — 07/12/2026

Canvas/thumbnail được xem ảnh chung đúng4góc cùng vùng in ngay cả chưa có biến thể. Thumbnail ghi “Ảnh chung”, dòng kích thước/cảnh báo ghi “chưa xác định màu · chỉ xem trước”; không mô tả ảnh chung là ảnh đúng màu đang chọn. Công cụ đối tượng khóa trên góc chỉ có ảnh chung, không làm mất nháp; đổi về góc/ảnh đúng màu thì theo quyền chỉnh hiện có. Không có biến thể thì bảng màu/size và thông tin áo hướng dẫn quản trị tạo tại Sản phẩm → Biến thể, không để trống mơ hồ hoặc vẽ màu/size giả. Mã URL hợp lệ được ưu tiên, nếu không chọn biến thể hợp lệ đầu tiên; ảnh size khác cùng màu ghi rõ dùng chung. Giữ bố cục/style TDO và điều khiển góc/zoom/xem trước.


## Studio công cụ theo ngữ cảnh — 07/12/2026

Theo yêu cầu thiết kế lại, thay bố cục hai panel tối chứa toàn bộ form bằng header đen, rail công cụ trắng, sân khấu xám rất nhẹ và panel đặt áo trắng. Giữ TDO/#7CFF4F/BeVietnamPro/Lucide, bo8–10px, nút gọn, không hiệu ứng/hero/GSAP/Lenis. Tham khảo cách chia nhóm chức năng tại https://printstyle.com.vn/tu-thiet-ke/?product_id=170, không lấy logo, CSS/JS hoặc tài nguyên thiết kế của PrintStyle.

Rail trái có icon+tên: thông tin, bảng kích thước, chọn sản phẩm, thêm văn bản, Art, tải ảnh, tên&số, thiết kế của tôi, QR, lớp. Mỗi chức năng đọc/chọn mở một panel tại chỗ, chỉ một panel công cụ hiển thị; đóng bằng X/Escape và trả focus. Thêm chữ tạo đối tượng rồi mở thuộc tính theo cách đang có. Tên&số/QR disabled kèm “Chưa hỗ trợ”, không giả lập thành công. Chọn sản phẩm gồm dáng rồi danh sách tên sản phẩm thật; giữ cảnh báo đổi nháp. Thông tin/mô tả/số đo lấy API, thiếu số đo hiện—, không tự dựng bảng size.

Toolbar trên Canvas: Undo/Redo/Lưu/Xem trước/Chọn tất cả/zoom/vừa khung, có tooltip, nhãn và disabled. Thanh cạnh áo: căn giữa ngang/dọc, dịch1px, lên/xuống lớp, xoay15°/về0°, nhân bản/xóa và mở thuộc tính. Nút chỉ bật khi được phép chỉnh và có đối tượng phù hợp. Chọn tất cả áp dụng lớp khách của mặt đang xem, hỗ trợ xóa nhóm; nhóm khóa kéo/resize/xoay, chọn một lớp để chỉnh thuộc tính theo vùng. Nền áo và vùng in không nằm trong tập chọn.

Thuộc tính mở theo đối tượng, không chiếm panel đặt hàng. Văn bản ưu tiên nội dung/font/cỡ/màu/kiểu/căn lề, kế tiếp hình học; ảnh chỉ có hình học và khóa tỷ lệ. Panel có chiều cao giới hạn và cuộn riêng khi cần. Bốn nút Trước/Sau/Trái/Phải ngay dưới sân khấu, đúng góc canonical ở dữ liệu. Preview tiếp tục ẩn viền vùng/selection, không biến ảnh áo hoặc viền thành thành phần.

Panel phải chỉ tên áo, màu, size-lượng/tồn, vùng in và giá/giỏ. Không hiển thị chọn cỡ xem trước riêng: giữ select nội bộ để khôi phục MaBienThe, người dùng nhập lượng mỗi size trực tiếp. Giá áo có thể hiện khoảng giá giữa các size của màu đang chọn; tổng vẫn tính từng dòng theo GiaBan/GiaIn, không dùng giá đầu tiên cho mọi size. Phí vùng/chi tiết tọa độ nằm trong details. Nút thêm giỏ ở cuối nhóm tổng, giữ trạng thái gửi/thiếu dữ liệu.

Desktop rail100–108px/panel phải300–320px, sân khấu giới hạn960px; tablet panel đặt áo xuống dưới; mobile rail và thao tác đối tượng cuộn ngang, thuộc tính/panel công cụ vừa viewport. Đã review bố cục tĩnh bằng ảnh375/768/1280/1920px và panel thuộc tính, không thấy tràn ngang toàn trang; cuộn thanh công cụ là chủ ý. Ảnh trước/sau giữ trong .tmp/studio-review-a4280732a7ba4a69a922cc4e1b91ec7a/. Đây là HTML/CSS/icon với module ứng dụng không chạy, không xác nhận tương tác/auth/API/Canvas sản xuất đã kiểm thử.


## Khóa công cụ theo quyền thiết kế, không theo đặt áo — 07/12/2026

Ảnh chung có thể dùng thiết kế nháp khi có vùng in, nhãn ngắn “Ảnh chung · chưa xác nhận màu”. Không khóa toolbar/thuộc tính/UndoRedo do chưa có biến thể hoặc lượng. Chỉ nút đặt áo yêu cầu màu/size/lượng/tồn hợp lệ. Số lượng mặc định0 để không tự chọn áo đặt. Thông báo vùng màu rút gọn, đoạn thông báo chiếm toàn hàng lưới màu/size, word-break:normal để không xuống từng ký tự. Nội dung hướng dẫn quản trị/metadata dài không đặt thường trực trước khách hàng.

Thanh thao tác cạnh áo thu thành2cột×30px, gap3px, không dùng overflow-y:auto; đủ chỗ cho các nút trên Canvas thấp. Chừa khoảng cho toolbar và panel thuộc tính. Mobile giữ hàng cuộn ngang/touch44px, không cuộn dọc thừa. Bố cục và các công cụ của nhiệm vụ trước được giữ.


## Cảnh báo mềm vùng in trong Studio — 07/12/2026

Thay quy tắc cũ “Thay đổi vượt vùng bị từ chối” ở mục Studio chọn sản phẩm cụ thể và chỉnh chữ bằng thao tác tự do cho từng đối tượng. Không bật trả vị trí, ép kích thước hoặc cắt ảnh theo khung in khi kéo/resize/xoay/chỉnh thuộc tính. Khung vùng in xanh vẫn giữ cấu hình Admin.

Đối tượng vượt vùng có viền đỏ #EF4444 theo góc xoay/zoom, kể cả khi không chọn; khi hợp lệ thì viền cảnh báo biến mất. Tay nắm đối tượng lỗi chuyển đỏ, thuộc tính và lớp có dòng Vượt vùng in để không chỉ dựa vào màu. Không hiện toast liên tục theo từng nhịp kéo. Xem trước ẩn cả khung vùng và viền cảnh báo, sau đóng thì phục hồi trạng thái chỉnh sửa.

Lưu/thêm giỏ bị từ chối khi bất kỳ mặt nào có đối tượng vượt vùng: Studio tự chuyển đúng mặt, chọn đúng đối tượng và thông báo rõ vùng/lớp cần chỉnh. Không tự co, cắt hoặc di chuyển đối tượng để vượt qua kiểm tra. Không thay bố cục Studio hoặc thiết kế lại toolbar.


## Studio mô phỏng màu áo trắng — 07/12/2026

Giữ bố cục/style Studio. Ảnh riêng đúng màu được ưu tiên; nếu thiếu, ảnh trắng tách nền có thể đổi màu theo HEX thực từ danh mục. Canvas/bốn thumbnail/preview dùng cùng ảnh, ghi Màu mô phỏng và lưu ý màu vải thực có thể khác. Ảnh chưa tách nền/không đủ trắng/thiếu HEX hiện nhãn Chưa đổi màu, ảnh gốc và lý do, không giả là màu đang đặt. Nháp vẫn được chỉnh/lưu; giỏ chỉ mở khi các mặt đang dùng đủ điều kiện. Bản cũ thiếu metadata màu giữ cách xem cũ; không tự tô dữ liệu lịch sử. Thay giới hạn không tô ảnh chung ở các mục trước bằng quy tắc đầu vào này.


## Ẩn phần vượt vùng bằng clipPath — 07/12/2026

Trong Studio, phần chữ/ảnh/Art ra ngoài vùng in của chính đối tượng được ẩn, không tràn lên phần áo khác. Vẫn kéo/resize/xoay tự do, không ép về vị trí cũ. Khung cắt đứng yên theo vùng Admin khi zoom hoặc đổi màu/mặt. Ảnh gốc và nội dung đầy đủ vẫn còn; đối tượng ẩn hoàn toàn có thể chọn từ danh sách lớp để đưa về vùng.

Khung chọn/viền đỏ và dòng cảnh báo giữ vai trò chỉ dẫn chỉnh sửa. Khi vượt vùng, thuộc tính báo phần ngoài đang ẩn và chưa thể lưu/thêm giỏ vì nghiệp vụ chưa hỗ trợ in một phần. Preview ẩn khung vùng/cảnh báo như trước nhưng vẫn áp dụng clipping nội dung. Không thay bố cục hoặc thêm công cụ mới.


## Cho in phần giao, giữ crop khi mở lại — 08/12/2026

Thay cảnh báo trước “phần ngoài chỉ ẩn, chưa được lưu/in”: phần đối tượng có giao diện tích với vùng được lưu/in, phần ngoài bị clip. Đỏ/lỗi chỉ khi nằm hoàn toàn ngoài hoặc chỉ chạm cạnh/điểm. Panel báo phần ngoài được cắt khi in, không ép đối tượng về vùng. Giữ bố cục và các công cụ đang có.

Bản lưu mới mở đúng clip đã lưu. Nếu Admin đổi vùng của bản chưa đặt, trạng thái cần lưu và có xác nhận trước cập nhật crop; nội dung/toạ độ/kích thước/góc giữ nguyên. Bản đã đặt giữ vùng snapshot. Preview và bố cục in khách/nhân viên cùng clipping; với quy tắc mới dùng bố cục snapshot thay ảnh preview mẫu có thể lỗi thời. Dữ liệu lịch sử không bị đổi tự động.

## Thu gọn mục chọn dáng trên trang chủ — 08/12/2026

Ẩn toàn bộ section “Chọn sản phẩm để thiết kế” bằng hidden ngay trong HTML; chỉ hiện sau khi bấm một trong ba dáng áo. Không dành khoảng trống cho section ẩn. Bỏ khung cảnh báo chung/nút Thử lại và dòng CTA/ghi chú dưới từng dáng. Ba card giữ ảnh, tên, mũi tên và trạng thái đang chọn, cùng độ rộng và ảnh thẳng hàng.

Dáng chưa có sản phẩm chỉ hiện một câu ngắn khi khách chọn. Lỗi tải dữ liệu được báo riêng trong danh sách đã mở. Giữ lưới sản phẩm chung 4 cột desktop, 3 tablet, 2 mobile và gap20px; ít sản phẩm không giãn card. Header/Hero cuộn mượt đến #dang-ao (tôn trọng giảm chuyển động); CTA sản phẩm tiếp tục mở Studio đúng MaSanPham. Các section khác giữ nguyên.

## Khoảng cách cuối mục dáng áo — 08/12/2026

Section #dang-ao có padding-bottom96px desktop và48px mobile<=600px. Danh sách sản phẩm khi mở có cùng khoảng đệm cuối trước Footer; bỏ padding-top riêng của danh sách để không cộng dồn với khoảng đệm dáng áo. Giữ nguyên độ rộng card/khung ảnh và ba cột desktop. Dưới tên có mô tả ngắn theo yêu cầu: cổ tròn “Đơn giản, thoải mái mỗi ngày.”; Polo “Thanh lịch và chuyên nghiệp.”; Oversize “Phóng khoáng, đậm cá tính.”. Tên và icon căn theo dòng đầu, mô tả cùng lề trái. Thay quyết định bỏ toàn bộ chữ phụ trước đó bằng ba mô tả giới thiệu này; không khôi phục thông báo kỹ thuật hoặc nút dư.

## Chọn vùng trực tiếp trên Canvas — 08/12/2026

Khung vùng đang chọn có nét liền đậm và nền xanh nhạt, các khung còn lại nét đứt xám nhẹ; độ dày nét giữ theo màn hình khi zoom. Bấm khung ở phần không bị đối tượng che hoặc chọn danh sách Vùng in để đổi vùng. Đang chọn lớp thì thao tác chọn vùng đổi vùng của lớp đó; bỏ chọn lớp trước nếu chỉ muốn đổi vùng cho lần thêm mới. Dropdown và khung sáng đồng bộ khi chọn lớp/đổi vùng; đổi màu hoặc vẽ lại giữ vùng đang chọn nếu vẫn thuộc mặt hiện tại.

Khi kéo qua phần chồng lấp, giữ vùng hiện tại và hiện hướng dẫn ngắn tại thuộc tính. Không ép vị trí hoặc co đối tượng; clipPath đổi ngay theo vùng đích khi chuyển hợp lệ/rõ ràng. Preview vẫn ẩn tất cả khung chỉ dẫn và giữ clipping nội dung.

## Upload ảnh có tùy chọn xóa nền — 08/12/2026

Dùng cùng checkbox Tự động xóa nền trong hàng đợi ảnh ở form thêm/sửa sản phẩm và trang quản lý ảnh/vùng. Có trạng thái Đang tải và xử lý nền ảnh; gửi khóa như trước, hiển thị tệp kết quả Backend thay ảnh cục bộ khi nhận thành công. Ảnh đại diện không bắt buộc tách nền. Hướng dẫn quản trị dùng bộ bốn ảnh trắng chung và kiểm tra mép áo sau xử lý; bỏ lời hướng dẫn cũ bắt gắn ảnh chung vào từng màu. Không đổi bố cục Studio hoặc công cụ thiết kế.


## Modal Xem trước bốn mặt áo — 08/12/2026

Thay preview một mặt bằng Mặt trước/Mặt sau/Tay trái/Tay phải cùng một modal:2ảnh/hàng,2hàng; điện thoại<=600px một ảnh/hàng. Modal tối đa1200px và90vh, header tiêu đề/màu đang chọn/nút Đóng luôn hiển thị, chỉ nội dung cuộn dọc; trang nền khóa cuộn. Giữ màu TDO, nền ảnh xám rất nhẹ, bo8–12px. Không giới hạn chiều cao từng ảnh để ép cả bốn mặt vào viewport.

Bản xem gồm thay đổi chưa lưu, chỉ phần thực tế trong clipPath, không có viền vùng/khung chọn/công cụ. Mặt chưa thiết kế là áo trơn. Thiếu ảnh hoặc chưa đổi màu có thông báo theo mặt. Bấm ảnh để xem ở pixel gốc (cuộn khi ảnh lớn); nút Về4mặt trả lại lưới/vị trí cuộn. Escape từ phóng to về lưới, từ lưới đóng modal. Không đổi mặt đang chỉnh sửa hoặc Undo/Redo khi xem. Chưa kiểm chứng bố cục/tương tác trực tiếp trong trình duyệt ở lượt này.
