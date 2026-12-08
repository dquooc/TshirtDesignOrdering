# Lộ trình ôn trực tiếp source code TDO

Ngày đối chiếu: **09/12/2026** — Asia/Saigon.

## 1. Phương pháp mới

Mục tiêu: khi giảng viên mở một file hoặc chỉ vào một hàm, người học giải thích được đoạn code thực sự làm gì. Ưu tiên đọc code từ đầu tới cuối, không mở đầu bằng bài lý thuyết tổng quan dài.

Mỗi file source được phân tích thành một Markdown riêng. Hiện chỉ tạo **00_LO_TRINH.md** và **01_MAIN.md**. Các tên file tiếp theo trong bảng là kế hoạch; chưa tạo file rỗng hoặc phân tích trước khi người học yêu cầu.

Tài liệu cũ trong docs/ON_TAP được giữ nguyên làm tham khảo, không ghi đè hoặc xóa. Thứ tự hiện hành là lộ trình này. Trong hôm nay dừng ở app/main.py.

## 2. Cách đọc từng file

1. Nhiệm vụ, đường dẫn source và số dòng đã đối chiếu.
2. Các file liên quan và chiều gọi/import; không đánh đồng import với chạy một API.
3. Từng thư viện import, tên được import và bí danh `as` nếu có.
4. Biến, hằng số, đối tượng, decorator và câu lệnh cấp module.
5. Từng hàm theo đúng thứ tự source, gồm cả hàm phụ, hàm lồng và hàm bất đồng bộ.
6. Tham số: nguồn dữ liệu, ý nghĩa, kiểu, mặc định, bắt buộc/tùy chọn.
7. Trích nguyên từng đoạn code nhỏ; giải thích từng dòng/nhóm lệnh, cả cú pháp Python/FastAPI/SQLAlchemy.
8. Giá trị trả về và tác động phụ: ghi database/tệp, đổi trạng thái hoặc tạo response.
9. Hàm gọi ai, ai gọi hàm; nếu framework tự gọi thì giải thích cơ chế đăng ký.
10. Từng bảng database liên quan; ghi rõ khi không truy cập bảng, không gán bảng chỉ vì có import gián tiếp.
11. Vì sao cần đoạn code và hệ quả cụ thể nếu xóa/sửa sai.
12. Câu hỏi giảng viên và trả lời mẫu ngắn sau mỗi hàm quan trọng; cuối file có vấn đáp tự trả lời.
13. Sơ đồ Mermaid và ví dụ khi giúp lần theo code. Ví dụ dữ liệu chỉ minh họa phải được ghi rõ, không nhận là kết quả đã gọi API thật.

Đoạn lặp lại được giải thích kỹ lần đầu và dẫn chiếu ở các lần sau. Mỗi hàm vẫn phải có trách nhiệm/đầu vào/đầu ra riêng, không bỏ qua vì “giống hàm trước”.

## 3. Khi gặp API

Phải nêu tên hàm, file/dòng, phương thức HTTP, endpoint, decorator, request/response, Schema, từng Depends và quyền thực tế; giải thích truy vấn SQLAlchemy, if/for/try/except, commit/rollback/refresh nếu có, mã HTTP, điều kiện lỗi và toàn bộ đường gọi.

Nếu file không có endpoint hoặc transaction thì ghi rõ “không có trong file này”; không gán GET/POST hoặc commit cho hàm xử lý nội bộ. Model/Schema liên quan được dẫn đường dẫn khi xuất hiện, bài phân tích nguyên file của chúng nằm ở phần bổ sung bên dưới.

## 4. Thứ tự đã đối chiếu với source

Giữ sáu file mở đầu theo yêu cầu. Các API danh mục/sản phẩm và luồng thiết kế → giỏ → giá → đơn → tồn → quản trị giữ thứ tự ưu tiên. Các Services hỗ trợ thiết kế/ảnh/vùng, API chẩn đoán, Models/Schemas và các file khởi tạo gói được bổ sung để không sót Backend. Khi một file phụ xuất hiện trước bài riêng, chỉ dẫn chiếu đúng phần cần để hiểu file đang học.

