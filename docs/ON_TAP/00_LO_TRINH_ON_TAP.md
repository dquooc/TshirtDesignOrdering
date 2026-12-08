# Lộ trình ôn tập source code để bảo vệ đồ án TDO

Ngày xuất tài liệu: **09/12/2026**, múi giờ Asia/Saigon.

Đề tài: **Xây dựng website hỗ trợ thiết kế và đặt áo thun theo yêu cầu**.

## 1. Mục tiêu

Hiểu source code thực tế để tự giải thích kiến trúc, luồng dữ liệu, nghiệp vụ và trả lời câu hỏi khi bảo vệ. Nội dung dành cho sinh viên có kiến thức lập trình cơ bản, ưu tiên Backend, API và Server trước.

Không cần học thuộc toàn bộ code. Với mỗi phần, cần trả lời được: nằm ở file nào, ai gọi, nhận gì, xử lý gì, gọi tiếp ai, đọc/ghi bảng nào, trả gì và vì sao cần kiểm tra đó.

## 2. Nguyên tắc học

- Bám AGENTS.md, README.md, tài liệu nghiệp vụ và source thực tế. Khi tài liệu cũ mâu thuẫn với source thì chỉ rõ vị trí và khác biệt, không tự sửa source.
- Chỉ đọc và giải thích; không thay đổi source code hoặc database, không chạy test, không commit/push.
- Không mở hoặc đưa bí mật trong `.env`, mật khẩu, token thật hoặc chuỗi kết nối nhạy cảm vào bài học.
- Tên hàm, endpoint, tham số và chức năng phải có trong source; không suy đoán chức năng chưa triển khai.
- Dùng tiếng Việt đơn giản, giải thích thuật ngữ tiếng Anh khi giới thiệu.
- Ví dụ dữ liệu minh họa phải ghi rõ là giả định, không nhận là dữ liệu database thực tế.
- Phân biệt việc đọc source với việc đã chạy và kiểm chứng chương trình.
- Học lần lượt, chỉ chuyển bài và tạo file bài tiếp theo khi người học yêu cầu.

## 3. Các bài học và tên file

Hiện chỉ xuất lộ trình và Bài 1. Tên file các bài 2–13 bên dưới là kế hoạch, **chưa tạo file hoặc nội dung bài học**.

| Bài | File | Nội dung trọng tâm | Trạng thái |
| --- | --- | --- | --- |
| 00 | [00_LO_TRINH_ON_TAP.md](00_LO_TRINH_ON_TAP.md) | Cách học, nội dung và tiêu chuẩn trình bày | Đã tạo |
| 01 | [01_KIEN_TRUC_DU_AN.md](01_KIEN_TRUC_DU_AN.md) | Công nghệ, thư mục, các tầng và luồng Frontend → database | Đã xuất đầy đủ bài đã giải thích |
| 02 | `02_SERVER_FASTAPI.md` | Server, Client, Uvicorn, FastAPI, ASGI, main.py, router, Swagger, cổng và proxy/CORS thực tế | Chờ yêu cầu |
| 03 | `03_KET_NOI_DATABASE.md` | SQL Server, SQLAlchemy, pyodbc/ODBC, Engine, Session, Depends và transaction | Chờ yêu cầu |
| 04 | `04_MODELS_SCHEMAS.md` | ORM, Pydantic, Model/Schema, khóa chính/ngoại, relationship, kiểm tra đầu vào/đầu ra | Chờ yêu cầu |
| 05 | `05_API_HTTP.md` | API/REST, endpoint, phương thức HTTP, request/response, JSON, tham số và mã trạng thái | Chờ yêu cầu |
| 06 | `06_XAC_THUC_PHAN_QUYEN.md` | Đăng ký/đăng nhập, Argon2, JWT/Bearer, hết hạn và phân quyền ba vai trò | Chờ yêu cầu |
| 07 | `07_DANH_MUC_SAN_PHAM.md` | Loại áo, màu, size, sản phẩm, biến thể, ảnh, vùng in và trạng thái kinh doanh | Chờ yêu cầu |
| 08 | `08_THIET_KE_AO.md` | Lưu/mở/sao chép/xóa thiết kế, thành phần, upload/xóa nền, bốn mặt, vùng cắt và bảo toàn | Chờ yêu cầu |
| 09 | `09_GIO_HANG_TINH_GIA.md` | Giỏ hàng, số lượng, tồn kho, GiaBan/GiaIn, mỗi vùng một phí và Backend tính lại giá | Chờ yêu cầu |
| 10 | `10_DAT_HANG_TON_KHO.md` | Đặt từ giỏ, trừ tồn, giá lịch sử, dữ liệu sản xuất, commit/rollback và giỏ sau đặt | Chờ yêu cầu |
| 11 | `11_NGHIEP_VU_NHAN_VIEN.md` | Xác nhận/chuyển trạng thái, xem sản xuất, yêu cầu hủy và hoàn tồn hợp lệ | Chờ yêu cầu |
| 12 | `12_NGHIEP_VU_QUAN_TRI.md` | Tài khoản khách/nhân viên, khóa/mở, tồn kho, thống kê và giá trị đơn đã giao | Chờ yêu cầu |
| 13 | `13_CAU_HOI_BAO_VE.md` | Câu hỏi lý thuyết, nghiệp vụ, source, database, bảo mật, hạn chế và vấn đáp giả lập | Chờ yêu cầu |