| STT | Source thực tế | Tài liệu dự kiến | Phạm vi | Trạng thái |
| --- | --- | --- | --- | --- |
| 01 | `app/main.py` | [01_MAIN.md](01_MAIN.md) | Điểm khởi động ứng dụng, import/router và xử lý lỗi dữ liệu | Đã xuất |
| 02 | `app/db/database.py` | `02_DATABASE.md` | Kết nối, Engine, Session, Base và hàm cung cấp phiên | Chờ yêu cầu |
| 03 | `app/api/loai_ao.py` | `03_API_LOAI_AO.md` | CRUD cơ bản, trạng thái và danh sách công khai/quản trị | Chờ yêu cầu |
| 04 | `app/core/security.py` | `04_SECURITY.md` | Băm/kiểm mật khẩu, tạo/đọc JWT, cấu hình từ biến môi trường | Chờ yêu cầu |
| 05 | `app/core/phan_quyen.py` | `05_PHAN_QUYEN.md` | Depends lồng nhau và kiểm vai trò hiện tại | Chờ yêu cầu |
| 06 | `app/api/auth.py` | `06_API_AUTH.md` | Đăng ký/đăng nhập, người dùng hiện tại và response an toàn | Chờ yêu cầu |
| 07 | `app/api/mau_sac.py` | `07_API_MAU_SAC.md` | Danh mục màu, kiểm tra dữ liệu và trạng thái | Chờ yêu cầu |
| 08 | `app/api/kich_thuoc.py` | `08_API_KICH_THUOC.md` | Danh mục kích thước và trạng thái | Chờ yêu cầu |
| 09 | `app/api/san_pham.py` | `09_API_SAN_PHAM.md` | Sản phẩm, dữ liệu liên quan và đọc riêng cho quản trị | Chờ yêu cầu |
| 10 | `app/api/bien_the_san_pham.py` | `10_API_BIEN_THE.md` | Màu/size/SKU/giá/tồn và điều kiện biến thể | Chờ yêu cầu |
| 11 | `app/api/hinh_anh_san_pham.py` | `11_API_HINH_ANH_SAN_PHAM.md` | Upload, liên kết ảnh, đại diện và thao tác quản trị | Chờ yêu cầu |
| 12 | `app/api/vung_thiet_ke.py` | `12_API_VUNG_THIET_KE.md` | Tọa độ/kích thước/vị trí và giá in | Chờ yêu cầu |
| 13 | `app/api/thiet_ke.py` | `13_API_THIET_KE.md` | Bản/chi tiết, sở hữu, lưu/copy/xóa và khóa bản đã đặt | Chờ yêu cầu |
| 14 | `app/api/anh_tai_len.py` | `14_API_ANH_TAI_LEN.md` | Ảnh riêng của khách, upload/đọc/xóa và tham chiếu | Chờ yêu cầu |
| 15 | `app/api/gio_hang.py` | `15_API_GIO_HANG.md` | Router giỏ, Schema và dependency | Chờ yêu cầu |
| 16 | `app/services/gio_hang.py` | `16_SERVICES_GIO_HANG.md` | Từng bước thêm/sửa/xóa/đọc giỏ và transaction | Chờ yêu cầu |
| 17 | `app/services/tinh_gia.py` | `17_SERVICES_TINH_GIA.md` | Giá chính thức, Decimal và phí theo vùng | Chờ yêu cầu |
| 18 | `app/api/don_hang.py` | `18_API_DON_HANG.md` | Endpoint khách/nhân viên và gọi Services | Chờ yêu cầu |
| 19 | `app/services/don_hang.py` | `19_SERVICES_DON_HANG.md` | Đặt đơn, đọc đơn, chuyển trạng thái và yêu cầu hủy | Chờ yêu cầu |
| 20 | `app/services/ton_kho.py` | `20_SERVICES_TON_KHO.md` | Khóa biến thể, trừ và hoàn tồn | Chờ yêu cầu |
| 21 | `app/api/admin.py` | `21_API_ADMIN.md` | Quản lý khách/nhân viên và kiểm quyền | Chờ yêu cầu |
| 22 | `app/api/thong_ke.py` | `22_API_THONG_KE.md` | Bộ lọc, truy vấn tổng hợp và giới hạn chỉ số | Chờ yêu cầu |
| 23 | `app/services/thiet_ke.py` | `23_SERVICES_THIET_KE.md` | Khóa, sao chép, xóa và ánh xạ góc nhìn | Chờ yêu cầu |
| 24 | `app/services/san_xuat.py` | `24_SERVICES_SAN_XUAT.md` | Bảo toàn ảnh/nội dung/vùng và đọc dữ liệu sản xuất | Chờ yêu cầu |
| 25 | `app/services/vung_in.py` | `25_SERVICES_VUNG_IN.md` | Kiểm tra hình học phần giao theo vùng | Chờ yêu cầu |
| 26 | `app/services/tep_anh.py` | `26_SERVICES_TEP_ANH.md` | Kiểm tra nội dung/định dạng/dung lượng và xử lý tệp ảnh | Chờ yêu cầu |
| 27 | `app/services/xoa_nen_anh.py` | `27_SERVICES_XOA_NEN_ANH.md` | Sao lưu, kiểm alpha và tách nền giữ hình học | Chờ yêu cầu |
| 28 | `app/api/health.py` | `28_API_HEALTH.md` | Kiểm tra kết nối database và xử lý lỗi | Chờ yêu cầu |
| 29 | `app/api/kiem_tra_model.py` | `29_API_KIEM_TRA_MODEL.md` | Endpoint chẩn đoán đang đăng ký và phạm vi truy cập | Chờ yêu cầu |
| 30 | `app/models/don_hang.py` | `30_MODELS_DON_HANG.md` | Từng lớp, cột, khóa, quan hệ và ràng buộc trong file | Chờ yêu cầu |
| 31 | `app/models/gio_hang.py` | `31_MODELS_GIO_HANG.md` | Từng lớp, cột, khóa, quan hệ và ràng buộc trong file | Chờ yêu cầu |
| 32 | `app/models/he_thong.py` | `32_MODELS_HE_THONG.md` | Từng lớp, cột, khóa, quan hệ và ràng buộc trong file | Chờ yêu cầu |
| 33 | `app/models/nguoi_dung.py` | `33_MODELS_NGUOI_DUNG.md` | Từng lớp, cột, khóa, quan hệ và ràng buộc trong file | Chờ yêu cầu |
| 34 | `app/models/san_pham.py` | `34_MODELS_SAN_PHAM.md` | Từng lớp, cột, khóa, quan hệ và ràng buộc trong file | Chờ yêu cầu |
| 35 | `app/models/thiet_ke.py` | `35_MODELS_THIET_KE.md` | Từng lớp, cột, khóa, quan hệ và ràng buộc trong file | Chờ yêu cầu |
| 36 | `app/schemas/anh_tai_len.py` | `36_SCHEMAS_ANH_TAI_LEN.md` | Từng Schema, trường, kiểu, validator và nơi sử dụng | Chờ yêu cầu |
| 37 | `app/schemas/bien_the_san_pham.py` | `37_SCHEMAS_BIEN_THE_SAN_PHAM.md` | Từng Schema, trường, kiểu, validator và nơi sử dụng | Chờ yêu cầu |
| 38 | `app/schemas/don_hang.py` | `38_SCHEMAS_DON_HANG.md` | Từng Schema, trường, kiểu, validator và nơi sử dụng | Chờ yêu cầu |
| 39 | `app/schemas/gio_hang.py` | `39_SCHEMAS_GIO_HANG.md` | Từng Schema, trường, kiểu, validator và nơi sử dụng | Chờ yêu cầu |
| 40 | `app/schemas/hinh_anh_san_pham.py` | `40_SCHEMAS_HINH_ANH_SAN_PHAM.md` | Từng Schema, trường, kiểu, validator và nơi sử dụng | Chờ yêu cầu |
| 41 | `app/schemas/kich_thuoc.py` | `41_SCHEMAS_KICH_THUOC.md` | Từng Schema, trường, kiểu, validator và nơi sử dụng | Chờ yêu cầu |
| 42 | `app/schemas/loai_ao.py` | `42_SCHEMAS_LOAI_AO.md` | Từng Schema, trường, kiểu, validator và nơi sử dụng | Chờ yêu cầu |
| 43 | `app/schemas/mau_sac.py` | `43_SCHEMAS_MAU_SAC.md` | Từng Schema, trường, kiểu, validator và nơi sử dụng | Chờ yêu cầu |
| 44 | `app/schemas/nguoi_dung.py` | `44_SCHEMAS_NGUOI_DUNG.md` | Từng Schema, trường, kiểu, validator và nơi sử dụng | Chờ yêu cầu |
| 45 | `app/schemas/san_pham.py` | `45_SCHEMAS_SAN_PHAM.md` | Từng Schema, trường, kiểu, validator và nơi sử dụng | Chờ yêu cầu |
| 46 | `app/schemas/san_xuat.py` | `46_SCHEMAS_SAN_XUAT.md` | Từng Schema, trường, kiểu, validator và nơi sử dụng | Chờ yêu cầu |
| 47 | `app/schemas/thiet_ke.py` | `47_SCHEMAS_THIET_KE.md` | Từng Schema, trường, kiểu, validator và nơi sử dụng | Chờ yêu cầu |
| 48 | `app/schemas/thong_ke.py` | `48_SCHEMAS_THONG_KE.md` | Từng Schema, trường, kiểu, validator và nơi sử dụng | Chờ yêu cầu |
| 49 | `app/schemas/tinh_gia.py` | `49_SCHEMAS_TINH_GIA.md` | Từng Schema, trường, kiểu, validator và nơi sử dụng | Chờ yêu cầu |
| 50 | `app/schemas/vung_thiet_ke.py` | `50_SCHEMAS_VUNG_THIET_KE.md` | Từng Schema, trường, kiểu, validator và nơi sử dụng | Chờ yêu cầu |
| 51 | `app/__init__.py` | `51_KHOI_TAO_APP.md` | Vai trò gói Python; import/export hoặc xác nhận file không có nghiệp vụ | Chờ yêu cầu |
| 52 | `app/api/__init__.py` | `52_KHOI_TAO_APP_API.md` | Vai trò gói Python; import/export hoặc xác nhận file không có nghiệp vụ | Chờ yêu cầu |
| 53 | `app/core/__init__.py` | `53_KHOI_TAO_APP_CORE.md` | Vai trò gói Python; import/export hoặc xác nhận file không có nghiệp vụ | Chờ yêu cầu |
| 54 | `app/db/__init__.py` | `54_KHOI_TAO_APP_DB.md` | Vai trò gói Python; import/export hoặc xác nhận file không có nghiệp vụ | Chờ yêu cầu |
| 55 | `app/models/__init__.py` | `55_KHOI_TAO_APP_MODELS.md` | Vai trò gói Python; import/export hoặc xác nhận file không có nghiệp vụ | Chờ yêu cầu |
| 56 | `app/schemas/__init__.py` | `56_KHOI_TAO_APP_SCHEMAS.md` | Vai trò gói Python; import/export hoặc xác nhận file không có nghiệp vụ | Chờ yêu cầu |
| 57 | `app/services/__init__.py` | `57_KHOI_TAO_APP_SERVICES.md` | Vai trò gói Python; import/export hoặc xác nhận file không có nghiệp vụ | Chờ yêu cầu |

Bảng đối chiếu gồm **57 file Python trong app**, không gồm Frontend, tests, venv hoặc script tạm. Chỉ liệt kê tên và phạm vi ở lộ trình không có nghĩa đã phân tích nội dung của tất cả các file đó. Nếu Backend phát sinh file mới thì bổ sung cuối lộ trình để không đổi tên các bài đã xuất.

Các file __init__.py dù ngắn/rỗng vẫn được liệt kê để giải thích việc tạo gói và tái xuất tên; không gán chức năng nghiệp vụ khi file không có. Models/Schemas không bị bỏ qua: mỗi file sẽ có một Markdown riêng.

## 5. Quy tắc trích source

- Code trong khối trích được lấy nguyên từ file hiện tại, kèm khoảng dòng. Không dùng code viết lại để thay đoạn thực tế.
- Có thể giải thích biểu thức ngắn bằng các bước tiếng Việt; không cần tạo hàm thay thế.
- Số dòng là mốc lúc xuất, có thể lệch nếu dự án phát triển tiếp. Lần học sau cần đối chiếu source lại.
- Không thực thi module để lấy nội dung vì import có thể nạp cấu hình hoặc gây tác động phụ; đọc văn bản là đủ cho lượt soạn tài liệu này.
- Không mở .env, không lưu bí mật, mật khẩu hoặc token thật trong tài liệu.
- Chỉ tạo/cập nhật tài liệu; không sửa source/database, không chạy test, không commit/push.
- Phân biệt phát hiện qua đọc code với kết quả đã được kiểm chứng khi chạy. Chỉ đọc source không xác nhận runtime.

## 6. Thực hành vấn đáp cho mỗi hàm

```mermaid
flowchart TD
    A[Chỉ vào tên hàm] --> B[Nêu nhiệm vụ trong một câu]
    B --> C[Giải thích từng tham số và nguồn dữ liệu]
    C --> D[Theo dõi từng nhánh và lời gọi]
    D --> E[Xác định bảng hoặc tệp bị tác động]
    E --> F[Nêu giá trị trả về và lỗi]
    F --> G[Giải thích lý do và hệ quả nếu bỏ kiểm tra]
    G --> H[Trả lời câu hỏi ngắn rồi tự diễn giải lại]
```

Sau mỗi bài, người học trả lời câu hỏi để được góp ý. Không tự chuyển sang file tiếp theo. Bài đang học: [01_MAIN.md](01_MAIN.md). File tiếp theo khi được yêu cầu: app/db/database.py → 02_DATABASE.md.