## 4. Phạm vi từng bài

### Bài 1 — Tổng quan kiến trúc

Công nghệ và vai trò; cấu trúc `app/api`, `core`, `db`, `models`, `schemas`, `services`, `static`; cách các tầng phối hợp; một yêu cầu đi từ Frontend tới database; sự phù hợp của FastAPI và SQL Server. Dùng API đọc loại áo và điểm gọi Services giỏ hàng để minh họa, chưa phân tích toàn bộ giỏ hàng.

### Bài 2 — Server và FastAPI

Server và Client; Uvicorn và FastAPI khác nhau; ASGI; lệnh `uvicorn app.main:app --reload`; localhost/IP/cổng 8000 và 5173; Frontend gọi Backend; proxy; giải thích toàn bộ main.py; APIRouter/include_router; Swagger UI; CORS và cấu hình thực tế của dự án.

### Bài 3 — Kết nối database

Vai trò SQL Server/SQLAlchemy/pyodbc/ODBC Driver; cấu trúc kết nối với thông tin nhạy cảm được che; Engine/Session/SessionLocal; hàm cung cấp phiên database và Depends; đọc/lọc/thêm/xóa/commit/rollback/refresh; giao dịch và đóng phiên. Không mở `.env`.

### Bài 4 — Models và Schemas

Model/Schema/ORM/Pydantic; khác biệt SQLAlchemy Model và Pydantic Schema; khóa chính/khóa ngoại; relationship; kiểm tra dữ liệu; Schema yêu cầu và phản hồi; phân tích các Model/Schema quan trọng theo source.

### Bài 5 — API và HTTP

API/REST/endpoint; GET/POST/PUT/PATCH/DELETE và các phương thức thực tế được dùng; request/response/JSON; path/query/body/header; mã 200/201/400/401/403/404/409/422/500 và các mã bổ sung xuất hiện trong source; HTTPException và decorator router. Không gán một phương thức chưa có cho endpoint của dự án.

### Bài 6 — Xác thực và phân quyền

Code đăng ký, đăng nhập và lấy người dùng; hash Argon2; tạo/gửi/kiểm JWT và Bearer Token; token hết hạn; xác thực khác cấp quyền; ba vai trò; vì sao khách không tự cấp Admin hoặc nhân viên tự đăng ký; sơ đồ đăng nhập theo code thật.

### Bài 7 — Danh mục và sản phẩm

Các endpoint quản lý loại áo/màu/size/sản phẩm/biến thể/ảnh/vùng; phân biệt sản phẩm và biến thể; liên kết MaLoaiAo/MaSanPham/MaBienThe; ẩn/khôi phục và điều kiện xóa; tác động của dữ liệu danh mục lên Studio.

### Bài 8 — Thiết kế áo

Tạo/lưu/mở/copy/xóa; bản và chi tiết; ảnh tải lên, xử lý nền đang có; hình học gốc X/Y/rộng/cao/góc/lớp; bốn góc nhìn và sáu vùng; phần giao/clipPath; sở hữu; bản đã đặt và bảo toàn dữ liệu sản xuất.

### Bài 9 — Giỏ hàng và tính giá

Đọc/thêm/sửa/xóa giỏ; kiểm tra số lượng/tồn; giá áo theo biến thể và phí theo vùng dùng; mỗi vùng chỉ tính một lần; vì sao thêm giỏ chưa trừ tồn; vì sao Backend không tin giá Frontend; các hàm và bảng liên quan.

### Bài 10 — Đặt hàng và tồn kho

Đặt từ giỏ; tạo đơn/chi tiết; kiểm tra và trừ tồn; giá tại thời điểm đặt; bảo toàn thiết kế; cùng Session/transaction; rollback khi lỗi; xử lý giỏ sau thành công; đơn cũ hiển thị giá lưu sẵn thay vì giá hiện tại.

### Bài 11 — Nghiệp vụ nhân viên

Danh sách/chi tiết đơn; xác nhận và thứ tự trạng thái Backend; dữ liệu sản xuất; yêu cầu hủy, chấp nhận/từ chối; hoàn tồn hợp lệ một lần; kiểm tra quyền, lịch sử và transaction.

### Bài 12 — Nghiệp vụ quản trị

Khách hàng/nhân viên; tạo nhân viên, sửa, khóa/mở; tồn kho; thống kê và câu truy vấn tổng hợp; bộ lọc thời gian; top sản phẩm; phân biệt giá trị đơn đã giao với doanh thu thực thu.

### Bài 13 — Vấn đáp bảo vệ

Câu hỏi chỉ vào code, kiến trúc, database, bảo mật và nghiệp vụ; giải thích lựa chọn thiết kế; giới hạn còn lại; tình huống lỗi/đồng thời; tập trả lời ngắn gọn và diễn giải sâu khi giảng viên hỏi tiếp.

## 5. Cách trình bày mỗi bài

1. Kiến thức cơ bản và mục tiêu.
2. File cần mở trong VS Code, đường dẫn và số dòng.
3. Code thật, giải thích theo dòng hoặc nhóm lệnh.
4. Tên hàm, tham số, kiểu dữ liệu và giá trị trả về.
5. Ai gọi hàm, hàm gọi ai, bảng database nào được truy cập.
6. Sơ đồ Mermaid của luồng đang học.
7. Ví dụ đầu vào/đầu ra và trường hợp lỗi.
8. Vì sao có đoạn code đó, bỏ đi gây tác động gì.
9. Câu hỏi giảng viên và câu trả lời mẫu.
10. Năm câu vấn đáp để người học tự trả lời.

Khi phân tích đầy đủ một hàm API, cần ghi: tên hàm; file/dòng; phương thức HTTP; endpoint; quyền; đầu vào; các bước; bảng; đầu ra; lỗi; vị trí Frontend gọi. Các hàm chỉ được nhắc để giới thiệu kiến trúc sẽ được phân tích đầy đủ trong bài nghiệp vụ tương ứng.

## 6. Cách tự ôn

```mermaid
flowchart TD
    A[Đọc mục tiêu bài] --> B[Mở file và tìm đúng dòng]
    B --> C[Đọc code và phần giải thích]
    C --> D[Tự kể lại đầu vào - xử lý - đầu ra]
    D --> E[Theo dõi hàm gọi và bảng liên quan]
    E --> F[Trả lời 5 câu vấn đáp]
    F --> G[Nhận góp ý và ôn chỗ chưa rõ]
    G --> H{Chủ động yêu cầu bài tiếp theo?}
    H -- Chưa --> C
    H -- Có --> I[Tạo tài liệu và học bài tiếp theo]
```

Không cần chạy API ghi dữ liệu để học luồng xử lý. Có thể theo dõi bằng source, sơ đồ và ví dụ được đánh dấu rõ.

## 7. Lưu ý khi đọc bản xuất

- Bài 1 giữ đầy đủ nội dung đã giải thích trong hội thoại; phần lời dẫn/lời kết được giữ như bản ghi buổi học.
- Số dòng và đường dẫn source là mốc đã đối chiếu khi giảng Bài 1, có thể thay đổi sau các lần phát triển source.
- Các liên kết source trong Bài 1 giữ đường dẫn tuyệt đối của workspace đã dùng khi giảng; đường dẫn trong chữ/code giúp tìm lại trên máy khác.
- README và một số mục đầu tài liệu nghiệp vụ/tiến độ có nội dung lịch sử. Khi ôn cần đọc cập nhật mới và đối chiếu source, không mặc định tất cả mô tả cũ là hiện trạng.
- Việc xuất tài liệu không đồng nghĩa đã chạy hoặc kiểm thử những chức năng được mô tả.

## 8. Câu hỏi định hướng trước khi học

1. Khi chỉ vào một file, bạn có biết file đó thuộc tầng nào không?
2. Khi chỉ vào một hàm, bạn có xác định được đầu vào và đầu ra không?
3. Bạn có thể lần theo nơi gọi hàm và bảng dữ liệu liên quan không?
4. Bạn có giải thích được vì sao cần kiểm tra quyền/dữ liệu trước khi ghi không?
5. Bạn có phân biệt điều đã thấy trong source với điều chưa kiểm chứng khi chạy không?

Bắt đầu tại [Bài 1 — Tổng quan kiến trúc dự án](01_KIEN_TRUC_DU_AN.md). Các bài tiếp theo chỉ được tạo khi người học yêu cầu.
