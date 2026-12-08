# Tiến độ TshirtDesignOrdering

Cập nhật ngày 04/12/2026 theo múi giờ Asia/Saigon.

## Trạng thái bàn giao

- Đã thống nhất quy chuẩn UI/UX trong `docs/UI_UX.md`: Modern Minimalist, đen – xanh lá, Be Vietnam Pro; chưa triển khai giao diện theo quy chuẩn này.
- Đã hoàn thành luồng đặt áo thiết kế, bảo toàn bản gốc và sao chép để chỉnh sửa tiếp.
- Đã tạo hệ thống ngữ cảnh gồm `AGENTS.md`, `NGHIEP_VU.md`, tài liệu này và `LICH_SU_PROMPT.md`.
- Không có hạng mục code đang triển khai tại thời điểm bàn giao. Không thực hiện lại các chức năng đã hoàn thành.
- Người dùng đã yêu cầu ngưng test, sau đó quy định chỉ kiểm thử khi được yêu cầu rõ ràng. Lần cập nhật tài liệu này không chạy test.
- Workspace có nhiều thay đổi từ các nhiệm vụ nối tiếp chưa commit. Không coi toàn bộ `git diff` là thay đổi của nhiệm vụ mới và không tự commit/push.

## Kiến trúc hiện tại

| Thành phần | Trách nhiệm |
| --- | --- |
| `app/main.py` | Khởi tạo FastAPI, đăng ký router, xử lý lỗi validation |
| `app/api/` | Tiếp nhận request và phân quyền, gọi Services trong luồng giỏ/đơn/clone, các CRUD đơn giản vẫn giữ cách triển khai hiện có |
| `app/core/` | JWT, Argon2 và dependency kiểm tra vai trò hiện tại từ database |
| `app/db/` | Kết nối SQL Server qua SQLAlchemy/pyodbc, cung cấp Session |
| `app/models/` | Ánh xạ bảng trong schema `dbo` |
| `app/schemas/` | Pydantic v2 cho request, response, báo giá và dữ liệu sản xuất |
| `app/services/` | Giỏ hàng, đơn hàng, tính giá, tồn kho, khóa/sao chép thiết kế và bảo toàn tài nguyên sản xuất |
| `app/static/` | Nền tảng Frontend HTML/CSS/JavaScript và tài nguyên dùng chung, xem `FRONTEND.md` |
| `database/` | SQL khởi tạo và các script migration |
| `tests/` | Các test giả lập đã có từ nhiệm vụ trước, không tự chạy hoặc bổ sung |
| `docs/` | Nghiệp vụ, tiến độ, lịch sử prompt và tài liệu kỹ thuật trước đó |

Backend dùng Python, FastAPI, SQLAlchemy, SQL Server, JWT/PyJWT và `pwdlib[argon2]`. Frontend dự kiến dùng HTML, CSS, JavaScript. `requirements-dev.txt` hiện gồm `-r requirements.txt` và `httpx2`.

## Chức năng đã hoàn thành

- Đăng ký khách hàng, đăng nhập, đọc tài khoản và phân quyền theo ba vai trò.
- Quản trị tài khoản nhân viên và CRUD danh mục, sản phẩm, biến thể, ảnh, vùng thiết kế.
- Lưu bản thiết kế và các thành phần. Kiểm tra chủ sở hữu, sản phẩm, ảnh và mã vùng ở các luồng liên quan.
- Giỏ hàng có thành tiền từng dòng, tổng số lượng, tiền hàng và thông báo giá thay đổi.
- Đã tách `api/don_hang.py` và `api/gio_hang.py` thành router mỏng gọi Services. Các CRUD khác không bị tự động refactor.
- Tính giá vùng in bằng `Decimal`, mỗi mã vùng dùng chỉ tính một lần. Giá lấy từ CSDL.
- Đặt hàng, kiểm tra/trừ tồn, áp mã giảm, lưu đơn giá và tiền đơn trong một transaction.
- Nhân viên xem chi tiết đơn qua API 14.1, dùng chung cách đọc/ánh xạ dữ liệu với API khách hàng.
- Nhân viên chuyển trạng thái theo bước và lưu lịch sử.
- Checkout áo thiết kế ghi `MaBanThietKe`, giữ nội dung sản xuất trên bản gốc và khóa sửa bản đã đặt.
- Sao chép A thành bản mới với các dòng thành phần độc lập. Khách hàng được tạo mới hoặc sao chép để thiết kế tiếp.
- Đặt lại A đã bảo toàn theo giá hiện tại, giữ nguyên dữ liệu sản xuất và tiền đơn cũ.
- Dữ liệu sản xuất được trả trong chi tiết đơn cho các bên có quyền xem đơn.

## Thay đổi database đã có

| Script | Nội dung | Trạng thái đã ghi nhận |
| --- | --- | --- |
| `database/01_KhoiTaoDatabase.sql` | Khởi tạo 20 bảng nghiệp vụ, các khóa/ràng buộc, có cột giá vùng và dữ liệu sản xuất | Đã tạo và đồng bộ, chưa chạy trên database mới |
| `database/13_2_ThemSnapshotThietKe.sql` | Phương án cũ thêm JSON vào `ChiTietDonHang` | Giữ làm tài liệu cũ, không áp dụng trong phiên này và không phải phụ thuộc luồng hiện tại |
| `database/15_1_ThemGiaInVaVungThanhPhan.sql` | `VungThietKe.GiaIn DECIMAL(18,2) NULL`, CHECK không âm, `ChiTietBanThietKe.MaVungThietKe INT NULL` và FK | Đã áp dụng sau xác nhận người dùng |
| `database/16_1_BaoToanBanThietKe.sql` | `BanThietKe.DuLieuSanXuat NVARCHAR(MAX) NULL` và CHECK JSON | Đã áp dụng sau xác nhận người dùng |

Sau migration 15.1, đối chiếu các cột dữ liệu cũ của 28 vùng, 10 thành phần, 10 đơn và 20 chi tiết đơn cho thấy giữ nguyên. Lúc đó 28 vùng chưa có giá và 10 thành phần chưa gán vùng, đều để `NULL`. Đây là số liệu ghi nhận ở lần áp dụng, không phải truy vấn mới trong lần cập nhật tài liệu.

Sau migration 16.1, đối chiếu dữ liệu cũ của 5 bản thiết kế cho thấy giữ nguyên. Không tự điền dữ liệu sản xuất cho các bản cũ. Áp dụng migration và đọc metadata là các thao tác đã được chấp thuận, các test nghiệp vụ trước đó dùng Session giả lập.

## Các file quan trọng

| File | Nội dung cần giữ |
| --- | --- |
| `app/services/don_hang.py` | Điều phối giao dịch checkout, kiểm tra thiết kế cũ, bảo toàn trước khi lưu, lịch sử trạng thái và đọc đơn |
| `app/services/gio_hang.py` | Quyền giỏ, gộp theo biến thể/thiết kế, kiểm tra tồn và tổng giỏ |
| `app/services/tinh_gia.py` | Giá biến thể, phí vùng duy nhất, tạo tiền dòng đơn và áp mã giảm |
| `app/services/ton_kho.py` | Khóa biến thể, kiểm tra tồn và trừ tồn trên đối tượng trong Session hiện tại |
| `app/services/thiet_ke.py` | Khóa khách hàng, kiểm tra bản được sửa và sao chép các dòng thành phần |
| `app/services/san_xuat.py` | Giữ bytes ảnh trong JSON, cấu hình vùng và dữ liệu sản xuất ghi một lần |
| `app/api/thiet_ke.py` | Các đường ghi cùng khóa với checkout và endpoint sao chép |
| `app/api/vung_thiet_ke.py` | Quản trị viên tạo/cập nhật giá in qua API vùng hiện có |
| `app/api/don_hang.py`, `app/api/gio_hang.py` | Đường dẫn, dependency và schema của các router đã tách Services |
| `app/models/thiet_ke.py`, `app/models/san_pham.py` | Cột dữ liệu sản xuất, mã vùng thành phần và giá in |
| `app/schemas/thiet_ke.py`, `app/schemas/don_hang.py` | Dữ liệu sao chép và dữ liệu sản xuất trong response đơn |
| `app/schemas/san_xuat.py`, `app/schemas/tinh_gia.py` | Định dạng dữ liệu sản xuất có phiên bản và báo giá |
| `app/schemas/gio_hang.py`, `app/schemas/vung_thiet_ke.py` | Response phí vùng, giá giỏ và validation giá in |
| `README.md` | Hướng dẫn cấu hình, SQL và luồng sử dụng |

## Kết quả kiểm tra đã có

Các kết quả dưới đây được ghi từ log thực tế trong các nhiệm vụ trước. Lần cập nhật tài liệu này không chạy lại.

| Mốc | Kết quả |
| --- | --- |
| Rà soát ban đầu | 20/20 test phân quyền/validation giả lập đạt |
| Hoàn thiện tính giá giỏ | 37/37 test đạt |
| Refactor Services đơn hàng | 37/37 test đạt, 33 tình huống đối chiếu response/SQL/Session trước-sau khớp, OpenAPI giống nhau |
| Refactor Services giỏ hàng | 37/37 test đạt, 39 tình huống đối chiếu trước-sau khớp, OpenAPI giống nhau |
| Tính phí vùng in | 61/61 test đạt, gồm 37 test cũ và 24 test vùng in |
| Đặt áo thiết kế và sao chép | Lần chạy cuối 80/80 test giả lập đạt, OpenAPI hợp lệ với 46 đường dẫn nghiệp vụ, kiểm tra cú pháp/import và `git diff --check` đạt |

Các file test đã có gồm `tests/test_phan_quyen.py`, `tests/test_tinh_gia.py`, `tests/test_phi_vung_in.py`, `tests/test_dat_ao_thiet_ke.py`. Không tự động chạy hoặc tạo file test mới theo quy định hiện tại.

Chưa kiểm thử cạnh tranh khóa/deadlock, rollback vật lý và giao dịch đồng thời trên SQL Server thật. Chưa kiểm thử script khởi tạo trên database mới. Không có lần kiểm thử tích hợp nghiệp vụ nào trên database chính trong các nhiệm vụ ghi nhận này.

## Vấn đề còn tồn tại và công việc tiếp theo

- Dữ liệu cũ còn thiếu giá vùng hoặc mã vùng. Chỉ cập nhật theo dữ liệu được người dùng xác định, không tự gán.
- Bản đã thuộc đơn cũ nhưng chưa có dữ liệu sản xuất vẫn bị khóa sửa và chặn đặt lại trực tiếp. Sao chép thành bản mới là luồng hiện có.
- Ảnh từ URL ngoài, tệp thiếu và SVG phụ thuộc tài nguyên ngoài bị chặn khi bảo toàn sản xuất. Đã có API upload JPG/PNG, xem Task 1 bên dưới.
- Bản sao A1 giữ tham chiếu vùng/ảnh hiện có. Lần đặt mới dùng cấu hình và giá hiện tại, dữ liệu sản xuất của A đã đặt vẫn giữ nguyên.
- Chưa có màn hình nghiệp vụ frontend đầy đủ, trình thiết kế trực quan, luồng hoàn tiền, tích hợp thanh toán/vận chuyển hoặc công thức phí giao hàng mới.
- Chưa có chức năng đổi bản thiết kế của dòng giỏ theo Task 14.2. Prompt gốc triển khai 14.2 không có trong ngữ cảnh được lưu.
- `GET /test/nguoi-dung` vẫn là endpoint chẩn đoán công khai đã được nêu trong rà soát trước. Không tự sửa khi chưa có nhiệm vụ liên quan.
- Chỉ tiếp tục một trong các công việc trên khi người dùng giao rõ phạm vi. Không tự chạy test hoặc kiểm thử tích hợp để xử lý danh sách này.

## Danh sách API hiện có

Danh sách bên dưới được trích tĩnh từ các router đang được `app/main.py` đăng ký vào ngày cập nhật. Không gọi API hoặc khởi chạy ứng dụng để lập danh sách. Các endpoint tài liệu tự sinh của FastAPI như `/docs`, `/redoc`, `/openapi.json` được cung cấp riêng.

| Phương thức | Đường dẫn | Quyền | Router |
| --- | --- | --- | --- |
| `POST` | `/admin/nhan-vien` | quan_tri | `app/api/admin.py` |
| `GET` | `/admin/nhan-vien` | quan_tri | `app/api/admin.py` |
| `PATCH` | `/admin/nhan-vien/{ma_nhan_vien}` | quan_tri | `app/api/admin.py` |
| `PATCH` | `/admin/nhan-vien/{ma_nhan_vien}/trang-thai` | quan_tri | `app/api/admin.py` |
| `POST` | `/auth/register` | Công khai | `app/api/auth.py` |
| `POST` | `/auth/login` | Công khai | `app/api/auth.py` |
| `GET` | `/auth/me` | Đăng nhập | `app/api/auth.py` |
| `GET` | `/bien-the/{ma_bien_the}` | Công khai | `app/api/bien_the_san_pham.py` |
| `POST` | `/bien-the` | quan_tri | `app/api/bien_the_san_pham.py` |
| `PATCH` | `/bien-the/{ma_bien_the}` | quan_tri | `app/api/bien_the_san_pham.py` |
| `PATCH` | `/bien-the/{ma_bien_the}/trang-thai` | quan_tri | `app/api/bien_the_san_pham.py` |
| `POST` | `/don-hang` | khach_hang | `app/api/don_hang.py` |
| `GET` | `/don-hang/nhan-vien/danh-sach` | nhan_vien | `app/api/don_hang.py` |
| `GET` | `/don-hang/nhan-vien/{ma_don_hang}` | nhan_vien | `app/api/don_hang.py` |
| `PATCH` | `/don-hang/nhan-vien/{ma_don_hang}/trang-thai` | nhan_vien | `app/api/don_hang.py` |
| `GET` | `/don-hang/cua-toi` | khach_hang | `app/api/don_hang.py` |
| `GET` | `/don-hang/{ma_don_hang}` | khach_hang | `app/api/don_hang.py` |
| `GET` | `/gio-hang` | khach_hang | `app/api/gio_hang.py` |
| `DELETE` | `/gio-hang` | khach_hang | `app/api/gio_hang.py` |
| `PATCH` | `/gio-hang/chi-tiet/{ma_chi_tiet}` | khach_hang | `app/api/gio_hang.py` |
| `DELETE` | `/gio-hang/chi-tiet/{ma_chi_tiet}` | khach_hang | `app/api/gio_hang.py` |
| `POST` | `/gio-hang/chi-tiet` | khach_hang | `app/api/gio_hang.py` |
| `GET` | `/health/database` | Công khai | `app/api/health.py` |
| `POST` | `/hinh-anh` | quan_tri | `app/api/hinh_anh_san_pham.py` |
| `PATCH` | `/hinh-anh/{ma_hinh_anh}` | quan_tri | `app/api/hinh_anh_san_pham.py` |
| `PATCH` | `/hinh-anh/{ma_hinh_anh}/anh-chinh` | quan_tri | `app/api/hinh_anh_san_pham.py` |
| `DELETE` | `/hinh-anh/{ma_hinh_anh}` | quan_tri | `app/api/hinh_anh_san_pham.py` |
| `GET` | `/kich-thuoc` | Công khai | `app/api/kich_thuoc.py` |
| `POST` | `/kich-thuoc` | quan_tri | `app/api/kich_thuoc.py` |
| `PATCH` | `/kich-thuoc/{ma_kich_thuoc}` | quan_tri | `app/api/kich_thuoc.py` |
| `PATCH` | `/kich-thuoc/{ma_kich_thuoc}/trang-thai` | quan_tri | `app/api/kich_thuoc.py` |
| `GET` | `/test/nguoi-dung` | Công khai | `app/api/kiem_tra_model.py` |
| `GET` | `/loai-ao` | Công khai | `app/api/loai_ao.py` |
| `POST` | `/loai-ao` | quan_tri | `app/api/loai_ao.py` |
| `PATCH` | `/loai-ao/{ma_loai_ao}` | quan_tri | `app/api/loai_ao.py` |
| `PATCH` | `/loai-ao/{ma_loai_ao}/trang-thai` | quan_tri | `app/api/loai_ao.py` |
| `GET` | `/mau-sac` | Công khai | `app/api/mau_sac.py` |
| `POST` | `/mau-sac` | quan_tri | `app/api/mau_sac.py` |
| `PATCH` | `/mau-sac/{ma_mau}` | quan_tri | `app/api/mau_sac.py` |
| `PATCH` | `/mau-sac/{ma_mau}/trang-thai` | quan_tri | `app/api/mau_sac.py` |
| `GET` | `/san-pham` | Công khai | `app/api/san_pham.py` |
| `GET` | `/san-pham/{ma_san_pham}` | Công khai | `app/api/san_pham.py` |
| `GET` | `/san-pham/{ma_san_pham}/bien-the` | Công khai | `app/api/san_pham.py` |
| `GET` | `/san-pham/{ma_san_pham}/hinh-anh` | Công khai | `app/api/san_pham.py` |
| `GET` | `/san-pham/{ma_san_pham}/vung-thiet-ke` | Công khai | `app/api/san_pham.py` |
| `POST` | `/san-pham` | quan_tri | `app/api/san_pham.py` |
| `PATCH` | `/san-pham/{ma_san_pham}` | quan_tri | `app/api/san_pham.py` |
| `PATCH` | `/san-pham/{ma_san_pham}/trang-thai` | quan_tri | `app/api/san_pham.py` |
| `POST` | `/thiet-ke/{ma_ban_thiet_ke}/sao-chep` | khach_hang | `app/api/thiet_ke.py` |
| `GET` | `/thiet-ke/cua-toi` | khach_hang | `app/api/thiet_ke.py` |
| `GET` | `/thiet-ke/{ma_ban_thiet_ke}` | khach_hang | `app/api/thiet_ke.py` |
| `POST` | `/thiet-ke` | khach_hang | `app/api/thiet_ke.py` |
| `PATCH` | `/thiet-ke/{ma_ban_thiet_ke}` | khach_hang | `app/api/thiet_ke.py` |
| `DELETE` | `/thiet-ke/chi-tiet/{ma_chi_tiet}` | khach_hang | `app/api/thiet_ke.py` |
| `PATCH` | `/thiet-ke/chi-tiet/{ma_chi_tiet}` | khach_hang | `app/api/thiet_ke.py` |
| `POST` | `/thiet-ke/{ma_ban_thiet_ke}/chi-tiet` | khach_hang | `app/api/thiet_ke.py` |
| `GET` | `/vung-thiet-ke/{ma_vung_thiet_ke}` | Công khai | `app/api/vung_thiet_ke.py` |
| `POST` | `/vung-thiet-ke` | quan_tri | `app/api/vung_thiet_ke.py` |
| `PATCH` | `/vung-thiet-ke/{ma_vung_thiet_ke}` | quan_tri | `app/api/vung_thiet_ke.py` |
| `DELETE` | `/vung-thiet-ke/{ma_vung_thiet_ke}` | quan_tri | `app/api/vung_thiet_ke.py` |

Mốc trước ba task mới: 60 cặp phương thức/đường dẫn và 46 đường dẫn khác nhau. Các API mới được bổ sung dưới đây. Các API khách hàng còn kiểm tra quyền sở hữu theo từng nghiệp vụ.


## Task 1 — Quản lý ảnh tải lên (04/12/2026)

Đã thêm POST/GET `/anh-tai-len`, GET `/{ma_anh}/tep`, DELETE `/{ma_anh}`. JWT khách hàng và quyền sở hữu; tối đa 5MiB, JPG/JPEG/PNG được giải mã, kiểm tra và mã hóa lại; tên UUID và tạo file độc quyền. Dùng lại AnhTaiLen, không đổi database. Xóa bị chặn nếu có tham chiếu thiết kế; chỉ xóa bản ghi, giữ tệp vật lý để bảo toàn tham chiếu chuỗi lịch sử. Chưa có tác vụ dọn tệp rời. Thêm Pillow và python-multipart vào requirements. Không chạy test.

## Task 2 — Hủy đơn (04/12/2026)

Đã thêm POST `/don-hang/{ma_don_hang}/huy` cho chủ đơn chờ xác nhận và POST `/don-hang/nhan-vien/{ma_don_hang}/huy` cho nhân viên hủy đơn chờ xác nhận/đã xác nhận/đang xử lý. Body gồm `ly_do`. Khóa đơn UPDLOCK,HOLDLOCK; hoàn tồn gộp theo biến thể, khóa UPDLOCK,ROWLOCK theo mã tăng dần, cùng transaction với trạng thái và lịch sử. Gọi lại đơn đã hủy không hoàn thêm. Chặn đơn đã có lịch sử in/giao. Giữ dữ liệu đơn, thiết kế, thanh toán và mã giảm giá; chưa xử lý hoàn tiền. Chưa đổi database. API lưu yêu cầu hủy đang chờ quyết định bổ sung cột; hiện khách liên hệ nhân viên ngoài hệ thống. Không chạy test.

### Hoàn tất yêu cầu hủy

Người dùng trả lời: “Cho phép tạo và áp dụng migration”. Đã áp dụng `17_1_YeuCauHuyDonHang.sql`, thêm duy nhất `DonHang.LyDoYeuCauHuy NVARCHAR(500) NULL`, metadata xác nhận 1000 byte. Không sửa dữ liệu cũ. Đồng bộ model, schema chi tiết đơn và SQL khởi tạo. Đã có POST `/don-hang/{ma_don_hang}/yeu-cau-huy`, GET `/don-hang/nhan-vien/yeu-cau-huy`, POST `/don-hang/nhan-vien/{ma_don_hang}/tu-choi-huy`. Nhân viên chấp nhận bằng API hủy đã thêm; từ chối xóa yêu cầu chờ, ghi lịch sử cùng trạng thái. Lý do tối đa 450 đơn vị UTF-16 để giữ đầy đủ cả tiền tố trong lịch sử 500. Chặn chuyển trạng thái khi yêu cầu còn chờ. Không chạy test.

## Task 3 — Thống kê (04/12/2026)

Đã thêm ba API GET dành riêng `quan_tri`: `/thong-ke/tong-quan`, `/thong-ke/gia-tri-don-da-giao`, `/thong-ke/ton-kho`. Tổng quan gồm tổng đơn, nhóm trạng thái, khách hàng, top 5 và tổng số áo đã giao; đơn hủy không vào sản phẩm bán chạy. Lọc `tu_ngay`, `den_ngay` bao gồm hai đầu theo ngày đặt đơn/ngày tạo khách. Giá trị đơn đã giao lấy tổng thanh toán lưu sẵn, nhóm `nhom_theo=ngay|thang|nam`, không gọi là doanh thu thực thu vì chưa có xác nhận thanh toán. Giá trị dòng top sản phẩm là thành tiền đã lưu trước giảm giá cấp đơn. Tồn hiện tại tổng hợp theo sản phẩm/biến thể, gồm cả hàng ẩn, ngưỡng sắp hết tùy chọn mặc định 5; không lọc tồn quá khứ vì chưa có sổ biến động. Dùng SUM/COUNT/GROUP BY tại SQL Server, không thêm bảng. Không chạy test.

## Bàn giao ba task ngày 04/12/2026

- Đã hoàn thành upload, hủy/yêu cầu hủy và thống kê theo phạm vi mới. Các mục chờ xác nhận trong nhật ký Task 2 đã được giải quyết bằng chấp thuận và migration tiếp theo.
- API mới: POST/GET `/anh-tai-len`, GET `/anh-tai-len/{ma_anh}/tep`, DELETE `/anh-tai-len/{ma_anh}`; POST `/don-hang/{ma_don_hang}/huy`, POST `/don-hang/{ma_don_hang}/yeu-cau-huy`, POST `/don-hang/nhan-vien/{ma_don_hang}/huy`, POST `/don-hang/nhan-vien/{ma_don_hang}/tu-choi-huy`, GET `/don-hang/nhan-vien/yeu-cau-huy`; GET `/thong-ke/tong-quan`, `/thong-ke/gia-tri-don-da-giao`, `/thong-ke/ton-kho`.
- File mới: `app/api/anh_tai_len.py`, `app/schemas/anh_tai_len.py`, `app/api/thong_ke.py`, `app/schemas/thong_ke.py`, `database/17_1_YeuCauHuyDonHang.sql`.
- File sửa: `app/main.py`, `app/api/don_hang.py`, `app/services/don_hang.py`, `app/services/ton_kho.py`, `app/models/don_hang.py`, `app/schemas/don_hang.py`, `database/01_KhoiTaoDatabase.sql`, `requirements.txt` và ba tài liệu ngữ cảnh.
- Đã cài Pillow và python-multipart vào venv. Ảnh tối đa 5MiB và 25 triệu điểm ảnh; API đọc tệp dành cho ảnh upload mới trong thư mục được quản lý. Tệp cũ ngoài thư mục này không được mở qua endpoint mới.
- Không chạy test, không gọi API ghi thử, không kiểm thử tích hợp. Chỉ rà soát cú pháp/import và logic. Kết quả 80 test phía trên là lịch sử, không xác nhận cho ba task mới.
- Chưa kiểm chứng upload qua HTTP, giao dịch hủy/hoàn tồn cạnh tranh và truy vấn tổng hợp trên SQL Server thực tế. Migration được áp dụng có chấp thuận, không phải kiểm thử nghiệp vụ.
- Chưa có hoàn tiền, khôi phục lượt giảm giá, dọn file vật lý rời, doanh thu thực thu hoặc tồn kho lịch sử. Thống kê bán chạy dùng đơn đã giao theo ngày đặt, chưa phải ngày giao.

## Thống nhất phong cách UI — 04/12/2026

- Đã tạo `docs/UI_UX.md` với đầy đủ 10 mã màu, font, bo góc, hệ khoảng cách, button và cách áp dụng cho ba khu vực.
- Trang khách hàng giữ nền sáng; trình thiết kế dùng panel tối/canvas sáng; nhân viên và quản trị dùng sidebar đen, card xám đậm, số liệu xanh lá. Mã màu nền sáng cụ thể chưa được chốt riêng.
- Đã cập nhật `AGENTS.md` để các phiên sau đọc và tuân thủ quy chuẩn trước khi làm giao diện; đã lưu prompt gốc vào `docs/LICH_SU_PROMPT.md`.
- Chỉ cập nhật bốn file tài liệu. Chưa code giao diện, không sửa Backend/database, không chạy test.
- Công việc tiếp theo: áp dụng quy chuẩn khi có nhiệm vụ triển khai màn hình cụ thể.

## Giai đoạn 1 — Nền tảng Frontend (04/12/2026)

- Đã tạo cấu trúc `app/static` dùng lại thư mục trống có sẵn: CSS, JS, hình ảnh, các trang khách hàng/nhân viên/quản trị. Chi tiết file và lệnh chạy ở `FRONTEND.md`.
- Có CSS variables và thành phần button/input/card/modal/table/badge/loading/empty/error/toast, responsive theo Design System. Nền khách hàng sáng #F7F7F5, chữ #171717; vùng nội bộ dùng bảng màu tối đã chốt.
- Có Fetch wrapper, JWT sessionStorage, xác thực `/auth/me`, guard và điều hướng theo vai trò, đăng xuất; dùng contract thật của `/auth/login`. Không thêm refresh/revoke endpoint.
- Có header/footer khách hàng, sidebar/topbar nội bộ; trang chủ đọc `/san-pham`, không giả lập sản phẩm hay số liệu. Trang đăng nhập tối thiểu và ba trang đích vai trò phục vụ nền tảng; chưa có màn hình nghiệp vụ đầy đủ.
- Tạo `scripts/chay_frontend.mjs` dùng Node built-in: static ở cổng 5173 và proxy `/api` tới FastAPI 127.0.0.1:8000. Không sửa source Backend, CORS hoặc database. Cần khởi động hai tiến trình theo hướng dẫn; chưa tự khởi động dịch vụ trong nhiệm vụ này.
- Font Google Fonts, Lucide CDN ghim 0.468.0; SVG hero minh họa cục bộ. Không tạo React/Vue/Angular/Bootstrap hoặc bước build.
- Chỉ rà soát source/cú pháp. Không chạy test, không thêm test, không gọi API thật và không mở trình duyệt kiểm thử. Chưa xác minh hiển thị, responsive hoặc đăng nhập thực tế.
- File mới: 5 HTML, 1 CSS, 4 JS, 1 SVG dưới `app/static`; script Node và `docs/FRONTEND.md`. Cập nhật `AGENTS.md`, `UI_UX.md`, `NGHIEP_VU.md`, `TIEN_DO.md`, `LICH_SU_PROMPT.md`.
- Việc tiếp theo chỉ thực hiện khi được giao: màn hình sản phẩm/giỏ/đơn và nghiệp vụ nội bộ. Không triển khai công cụ thiết kế, thanh toán, mã giảm giá trong giai đoạn 1.

## Giai đoạn 2 — Giao diện khách hàng (04/12/2026)

- Đã hoàn thiện trang chủ, danh sách/chi tiết sản phẩm, đăng nhập/đăng ký và tài khoản chỉ xem với danh sách bản thiết kế/đơn hàng.
- Dùng ảnh, loại áo, màu, kích thước, giá và tồn biến thể từ API thật. Thêm giỏ gọi POST hiện có, giá do Backend tính. Các API và file được liệt kê ở phần giai đoạn 2 của `FRONTEND.md`.
- Backend chưa hỗ trợ phân trang/tìm kiếm/sắp xếp: lọc loại qua API, tìm tên/sắp giá tại client; không thêm endpoint. Nổi bật là 6 mẫu đầu tiên từ danh sách mở bán, không giả lập cờ nổi bật hoặc số liệu bán chạy.
- Thiết kế ngay dẫn chọn áo; nút thiết kế sản phẩm giải thích Canvas chưa triển khai. Chưa tạo thiết kế rỗng hoặc thêm công cụ thiết kế. Chưa có giỏ/checkout frontend đầy đủ.
- Không có API khách hàng tự sửa hồ sơ nên chỉ hiển thị thông tin. Đơn và bản thiết kế trong tài khoản hiện là danh sách, chưa có màn hình thao tác chi tiết.
- 5 file mới, 7 file frontend cập nhật; nền tảng Fetch/JWT/Header/Footer được tái sử dụng. Không đổi Design System, Backend/database hoặc máy chủ phát triển.
- Không chạy test, không tạo test, không gọi API thật. Chỉ rà soát cú pháp JavaScript và logic nguồn; chưa xác minh browser/ảnh/đăng ký/thêm giỏ thực tế. Không commit/push.
- Đường truy cập giữ http://127.0.0.1:5173 sau khi chạy theo `FRONTEND.md`.

## Giai đoạn 3 — Công cụ thiết kế áo (04/12/2026)

- Đã triển khai editor Fabric.js 5.3.0, bố cục ba cột tối và canvas sáng. Có chọn sản phẩm/biến thể/mặt/vùng, ảnh nền thật, upload/ảnh đã có, văn bản, kéo/resize/xoay/xóa, thuộc tính, lớp, Undo/Redo và giá dự kiến.
- Đã chấp thuận quy ước pixel ảnh gốc. Giới hạn bốn góc sau xoay, lưu tọa độ hai chữ số thập phân. Mặt áo giữ thành phần độc lập.
- Đã nối lưu/mở/copy bằng API hiện có; giữ mã bản khi lưu tiếp, không ghi nền/viền vùng vào thành phần. Bản từng đặt chỉ xem; dùng API sao chép để sửa bản mới. Thêm giỏ chỉ sau lưu thành công (bản đã đặt dùng lại mã bất biến).
- Mới 5 file frontend và `docs/THIET_KE_CANVAS.md`; sửa Fetch đọc blob, liên kết ở JS khách hàng, chi tiết sản phẩm và nội dung trang chủ. Danh sách đầy đủ tại `FRONTEND.md`.
- Giới hạn: chỉ hỗ trợ vùng mặt trước/sau; bản cũ chưa biết hệ tọa độ không tự chuyển. Chưa lưu thiết kế rỗng; ảnh/giá/vùng thiếu gây lỗi rõ ràng. Preview bản đã đặt không thay thế dữ liệu sản xuất lịch sử.
- Backend chưa có atomic save/idempotency/cờ khóa; multi-request save có thể ghi một phần, cạnh tranh với checkout vẫn cần nghiệp vụ Backend bổ sung nếu được chấp thuận. Lỗi giữa chừng dừng thêm giỏ, không tự retry POST không rõ kết quả. Không sửa Backend/database trong giai đoạn này.
- Chỉ rà soát cú pháp JavaScript và logic/source. Không chạy test, pytest, gọi API thật hoặc browser; chưa xác minh tương tác, font, ảnh, responsive hay concurrency thực tế. Không commit/push.
- Truy cập: http://127.0.0.1:5173/trang/khach_hang/thiet_ke.html sau khi chạy theo hướng dẫn Frontend; cần đăng nhập khách hàng.


## Tiếp tục thiết kế lại trang chủ — 04/12/2026

- Tạm dừng các giai đoạn Frontend kế tiếp. Tiếp tục mẫu “MẶC CHẤT RIÊNG” đã tạo, không dựng lại nền tảng hoặc tạo concept mới.
- Đã đọc git diff/status: toàn bộ app/static còn untracked từ các nhiệm vụ trước, vì vậy git diff không thể hiện riêng thay đổi Frontend. Không coi mọi thay đổi chưa commit là của nhiệm vụ này.
- Trạng thái lúc tiếp tục: index.html, trang_chu.css và ảnh hero đã có; khach_hang.js vẫn vẽ danh mục bằng nút chữ và lấy 6 sản phẩm. Đã hoàn thiện phần còn thiếu.
- Rà soát source: viewport width=device-width/initial-scale=1 đúng, không thấy CSS zoom/transform scale trong stylesheet liên quan. Container trước 1376px đã lên 1440px; tiêu đề trước tối đa 80px và menu 14px nhỏ hơn tỷ lệ mẫu, đã tăng chữ/CTA/menu. Không có bằng chứng về browser zoom hoặc CSS thực tế đang được trình duyệt tải vì chưa mở browser.
- Đã nối danh mục ảnh sản phẩm đúng loại từ API, tái dùng ảnh đã tải khi có; loại ngoài 8 mẫu trưng bày đọc thêm endpoint ảnh hiện có, tối đa 4 request đồng thời. Giữ error/empty/placeholder thật.
- Header bổ sung nút giỏ ở trang chủ, giữ logic tài khoản/JWT cũ. Footer có logo lớn và menu. Hero hai cột, sản phẩm 4 cột desktop/2 cột tablet-mobile, CSS breakpoint 1200/1050/800/600px.
- Sửa lần tiếp tục: app/static/css/trang_chu.css, app/static/js/khach_hang.js, app/static/js/giao_dien.js; cập nhật UI_UX.md, TIEN_DO.md, LICH_SU_PROMPT.md. Giữ index.html và ảnh đã hoàn thành trước gián đoạn.
- Giới hạn: chưa có trang giỏ hàng nên nút chỉ mở thông báo rõ ràng; không triển khai nghiệp vụ giỏ trong nhiệm vụ UI. Nếu API thiếu ảnh, danh mục không thể có ảnh sản phẩm thật và dùng placeholder. Ảnh hero PNG khoảng 2.24MB, chưa tối ưu định dạng trong lần này.
- Chỉ rà soát cú pháp/import/source, không chạy test, không gọi API thật, không mở trình duyệt kiểm thử. Chưa xác nhận độ khớp pixel, tải font/ảnh hoặc responsive thực tế. Không sửa Backend/database/nghiệp vụ, không commit/push.
- Đường dẫn giữ http://127.0.0.1:5173/ khi các dịch vụ đã chạy theo FRONTEND.md.


## Hiệu chỉnh tỷ lệ trang chủ — 04/12/2026

- Hoàn thành chỉnh cục bộ index.html và css/trang_chu.css: header 76px, logo desktop 32px/mobile 28px; container giữ 1440px; hero 520–600px, cột 45:55; tiêu đề 72–88px ưu tiên hai dòng, line-height 1.18; CTA 50px; ảnh căn trên; đầu danh mục cách hero 40px.
- Giữ nguyên ảnh, nhận diện, danh mục có ảnh từ API, lưới sản phẩm, footer, JavaScript, JWT và nghiệp vụ. Không tạo mẫu mới hoặc sửa các trang khác.
- Đã cập nhật UI_UX.md và LICH_SU_PROMPT.md. Các thông số 640–880px/112px trong mục trước là lịch sử, đã được thay thế theo yêu cầu giảm tỷ lệ.
- Chỉ rà soát markup/CSS và quy tắc responsive. Không chạy test, không mở browser, không gọi API; chưa xác minh trực quan crop ảnh và font trên thiết bị. Không sửa Backend/database, không commit/push.


## Chốt UI trang chủ Custom Fashion — 04/12/2026

- Đã chỉnh trực tiếp index.html và css/trang_chu.css: hero mockup áo thay người mẫu, heading/mô tả chức năng, nền đen xuyên suốt, 4 mục giới thiệu nhanh và quy trình 4 bước. Giữ API, JWT, JavaScript, ảnh catalogue và nghiệp vụ.
- Thêm app/static/hinh_anh/mockup_ao_tuy_chinh.png từ imagegen tích hợp, không tạo mẫu thiết kế website mới. Ảnh hero được ghi rõ minh họa; không xóa ảnh cũ.
- Cập nhật UI_UX.md, TIEN_DO.md và LICH_SU_PROMPT.md. Phong cách editorial/nền sáng trong các mục cũ không còn là hướng trang chủ hiện hành.
- Quy trình 4 bước là nội dung mô tả nghiệp vụ; chưa bổ sung trang giỏ/checkout, thanh toán hay vận chuyển. Các giới hạn frontend trước đó giữ nguyên.
- Chỉ rà soát HTML/CSS: giữ URL và data-hook, breakpoint, màu chữ trên nền tối. Không chạy test, không gọi API hoặc mở browser; chưa xác minh render thực tế. Không sửa Backend/database, không commit/push.


## Chốt phân vùng nền trang chủ — 04/12/2026

- Chỉnh index.html thêm nhóm nội dung sáng từ danh mục đến hết quy trình; trang_chu.css định nghĩa màu cục bộ cho nhóm này, card viền nhẹ và placeholder sáng.
- Giữ Header/Hero/4 lợi ích/Footer nền đen, bố cục, nhận diện và JavaScript/API. Giá dùng xanh đậm dễ đọc trên trắng; accent #7CFF4F không thay đổi.
- Cập nhật UI_UX.md và LICH_SU_PROMPT.md. Chỉ rà soát source; không chạy test/browser/API. Không sửa Backend/database, không commit/push.


## Thay ảnh banner hai áo treo — 04/12/2026

- Thêm app/static/hinh_anh/banner_hai_ao_treo.png bằng imagegen tích hợp; chỉ đổi src và alt ảnh hero trong index.html, giữ kích thước, CSS, caption, bố cục, nội dung và chức năng. Ảnh cũ giữ trên đĩa.
- Áo đen trước, áo trắng sau, móc gỗ/thanh kim loại; chữ YOUR DESIGN HERE kiểu brush xanh/trắng/xanh, khối trang trí xanh và nền tối.
- Không chạy test hoặc kiểm thử browser; không sửa Backend/API.


## Banner do người dùng cung cấp — 04/12/2026

Đã đối chiếu ảnh 6922d9dd-c25e-4261-afe4-6322eb44b889.png trong app/static/hinh_anh với ảnh gửi trong chat và dùng trực tiếp làm banner. Chỉ cập nhật src, kích thước gốc 1672×941 và alt trong index.html; giữ CSS, bố cục và chức năng. Không chạy test.


## Chỉnh CSS trang chủ — 05/12/2026

- Đã sửa trang_chu.css để giới hạn chiều ngang, cho grid/flex co và xuống dòng; ẩn scrollbar root trên Chrome/Edge/Firefox bằng CSS nhưng giữ cuộn dọc auto. Không dùng overflow-y hidden hoặc width 100vw.
- Hero bỏ nền xám và padding ảnh, giữ contain và tỷ lệ gốc; caption tách khỏi vùng ảnh, không che áo. HTML, ảnh, JS và nghiệp vụ giữ nguyên.
- Cập nhật lịch sử prompt. Không chạy test hoặc mở browser; chỉ rà soát CSS, chưa xác minh render/scroll thực tế. Không sửa Backend/database.


## Rà soát UI bằng hai skill — 05/12/2026

- Đã đọc AGENTS.md, UI_UX.md, premium-frontend-ui và web-design-reviewer; chỉ áp dụng phần typography/layout/review phù hợp phạm vi, không thêm motion, framework hoặc thiết kế mới.
- Công cụ CUA lỗi khởi tạo sandbox; dùng Chrome headless xem HTML/CSS qua máy chủ tạm 5174. Không có Backend ở 8000/Frontend 5173 lúc rà soát. Máy chủ tạm không nối database, API trả lỗi rõ ràng; không dựng sản phẩm giả.
- Trước sửa, tạm bỏ clip trong DOM: viewport/scrollWidth lần lượt 504/504, 750/750, 1262/1262, không thấy phần tử vượt ngang. Không tái hiện được dải trắng người dùng phản ánh, không kết luận đã tìm thấy nguyên nhân tràn trên phiên của họ.
- Lỗi xác định từ source và ảnh chụp: ảnh 1672×941 đặt trong khung cao 400–500px và mobile aspect-ratio 4:3 tạo khoảng trống giữa ảnh với caption. Đã bỏ chiều cao/tỷ lệ khung cưỡng bức, dùng ảnh width 100% / height auto, caption theo dòng tự nhiên; hero min-height 420px desktop và padding 32px để giữ cân đối.
- Đã bỏ overflow-x clip ở html/body. Giữ min-width 0/wrapping tại grid/flex và CSS ẩn scrollbar, overflow-y auto. Không dùng hidden để che lỗi.
- Sau sửa DOM 1422/1422 và 504/504 không vượt ngang; đã xem ảnh chụp desktop trước/sau. Chrome headless giới hạn cửa sổ nhỏ nên yêu cầu 375px thực tế cho viewport 504px; không gọi đây là kiểm tra 375px. Chưa xác minh 1920px, Edge, Firefox, dữ liệu sản phẩm thật, đăng nhập hoặc phiên trình duyệt của người dùng.
- Chỉ sửa app/static/css/trang_chu.css, cập nhật tài liệu. Giữ đúng ảnh YOUR DESIGN HERE, Header/Hero/Footer đen và vùng chính trắng, accent #7CFF4F. Không chạy test suite, pytest, test nghiệp vụ hoặc SQL; chỉ đọc DOM/chụp ảnh để review UI theo skill được yêu cầu. Không commit/push.


## Thay logo bằng ảnh TDO — 05/12/2026

Đã dùng nguyên app/static/hinh_anh/logo.png người dùng thêm. Thay markup logo trong giao_dien.js và thiet_ke.html, bổ sung CSS kích thước logo trong chung.css/trang_chu.css. Không đổi phần nội dung hoặc chức năng khác, không chỉnh ảnh, không chạy test.


## Hòa nền logo TDO — 05/12/2026

Chỉ chỉnh .thuong-hieu img trong chung.css bằng mix-blend-mode:screen để nền đen của ảnh hòa vào nền tối ở các vị trí logo hiện tại. Giữ nguyên logo.png, kích thước và nội dung. Hai kết quả imagegen tách nền có nhiễu viền nên không đưa vào dự án. Đây là xử lý hiển thị CSS, không phải tệp PNG alpha mới; nếu dùng logo trên nền sáng cần tài nguyên riêng. Không chạy test.


## Tăng độ rõ logo hiển thị — 05/12/2026

Ảnh logo 1824×862 có khoảng đệm đen lớn; trước đây thu toàn ảnh xuống 144px khiến phần chữ chỉ khoảng 100px. Chỉnh chung.css dùng khung logo 160px, tỷ lệ 1320/560 và vị trí ảnh để bỏ vùng đệm, giữ đầy đủ chữ/kẻ/slogan. Khung cao khoảng 68px, không tăng chiều cao header desktop. Giữ ảnh gốc và screen để hòa nền; sửa rule footer trong trang_chu.css để kích thước áp dụng cho khung. Không dùng filter làm nét hoặc tạo lại logo. Chưa kiểm thử browser, không chạy test.


## Làm nét file logo, giữ kích thước cũ — 05/12/2026

Theo đính chính của người dùng, đã hoàn tác khung phóng/cắt vùng đệm ở nhiệm vụ trước, trả kích thước ảnh về 144px và quy tắc footer cũ. Làm nét ảnh bằng imagegen tích hợp, lưu riêng logo_lam_net.png và cập nhật src logo; giữ logo.png gốc. Không dùng CSS tăng kích thước thay cho làm nét. Không chạy test; chưa đánh giá trực tiếp độ rõ ở kích thước nhỏ trên browser.


## Dải trắng ở cuối viewport — 05/12/2026

Ảnh chụp người dùng cho thấy dải trắng bắt đầu ngay sau 4 lợi ích: đây là đầu vùng danh mục trắng đã yêu cầu, với padding-top 56px (mobile 40px) khiến tiêu đề chưa vào viewport. Đã giảm đầu danh mục còn 24px, đệm hero desktop 32→24px và đệm lợi ích 24→16px để tiết kiệm khoảng trống. Giữ ảnh, logo, phân vùng màu và chức năng. Chỉ sửa trang_chu.css; không chạy test. Vị trí nội dung trên màn hình còn phụ thuộc chiều cao viewport và mức zoom.


## Màn hình đầu tiên hoàn toàn nền đen — 05/12/2026

Đã cập nhật index.html để nhóm Hero và 4 lợi ích trong man-hinh-mo-dau. CSS dùng min-height: calc(100dvh - 77px), fallback vh, trừ chiều cao tối thiểu Header gồm viền. Hero giãn vào phần chiều cao còn lại; nội dung dài và Header xuống hàng vẫn được tăng chiều cao tự nhiên. Vùng danh mục trắng bắt đầu sau khối đen, chỉ thấy khi cuộn. Đây là hướng mới thay cho việc thu khoảng đệm để lộ danh mục ở nhiệm vụ trước. Giữ ảnh, logo, API và chức năng. Đã rà soát HTML/CSS vừa sửa; không chạy test, chưa xác minh hiển thị trực tiếp trên trình duyệt.


## Ba ảnh danh mục dáng áo — 05/12/2026

Đã kết nối ba ảnh có sẵn trong app/static/hinh_anh/sanpham vào mục “Bắt đầu từ dáng áo”: cotton-basic-hd.png cho Áo thun cổ tròn, polo-premium-hd.png cho Áo polo, oversize-hd.png cho Áo oversize. Đối chiếu tên qua GET /loai-ao, cả ba trường hinh_anh hiện NULL. khach_hang.js ưu tiên hinh_anh từ API nếu đã cấu hình, sau đó dùng ảnh minh họa theo đúng tên loại; loại khác giữ cách lấy ảnh sản phẩm cũ. Tên, mã và liên kết lọc vẫn lấy API. Không sửa ảnh sản phẩm, database hoặc Backend. Chỉ rà soát source, không chạy test; chưa xem giao diện trên trình duyệt.


## Rà soát danh mục và sản phẩm Premium Custom Fashion — 05/12/2026

Đã áp dụng premium-frontend-ui và web-design-reviewer theo phạm vi người dùng, ưu tiên yêu cầu tối giản và không chạy test. Sửa trang_chu.css: bỏ viền/padding ngoài card kể cả mobile, một nền ảnh #F2F2F2, khung 4:5 bo 8px, ảnh căn giữa/contain, hover 4% có reduced-motion, giảm khoảng cách section, tên trái/mũi tên phải, placeholder chữ nhỏ thay wordmark lớn. Sửa phần trang_chu trong khach_hang.js: tham chiếu ba ảnh danh mục tách nền và thêm icon cho tên sản phẩm; giữ toàn bộ truy vấn, giá, liên kết và dữ liệu API. Không sửa shared san_pham.js, Backend, database, Header/Hero/Footer.

Tạo ba PNG alpha riêng trong app/static/hinh_anh/sanpham: cotton-basic-tach-nen.png, polo-premium-tach-nen.png, oversize-tach-nen.png (1086×1448), bằng imagegen tích hợp từ ba ảnh cũ; giữ bản gốc. Đây là ảnh minh họa danh mục, không phải tài nguyên sản phẩm mới trong database.

Đã rà soát cú pháp JS bằng node --check. Công cụ browser tích hợp không khởi động được do lỗi sandbox; dùng Chrome headless/CDP để chụp trước/sau, xem ảnh ở 375/768/1280/1440/1920px. scrollWidth bằng viewport ở các cỡ này; ảnh danh mục tải được. Quan sát computed style hover: scale 1.04, mũi tên rgb(124,255,79), nền rgb(242,242,242), border 0px. Chỉ đọc GET và rà soát trình bày; không chạy pytest, test suite, kiểm thử nghiệp vụ hay SQL Server integration. Chưa xác minh Edge/Firefox, thiết bị thật hoặc mọi ảnh có thể được tải lên sau này.

Vấn đề dữ liệu còn tồn tại: GET /san-pham/1..3/hinh-anh trả mảng rỗng; ảnh demo của sản phẩm 4..8 dùng data:image/svg+xml mà hàm dia_chi_anh hiện chỉ hỗ trợ HTTP(S) và đường dẫn file. Lưới giữ thông báo thiếu/lỗi ảnh; không sửa hàm dùng chung hoặc gán ảnh khác trong phạm vi UI này. Cần bổ sung ảnh hàng hóa hợp lệ qua luồng quản trị ở nhiệm vụ riêng để có lưới ảnh thật đồng nhất.


## Thu nhỏ ba ô danh mục — 05/12/2026

Đã sửa trang_chu.css: khung ảnh danh mục 4:3, max-height 320px thay khung dọc 4:5; tên giảm 19→17px desktop, margin-top 16→12px. Áo thu nhỏ theo khung bằng contain, không cắt/biến dạng. Giữ ảnh tách nền, ba cột desktop, lưới sản phẩm và các khu vực khác. Chỉ rà soát CSS vừa sửa, không chạy test hoặc chụp lại browser trong lần chỉnh này.


## Ba section khám phá trang chủ — 05/12/2026

Đã áp dụng premium-frontend-ui và web-design-reviewer trong phạm vi HTML/CSS/JS thuần. index.html thêm Before/After tương tác, ba mockup cảm hứng Streetwear/Minimal/Creative; thay khối quy trình cũ bằng timeline ba bước, giữ anchor #quy-trinh. Header, Hero, 4 lợi ích và Footer không đổi. Trang_chu.css bổ sung bố cục scoped theo các class mới, responsive và reduced-motion. Tạo app/static/js/kham_pha.js nạp riêng tại trang chủ, quản lý Pointer Events/range và IntersectionObserver; không phụ thuộc API, JWT hoặc module tải sản phẩm.

Tái sử dụng ảnh áo trắng tách nền và họa tiết SVG nội tuyến. Before/After dùng cùng ảnh ở hai lớp để khớp góc chụp/tỷ lệ; lớp sau có họa tiết, thay tỷ lệ bằng clip-path. Không tạo ảnh sản phẩm mới trong database. Mọi mẫu có chú thích minh họa; CTA đi theo luồng chọn áo thiết kế hiện có, không tự nạp/lưu mẫu vào editor.

Đã rà soát cú pháp module mới bằng node --check. Chụp và xem trực quan qua Chrome headless/CDP trên localhost:5173 ở 1280px và 375px: chiều rộng nội dung bằng viewport, ảnh/SVG hiển thị, range được bật, các mục reveal hiện sau khi cuộn, timeline đổi cột đúng bố cục. Đây chỉ là rà soát trình bày, không chạy test suite/pytest hoặc kiểm thử SQL Server; không thao tác ghi dữ liệu. Chưa xác minh cảm ứng trên thiết bị thật, kéo bằng chuột/bàn phím trong browser tương tác, Edge/Firefox hoặc thông báo screen reader. Đã rà soát source cho các cơ chế này, không khẳng định đã kiểm thử tương tác toàn diện.

Cập nhật UI_UX.md và LICH_SU_PROMPT.md. Vấn đề ảnh sản phẩm thiếu/lỗi từ nhiệm vụ trước vẫn giữ nguyên, ngoài phạm vi ba section cảm hứng.


## Đưa sản phẩm cuối trang, bỏ thanh range dưới ảnh — 05/12/2026

Đã chuyển nguyên section #san-pham xuống sau timeline, trước Footer trong index.html; không đổi nội dung truy vấn hoặc liên kết sản phẩm. Bỏ input range bên dưới Before/After, chuyển nút tròn thành button role=slider. kham_pha.js cập nhật ARIA/tỷ lệ và phím điều hướng, giữ Pointer Events cho chuột/cảm ứng. trang_chu.css giữ nút 44px trong khung và bỏ CSS của range cũ. Header/Hero/lợi ích/API không đổi. Đã rà soát cú pháp JS bằng node --check và thứ tự HTML, không chạy test hoặc kiểm tra browser mới trong lần chỉnh này. Cập nhật UI_UX.md và LICH_SU_PROMPT.md.


## Sắp thứ tự và đa dạng ảnh trang chủ — 05/12/2026

Đã sửa index.html và trang_chu.css; thêm 6 PNG trong app/static/hinh_anh/kham_pha. Thứ tự: Header → Hero → lợi ích trắng → Before/After → phong cách → timeline → danh mục → sản phẩm → Footer đen. Header, nội dung/ảnh Hero, logo TDO, JS và luồng API không đổi. Không sửa Backend/database.

Lợi ích trắng/chữ đen/icon xanh đậm. Tăng áo so sánh đồng đều hai lớp scale 1.18, khung tối đa 480px desktop và 380px mobile. Thay ảnh lặp bằng 3 phong cách áo khác nhau và 3 cảnh đúng các bước chọn áo/thiết kế/mặc áo. Ảnh AI có chú thích minh họa, không thay ảnh sản phẩm từ API. Đã giảm khoảng cách section. Ảnh phong cách 1122×1402, timeline 1448×1086, khai báo kích thước đúng và loading=lazy. Prompt đầy đủ và đường dẫn ở LICH_SU_PROMPT.md.

Rà soát source và chụp/xem bố cục Chrome headless ở 1280px và 375px. Chiều rộng nội dung bằng viewport, ảnh mới hiển thị, slider bật, reveal hiện sau cuộn. Đã sửa ảnh nằm trong khung vuông để object-position hoạt động đúng. Không chạy test suite/pytest, kiểm thử nghiệp vụ hoặc SQL Server integration. Chưa xác minh tablet/màn hình rộng trong lần này, Edge/Firefox hoặc cảm ứng trên thiết bị thật. Vấn đề ảnh catalogue thiếu/lỗi đã ghi ở nhiệm vụ trước vẫn ngoài phạm vi.


## Trả thanh lợi ích về nền đen — 05/12/2026

Đã sửa riêng wrapper lợi ích trong index.html và trang_chu.css: đổi class loi-ich-trang thành loi-ich-mo-dau, dùng token tối hiện có, bỏ các override chữ/icon cho nền trắng. Khôi phục đường viền nhẹ của thanh lợi ích. Giữ thứ tự section, Header/Hero/logo, ảnh mới và nội dung trắng bên dưới. Chỉ rà soát source; không chạy test, không kiểm tra browser mới trong lần này. Cập nhật UI_UX.md và LICH_SU_PROMPT.md.


## Tinh chỉnh tỷ lệ phong cách và timeline — 05/12/2026

Đã dùng premium-frontend-ui và web-design-reviewer để rà soát đúng hai section. Chỉ sửa app/static/css/trang_chu.css: container phong cách tối đa 1200px, ảnh 4:5, gap 32/24px, tiêu đề tối đa 36px; container timeline tối đa 1160px, ảnh max-width 480px và aspect-ratio 4:3 thay height 260/240px, ảnh contain; circle 40/36px, nội dung căn giữa theo ảnh. Giữ nguyên toàn bộ tài nguyên, HTML/JS, Header/Hero/logo, lợi ích đen, Before/After, thứ tự section và API.

Rà soát trực quan trước/sau qua Chrome headless/CDP tại localhost:5173. Đã xem ảnh ở 1280/375/768/1920px; scrollWidth bằng viewport. Ở 1920px, DOM ghi nhận container phong cách 1200px, ảnh 378.66px, heading 36px; timeline 1160px, ảnh 480×360px, circle 40px. Ở 768px, container 704px, ảnh timeline 312×234px, circle 36px. Mobile xếp theo bố cục cũ, ảnh giữ tỷ lệ. Không chạy test suite/pytest, test nghiệp vụ hoặc SQL Server integration; chỉ rà soát trình bày và source. Chưa xác minh Firefox/Edge, thiết bị thật hoặc mọi kích thước trung gian. Cập nhật UI_UX.md và LICH_SU_PROMPT.md, không commit/push.


## Đồng nhất chiều rộng các section — 05/12/2026

Chỉ sửa app/static/css/trang_chu.css: bỏ width riêng 1200px của phong cách, 1160px của timeline và override container mobile tương ứng. Hai section tự dùng chung .khung như các section khác, cùng max 1440px và lề 32px desktop/16px mobile. Đổi khung ảnh phong cách sang 4:3, contain/căn giữa để giữ đầy đủ ảnh gốc. Timeline giữ nguyên tỷ lệ 4:3, max-width ảnh 480px và bố cục xen kẽ/đường giữa. Không đổi HTML/JS, tài nguyên, nội dung, màu, thứ tự hoặc Backend/API/database. Rà soát CSS và selector liên quan, không chạy test hoặc kiểm tra browser mới trong nhiệm vụ này. Các ảnh chụp/kích thước ghi trong nhiệm vụ trước không phải kết quả hiện tại. Cập nhật UI_UX.md và LICH_SU_PROMPT.md.


## Nâng chất khung ảnh và card dáng áo — 05/12/2026

Đã sửa app/static/index.html và app/static/css/trang_chu.css. Sáu ảnh phong cách/timeline được bọc bằng khung-anh-mem và anh-trong-khung: một nền đệm #F5F5F2, padding 20–28px, bo 22px, bóng alpha .035; vùng trong không thêm nền/viền, ảnh contain 4:3. Timeline tăng riêng nền đệm theo padding để giữ ảnh bên trong tối đa 480px; không thu hẹp section hoặc đổi container chung.

Card dáng áo theo lookbook: nền ảnh #F3F3F1, bo 24px, tỷ lệ 6:5/max-height 400px, padding ảnh 20–28px. Tên 17–20px, cách ảnh 20px, icon 18px/nét 1.6. Hover có chuột và no-preference: nâng card 3px, áo scale 1.025, bóng nhẹ, icon xanh lá. Reduced-motion và focus hiện có được giữ. Không thay text, các dáng áo/ảnh, thứ tự, liên kết, nguồn dữ liệu, JS, Backend/API/database. Lưới sản phẩm và Header/Hero/lợi ích/Before-After/Footer giữ nguyên.

Đã rà soát nhanh markup sáu khung và cascade CSS vừa sửa. Không chạy test, không tạo test file, không kiểm tra browser mới trong nhiệm vụ này; responsive được triển khai bằng clamp và grid/media query hiện có, chưa xác minh hiển thị thực tế lần này. Kết quả browser trước không phải kết quả của lần thay khung ảnh này. Cập nhật UI_UX.md và LICH_SU_PROMPT.md, không commit/push.


## Mở rộng nền của ba ảnh phong cách — 05/12/2026

Đã dùng imagegen tích hợp chỉnh ba ảnh dọc thành ảnh nền mở rộng 9:7, giữ bản gốc. Lưu app/static/hinh_anh/kham_pha/phong_cach_streetwear_mo_rong.png, phong_cach_minimal_mo_rong.png, phong_cach_creative_mo_rong.png (1422×1106). Đã xem từng ảnh đầu ra trước khi kết nối.

Sửa index.html để tham chiếu ảnh mới và kích thước PNG đúng. Sửa riêng CSS .anh-cam-hung để ảnh phủ tới mép nền đệm, giữ kích thước khung hiện tại, bo ngoài và hover; không còn ảnh dọc nhỏ nằm giữa khối nền trơn. Giữ timeline, card dáng áo, container, thứ tự, Header/Hero/logo, Backend/API/database. Không sửa JS.

Chỉ rà soát ảnh tài nguyên, đường dẫn và source; không chạy test hoặc kiểm tra browser mới. Cập nhật UI_UX.md và LICH_SU_PROMPT.md; không commit/push.


## Sửa ảnh phong cách hở mép phải — 05/12/2026

Nguyên nhân: img {max-width:100%} trong chung.css giới hạn ảnh theo span bên trong, chặn width calc cộng padding; inset âm vẫn áp dụng nên ảnh chỉ tới mép trái và hở bên phải. Chỉ thêm max-width:none tại .anh-cam-hung img trong trang_chu.css. Giữ nguyên ba ảnh mở rộng, HTML, timeline và phần còn lại.

Đã rà soát trực quan Chrome headless tại 1280px/375px. Ở cả ba card, DOM ghi nhận leftGap/rightGap/topGap/bottomGap đều 0; chiều rộng ảnh bằng khung (384px desktop, 343px mobile). Đã xem ảnh chụp desktop, không còn dải trống bên phải. Không chạy test suite/pytest hoặc kiểm thử nghiệp vụ/database. Chưa xác minh browser khác hoặc thiết bị thật. Cập nhật UI_UX.md và LICH_SU_PROMPT.md.


## Giai đoạn 3.1 — Nền tảng công cụ thiết kế TDO (05/12/2026)

### Đã triển khai ở source

- Bố cục studio gọn: topbar TDO/tên/thao tác, panel chọn áo-công cụ-lớp bên trái, Canvas sáng ở giữa, thuộc tính và giá bên phải. Giữ homepage/logo/Design System.
- Fabric.js 5.3.0: ảnh áo thật, đường vùng in nét đứt, chọn vùng, zoom/căn giữa/ResizeObserver theo pixel ảnh gốc; nền áo/vùng hướng dẫn tách khỏi thành phần khách hàng.
- Nhận san_pham/bien_the từ URL; Fetch các API sản phẩm/biến thể/ảnh/vùng/màu/cỡ hiện có. Chọn đúng cặp màu/cỡ, giá/tồn theo biến thể; có loading/empty/error và kiểm tra dữ liệu thuộc sản phẩm.
- Bốn góc nhìn trong giao diện. Vùng mặt trước gồm mat_truoc/nguc_trai/nguc_phai; ba góc còn lại theo tên. Chỉ hiển thị bản ghi vùng có thật, không giả định sản phẩm nào cũng có đủ sáu vùng.
- Ảnh ưu tiên đúng biến thể, có thể dùng ảnh chung và ghi nhãn rõ. Thiếu ảnh/vùng, URL không hợp lệ, vùng vượt ảnh hoặc ảnh tải lỗi đều thông báo; không tạo ảnh thay thế.
- Cấu trúc dữ liệu trong bộ nhớ có góc nhìn, ma_vung_thiet_ke đang chọn, metadata ảnh theo góc và mảng thành phần độc lập; chưa tạo thành phần. Bảng mức phí in thực tế, chưa có thành phần nên chưa phát sinh phí; Backend vẫn quyết định giá chính thức.
- Responsive CSS desktop/tablet/mobile, nhãn/tooltip, focus, disabled và reduced-motion. Đây là triển khai source, chưa xác nhận hiển thị trình duyệt.

### Phạm vi chưa bật và khác biệt với tài liệu giai đoạn cũ

HTML hiện nạp controller nền tảng mới. Upload/chữ/kéo thả/Undo/Redo/lưu/sao chép/thêm giỏ và chỉnh thuộc tính đều chưa mở đúng yêu cầu 3.1. Không có request ghi. Source controller, dữ liệu và lớp Canvas nâng cao cũ vẫn giữ, chưa tích hợp lại với UI mới.

Mở bản đã lưu bằng ?ban hiện báo chưa hỗ trợ; liên kết bản thiết kế từ Tài khoản chưa dùng được trên entry này. Không giả lập tải bản hoặc ghi đè dữ liệu. Các mô tả tính năng đầy đủ ở phần giai đoạn 3 trước đây được giữ như lịch sử, không phải trạng thái chức năng đang bật; FRONTEND.md và THIET_KE_CANVAS.md đã ghi đính chính.

### Backend còn thiếu, đề xuất bước sau

- Ảnh sản phẩm: enum ghi chỉ có mat_truoc/mat_sau/ben_hong/chi_tiet/khac, không phân biệt ảnh hai tay. UI tay báo rõ, không dùng ảnh bên hông hoặc lật ảnh. Cần được chấp thuận mở rộng hợp đồng và bổ sung ảnh thật theo bên người mặc trước khi hiển thị đầy đủ.
- Thành phần thiết kế: MatThietKe chỉ có mat_truoc/mat_sau. Cần thống nhất và phê duyệt hợp đồng mặt tay trước khi triển khai lưu thành phần tay. Không sửa schema/DB trong nhiệm vụ.
- Tọa độ vùng chưa có phiên bản đơn vị được lưu ở Backend; tiếp tục quy ước pixel đã chốt, chỉ kiểm tra nằm trong kích thước ảnh, không tự chuyển đổi dữ liệu cũ. Cần xác nhận cấu hình ảnh/vùng thực tế bởi quản trị.
- Chưa kiểm tra dữ liệu hoặc schema SQL Server thực tế, không khẳng định có đủ ảnh/vùng/giá. CDN và ảnh ngoài cần truy cập được/CORS phù hợp.

### File và xác minh

Tạo mới trong nhiệm vụ: app/static/js/thiet_ke_nen_tang.js.
Sửa: app/static/trang/khach_hang/thiet_ke.html, app/static/css/thiet_ke.css; thêm lớp nền tảng vào app/static/js/thiet_ke_canvas.js, giữ lớp cũ.
Cập nhật: docs/UI_UX.md, docs/FRONTEND.md, docs/THIET_KE_CANVAS.md, docs/TIEN_DO.md, docs/LICH_SU_PROMPT.md. Không sửa homepage/Backend/API/Models/Schemas/database hoặc JWT.

Đã rà soát cú pháp hai module JS bằng node --input-type=module --check, đối chiếu ID HTML và import tương đối (không thiếu ID tham chiếu, không trùng ID, đường dẫn import tồn tại); đọc logic async/giá/viewport và CSS responsive. Không chạy test/pytest, không tạo test file, không chạy trình duyệt hoặc gọi API thật, không kiểm thử SQL Server, không commit/push. Các kiểm tra hiển thị trình duyệt ghi ở nhiệm vụ trang chủ trước không thuộc nhiệm vụ này.

Tiếp theo khi được giao: xác nhận hợp đồng/dữ liệu ảnh các góc; nối lại có chọn lọc công cụ và dữ liệu thiết kế nâng cao, giữ bất biến bản đã đặt và cơ chế khóa Backend. Không tự triển khai các bước đó ở 3.1.


## Task 3.2 — Canvas tương tác (05/12/2026)

Đã triển khai source trên nền 3.1: upload/bộ chọn/kéo thả, thư viện ảnh riêng qua JWT, thêm ảnh vừa vùng và giữ tỷ lệ; thêm/sửa IText trực tiếp hoặc qua panel, chọn font/cỡ/màu; kéo/resize/xoay, nhân bản/xóa thành phần, sắp lớp, căn giữa vùng, nhập thuộc tính và phím Delete có bảo vệ lúc nhập chữ. Danh sách lớp theo góc; mỗi thành phần giữ mã vùng; giới hạn bốn góc sau xoay tái dùng helper hình học. Giữ dữ liệu RAM khi đổi mặt, cập nhật giá theo vùng dùng một lần. Có cảnh báo trước khi đổi sản phẩm làm mất nháp và khi rời trang. Chuẩn bị payload whitelist cho Task 3.3, chưa gửi lưu.

Tạo app/static/js/thiet_ke_tuong_tac.js; sửa thiet_ke_nen_tang.js, thiet_ke.html, thiet_ke.css. Cập nhật FRONTEND.md, TIEN_DO.md, LICH_SU_PROMPT.md và ghi phạm vi mới vào UI_UX.md. Không sửa homepage/Backend/API/database/JWT.

Giới hạn: Schema chưa có đậm/nghiêng/căn lề nên chưa bật; chưa hỗ trợ lưu thành phần tay hoặc ảnh tay do hợp đồng hiện tại. Lưu/mở lại/sao chép bản/Undo/Redo/thêm giỏ tiếp tục khóa. Mất RAM khi refresh/đóng tab; ảnh upload thành công vẫn tồn tại trong thư viện Backend. Font hệ thống có thể khác giữa thiết bị. Chưa có kiểm tra hình học ở Backend.

Đã kiểm tra cú pháp hai module bằng node --check, đối chiếu tĩnh ID HTML không thiếu/trùng và import tồn tại; rà soát logic hình học/async và whitelist Schema. Không chạy test/pytest hoặc viết test, không mở trình duyệt, không gọi API thật hoặc kiểm thử SQL Server, không commit/push. Chưa xác minh upload/JWT qua mạng, IME, touch, thao tác Canvas và responsive trên thiết bị thật.

Bước tiếp theo chỉ khi được giao: Task 3.3 kiểm tra toàn bản rồi nối lưu/mở lại theo cơ chế bảo toàn thiết kế hiện có; hợp đồng ảnh/góc tay cần phê duyệt riêng.


## Task 3.3 — Tiếp nối Task 3.1/3.2 (05/12/2026)

Đã triển khai ở source frontend lưu lần đầu/cập nhật cùng mã, đồng bộ thêm-sửa-xóa thành phần mọi mặt hỗ trợ qua helper API hiện có; thông báo lưu một phần và chặn retry khi chưa rõ kết quả; trạng thái lưu và cảnh báo rời trang. Mở liên kết bản trong tài khoản, khôi phục metadata/biến thể và thành phần; khóa bản đã đặt, sao chép qua API hiện có rồi mở bản mới. Undo/Redo toàn bản tối đa 40 thao tác cùng phím tắt, không ghi API từng thao tác. Giữ nền tảng và công cụ 3.1/3.2.

File sửa trong nhiệm vụ này gồm app/static/js/thiet_ke_nen_tang.js, app/static/js/thiet_ke_tuong_tac.js, app/static/trang/khach_hang/thiet_ke.html, app/static/css/thiet_ke.css và bốn tài liệu FRONTEND.md, TIEN_DO.md, NGHIEP_VU.md, LICH_SU_PROMPT.md. Tận dụng thiet_ke_du_lieu.js và liên kết khach_hang.js đã có. Trước nhiệm vụ Git đã có sửa AGENTS.md, ba tài liệu và nhiều thư mục untracked, gồm toàn bộ app/static; các thay đổi đó được giữ.

### Nguyên nhân giới hạn hai tay áo

- app/schemas/hinh_anh_san_pham.py, LoaiAnhSanPham chỉ nhận mat_truoc/mat_sau/ben_hong/chi_tiet/khac. API tạo/cập nhật ảnh dùng schema này. ben_hong không phân biệt bên theo người mặc.
- app/schemas/thiet_ke.py, MatThietKe chỉ nhận mat_truoc/mat_sau cho POST/PATCH thành phần. API kiểm tra vùng thuộc sản phẩm, chưa kiểm tra mapping vị trí với mặt.
- database/01_KhoiTaoDatabase.sql dòng 291 và 343 có CK_ChiTietBanThietKe_Mat và CK_HinhAnhSanPham_LoaiAnh tương ứng, chặn tay trái/phải. Models dùng VARCHAR(20), đủ độ dài nhưng chưa khai báo hai CHECK này trong ORM.
- VungThietKe đã đủ sáu vị trí ở schema và CHECK SQL dòng 423. Không cần bịa vùng hay thêm giá/tọa độ mặc định. Chưa kiểm tra metadata hoặc bản ghi database đang chạy, kết luận ràng buộc dựa trên source SQL hiện có.

Phương án đã trình là mở rộng enum ảnh/thành phần với tay_trai/tay_phai, đồng bộ Models/SQL khởi tạo và migration hai CHECK, giữ ben_hong/dữ liệu cũ, kiểm tra metadata thực tế trước khi áp dụng. Người dùng chọn “Chỉ làm frontend Task 3.3, để Backend sau”. Vì vậy phần hai tay chưa hoàn tất, chưa sửa Backend hoặc tạo/áp dụng migration. Cần ảnh thật và vùng hợp lệ trước khi dùng tay áo sau này.

### Giới hạn và xác minh

API lưu chưa nguyên tử/idempotency/version server. Dấu vết client không loại trừ ghi đồng thời giữa các request. Bản cũ thiếu metadata/biến thể, thành phần không hỗ trợ hoặc sản phẩm/biến thể/ảnh không còn khả dụng chưa thể khôi phục đầy đủ và cần xử lý dữ liệu có xác nhận. Bản đã đặt được xem theo cấu hình hiện tại; chưa phải preview dữ liệu sản xuất được bảo toàn. GET chưa có cờ khóa, UI đọc đơn và dựa vào khóa Backend khi ghi.

Đã rà soát cú pháp JS và logic/ID/import tĩnh. Không chạy test, viết test, browser, API thật hay kiểm thử SQL Server. Không commit/push. Task 3.4 thêm giỏ chưa triển khai. Các mục trạng thái giai đoạn cũ ở phía trên là lịch sử, mô tả mới này áp dụng cho entry studio hiện tại.


## Hoàn thiện phần còn dang dở Task 3.3 — 05/12/2026

Đã đọc lại AGENTS.md, tiến độ, các mục nghiệp vụ/UI/Frontend/lịch sử liên quan và Git diff. Task 3.3 đã có phần lớn source từ lượt trước; lượt này chỉ sửa ba module JS liên quan, giữ các thay đổi Git có sẵn.

- thiet_ke_nen_tang.js khóa đổi sản phẩm/biến thể/góc và thao tác lưu/sao chép trong lúc khôi phục hoặc công cụ đang bận; kết thúc sửa chữ và ghi lịch sử trước khi đổi góc. Đặt lại lịch sử cả khi bỏ chọn sản phẩm. Sau lưu, lấy tên đã chuẩn hóa từ response để mốc đã lưu khớp dữ liệu máy chủ.
- thiet_ke_tuong_tac.js dùng trạng thái tạm khóa riêng khi tải/khôi phục/lưu. Trước đó dùng chi_xem cho cả lúc khôi phục khiến kiểm tra vùng của bản có thể sửa bị bỏ qua khi vẽ; nay chi_xem dành cho bản bị khóa hoặc kết quả chưa rõ, kiểm tra vùng của bản có thể sửa vẫn chạy. Thao tác bất đồng bộ thông báo trạng thái bận cho controller.
- thiet_ke_du_lieu.js kiểm tra mã bản/mã thành phần trả về và đối chiếu GET cuối với tên, metadata cùng toàn bộ trường của các thành phần dự định lưu. Chỉ trả thành công khi khớp toàn bộ; sai lệch được xử lý theo nhánh lưu chưa đầy đủ và chặn ghi tiếp.

Đã rà cú pháp ba module JS và ID/import tĩnh. Không chạy test hoặc tạo file test, không chạy trình duyệt/API thật/SQL Server. Frontend Task 3.3 đã hoàn thiện ở source trong phạm vi Backend hiện có. Hai tay tiếp tục chờ Backend theo xác nhận trước, bản cũ thiếu metadata/biến thể vẫn cần làm rõ dữ liệu, API lưu nhiều request vẫn chưa nguyên tử. Chưa triển khai Task 3.4, không commit/push.


## Task 3.4 — Giá thiết kế và thêm giỏ (05/12/2026)

Đã triển khai source frontend trên studio 3.1–3.3 hiện tại.

- Giá dự kiến dùng GiaBan biến thể và GiaIn theo tập mã vùng trong toàn bộ mảng thành phần, mỗi mã một lần. Vùng chưa dùng hiển thị phí 0 cùng mức in cấu hình. Có giá áo, phí từng vùng, tổng phí in, đơn giá, số lượng và tổng tiền. Cập nhật khi thêm/xóa/Undo/Redo, đổi biến thể hoặc nhập số lượng. Dùng BigInt theo phần trăm đồng như helper tiền hiện có, Backend dùng Decimal và quyết định giá chính thức.
- Nút thêm giỏ kiểm tra vai trò khách hàng qua auth/me, số lượng nguyên 1..2147483647, biến thể đang mở bán/tồn mới nhất và tổng số áo cùng biến thể trong giỏ. Bản có thể sửa được lưu bằng luu_thiet_ke/luu_ban Task 3.3, giữ mã hiện tại và chỉ POST giỏ khi lưu đã thành công. Bản đã đặt mở thành công có thể dùng dữ liệu đã lưu, kiểm tra dấu vết GET trước khi thêm và giữ khóa chỉnh sửa.
- POST /gio-hang/chi-tiet chỉ gửi ma_ban_thiet_ke, ma_bien_the, so_luong. Khóa điều khiển trong toàn bộ luồng kiểm tra/lưu/thêm, chặn nhấn lại cùng trạng thái đã thêm thành công cho đến khi thay đổi thiết kế/biến thể/số lượng. Lỗi API được hiển thị thật. Kết quả POST không rõ do mạng/timeout/5xx bị chặn gửi lại trong phiên để đối chiếu giỏ.
- Header studio đọc tong_so_luong bằng GET /gio-hang khi mở trang và sau khi thêm. POST đã thành công nhưng GET số lượng thất bại vẫn báo thêm thành công kèm lỗi tải số lượng, không gửi lại POST. Hiển thị đơn giá Backend và thành tiền của số áo vừa thêm, có tiếp tục thiết kế và đi đến giỏ.
- Bổ sung trang gio_hang.html và module gio_hang.js đọc giỏ thật, hiển thị SKU/thiết kế, giá áo/phí các vùng/đơn giá/số lượng/thành tiền/tổng tiền hàng. Có tải lại và liên kết quay về đúng bản thiết kế. Đây là trang xem giỏ, các thao tác sửa/xóa/checkout chưa triển khai trong nhiệm vụ này.

File sửa gồm app/static/js/thiet_ke_nen_tang.js, app/static/trang/khach_hang/thiet_ke.html, app/static/css/thiet_ke.css. File mới gồm app/static/js/gio_hang.js và app/static/trang/khach_hang/gio_hang.html. Cập nhật FRONTEND.md, TIEN_DO.md và LICH_SU_PROMPT.md.

Giới hạn còn lại: công thức phí không lọc mặt nên bao gồm mọi mã vùng có thành phần, nhưng tạo/lưu thành phần hai tay vẫn chờ Backend theo xác nhận trước. Không có ảnh/vùng thay thế. API lưu thiết kế nhiều request và API thêm giỏ chưa có idempotency/version server; sau kết quả không rõ cần kiểm tra giỏ trước khi thao tác lại, tải lại trang không bảo đảm chống gửi lặp phía server. Tiếp tục sửa bản chưa đặt đang được giỏ tham chiếu vẫn dùng cùng bản theo nghiệp vụ hiện có. GET giỏ báo giá toàn bộ, có thể trả lỗi khi dòng cũ thiếu vùng/giá, lúc đó hiển thị lỗi thật.

Đã rà soát cú pháp JS và đối chiếu tĩnh ID/import/đường dẫn. Không chạy test, không tạo test file, không mở browser/gọi API thật hoặc SQL Server. Chưa xác minh giao diện/tương tác/mạng thực tế. Không sửa homepage/Backend/database/API, không commit/push. Giữ các thay đổi Git có sẵn.


## Task 3.5 — Backend thiết kế hai tay áo (05/12/2026)

### Đã triển khai

Nguyên nhân gồm enum ảnh/thành phần và CK_HinhAnhSanPham_LoaiAnh, CK_ChiTietBanThietKe_Mat chỉ nhận hai mặt/ảnh bên hông không phân biệt bên. Vùng đã đủ sáu vị trí. BanThietKe và schema sản xuất đã có mảng chi tiết cùng chuỗi metadata, sao chép/bảo toàn đọc tất cả dòng nên không cần thêm cột hoặc thay cấu trúc sản xuất.

Đã mở rộng enum ảnh và thành phần, đồng bộ CHECK Models và SQL khởi tạo. Bổ sung mapping sáu vị trí/bốn góc trong services/thiet_ke.py, kiểm tra đúng mặt khi API POST/PATCH thành phần, báo giá và bảo toàn sản xuất. Sao chép giữ toàn bộ trường/mã vùng/hình học/lớp, tạo dòng độc lập cho cả bốn mặt theo luồng đã có. Snapshot cũ được đọc lại và giữ nguyên, không tái tạo. Checkout tiếp tục dùng cùng Session/transaction/khóa hiện có. Không đổi đơn giá đơn cũ.

Frontend studio kích hoạt ảnh/lưu/mở lại hai tay trong thiet_ke_nen_tang.js, tái dùng công cụ 3.2 và lưu 3.3, giá/thêm giỏ 3.4. Không dựng ảnh hay vùng. Chưa bổ sung ảnh tay thực tế, quản trị cần cấu hình ảnh tay và vùng in hợp lệ.

### Migration đã áp dụng

File database/18_1_HaiTayAo.sql kiểm tra tên database, hai bảng/kiểu VARCHAR(20) NOT NULL; mở rộng hai CHECK nhận tay_trai/tay_phai, giữ giá trị cũ, dùng WITH CHECK trong một transaction có rollback. Không có DML sửa dữ liệu, không thêm cột, không DROP bảng. SQL khởi tạo đã đồng bộ, Models VungThietKe cũng khai báo CHECK sáu vị trí đã có trong SQL.

Đã báo nội dung qua câu hỏi, người dùng chọn “Áp dụng migration trên database chính”. Đối chiếu metadata trước chạy xác nhận database TshirtDesignOrdering, hai cột varchar(20) NOT NULL và CHECK cũ đang bật/trusted. Đã chạy migration bằng kết nối Windows hiện có, commit và đọc lại xác nhận hai CHECK có tay_trai/tay_phai, is_disabled=0, is_not_trusted=0. Đây là áp dụng migration và đối chiếu metadata, không phải kiểm thử tích hợp nghiệp vụ. Không chạy test.

## Task 4.1 — Hoàn thiện giỏ hàng (05/12/2026)

Đã mở rộng gio_hang.html/gio_hang.js hiện có, thêm css/gio_hang.css. Giỏ hai cột sản phẩm/tóm tắt, responsive một cột; ảnh thật theo biến thể/chung, tên áo/màu/cỡ/SKU, nhãn áo trơn/thiết kế, giá áo/phí từng vùng gồm tay/đơn giá/thành tiền. Liên kết xem bản, tăng/giảm/nhập số lượng và xóa qua API hiện có. Header và tóm tắt lấy số áo/tiền hàng Backend sau GET; cảnh báo giá thay đổi từ gia_da_thay_doi và giá lúc thêm. Có trống/lỗi/tải lại, metadata ảnh/tên lỗi có thông báo. Nút đặt hàng disabled dành Task 4.2.

Thao tác ghi được tuần tự hóa trong tab, khóa điều khiển khi bận, PATCH số tuyệt đối và Backend kiểm tra tổng tồn. Sau ghi GET lại báo giá, không dùng giá cũ trong response PATCH để thay báo giá hiện tại. Lỗi ghi không rõ kết quả/GET sau ghi thất bại khóa thao tác, ẩn tổng chưa xác định và yêu cầu đọc lại. Chưa xử lý sửa/xóa trực tiếp khi API GET toàn giỏ bị chặn bởi dữ liệu lịch sử thiếu vùng/giá, hiển thị lỗi thật từ Backend.

### File và xác minh chung

Backend sửa app/models/san_pham.py, app/models/thiet_ke.py, app/schemas/hinh_anh_san_pham.py, app/schemas/thiet_ke.py, app/api/thiet_ke.py, app/services/thiet_ke.py, app/services/tinh_gia.py, app/services/san_xuat.py. SQL sửa 01_KhoiTaoDatabase.sql và tạo 18_1_HaiTayAo.sql. Frontend sửa thiet_ke_nen_tang.js, gio_hang.js, gio_hang.html, tạo css/gio_hang.css. Cập nhật bốn tài liệu nghiệp vụ/Frontend/tiến độ/lịch sử.

Rà cú pháp Python bằng ast, import Backend thành công; kiểm tra cú pháp JS và ID/import tĩnh. Không chạy test, tạo test, browser hoặc gọi API nghiệp vụ thật. Chưa kiểm chứng tương tác/touch/responsive và toàn luồng HTTP/checkout trên dữ liệu tay áo thực tế. Kiểm tra hình học Backend vẫn chưa có, client giữ giới hạn vùng. API lưu nhiều request/idempotency/version chưa thay đổi, bản cũ thiếu metadata không tự chuyển đổi. Giữ thay đổi Git có sẵn, không sửa homepage, không thanh toán/mã giảm giá, không commit/push.


## Task 4.2 — Đặt hàng từ giỏ hiện tại (05/12/2026)

Đã triển khai source frontend trang dat_hang.html, module dat_hang.js và CSS riêng dat_hang.css. Nối nút tiến hành đặt hàng trong gio_hang.html/gio_hang.js, khóa khi giỏ trống/chưa đối chiếu hoặc đang ghi. Khi quay lại giỏ bằng lịch sử trình duyệt, GET cập nhật lại trạng thái.

- Desktop hai cột, thông tin giao hàng bên trái/tóm tắt áo và tiền bên phải, nền nội dung #FFFFFF và nhận diện TDO hiện có; từ 900px xuống một cột. Tên người nhận tối đa 150, số điện thoại tối đa 20, địa chỉ tối đa 500, ghi chú tối đa 1000 đơn vị UTF-16 theo Schema; tên/địa chỉ không rỗng, điện thoại ASCII với dấu + đầu tùy chọn. Điền sẵn ho_ten/so_dien_thoai từ /auth/me. Không có API địa chỉ đã lưu nên khách nhập địa chỉ, không đọc trực tiếp database hoặc tự tạo endpoint.
- GET /gio-hang để hiển thị đầy đủ áo/màu/cỡ/số lượng/giá áo/phí từng vùng gồm tay/đơn giá/thành tiền/tiền hàng và giá thay đổi. Tên áo/màu/cỡ lấy từ API hiện có, thiếu metadata có nhãn tham chiếu và thông báo. Phí vận chuyển dự kiến 0.00 khớp service don_hang hiện tại; tổng chính thức lấy response POST đơn.
- Trước POST đọc lại giỏ, kiểm tra số lượng/tồn tổng cùng biến thể và trạng thái biến thể. Nếu giỏ hoặc giá đổi thì cập nhật tóm tắt để khách kiểm tra/xác nhận lại. Đây là kiểm tra client bổ sung; Backend tiếp tục quyết định giá/khóa tồn/bảo toàn sản xuất và commit toàn giao dịch.
- POST /don-hang chỉ gửi ten_nguoi_nhan, so_dien_thoai_nhan, dia_chi_giao_hang, ghi_chu và phuong_thuc_thanh_toan. Schema bắt buộc phương thức, chọn cố định cod và ghi rõ Thanh toán khi nhận hàng trên trang; đây là lựa chọn triển khai do chưa có chỉ định phương thức khác, không tích hợp cổng thanh toán hay mã giảm giá. Không gửi giá, dòng hàng hoặc tự trừ tồn/xóa giỏ từ frontend.
- Khóa form/nút xác nhận lúc kiểm tra/gửi, chặn gửi tiếp khi đã có đơn. Lỗi thông thường giữ nguyên các trường trong trang và không phát request sửa/xóa giỏ. Lỗi POST mạng/timeout/5xx hoặc phản hồi không rõ mã đơn được báo chưa xác định, khóa gửi lại và hướng dẫn đối chiếu tài khoản. Chỉ lưu dấu trạng thái gửi/mã giỏ/mã đơn theo tài khoản vào sessionStorage, không lưu tên/điện thoại/địa chỉ/ghi chú. Người dùng có nút xác nhận đã đối chiếu để đọc lại giỏ và tiếp tục, không tự retry POST.
- Thành công hiển thị ma_don, thông tin người nhận/địa chỉ/ghi chú, trạng thái/ngày/tổng từ response. Đổi URL thành ?don=<mã>, mở lại là GET chi tiết đơn theo quyền sở hữu, không gửi đơn lần nữa. Nút Xem đơn hàng mở cùng trang ở chế độ đọc, có Tiếp tục mua sắm. GET /gio-hang cập nhật Header sau thành công, lỗi đọc Header/chi tiết không đổi kết quả đặt thành công và không retry POST.

File mới gồm app/static/trang/khach_hang/dat_hang.html, app/static/js/dat_hang.js, app/static/css/dat_hang.css. File sửa gồm app/static/trang/khach_hang/gio_hang.html và app/static/js/gio_hang.js. Cập nhật FRONTEND.md, TIEN_DO.md và LICH_SU_PROMPT.md.

Giới hạn: API chưa có idempotency/version giỏ nên không bảo đảm chống gửi trùng giữa nhiều tab/thiết bị hoặc thay đổi giỏ sau bước đối chiếu; kết quả chưa rõ cần kiểm tra đơn trước khi gửi lại. Phiếu đã tạo chỉ có đơn giá/thành tiền lưu sẵn ở từng dòng, không có tách giá áo/phí in lịch sử; giao diện đọc đơn không suy ra từ giá hiện tại. Trường giao hàng chỉ giữ trong trang khi lỗi, không có nháp thông tin cá nhân sau reload. Không có API địa chỉ lưu sẵn. Chưa xác minh HTTP/IME/touch/responsive thực tế.

Chỉ rà cú pháp JavaScript, ID/import/đường dẫn và logic các file mới sửa. Không chạy test, tạo test, browser hoặc API thật, không sửa Backend/database, không refactor ngoài phạm vi, không commit/push. Giữ các thay đổi Git có sẵn.


## Task 4.3 — Đơn hàng cá nhân, xem thiết kế và hủy đơn (05/12/2026)

Đã triển khai source trang /trang/khach_hang/don_hang.html với js/don_hang.js, css/don_hang.css và module chỉ xem js/xem_san_xuat.js. Trang tài khoản liên kết đến trang quản lý đơn, nút Xem đơn hàng của 4.2 mở ?don=<mã> tại trang mới. Giữ chế độ đọc ?don cũ của 4.2 để các URL đã có vẫn dùng được. Liên kết đối chiếu kết quả đặt chưa rõ cũng mở trang đơn hàng.

- GET /don-hang/cua-toi cho danh sách, lọc trạng thái ở client bằng đúng bảy trạng thái trong Schema, giữ bộ lọc trên URL. GET /don-hang/{id} kiểm tra chủ sở hữu qua API. Có loading/lỗi/thử lại/rỗng, tải lại danh sách và chi tiết.
- Chi tiết dùng tên sản phẩm/màu/cỡ, số lượng, đơn giá và thành tiền đã lưu trong response. Hiển thị người nhận/điện thoại/địa chỉ/ghi chú, tiền hàng/phí vận chuyển/khoản giảm đã lưu/tổng, phương thức thanh toán thực tế từ cac_phuong_thuc_thanh_toan. Không suy ra trạng thái đã thanh toán. API chưa có trường phương thức nhận hàng riêng hoặc lịch sử chuyển trạng thái; chỉ hiển thị ngày đặt, cập nhật gần nhất và trạng thái hiện tại cùng thông báo giới hạn, không dựng mốc trung gian.
- POST /don-hang/{id}/huy dành cho cho_xac_nhan. POST /don-hang/{id}/yeu-cau-huy dành cho da_xac_nhan/dang_xu_ly chưa có yêu cầu chờ. Hộp thoại xác nhận gồm lý do 1..450 đơn vị UTF-16 theo Schema, khóa khi gửi và chặn đóng lúc ghi. Backend vẫn kiểm tra lịch sử sản xuất, quyền và trạng thái, tự hoàn tồn khi hủy thật. Frontend không PATCH trạng thái hoặc sửa tồn. Gửi yêu cầu thành công được báo chờ nhân viên, không gọi đó là đã hủy.
- Sau ghi GET lại chi tiết/danh sách, giữ đúng lọc và trạng thái mới, request danh sách cũ không ghi đè lần tải mới. Lỗi mạng/5xx/409/404 khóa thao tác cần đối chiếu đến khi đọc lại chi tiết; giữ lý do trong hộp thoại khi lỗi. Lỗi đọc sau POST không đổi kết quả đã được API xác nhận và không tự retry ghi.
- Xem thiết kế ưu tiên chi_tiet[].du_lieu_san_xuat. Module đọc ảnh nhúng/ảnh xem trước, vùng in, thuộc tính và thứ tự lớp đã bảo toàn; chọn bốn góc, vẽ bố cục chỉ xem bằng Fabric.StaticCanvas 5.3.0 và helper tai_anh có sẵn. Luôn có bảng dữ liệu thành phần đầy đủ. Metadata thiếu không tự quy đổi hệ tọa độ, ảnh thiếu không đọc ảnh upload hiện tại thay lịch sử. Snapshot hiện không chứa ảnh nền sản phẩm nên giao diện ghi rõ bố cục in trên nền trắng, không giả preview áo lịch sử. Font hiển thị vẫn phụ thuộc khả năng tải/có font trên thiết bị.
- Dòng thiết kế có snapshot được đặt lại qua POST /gio-hang/chi-tiet với mã bản cũ/mã biến thể/số lượng. Kiểm tra biến thể mở bán, tồn mới nhất gồm số đã có trong giỏ, Backend quyết định giá hiện tại; không sao chép hoặc sửa bản cũ/đơn cũ và không tự đặt đơn mới. Chặn bấm lặp cùng mã bản/biến thể/số lượng trong trang; lỗi POST chưa rõ khóa thêm lại trong trang và hướng dẫn kiểm tra giỏ. Header đọc lại số áo từ GET /gio-hang.
- Bản cũ thiếu snapshot được báo rõ, không có nút đặt lại trực tiếp, vẫn có liên kết Studio để xem cấu hình hiện tại hoặc sao chép theo chức năng có sẵn. Khi biến thể/vùng/giá hiện tại thiếu, Backend có thể từ chối đặt lại và UI hiển thị lỗi thật.

File mới gồm don_hang.html, js/don_hang.js, css/don_hang.css, js/xem_san_xuat.js dưới app/static. Sửa trang tai_khoan.html, js/dat_hang.js và trang dat_hang.html để nối điều hướng. Cập nhật FRONTEND.md, TIEN_DO.md và LICH_SU_PROMPT.md.

Chỉ rà cú pháp JavaScript và ID/import/đường dẫn/logic tĩnh. Không chạy test, tạo test, browser hoặc API nghiệp vụ thật. Không sửa Backend/database, homepage, không triển khai thanh toán/mã giảm giá, không refactor ngoài phạm vi, không commit/push. Chưa xác minh hủy/đặt lại/bố cục/IME/touch thực tế. Giới hạn API lịch sử/nhận hàng, metadata cũ, idempotency và dữ liệu sản xuất thiếu nền áo vẫn còn; không bịa dữ liệu để lấp thiếu hụt.


## Giai đoạn 5 — Task 5.1 Layout và Dashboard nhân viên (05/12/2026)

### Đã triển khai ở source

Tận dụng trang nhân viên tong_quan.html hiện có, đổi entry sang module Dashboard và layout riêng, tái dùng auth/Fetch/icon/formatter/trạng thái. Layout chung nhan_vien_layout.js và nhan_vien.css có sidebar đen #0F0F0F, Header trắng, nội dung trắng/xám sáng, nhấn #7CFF4F. Sidebar đủ bảy mục được yêu cầu, Tổng quan có trạng thái hiện tại, các màn hình nghiệp vụ chưa mở được ghi rõ/disabled. Tài khoản mở thông tin auth/me chỉ xem, Header có tên/email, Đăng xuất dùng helper hiện tại. Mobile có menu overlay, focus trap, Escape/đóng, khóa nền và aria-expanded; responsive card/bảng/Header.

Guard gọi yeu_cau_vai_tro('nhan_vien') trước khi hiện nội dung/gọi API dữ liệu, khách hàng hoặc vai trò khác được điều hướng theo guard có sẵn, Backend tiếp tục kiểm tra quyền. Dashboard chỉ đọc hai GET nhân viên /don-hang/nhan-vien/danh-sach và /don-hang/nhan-vien/yeu-cau-huy, không dùng API quản trị.

Số liệu tổng hợp từ dữ liệu thật: chờ xác nhận theo cho_xac_nhan; đang sản xuất gộp dang_xu_ly và dang_in (nhãn giải thích ngay trên card); yêu cầu hủy từ danh sách chờ API. Đã nêu Backend thiếu trạng thái chờ giao và hỏi cách hiển thị, người dùng trả lời nguyên văn “Hiển thị ‘Đang giao’ theo dang_giao”. Card thứ ba đã dùng số trạng thái dang_giao theo lựa chọn này, không suy ra đơn in xong/chờ bàn giao.

Bảng đơn cần xử lý gồm đơn chưa hoàn tất theo các trạng thái Schema và các yêu cầu hủy, gộp theo mã, sắp ngày đặt cũ nhất; có lọc nhóm công việc và loading/rỗng/lỗi/làm mới. Hai nguồn tải độc lập, nguồn lỗi không biến thành số 0; dữ liệu phần đọc được vẫn hiển thị và ghi rõ chưa đầy đủ. Không giả lập thao tác thành công. Chỉ layout và Dashboard, chưa xử lý đơn hàng, sản xuất, giao hàng hoặc yêu cầu hủy.

### File và giới hạn

Sửa app/static/trang/nhan_vien/tong_quan.html; tạo app/static/css/nhan_vien.css, app/static/js/nhan_vien_layout.js, app/static/js/nhan_vien_tong_quan.js. Cập nhật UI_UX.md, FRONTEND.md, TIEN_DO.md và LICH_SU_PROMPT.md. Áp dụng skill premium-frontend-ui đã đọc tại C:/Users/dquooc/.codex/skills/premium-frontend-ui/SKILL.md trong giới hạn Dashboard tối giản/TDO và yêu cầu người dùng.

API nhân viên chưa có thống kê server/phân trang/snapshot đọc chung hai nguồn, dashboard tổng hợp danh sách đầy đủ tại client. Chưa có dữ liệu trạng thái chờ giao riêng. Các trang sidebar ngoài Tổng quan chưa triển khai; Tài khoản chỉ xem. Chưa xác minh HTTP/vai trò/dữ liệu thật/mobile bằng trình duyệt. Chỉ rà cú pháp JavaScript, ID/import/đường dẫn và logic liên quan. Không chạy test, viết test, browser, API thật, không sửa trang khách hàng/Backend/database, không commit/push hoặc refactor ngoài phạm vi. Giữ nguyên các thay đổi Git đã có trước nhiệm vụ.


## Task 5.2 — Quản lý và xác nhận đơn hàng nhân viên (05/12/2026)

Đã triển khai source trên layout 5.1 và áp dụng skill premium-frontend-ui trong phạm vi TDO/dashboard tối giản.

- Trang nhân viên don_hang.html có mã đơn, tài khoản khách/người nhận, ngày, số áo, tổng tiền, trạng thái; tìm theo mã/tên người nhận có bỏ dấu, lọc trạng thái, sắp ngày/tiền và phân trang client 10/20/50.
- Đối chiếu API cho thấy summary thiếu số áo/tên khách và không phân trang/tìm kiếm server. Dùng GET chi tiết theo lô tối đa bốn request để bổ sung người nhận/số áo, cache bảng chỉ giữ metadata nhỏ, có tiến độ và trạng thái thiếu khi lỗi. Tên chủ tài khoản không được API trả, chỉ hiển thị mã tài khoản và tên người nhận được ghi nhãn rõ. Vì thế tìm theo tên chủ tài khoản khách hàng chưa hỗ trợ trong hợp đồng hiện có, không dùng API quản trị để lấy tên thay.
- Xem chi tiết bằng GET nhân viên, đầy đủ người nhận/địa chỉ/ghi chú, sản phẩm/màu/cỡ/số lượng/đơn giá và thành tiền đã lưu, phương thức thanh toán thực tế. Thông tin bản thiết kế hiển thị mã và dữ liệu sản xuất bảo toàn qua module chỉ xem có sẵn. Thiếu snapshot báo rõ, không sửa bản hoặc giá lịch sử.
- Dialog xác nhận chỉ mở cho đơn cho_xac_nhan, đọc lại điều kiện trước PATCH /don-hang/nhan-vien/{id}/trang-thai với da_xac_nhan. Kiểm tra response đúng mã/trạng thái, khóa nút và ngăn gửi lặp/đóng dialog lúc ghi. Lỗi API/trạng thái thay đổi/kết quả chưa rõ khóa xác nhận đến khi đọc lại chi tiết. Không chuyển các trạng thái khác, không xử lý sản xuất/giao/hủy.
- Sau xác nhận thành công GET lại danh sách/chi tiết; lần tải cũ không ghi đè lần mới. Kích hoạt Sidebar Đơn hàng và liên kết mã đơn ở Dashboard. Dashboard tải lại khi quay về/hiện tab hoặc nhận storage event từ trang đơn đã xác nhận, có hàng đợi làm mới nếu đang đọc nguồn cũ. Marker chỉ gồm mã đơn và thời điểm, không lưu nội dung đơn/tài khoản.

File mới app/static/trang/nhan_vien/don_hang.html, app/static/js/nhan_vien_don_hang.js, app/static/css/nhan_vien_don_hang.css. Sửa nhan_vien_layout.js, nhan_vien_tong_quan.js và trang/nhan_vien/tong_quan.html để nối sidebar/liên kết/cập nhật Dashboard. Cập nhật FRONTEND.md, TIEN_DO.md và LICH_SU_PROMPT.md.

Giới hạn còn lại: không có tên chủ tài khoản khách hàng trong API, tìm theo tên người nhận là phần thực hiện được; cần GET chi tiết mỗi đơn để bổ sung số áo/tên, response có thể lớn do snapshot, phân trang/tìm kiếm chỉ ở client. Chưa có server version để kiểm soát toàn bộ đọc-ghi đồng thời, Backend vẫn chặn chuyển sai bước. Các chức năng 5.3/5.4 tiếp tục chưa mở. Chỉ rà cú pháp JavaScript, ID/import/đường dẫn và logic tĩnh; không chạy test, tạo test, browser/API thật, không sửa Backend/database, không refactor ngoài phạm vi, không commit/push. Chưa xác minh tương tác/responsive/HTTP thực tế. Giữ các thay đổi Git có sẵn.


## Task 5.3 — Quản lý sản xuất nhân viên (05/12/2026)

### Đã triển khai ở source

- Dùng layout hiện tại và skill premium-frontend-ui theo phạm vi TDO tối giản. Trang san_xuat.html có tìm mã đơn, lọc da_xac_nhan/dang_xu_ly/dang_in, sắp ngày, phân trang client, loading/lỗi/thử lại/rỗng; chỉ đọc chi tiết khi chọn đơn. Guard JWT/vai trò nhan_vien trước API dữ liệu. Kích hoạt Sidebar Sản xuất và liên kết Dashboard tới phiếu sản xuất.
- Phiếu hiển thị tên áo/biến thể, màu, size, số lượng từng dòng/tổng áo và ghi chú. Dùng xem_san_xuat.js đọc dữ liệu sản xuất đã bảo toàn: bốn góc, sáu vị trí in, ảnh/chữ, mã vùng, tọa độ, kích thước, xoay, font/màu/cỡ chữ/thứ tự lớp. Không thay bằng bản hiện tại hoặc ảnh nền áo giả. Đơn cũ thiếu dữ liệu có cảnh báo rõ.
- Viewer thêm tùy chọn chỉ bật ở sản xuất: phóng bố cục 100/150/200%, xem ảnh nhúng kích thước gốc trong dialog và tải tệp ảnh/preview bảo toàn có sẵn. Giữ chế độ hai tham số tại màn hình cũ. Bố cục vẫn chỉ xem, phóng không sửa tọa độ.
- Chỉ hai thao tác đúng service Backend: da_xac_nhan → dang_xu_ly và dang_xu_ly → dang_in. Dialog xác nhận, GET đối chiếu trước PATCH, khóa gửi lặp/đóng lúc ghi; yêu cầu hủy đang chờ chặn chuyển bước. Lỗi/kết quả chưa rõ khóa thao tác đến khi đọc lại. Thành công đọc lại danh sách/phiếu và báo Dashboard qua marker hiện có, tách lỗi đọc tiếp khỏi kết quả ghi thành công.

File mới: app/static/trang/nhan_vien/san_xuat.html, app/static/js/nhan_vien_san_xuat.js, app/static/css/nhan_vien_san_xuat.css. Sửa app/static/js/xem_san_xuat.js, app/static/js/nhan_vien_layout.js, app/static/js/nhan_vien_tong_quan.js và app/static/trang/nhan_vien/tong_quan.html. Cập nhật FRONTEND.md, TIEN_DO.md, LICH_SU_PROMPT.md.

### Giới hạn và rà soát

API chưa hỗ trợ tiến độ từng áo/phần trăm/in xong riêng. dang_in tiếp theo là dang_giao theo service, chưa mở giao hàng hoặc xử lý yêu cầu hủy. Tìm kiếm theo mã đơn; summary chưa có tên áo/khách, dữ liệu áo xem ở chi tiết. Lọc/phân trang client do API trả toàn bộ summary. Snapshot cũ có thể thiếu ảnh/metadata; nền áo không được bảo toàn; không có xuất tệp in dàn trang hoặc quy đổi cm/DPI, font hiển thị phụ thuộc thiết bị. GET trước PATCH không thay được kiểm tra đồng thời của Backend.

Đã rà cú pháp bốn module JavaScript liên quan, đối chiếu ID/import/asset và logic tĩnh. Không chạy test, tạo test, browser hoặc API nghiệp vụ thật; chưa xác minh tương tác/tải ảnh/responsive và HTTP thực tế. Không sửa Backend/database/trang khách hàng, không refactor ngoài phạm vi hoặc commit/push. Giữ nguyên thay đổi Git từ các nhiệm vụ trước.


## Task 5.3 — Hoàn thiện xử lý đơn hàng, gộp sản xuất/giao hàng (06/12/2026)

### Đã triển khai ở source — phạm vi hiện hành

Yêu cầu mới thay quyết định dùng trang sản xuất riêng của Task 5.3 ngày 05/12/2026, giữ lịch sử phía trên. Tận dụng trang quản lý đơn Task 5.2 và Design System hiện tại.

- Sidebar đổi Đơn hàng thành Quản lý đơn hàng, bỏ mục Sản xuất/Giao hàng riêng. Dashboard dẫn mọi mã đơn về trang chung. san_xuat.html và module cũ chỉ chuyển hướng về trang chung, giữ mã đơn/query; gỡ CSS sản xuất riêng và chuyển kiểu dáng viewer cần thiết vào CSS đơn hàng.
- Chi tiết đơn dùng viewer dữ liệu bảo toàn với công cụ phóng/xem/tải ảnh có sẵn. Đủ bốn góc và sáu vị trí in, thông số ảnh/chữ/tọa độ/kích thước/xoay/thứ tự lớp. Không dùng bản thiết kế hiện tại hay ảnh nền giả; dữ liệu cũ thiếu có thông báo.
- Từng bước đúng service Backend: cho_xac_nhan → da_xac_nhan → dang_xu_ly → dang_in → dang_giao → da_giao. Chỉ hiện nút bước kế tiếp; da_giao/da_huy chỉ xem. Không có thao tác đổi tùy ý, đảo bước hoặc tự hủy. Yêu cầu hủy đang chờ chặn chuyển bước.
- Dialog xác nhận ghi trạng thái cũ/mới; đọc lại điều kiện trước PATCH, khóa nút khi ghi, lỗi/kết quả chưa rõ cần đọc lại. Thành công GET cập nhật danh sách/chi tiết và gửi marker cho Dashboard, lỗi đọc sau ghi không đổi kết quả API đã xác nhận. Trang chung có hàng đợi làm mới khi nhận thay đổi tab khác/quay về BFcache.

Sửa app/static/js/nhan_vien_don_hang.js, nhan_vien_layout.js, nhan_vien_tong_quan.js; trang/nhan_vien/don_hang.html, tong_quan.html; css/nhan_vien_don_hang.css. Rút gọn trang/nhan_vien/san_xuat.html và js/nhan_vien_san_xuat.js thành chuyển hướng; gỡ css/nhan_vien_san_xuat.css. Viewer xem_san_xuat.js được tái dùng, không viết lại. Cập nhật FRONTEND.md, TIEN_DO.md, LICH_SU_PROMPT.md.

### Giới hạn và rà soát

Chưa có xử lý yêu cầu hủy, tiến độ từng áo/mốc in xong riêng, lịch sử trạng thái qua API hoặc tích hợp hãng giao hàng. Tên chủ tài khoản và phân trang server vẫn thiếu; snapshot/metadata/font cũ còn giới hạn đã ghi trước đó. Không tạo phân hệ nhà sản xuất, bảng/role mới, không sửa Backend/database. Đã rà cú pháp bốn module sửa và đối chiếu ID/import/asset/logic tĩnh; không chạy test, tạo test, browser/API nghiệp vụ thật hoặc commit/push. Chưa xác minh HTTP/thao tác/responsive thực tế. Giữ thay đổi Git đã có.


## Task 5.4 — Xử lý yêu cầu hủy nhân viên (06/12/2026)

### Đã triển khai ở source

- Mở Sidebar Yêu cầu hủy; tạo yeu_cau_huy.html dùng chung module/CSS đơn hàng, guard JWT nhan_vien và layout hiện có. GET danh sách yêu cầu chờ, hiển thị mã/tài khoản-người nhận/trạng thái/lý do/tổng tiền, tìm/lọc/sắp/phân trang client, loading/lỗi/thử lại/rỗng. Không gọi chi tiết hàng loạt ở chế độ này vì API đã có thông tin người nhận.
- Xem đầy đủ chi tiết đơn và thiết kế bảo toàn bằng module cũ trước khi quyết định. Cả trang đơn chung và trang yêu cầu có nút Chấp nhận hủy/Từ chối khi trạng thái da_xac_nhan hoặc dang_xu_ly và còn lý do yêu cầu. Trang yêu cầu tập trung xử lý hủy, không mở nút chuyển bước sản xuất/giao hàng ở đây.
- Dialog có quyết định/lý do khách, nhập lý do xử lý bắt buộc 1..450 đơn vị UTF-16 đúng Schema. Chấp nhận dùng POST /don-hang/nhan-vien/{id}/huy, từ chối dùng POST /don-hang/nhan-vien/{id}/tu-choi-huy; chỉ gửi ly_do. Trước POST đọc đối chiếu trạng thái/lý do/mốc cập nhật; khóa nút/form/đóng khi ghi, lỗi hoặc kết quả chưa rõ yêu cầu đọc lại và không tự gửi lại. Không gọi API tồn kho hoặc tự đặt da_huy.
- Thành công kiểm tra response, đọc lại danh sách/chi tiết, cập nhật Dashboard và các tab đơn/yêu cầu qua marker hiện có. Dashboard dẫn đơn có yêu cầu chờ đến trang yêu cầu. Đơn đã xử lý mất khỏi danh sách chờ và không còn nút xử lý lặp; Backend có khóa và kiểm tra da_huy để không hoàn tồn thêm.

File mới app/static/trang/nhan_vien/yeu_cau_huy.html. Sửa js/nhan_vien_don_hang.js, nhan_vien_layout.js, nhan_vien_tong_quan.js; trang/nhan_vien/don_hang.html, tong_quan.html và css/nhan_vien_don_hang.css. Cập nhật FRONTEND.md, TIEN_DO.md và LICH_SU_PROMPT.md.

### Giới hạn và rà soát

API chưa có tên chủ tài khoản hoặc thời gian yêu cầu riêng, nên ghi mã tài khoản/tên người nhận và báo thiếu thời gian, không suy từ ngày cập nhật. Không có ID/version yêu cầu để quyết định nguyên tử theo phiên yêu cầu; GET trước POST không loại bỏ mọi cạnh tranh (endpoint hủy vẫn có thể hủy khi yêu cầu vừa được người khác từ chối sau GET). Backend hiện có vẫn bảo đảm không hoàn tồn nhiều lần cho cùng đơn. Chưa có API lịch sử xử lý hoặc hoàn tiền/khôi phục lượt giảm giá. Phân trang vẫn ở client.

Đã rà cú pháp ba module JavaScript sửa, ID/import/asset hai trang dùng chung và logic API tĩnh; không chạy test, tạo test, browser hoặc API nghiệp vụ thật. Chưa xác minh HTTP/khóa cạnh tranh/thao tác/responsive thực tế. Không sửa Backend/database, không bảng/role mới, không refactor ngoài phạm vi và không commit/push. Giữ các thay đổi Git trước nhiệm vụ.


## Task 6.1 — Layout và Dashboard quản trị (06/12/2026)

### Đã triển khai ở source

- Đọc AGENTS/tiến độ/nghiệp vụ/UI_UX và premium-frontend-ui, đối chiếu đúng ba router/Schema thống kê. Nâng trang tổng quan quản trị hiện có. Layout quản trị riêng dùng cấu trúc responsive/focus/sidebar/account của nhân viên, giữ TDO đen/trắng/xanh #7CFF4F, Header tài khoản thực tế và guard JWT quan_tri trước API dữ liệu.
- Sidebar Tổng quan/Danh mục/Sản phẩm/Tồn kho/Vùng thiết kế/Khách hàng/Nhân viên/Thống kê/Đăng xuất. Tổng quan active, mục chưa triển khai ghi Chưa mở/disabled. Mobile có overlay, Escape/focus trap và khóa nền; bảng/biểu đồ cuộn, card/báo cáo responsive. Không đổi giao diện khách hàng/nhân viên.
- Bốn card thật: tổng đơn, khách hàng, tổng sản phẩm hiện tại từ theo_san_pham của tồn kho (gồm sản phẩm chưa có biến thể), tổng giá trị đơn đã giao từ cac_ky bằng BigInt tiền lẻ. Thêm số đơn theo trạng thái, số áo đã giao và top 5 sản phẩm, cảnh báo hết/sắp hết của API. Không hardcode số liệu, không gọi API nhân viên để làm thống kê quản trị.
- Biểu đồ cột SVG/bảng số liệu theo ngày/tháng/năm, 12 kỳ/trang; cảnh báo tồn 10 dòng/trang. Form lọc ngày, nhóm kỳ và ngưỡng tồn dùng tham số đúng API. Ghi rõ cơ sở ngày đặt/ngày tạo khách và tồn hiện tại; giá trị đơn đã giao chưa phải doanh thu thực thu. Ba GET độc lập, lỗi/rỗng/tải/làm mới có thông báo và không giả 0 khi lỗi.

File mới app/static/js/quan_tri_layout.js, quan_tri_tong_quan.js, css/quan_tri.css, quan_tri_tong_quan.css. Sửa app/static/trang/quan_tri/tong_quan.html; cập nhật UI_UX.md, FRONTEND.md, TIEN_DO.md và LICH_SU_PROMPT.md.

### Giới hạn và rà soát

Chưa mở bảy trang nghiệp vụ sidebar; đây chỉ layout/Dashboard. API chưa có thực thu/tồn lịch sử, báo cáo tồn thiếu tên màu/cỡ nên dùng mã, dữ liệu kỳ/biến thể tải đầy đủ rồi phân trang client. Các nguồn GET không cùng snapshot và số sản phẩm/tồn hiện tại không thuộc phạm vi ngày của đơn/khách. Font/icon phụ thuộc tài nguyên đang dùng. Đã rà cú pháp hai module mới, ID/import/asset và logic tĩnh, không chạy test/tạo test/browser/API nghiệp vụ thật. Chưa xác minh responsive/biểu đồ/quyền/HTTP thực tế. Không sửa Backend/database/tạo bảng/giao diện nhân viên hoặc khách hàng, không refactor ngoài phạm vi/commit/push. Giữ thay đổi Git trước nhiệm vụ.


## Task 6.2 — Quản lý danh mục sản phẩm (06/12/2026)

### Đã triển khai ở source

- Dùng layout quản trị 6.1 và premium-frontend-ui trong phạm vi TDO hiện tại. Mở Sidebar Danh mục; tạo một trang ba tab Loại áo/Màu sắc/Kích thước, URL/tab/bàn phím, tìm tên/mã, phân trang client, tải/lỗi/thử lại/rỗng; guard quan_tri trước API.
- Kết nối GET/POST/PATCH ba router thật; modal thêm/sửa đủ các trường Schema, ô xem màu hex hợp lệ, tên bắt buộc/độ dài/số đo Decimal(6,2). Chỉ PATCH trường thay đổi để giữ dữ liệu cũ, không thêm font/ảnh/trường ngoài hợp đồng. Đường dẫn ảnh loại áo có thể nhập, không upload mới.
- Kiểm tra trùng tên trên danh sách đọc mới và hiển thị 409 từ Backend cho trùng toàn bộ (kể cả mục ẩn). Trước PATCH đối chiếu trường cần sửa với bản đã mở để phát hiện thay đổi, không tự ghi đè khi phát hiện lệch. Khóa gửi lặp/đóng khi ghi, lỗi chưa rõ cần đọc lại, thành công cập nhật danh sách; lỗi đọc lại được báo riêng.
- Rà đủ ba API xác định không có DELETE, chỉ có PATCH trang-thai và GET mục đang hiện. Đã thông báo khác biệt so với yêu cầu xóa; trang có Ẩn và dialog xác nhận, chỉ gửi trang_thai=false, giữ sản phẩm/biến thể/liên kết, không xóa dây chuyền. Không gọi DELETE hoặc thông báo xóa vĩnh viễn giả.

File mới app/static/trang/quan_tri/danh_muc.html, app/static/js/quan_tri_danh_muc.js, app/static/css/quan_tri_danh_muc.css. Sửa app/static/js/quan_tri_layout.js để mở Sidebar. Cập nhật FRONTEND.md, TIEN_DO.md, LICH_SU_PROMPT.md.

### Giới hạn và rà soát

Xóa vật lý/điều kiện xóa khi đã được sử dụng chưa kết nối được vì Backend chưa có DELETE. API chỉ trả mục đang hiện, nên UI chưa có danh sách ẩn/phục hồi; tên trùng với mục ẩn phụ thuộc thông báo Backend. Không tự mở rộng API. Chưa có idempotency/version; đối chiếu trước PATCH không loại bỏ toàn bộ cạnh tranh, Backend tiếp tục kiểm tra unique. Mã màu tùy chọn có thể không phải hex theo Schema, UI chỉ vẽ ô cho dạng hiểu được và giữ dữ liệu gốc. Phân trang/tìm kiếm ở client.

Đã rà cú pháp hai module sửa/mới, ID/import/asset và logic/endpoint tĩnh; không chạy test, tạo test, browser hoặc API nghiệp vụ thật. Chưa xác minh CRUD/modal/mobile/quyền thực tế. Không sửa Backend/database/tạo bảng/refactor ngoài phạm vi, không commit/push. Giữ các thay đổi Git đã có trước nhiệm vụ.


## Bổ sung Task 6.2 — Quản lý và khôi phục danh mục ẩn (06/12/2026)

Người dùng đã cho phép bổ sung API đọc quản trị trong nhiệm vụ này, thay giới hạn chưa xem/khôi phục mục ẩn của lần triển khai 6.2 trước; không mở rộng sang database hoặc xóa dữ liệu.

- Thêm GET /loai-ao/quan-tri/danh-sach, /mau-sac/quan-tri/danh-sach, /kich-thuoc/quan-tri/danh-sach, dependency quan_tri. Dùng Model/Schema/Session hiện có, đọc toàn bộ theo mã, gồm đang hiện và đã ẩn. Giữ nguyên ba GET công khai với điều kiện trang_thai=1, không đổi dữ liệu/transaction ghi/API cũ.
- Trang danh mục chuyển sang ba GET quản trị, có bộ lọc Tất cả/Đang hiện/Đã ẩn và cột Trạng thái trong cả ba tab. Đang hiện có Sửa/Ẩn; đã ẩn có Sửa/Khôi phục. Cả hai chiều trạng thái dùng dialog xác nhận, đọc đối chiếu tên/trạng thái trước gửi, khóa gửi lặp và PATCH trạng thái có sẵn với false/true.
- Modal sửa dùng được cho mục ẩn, chỉ gửi trường đổi và không tự đổi trạng thái. Kiểm tra trùng tên trên cả mục hiện/ẩn. Sau ghi GET cập nhật, giữ bộ lọc/trang phù hợp và báo nếu mục đã chuyển ra ngoài bộ lọc đang chọn. Không thay sản phẩm/biến thể hoặc xóa liên kết.

Sửa app/api/loai_ao.py, mau_sac.py, kich_thuoc.py; app/static/js/quan_tri_danh_muc.js, trang/quan_tri/danh_muc.html, css/quan_tri_danh_muc.css. Cập nhật FRONTEND.md, NGHIEP_VU.md, TIEN_DO.md, LICH_SU_PROMPT.md.

Đã rà cú pháp Python bằng ast, cú pháp JavaScript, decorator quyền của ba route mới và ID/asset/logic tĩnh. Không chạy test, tạo test, import/chạy API nghiệp vụ hoặc browser; chưa xác minh HTTP/quyền/thao tác thực tế. Không sửa Models/Schemas/cấu trúc database, không migration/xóa dữ liệu/commit/push. Giới hạn còn lại: đọc toàn bộ rồi lọc/phân trang client; API chưa có version chống ghi đồng thời hoặc idempotency, đối chiếu trước ghi chỉ giảm xung đột. Xóa vật lý vẫn ngoài phạm vi, giữ các thay đổi Git có sẵn.


## Task 6.3 — Quản lý sản phẩm, biến thể, giá bán và tồn kho (06/12/2026)

### Đã triển khai ở source

- Dùng layout quản trị và premium-frontend-ui theo TDO hiện tại, mở Sidebar Sản phẩm/Tồn kho, guard quan_tri trước đọc dữ liệu. Hai trang dùng cùng bộ điều khiển, module biến thể chung để tránh viết lặp luồng cập nhật tồn.
- Danh sách sản phẩm có ảnh sẵn có, tên/loại/số biến thể/tồn tổng/trạng thái, tìm/lọc trạng thái/loại/phân trang client. Chi tiết ?san_pham=<id> ngay trong trang có mô tả/chất liệu/giá cơ bản và biến thể. Modal thêm/sửa đúng Schema, chỉ gửi trường đổi. Ngừng/khôi phục có xác nhận, không DELETE kể cả sản phẩm chưa đặt; giữ toàn bộ đơn cũ.
- Chi tiết quản lý thêm biến thể màu/cỡ/SKU, sửa giá/tồn, lọc trạng thái và ngừng/khôi phục. Kiểm tra SKU/tổ hợp trùng trên toàn dữ liệu gồm ngừng bán; đối chiếu Model/SQL thấy UNIQUE SKU và UQ_BienTheSanPham có sẵn, không thay constraint. Giá decimal không âm, tồn nguyên không âm; API ghi hiện có vẫn quyết định chính thức. Không đổi giá đã lưu của đơn hàng.
- Tồn kho hiển thị theo sản phẩm/màu/cỡ/SKU, lọc còn/sắp hết/hết và ngưỡng, trạng thái/loại/tìm/phân trang. Cập nhật tồn gọi cùng modal/module biến thể ở chế độ chỉ tồn, chỉ gửi so_luong_ton. Hiển thị cả hàng ngừng kinh doanh và nhãn sản phẩm cha ngừng, không tự cộng/trừ số kho hoặc sửa đơn.
- Theo chấp thuận mở rộng đọc quản trị khi API cũ chỉ trả hoạt động: thêm GET /san-pham/quan-tri/danh-sach, /bien-the/quan-tri/danh-sach và GET ảnh chỉ xem /san-pham/quan-tri/{id}/hinh-anh, đều có quan_tri. Giữ nguyên API công khai/API ghi/Models/Schemas/database. Chưa có quản lý ảnh hoặc vùng in.
- Khóa gửi/đóng lúc ghi, đối chiếu dữ liệu đọc mới trước PATCH, lỗi chưa rõ yêu cầu đọc lại và không tự retry, thành công kiểm tra response và tải lại. Nguồn GET lỗi có thông báo/thiếu dữ liệu/khóa ghi; ảnh thiếu/lỗi không dùng hình giả. Đọc ảnh từng trang theo lô bốn.

File mới: app/static/trang/quan_tri/san_pham.html, ton_kho.html; app/static/js/quan_tri_san_pham.js, quan_tri_bien_the.js; app/static/css/quan_tri_san_pham.css. Sửa app/static/js/quan_tri_layout.js, app/api/san_pham.py và app/api/bien_the_san_pham.py (chỉ thêm GET quản trị). Cập nhật FRONTEND.md, TIEN_DO.md, LICH_SU_PROMPT.md và ghi chú nghiệp vụ NGHIEP_VU.md.

### Giới hạn và rà soát

API cập nhật tồn là giá trị tuyệt đối, chưa có version nguyên tử/sổ điều chỉnh; đọc đối chiếu giảm nhưng không loại bỏ cạnh tranh với đặt hàng giữa GET và PATCH. Không tự refactor luồng khóa tồn/checkout trong Task này. Khôi phục sản phẩm không tự khôi phục biến thể; thêm biến thể yêu cầu tham chiếu đang hoạt động theo Backend. Nguồn đọc không cùng snapshot, dữ liệu tải đầy đủ và phân trang client. Không quản lý ảnh/vùng in hoặc xóa dữ liệu.

Đã rà AST hai file Python, cú pháp ba module JavaScript mới/sửa, ID/import/asset/placeholder hai trang và logic/constraint bằng source. Không chạy test, tạo test, import Backend, browser hoặc API nghiệp vụ thật; chưa xác minh CRUD/khóa cạnh tranh/quyền/ảnh/responsive/HTTP thực tế. Không sửa cấu trúc database/migration/đơn giá lịch sử, không refactor ngoài phạm vi/commit/push, giữ thay đổi Git có sẵn.


## Task 6.4 — Quản lý hình ảnh, vùng thiết kế và giá in (06/12/2026)

### Đã triển khai ở source

Đã khôi phục AGENTS/tiến độ/diff hiện có và đọc các API/schema liên quan. Lần yêu cầu 6.4 trước bị công cụ chặn bởi hạn mức duyệt tự động ngay trước lệnh đọc, chưa sửa file; lượt tiếp tục này thực hiện phần triển khai. Giữ nguyên thay đổi Git từ nhiệm vụ trước.

- Bổ sung quy tắc code cơ bản/lâu dài trong AGENTS.md theo yêu cầu: phù hợp sinh viên, dễ đọc/bảo vệ, hàm thường/if-else/vòng lặp, Việt không dấu/comment Việt, không lạm dụng abstraction/pattern/file nhỏ, không đánh đổi bảo mật/toàn vẹn. Không refactor source nhiệm vụ cũ.
- Dùng layout quản trị và skill premium-frontend-ui trong giới hạn TDO. Mở Sidebar Vùng thiết kế, trang chọn sản phẩm gồm cả ngừng bán, tab ảnh/vùng in, trạng thái tải/lỗi/rỗng và quyền quan_tri.
- Ảnh có danh sách/thumbnail thật, xem trước, lọc góc và màu (qua biến thể), thêm/sửa đường dẫn/góc/phạm vi biến thể theo Schema; hỗ trợ trước/sau/tay trái/tay phải và các loại cũ. Đặt ảnh đại diện bằng cờ la_anh_chinh và API riêng, có xác nhận trước khi đổi. Không có trang_thai ảnh trong Backend nên không tạo nút ẩn/khôi phục giả, không dùng DELETE thay ẩn.
- Vùng có đầy đủ sáu vị trí, bảng X/Y/rộng/cao/GiaIn, thêm/sửa và khung trực quan theo pixel ảnh thật. Ngực trái/phải thuộc mặt trước, hai tay dùng đúng ảnh bên. Tạo/đổi hình học kiểm tra biên trên mọi ảnh cùng góc, tọa độ không âm/rộng-cao dương và đúng giới hạn decimal. Chặn cấu hình trùng cả vị trí/hình học, giữ nghiệp vụ nhiều vùng khác nhau cùng vị trí. Thêm/đổi ảnh kiểm tra biên vùng hiện tại, không tự co/chuyển tọa độ cũ.
- Nút Sửa giá chỉ ghi GiaIn không âm, chính xác decimal dạng chuỗi, NULL là chưa cấu hình; không tự gán 0. Không cập nhật giá hoặc snapshot của đơn cũ, không sửa service tính giá/bảo toàn. Có ảnh phụ tùy chọn đúng Schema, không dùng ảnh phụ làm nền giả.
- Tái dùng API ảnh/vùng ghi hiện có và ảnh quản trị của 6.3; chỉ thêm GET /san-pham/quan-tri/{id}/vung-thiet-ke để cấu hình cả sản phẩm ngừng bán. Giữ API công khai và Models/Schemas/database. Ghi có khóa gửi/đóng, GET đối chiếu trước PATCH, lỗi cần tải lại khi kết quả chưa rõ; thành công đọc lại, không tự retry hoặc gửi nhiều bước tạo ảnh/đặt chính trong một lần lưu.

File mới app/static/trang/quan_tri/vung_thiet_ke.html, app/static/js/quan_tri_vung_thiet_ke.js, app/static/css/quan_tri_vung_thiet_ke.css. Sửa app/static/js/quan_tri_layout.js, app/api/san_pham.py (chỉ một GET quản trị) và AGENTS.md. Cập nhật FRONTEND.md, TIEN_DO.md, LICH_SU_PROMPT.md.

### Giới hạn và rà soát

Chưa có upload ảnh sản phẩm hoặc trạng thái ẩn/khôi phục trong Backend; chỉ thêm/sửa đường dẫn và cờ đại diện, không xóa dữ liệu. Kiểm tra hình học/trùng ở client, Backend chưa có bảo đảm nguyên tử về biên/trùng/version/idempotency; cạnh tranh sau GET vẫn có thể xảy ra. Kích thước ảnh khớp không bảo đảm bố cục áo giữa màu khớp, quản trị cần đối chiếu. URL ảnh từ xa có thể bị cơ chế bảo toàn checkout từ chối theo giới hạn hiện có; ưu tiên tệp web cục bộ phù hợp. Không tự quy đổi hoặc sửa vùng/thiết kế lịch sử.

Đã rà AST file Python sửa, cú pháp hai module JS liên quan, decorator quyền route và ID/import/asset/logic tĩnh. Không chạy test, viết test, import Backend, browser hoặc API nghiệp vụ thật; chưa xác minh preview/HTTP/quyền/mobile/ảnh và cạnh tranh thực tế. Không sửa cấu trúc database/migration/Models/Schemas, không refactor ngoài phạm vi, không commit/push.


## Task 6.5 — Quản lý khách hàng và tài khoản nhân viên (06/12/2026)

### Đã triển khai ở source

- Đọc AGENTS/tiến độ/UI_UX/nghiệp vụ và đúng auth/admin/Schema/Model/security liên quan. Mở Sidebar Khách hàng/Nhân viên, hai trang dùng chung module/CSS trên layout quản trị. List đủ mã/tên/email/điện thoại/ngày tạo/trạng thái, tìm/lọc Tất cả/Hoạt động/Đã khóa, phân trang client, chi tiết theo mã, tải/lỗi/thử lại/rỗng và guard quan_tri.
- Tận dụng admin router đã có quyền quan_tri toàn bộ. Bổ sung tối thiểu GET khách hàng, GET chi tiết khách/nhân viên, PATCH trạng thái khách; bổ sung mốc ngày vào danh sách nhân viên bằng response Schema quản trị riêng. Mọi query theo đúng vai_tro, khóa khách không tác động tài khoản quản trị/nhân viên. Response công bố không chứa mật khẩu/hash; không có DELETE tài khoản.
- Nhân viên tạo/sửa/khóa-mở dùng API admin sẵn có. Backend gán nhan_vien và bam_mat_khau Argon2 hiện tại; không nhận vai_tro, không mở tạo quan_tri/tự đăng ký nhân viên. Sửa chỉ họ tên/điện thoại, email readonly đúng API, không đổi mật khẩu. Schema nhân viên bổ sung kiểm tra họ tên không trắng/UTF-16 đúng dung lượng và ẩn password khỏi repr, không đổi Models/database.
- Modal tạo có nhập lại mật khẩu, không lưu mật khẩu/hash vào storage/log/danh sách, xóa input sau lần gửi/đóng/pagehide. Handler 422 sẵn có đã bỏ input/body khỏi response, không cần sửa main/auth/security. Email unique do Backend xử lý gồm mọi vai trò.
- Khóa/mở có xác nhận, GET đối chiếu bản mở trước PATCH, khóa nút/form/đóng khi gửi; lỗi/kết quả chưa rõ cần tải lại, không tự retry. Thành công đọc lại danh sách/chi tiết và gửi marker chỉ mã/thời điểm cho tab tài khoản khác. Dữ liệu nghiệp vụ giữ nguyên; auth hiện tại kiểm tra trạng thái DB trên mỗi request nên tài khoản khóa không dùng JWT cũ để truy cập API xác thực.

File mới app/static/trang/quan_tri/khach_hang.html, nhan_vien.html, app/static/js/quan_tri_tai_khoan.js, app/static/css/quan_tri_tai_khoan.css. Sửa app/static/js/quan_tri_layout.js, app/api/admin.py, app/schemas/nguoi_dung.py. Cập nhật FRONTEND.md, TIEN_DO.md và LICH_SU_PROMPT.md.

### Giới hạn và rà soát

API chưa sửa email nhân viên/đặt lại mật khẩu hoặc có lịch sử khóa, không mở rộng ngoài phạm vi. Khách chỉ xem/khóa-mở, không tự sửa hồ sơ. Tìm/lọc/phân trang client, chưa version/idempotency và vẫn có cửa sổ cạnh tranh sau GET đối chiếu. Không đổi JWT/Argon2/đăng ký công khai hoặc cấu trúc database/bảng/role, không xóa tài khoản có dữ liệu liên quan.

Đã rà AST hai file Python, cú pháp hai module JS sửa/mới, ID/import/asset/placeholder của hai trang, route quyền/lọc vai trò/response mật khẩu bằng source. Không chạy test, tạo test, import Backend, browser hoặc API thật; chưa xác minh khóa phiên/quyền/CRUD/modal/mobile/HTTP thực tế. Không refactor ngoài phạm vi hoặc commit/push. Giữ thay đổi Git từ nhiệm vụ trước.


## Task 6.6 — Thống kê và báo cáo quản trị (06/12/2026)

### Đã triển khai ở source

- Mở Sidebar Thống kê, tạo thong_ke.html dùng layout hiện tại và cùng module Dashboard quan_tri_tong_quan.js. Không viết lại API hoặc thêm luồng Fetch trùng, không thêm thư viện biểu đồ. Giữ code bổ sung bằng hàm thường/vòng lặp/tên Việt không dấu/comment nghiệp vụ, không refactor phần đã hoàn thành ngoài nhu cầu tái dùng.
- Tổng đơn/trạng thái/khách/số sản phẩm hiện tại/top 5 sản phẩm bán chạy theo API. Biểu đồ thanh tỷ trọng trạng thái kèm số đơn/phần trăm/bảng; biểu đồ cột giá trị đơn đã giao theo kỳ và bảng chi tiết mở sẵn. Giữ số liệu từ Backend, định dạng tiền VNĐ và ngày Việt Nam; không gọi giá trị đơn đã giao là doanh thu thực thu.
- Bộ lọc từ/đến ngày dùng đúng API: đơn theo ngày đặt, khách theo ngày tạo. Sản phẩm/tồn luôn hiện tại, nhóm ngày/tháng/năm và ngưỡng sắp hết có sẵn. Trang báo cáo dùng chung tải/lỗi/rỗng/thử lại/khóa nút/guard quan_tri của Dashboard; nguồn lỗi độc lập không làm mất nguồn khác hoặc thành số 0 giả.
- Tồn kho có tổng số áo, tổng biến thể, sản phẩm tồn tổng=0/sắp hết từ theo_san_pham, ghi rõ sản phẩm chưa có biến thể. Bảng chi tiết theo sản phẩm hoặc biến thể, lọc tồn/tìm/phân trang. Cảnh báo biến thể lấy het_hang/sap_het_hang đúng API, sản phẩm sắp hết tính theo tổng tồn/ngưỡng đã áp dụng và ghi rõ cơ sở. Cả hàng ngừng kinh doanh được giữ trong dữ liệu tồn.

File mới app/static/trang/quan_tri/thong_ke.html và app/static/css/quan_tri_thong_ke.css. Sửa app/static/js/quan_tri_layout.js, app/static/js/quan_tri_tong_quan.js. Cập nhật FRONTEND.md, TIEN_DO.md và LICH_SU_PROMPT.md.

### Giới hạn và rà soát

Không Backend/database/Schema mới vì ba API đáp ứng. API chưa hỗ trợ thực thu/tồn lịch sử/sản phẩm theo ngày tạo/phân trang server/tên màu-cỡ trong thống kê; chỉ hiển thị dữ liệu có, dùng mã màu-cỡ và số sản phẩm hiện tại. Các GET không cùng snapshot, tải toàn bộ và phân trang client. Không mở rộng thanh toán hoặc thêm xuất file ngoài yêu cầu.

Đã rà cú pháp hai module JS sửa, ID/import/asset cả Dashboard và báo cáo và xác nhận module chỉ gọi ba GET thống kê cũ. Không chạy test, tạo test, browser hoặc API nghiệp vụ thật; chưa xác minh HTTP/quyền/biểu đồ/responsive trên môi trường chạy. Không refactor ngoài phạm vi hoặc commit/push, giữ các thay đổi Git trước nhiệm vụ.


## Bổ sung Task 6.4 — Upload ảnh sản phẩm từ máy (06/12/2026)

### Đã triển khai ở source

- Giữ các thay đổi Git có sẵn. Bổ sung POST /hinh-anh/tai-len chỉ quan_tri, multipart và response ảnh hiện có; tận dụng bảng HinhAnhSanPham, không thay cấu trúc database/Models/Schemas. Kiểm tra sản phẩm/biến thể và biên vùng cùng góc; không tự sửa cấu hình vùng.
- Tách kiểm tra ảnh từ upload hiện có thành service tep_anh.py dùng chung. Sản phẩm nhận JPG/JPEG/PNG/WEBP tĩnh <=5MB, kiểm tra decoder thực tế/verify/load/25 triệu pixel, chuẩn hóa bỏ metadata và kiểm tra dung lượng đầu ra. Khách hàng vẫn JPG/PNG với thư mục/quyền riêng cũ. Tên UUID, ghi độc quyền, DB chỉ lưu đường dẫn trong app/static/hinh_anh/san_pham; không ghi đè tệp cũ, không sửa đơn hoặc snapshot.
- Dùng chung một bộ upload/CSS cho Thêm/Sửa sản phẩm và trang ảnh/vùng in: nhiều ảnh/kéo thả/preview/góc nhìn/màu qua biến thể/cỡ/đại diện. Đọc thumbnail ảnh hiện có; trường hợp thiếu ảnh/ảnh sai có thông báo, không ảnh giả. Ảnh mới được các trang sản phẩm/khách/Canvas đọc qua đường dẫn static đã hỗ trợ.
- Tạo sản phẩm trước và giữ mã để lần lưu sau chỉ cập nhật đúng sản phẩm/tải phần còn lại. Ghi tuần tự, khóa gửi/đóng, báo từng ảnh; upload lỗi không thông báo hoàn tất, giữ form/ảnh để thử lại. Mã lượt tải UUID cho phép đọc lại ảnh đã ghi khi mất phản hồi mà không thêm trùng; tệp ngắt giữa ghi file/lưu DB có thể tái sử dụng nếu nội dung khớp. Không tự gửi lại, xác nhận trước đổi đại diện/bỏ hàng đợi và cảnh báo rời trang chưa tải đủ.

File mới: app/services/tep_anh.py, app/static/js/quan_tri_tai_anh.js, app/static/css/quan_tri_tai_anh.css. Sửa app/api/hinh_anh_san_pham.py, app/api/anh_tai_len.py (chỉ tách kiểm tra dùng chung), hai module/trang quan_tri_san_pham và quan_tri_vung_thiet_ke; scripts/chay_frontend.mjs chỉ thêm MIME WEBP (cần khởi động lại Node đang chạy). Cập nhật FRONTEND.md, TIEN_DO.md và LICH_SU_PROMPT.md.

### Giới hạn và rà soát

Ảnh không có trạng thái ẩn/khôi phục. Màu được lưu đúng ma_bien_the, không phải áp cho mọi cỡ cùng màu; sản phẩm mới chưa có biến thể chỉ tải ảnh chung trước. Không gộp tạo sản phẩm và cả lô upload thành giao dịch nguyên tử. Hàng đợi/mã lượt tải chỉ nằm trong bộ nhớ trang; nếu đóng hoặc tải lại, cần xem danh sách trước khi tải lại các tệp. Triển khai phải phục vụ và lưu bền vững thư mục ảnh sản phẩm, Pillow cần hỗ trợ WEBP theo bản cài.

Đã rà AST ba file Python, cú pháp ba module JS và máy chủ static, ID/asset/import của hai trang và logic quyền/đường dẫn/lưu từng bước. Không chạy test, tạo test, import Backend, browser hoặc gọi API/upload thật; chưa xác minh môi trường chạy. Không database/migration/Models/Schemas/refactor ngoài phạm vi/commit/push.


## Khảo sát tài nguyên PrintStyle — 06/12/2026

Theo yêu cầu chỉ tham khảo, đã dùng Playwright/Chrome riêng đọc DOM/Network/JavaScript/JSON công khai, chọn hai mẫu và lần lượt đủ 25 màu. Lưu riêng trong tham_khao_printstyle/: 100 ảnh áo gốc 500×500 (cổ tròn 15 màu, polo/cổ trụ 10 màu, mỗi màu bốn góc) và 345 Art dạng medium công khai, ghi rõ không phải bản thiết kế nguồn độ phân giải cao. URL file_name đã thử trả 404; không dùng thumbnail/canvas/ảnh chụp thay bản gốc. Giữ nguyên byte ảnh tải, ghi URL nguồn/thực tế, kích thước/SHA-256/bản quyền, bảng màu và BAO_CAO.md. Chỉ thấy hai mẫu ở bộ chọn đã khảo sát; không tạo mẫu khác.

Ảnh áo dùng file riêng từng màu, cả 100 lớp is_change_color=0. Thư viện Art có giá niêm yết nhưng chưa tìm thấy giấy phép tái sử dụng độc lập; footer xác nhận bản quyền PrintStyle. Không nhập ảnh/config vào TDO, không sửa code/dependency dự án/database, không commit/push. Chỉ đối chiếu tính nguyên vẹn tài nguyên đã tải, không chạy test dự án. Giới hạn: file nguồn Art chưa lấy được; chỉ lưu medium website công khai và nhật ký đường dẫn lỗi, không vượt bảo vệ/đăng nhập/trả phí.


## Định hướng ba áo nền, vào thiết kế trực tiếp — 06/12/2026

### Đã triển khai ở source

- Trang chủ giữ lookbook “Bắt đầu từ dáng áo”, chỉ cổ tròn/Polo/Oversize, thêm CTA Thiết kế ngay; card ghép mã thực tế qua API để vào editor, không qua catalogue/chi tiết. Thiếu/sai loại/trùng/ngừng bán được ghi rõ và khóa liên kết. Bỏ riêng “Tìm chiếc áo của bạn”, giữ các section/ảnh/bố cục còn lại; đổi liên kết Header/CTA sang #dang-ao, nhãn Header Dáng áo.
- Module dang_ao.js dùng chung home/editor, tên chuẩn và loại tương ứng, không mã sản phẩm giả/cố định. Editor đang dùng thiet_ke_nen_tang.js cho chọn ba áo nền, đổi dáng bằng nháp mới sau cảnh báo nếu chưa lưu; không PATCH bản cũ. Giữ mở ?ban, khóa đơn đã đặt/sao chép, bốn góc/sáu vùng, màu/cỡ/số lượng theo API, Undo/Redo/lưu/giá/giỏ. Bản cũ ngoài ba dáng có lựa chọn hiện tại riêng chỉ xem.
- Đăng nhập/hết phiên giữ đường dẫn editor để quay lại đúng sản phẩm, chỉ cho pathname editor cùng origin/đúng vai trò; không đổi JWT hoặc API auth. Trang quản trị giữ CRUD dữ liệu, chỉ bổ sung hướng dẫn ba áo nền, màu/cỡ là biến thể.
- Đọc SELECT database theo yêu cầu: SanPham trống, ba LoaiAo hoạt động đã có. Soạn database/19_1_BaAoNen.sql an toàn, chưa chạy; không hardcode mã loại/sản phẩm, kiểm tra tên/loại/giá, khóa/giao dịch/rollback, chỉ INSERT áo thiếu gồm đối chiếu dữ liệu ngừng bán; không thay DDL/dữ liệu cũ. Giá cần điền thực tế, trạng thái mới ngừng kinh doanh; quản trị chủ động mở rồi thêm biến thể theo API hiện tại, cấu hình ảnh/vùng/GiaIn. Không thêm biến thể/tồn/ảnh/vùng giả.

Sửa index.html, css/trang_chu.css, js/khach_hang.js, giao_dien.js, thiet_ke_nen_tang.js, trang.js, xac_thuc.js, trang/khach_hang/thiet_ke.html và trang/quan_tri/san_pham.html; mới js/dang_ao.js và database/19_1_BaAoNen.sql. Cập nhật NGHIEP_VU.md, UI_UX.md, FRONTEND.md, TIEN_DO.md và LICH_SU_PROMPT.md, giữ lịch sử/thay đổi có sẵn.

### Chưa triển khai dữ liệu và giới hạn

Chưa áp dụng script hoặc tự đặt giá. Database chưa có áo nền/biến thể/ảnh/vùng nên ba CTA thực tế chưa khả dụng; giao diện có trạng thái rõ. Chỉ khi quản trị bổ sung dữ liệu thật mới thiết kế/đặt được. Quy ước ghép dựa tên, không có cột phân loại áo nền mới; thay tên hoặc trùng cần xử lý cấu hình. API CRUD/catalogue cũ được giữ để quản lý/lịch sử, không bổ sung giới hạn ba dòng ở Backend/database hoặc xóa trang cũ. Tài nguyên PrintStyle tiếp tục nằm riêng thư mục tham khảo.

Đã rà cú pháp sáu module JS, ID/asset/import/anchor trang liên quan và SQL bằng source. Không chạy test, tạo test, browser hoặc API nghiệp vụ thật; chỉ SELECT database để đối chiếu dữ liệu, không thực thi script ghi. Chưa xác minh giao diện/điều hướng/cảnh báo/đăng nhập thực tế. Không commit/push.


## Thiết kế lại quản trị sản phẩm — Bốn tab, tạo biến thể hàng loạt (06/12/2026)

### Đã triển khai ở source

- Đối chiếu Models/Schemas/API và SELECT database sau reset: hiện có sản phẩm #14 tên “123”, 0 biến thể, 7 màu/5 cỡ, 1 ảnh/0 vùng; ba loại áo hoạt động nhưng chưa có ba áo nền đúng tên. Giữ nguyên dữ liệu. Kiểm tra kiểu cột, CHECK4góc/6vịtrí/GiaIn, hai UNIQUE SKU/tổ hợp biến thể; không DDL/ghi SQL.
- Trang quản trị có ba thẻ áo nền, bảng dữ liệu khác vẫn quản lý, thêm mới hướng vào đúng ba tên/loại và kiểm tra trùng. Chi tiết bốn tab Thông tin chung/Biến thể/Hình ảnh/Vùng thiết kế, thao tác bằng modal trên cùng trang, có bàn phím/responsive/TDO. Header/nghiệp vụ trang khách vào Canvas theo dáng giữ nguyên.
- Tái dùng biến thể đơn/sửa giá-tồn/ngừng-khôi phục, thông tin màu/cỡ/SKU/trạng thái rõ theo API. Thêm lô tích màu×cỡ/giá/tồn/SKU gợi ý sửa từng dòng, preview/kiểm tra trùng cả inactive, GET đối chiếu và POST tuần tự; giữ kết quả từng dòng, dừng/báo thiếu khi lỗi, gửi tiếp bỏ dòng thành công/đã có, không ghi đè hoặc cộng tồn. Backend UNIQUE vẫn chặn cạnh tranh cuối cùng. Trạng thái tạo mặc địnhtrue theo Schema, đổi qua API riêng; không tự thêm trường trạng thái vào POST hoặc hỗ trợ sửa SKU giả.
- Tái dùng toàn bộ module ảnh/vùng/upload6.4 ở hai tab qua factory; chỉ lấy panel/dialog của HTML cùng origin, không nhân bản logic hoặc tạo iframe/layout phụ. Chọn màu qua biến thể đúng Schema; đại diện/bốn góc/sáu vùng/GiaIn/preview giữ nguyên. Khóa ghi giữa cha/con, lỗi thiếu dữ liệu khóa ghi; sau ghi cập nhật thumbnail. Sidebar Vùng thiết kế dẫn về tab, trang cũ vẫn hoạt động.
- Script19_1 đã có được bổ sung ghi chú dữ liệu sau reset, vẫn chuẩn bị thêm ba áo nền còn thiếu an toàn, không trùng/xóa cũ/biến thể/tồn giả, cần điền giá thực; chưa thực thi. Không tạo bảng/thay cấu trúc database/Models/Schemas/API hoặc ảnh hưởng đơn cũ.

File sửa: trang/quan_tri/san_pham.html, css/quan_tri_san_pham.css, js/quan_tri_san_pham.js, quan_tri_bien_the.js, quan_tri_vung_thiet_ke.js, quan_tri_layout.js, dang_ao.js (chỉ export chuẩn tên), database/19_1_BaAoNen.sql (ghi chú). Cập nhật NGHIEP_VU/UI_UX/FRONTEND/TIEN_DO/LICH_SU_PROMPT.

### Giới hạn và kiểm tra

API chưa hỗ trợ lô nguyên tử, đổi SKU/màu/cỡ sau tạo hoặc version. Trạng thái mới mặc địnhtrue; ngừng sau tạo bằng PATCH riêng. Ảnh không có trạng thái ẩn/khôi phục, không giả lập. Bảng giá/tồn lô chỉ là dữ liệu nháp quản trị nhập, chưa phải tồn thật cho đến khi POST thành công. Tên sản phẩm chưa UNIQUE ở Backend, UI giảm trùng nhưng cạnh tranh có thể cần đối chiếu. Script chưa chạy nên áo nền/biến thể/ảnh/vùng cần quản trị bổ sung trước khi vận hành đủ.

Đã rà cú pháp năm module JS, ID/import/asset và các ID vùng/dialog được tái dùng không trùng/thiếu, rà logic lô/Schema/SQL bằng source. SELECT chỉ phục vụ đối chiếu dữ liệu được yêu cầu; không test, tạo test, browser hoặc API ghi. Chưa xác minh tương tác thực tế. Không commit/push; giữ các thay đổi trước nhiệm vụ.


## Luồng thiết kế: chọn màu trong Canvas và đặt nhiều size — 07/12/2026

### Đã triển khai ở source

- Đọc AGENTS/nghiệp vụ/UI và đúng Model/Schema/service giỏ/giá/checkout/sản xuất. Xác nhận cùng thiết kế được tham chiếu bởi nhiều biến thể cùng sản phẩm, kiểm tra quyền qua API hiện có; metadata database ChiTietGioHang chỉ có UNIQUE PK, không UNIQUE MaBanThietKe. Không cần Backend/Schema/database mới. Mỗi dòng đơn/giỏ vẫn giữ đúng biến thể và tồn/giá riêng, snapshot thiết kế dùng chung.
- Giữ chọn ba dáng từ trang chủ vào thẳng editor. Studio có swatch trực quan từ MauSac và các màu có biến thể hoạt động, tên/nhãn/mã màu thiếu rõ, không màn hình trung gian. Cỡ xem trước inline; bảng lượng các size của màu hiện tại, kiểm tra số nguyên/tồn từng biến thể, giá và thành tiền từng size/tổng đúng phí vùng theo từng áo.
- Đổi màu chỉ chọn ảnh gắn biến thể cùng màu (ưu tiên đúng cỡ xem trước), cập nhật bốn thumbnail/metadata góc. Không dùng ảnh chung chưa định màu hoặc màu khác; thiếu ảnh/khác khung báo rõ và giữ nháp. Component/font/coords/size/rotation/layer/MaVung và history giữ nguyên, không scale hoặc chuyển vùng. Lỗi ảnh khi mở không tự khóa bản chưa đặt. Giữ lưu/sao chép/Undo/Redo/bốn góc/sáu vùng; góc đã dùng thiếu ảnh/khung chặn lưu/thêm giỏ.
- Lưu một lần cho cả nhóm hoặc đối chiếu bản đã lưu chưa đổi; POST từng size cùng MaBanThietKe, đúng MaBienThe/số lượng. Đọc tồn mới và cộng cả cùng biến thể đã có trong giỏ. Khóa gửi lặp, chỉ lượng được ack về0, dừng/báo từng phần khi lỗi, lỗi chưa rõ khóa gửi tiếp/kiểm tra giỏ, không tự rollback/xóa/retry. Giá thành công theo response Backend; Header lấy GET giỏ. Không tạo bản thiết kế riêng theo size hoặc API sau mỗi nhập/đổi màu.

File sửa: app/static/trang/khach_hang/thiet_ke.html, app/static/css/thiet_ke.css, app/static/js/thiet_ke_nen_tang.js. Cập nhật đủ NGHIEP_VU/UI_UX/FRONTEND/TIEN_DO/LICH_SU_PROMPT.

### Giới hạn và rà soát

Thêm nhiều size là nhiều request, chưa nguyên tử hoặc idempotency phía Backend; chưa rõ response phải kiểm tra giỏ, không bấm lại. Lượng size nằm trong bộ nhớ/giỏ, không lưu trong bản thiết kế; tải lại mặc định cỡ xem trước1 (nếu còn tồn), không phải khôi phục giỏ vào input. Dùng chung hình học/vùng cấp sản phẩm, không tự scale theo size. Ảnh muốn chọn màu phải gắn biến thể cùng màu; common chưa có màu không dùng thay. Không mở chỉnh sửa bản đã đặt hoặc giả lập ảnh/vùng/tồn.

Đã rà cú pháp module JS, ID/import/asset trang editor/đường dẫn trang chủ và logic giá/lưu/giỏ theo source; SELECT chỉ đọc metadata, không kiểm thử tích hợp hoặc ghi database. Không chạy test, tạo test, browser/API nghiệp vụ thật, không thay Backend/Models/Schemas/cấu trúc database hoặc commit/push. Chưa xác minh UI/HTTP/ảnh/tồn cạnh tranh trong môi trường chạy. Giữ thay đổi cũ và tài nguyên tham khảo riêng.


## Hoàn thiện Studio theo luồng dáng → sản phẩm → thiết kế — 07/12/2026

### Đã triển khai ở source

- Đọc quy tắc/nghiệp vụ/UI, kiểm tra status/diff và source lưu/Schema/Model/copy/snapshot. Giữ các thay đổi đã có. Luồng mới thay ràng buộc đúng ba sản phẩm: ba dáng theo LoaiAo, mỗi dáng nhiều sản phẩm. Home chọn dáng rồi danh sách sản phẩm thật/CTA vào thẳng Canvas; Studio có hai bộ chọn rõ, hỗ trợ ?loai/?san_pham/?ban. Cảnh báo nháp trước đổi, không sửa/xóa bản cũ. Đồng bộ tối thiểu ràng buộc tên và nhóm quản trị để thêm được sản phẩm tên riêng.
- Panel phải có màu/cỡ và bảng số lượng từng size, màu đang chọn và hàng đang nhập/đã có lượng rõ. Tận dụng toàn bộ mapping biến thể/giá/tồn/giỏ, chuyển góc giữ màu, thiếu ảnh đúng màu báo rõ, không tạo dữ liệu giả.
- Hoàn thiện chữ: nội dung/font/cỡ/màu, đậm/nghiêng/gạch chân/căn lề, chờ font, kéo/resize/xoay/nhân/xóa/sắp lớp/căn giữa/bounds theo công cụ cũ. Kiểu lưu thật trong JSON bản thiết kế hiện có theo mặt:lớp, kiểm tra không trùng lớp; chi tiết giữ whitelist Schema. Phục hồi/Undo/Redo/copy và viewer snapshot đọc cùng định dạng, bản cũ mặc định thường và không tự ghi khi mở. Không cần database/API mới.
- Art bốn họa tiết tự dựng, preview/upload PNG qua API ảnh khách hiện có, thêm như hinh_anh nên tái dùng toàn bộ tương tác/lưu/giá/snapshot. Có báo rõ upload xong nhưng thêm lỗi. Không nhập tài nguyên PrintStyle. Thêm dialog xem trước mặt đang chọn, tạm ẩn chỉ dẫn/selection rồi phục hồi; giữ zoom/lưu/giỏ/thư viện/layers.

File frontend sửa: index.html, css/trang_chu.css, css/thiet_ke.css, trang/khach_hang/thiet_ke.html, js/dang_ao.js, khach_hang.js, thiet_ke_nen_tang.js, thiet_ke_tuong_tac.js, thiet_ke_du_lieu.js, xem_san_xuat.js; mới js/thiet_ke_art.js. Đồng bộ tối thiểu js/quan_tri_san_pham.js và trang/quan_tri/san_pham.html theo nghiệp vụ nhiều sản phẩm. Cập nhật NGHIEP_VU/UI_UX/FRONTEND/TIEN_DO/LICH_SU_PROMPT, giữ lịch sử.

### Giới hạn và rà soát

Cột kiểu chữ riêng chưa có, Backend giữ JSON opaque; client khác phải tuân thủ map mặt:lớp. Rich-text từng ký tự, Tên & Số/QR chưa hỗ trợ. Art là PNG512, chưa có thư viện Art Backend/vector editor. Phải có ảnh đúng màu, biến thể và vùng thật; không bổ sung dữ liệu. Preview theo zoom đang dùng, không file sản xuất. API lưu/giỏ vẫn nhiều request, chưa nguyên tử; lỗi một phần/chưa rõ dùng cơ chế Task3.3/3.4. Đơn đã đặt/snapshot cũ không bị sửa.

Đã rà cú pháp8 JS, import/ID/asset3 trang và logic source. Không chạy test/tạo test/browser/API nghiệp vụ/đọc hay ghi database ở lượt này, không sửa Backend/Schema/Model/DDL/commit/push. Chưa xác minh tương tác/runtime thực tế.


## Lưới chọn sản phẩm 4/3/2 cột — 07/12/2026

Đã sửa CSS giao diện theo yêu cầu: desktop trên1024px dùng grid-template-columns: repeat(4, minmax(0, 1fr)); tablet601–1024px ba cột, mobile đến600px hai cột, gap20px. Dùng class luoi-san-pham chung cho mục chọn sản phẩm trang chủ và danh sách sản phẩm khách hàng. Không dùng auto-fit nên1–2 sản phẩm vẫn giữ đúng bề rộng cột, lấp từ trái sang phải. Khung ảnh4:5, ảnh contain/căn giữa, tên/chất liệu/giá gọn; CTA trang chủ đặt cuối card. Bỏ hiệu ứng phóng ảnh sản phẩm khi hover để không cắt áo. Giữ nguyên CSS/lưới responsive của ba dáng áo phía trên.

Sửa css/chung.css, css/trang_chu.css và chỉ thêm class UI vào trang/khach_hang/san_pham.html. Không sửa JavaScript/Backend/database/nghiệp vụ. Chỉ rà selector/breakpoint/cascade bằng source, không chạy test hoặc browser; không commit/push.


## Sửa nạp Fabric.js5.3.0 nội bộ — 07/12/2026

### Nguyên nhân và xử lý

Đối chiếu HTTP thực tế: URL cũ https://cdnjs.cloudflare.com/ajax/libs/fabric.js/5.3.0/fabric.min.js trả200 nhưng nội dung khai báo fabric.version="5.1.0" (312266byte, SHA256 f3a3763020189d69b8d2b64197172682b6d90f8f90fcac52d799b0cf64a9870a). Bản minified trong tagGitHub v5.3.0 cũng cùng byte. Studio kiểm tra đúng5.3.0 nên chặn, thông báo cũ dễ bị hiểu là lỗi mạng. Không nới guard hoặc sửa giả chuỗi version.

Lấy package fabric@5.3.0 từ registry NPM chính thức, đối chiếu package.json/repository và SHA512 của toàn bộ tarball với dist.integrity. Chỉ lấy package/dist/fabric.min.js và LICENSE, không npm install/chạy script gói. Lưu nguyên file tại app/static/libs/fabric.min.js:313283byte, version5.3.0, SHA25648f8f0915beb512fc7fe1b48c0eeb075dd0803c790efdfd75cd007f9c3eea2ca. Giữ MIT ở fabric.LICENSE.txt và nguồn/hash tại fabric.NGUON.md.

Thay script thành /libs/fabric.min.js, classic không async/defer, trước module thiết kế. Áp dụng cho thiet_ke.html và ba trang dùng cùng Fabric để xem thiết kế: khach_hang/don_hang.html, nhan_vien/don_hang.html, nhan_vien/yeu_cau_huy.html. Sửa riêng thông báo lỗi trong thiet_ke_nen_tang.js thành kiểm tra file nội bộ. Giữ phiên bản, Canvas, auth, dữ liệu/lưu/giá và toàn bộ công cụ. Fabric không còn tải từ CDN; font và Lucide vẫn giữ nguồn hiện có, không khẳng định toàn bộ trang chạy offline.

### Chẩn đoán thực tế và giới hạn

Node Frontend đang chạy tại127.0.0.1:5173 đã phục vụ /libs/fabric.min.js HTTP200, Content-Type:text/javascript;charset=utf-8; response khớp từng byte/SHA256 với file lưu. HTML từ Node dùng đúng script nội bộ trước module. Máy chủ đã hỗ trợ .js đúng MIME và đọc file mỗi request, không cần sửa/restart scripts/chay_frontend.mjs.

GET qua proxy /api: sản phẩm2, loại áo3, màu7, kích thước5, tất cả200. Sản phẩm14 và15 đều trả0 biến thể đang kinh doanh. Áo cổ tròn15 có4ảnh chung (trước/sau/hai tay, chưa gắn biến thể), cả4filePNG HTTP200 và4vùng thực tế. Sản phẩm14 có1ảnh với URL404 và0vùng. Không tự tạo biến thể/tồn/vùng hoặc gán màu cho ảnh chung để lấp giới hạn. Sau guard/Fabric, code vẫn tải danh mục rồi sản phẩm/biến thể/ảnh/vùng bằng luồng cũ; với dữ liệu hiện tại phải hiển thị “Chưa có biến thể mở bán”, chưa thể xác minh chọn màu/size và dựng áo đúng màu đầy đủ.

Đã rà cú pháp file vendor/module và thứ tự script bốn HTML, thực hiện các GET chẩn đoán read-only nêu trên. Hai công cụ trình duyệt/Computer Use đều lỗi khởi tạo kernel (Windows sandbox helper setup refresh), chưa kiểm tra được trực tiếp UI/window.fabric/Canvas runtime. Không chạy test tự động/test suite, không viết test, không gọi API ghi/đăng nhập giả, không sửa Backend/database/Models/Schemas, không commit/push. Các thay đổi trước được giữ nguyên.


## Sửa Studio không hiện ảnh áo dù có ảnh/vùng — 07/12/2026

- Đã tìm đúng nguyên nhân bằng SELECT sáu bảng và GET API: bảng BienTheSanPham hiện0dòng, danh mục có7màu/5size; áo15 đang bán có4ảnh/4vùng đúng sản phẩm/góc nhưng toàn bộ ảnh MaBienThe=NULL. Code cũ yêu cầu có biến thể/ảnh đúng màu mới dựng Canvas, nên loại ảnh chung và để trắng cả4góc. Không phải ảnh/vùng chưa lưu hoặc sai mã sản phẩm.
- Sửa riêng js/thiet_ke_nen_tang.js: chọn biến thể hợp lệ đầu tiên (ưu tiên URL nếu đúng); lọc màu/size hoạt động; giữ kiểm tra biến thể gốc bản đã lưu. Cho xem ảnh chung/vùng đúng4góc ngay cả chưa có biến thể, nhãn chưa xác định màu/chỉ xem; không tự gán ảnh cho mọi màu. Thiếu biến thể có hướng dẫn quản trị tạo tại tab Biến thể, không tạo dữ liệu mẫu. Dùng chung ảnh từ một size sang các size cùng màu, không bắt upload lại. Giữ Canvas engine/lớp/hình học/history, khóa chỉnh/lưu/giỏ trên góc chưa có ảnh xác nhận màu, vẫn cho đổi góc/màu để tiếp tục với ảnh hợp lệ.
- Đã đối chiếu4ảnh thật1254×1254 và4vùng nằm trong ảnh, rà cú pháp module/logic/API read-only. Chưa xác minh UI trực tiếp; dữ liệu hiện chưa có biến thể thật. Không test tự động/tạo test/API ghi/ghi database/Backend/DDL/commit/push. Cập nhật NGHIEP_VU/UI_UX/FRONTEND/TIEN_DO/LICH_SU_PROMPT, giữ thay đổi cũ.


## Rà soát đồng bộ sản phẩm toàn luồng theo nghiệp vụ chốt — 07/12/2026

### Nguyên nhân đã xác định từ SQL Server và API

Bảy bảng hiện:3loại,2sản phẩm (1đang bán),0biến thể,7màu/5size hoạt động,5ảnh (4ảnh chung của áo15),4vùng của15; chưa có ngực trái/phải. Không có liên kết mồ côi/sai sản phẩm. CHECK thật đủ4góc/6vịtrí/giá không âm, không cần migration. GET MaLoaiAo trả đúng1áo cổ tròn/0Polo/0Oversize, ảnh/vùng/giá vùng khớpSQL. Chưa tạo biến thể là nguyên nhân màu-size-GiaBan-tồn trống; ảnh chung không xác định được màu. Quy tắc ghép tên sản phẩm=dáng cũ còn helper thừa; danh sách home dùng dữ liệu cũ từ lần tải; giỏ chưa lấy ảnh khácsize cùngmàu như Studio.

### Đã sửa ở source

- Bỏ helper ghép tên cũ, chỉ nhóm theo MaLoaiAo; khi chọn dáng đọc mới sản phẩm theo loại, CTA truyền MaSanPham thật. Giữ4cột desktop/3tablet/2mobile.
- Dùng các hàm chọn ảnh rõ mục đích: đại diện cho thẻ, đúng góc/màu cho Canvas và dòng giỏ, fallback ảnh chung có nhãn chưa xác định màu. Đồng bộ giỏ lấy ảnh của size khác cùng màu; không ảnh sai màu/góc, không bắt upload trùng.
- Giữ chọn biến thể hợp lệ đầu tiên, preview ảnh chung và các chức năng thiết kế đã có. Studio báo tên vùng còn thiếu; Admin báo thiếu biến thể/màu-size hoạt động/tồn/góc/vùng, giải thích GiaCoBan khác GiaBan và sửa liên kết ảnh cũ. Không sinh biến thể/tồn/ảnh/vùng/giá giả.
- Đã rà dịch vụ giá/giỏ/đặt hàng/tồn: cùng nguồn GiaBan/GiaIn, tính mỗi mã vùng một lần, Backend tính giá chính thức và trừ tồn ởcheckout; giữ giá/snapshot đơn cũ. Không cần đổi các dịch vụ này.

Sửa8JS: dang_ao.js, san_pham.js, khach_hang.js, thiet_ke_nen_tang.js, gio_hang.js, quan_tri_san_pham.js, quan_tri_vung_thiet_ke.js, quan_tri_tai_anh.js. Cập nhật NGHIEP_VU/FRONTEND/TIEN_DO/LICH_SU_PROMPT theo nghiệp vụ chính thức, giữ lịch sử.

### Giới hạn và xác minh

Chỉ SELECT/GET chẩn đoán và rà cú pháp/import/logic8module, không chạy test tự động/tạo test/ghi dữ liệu/Backend/Schema/DDL/commit/push. Chưa xác minh UI hay giao dịch đặt hàng thật. Quản trị cần nhập biến thể/giá/tồn thật, gắn ảnh theo màu và bổ sung vùng ngực nếu cần dùng; không có dữ liệu này thì không thể xác minh giá áo/giỏ/đơn đầy đủ. Script19_1 theo định hướng ba tên sản phẩm cũ không được thực thi trong luồng mới. Các lỗi UI Browser helper ở lượt trước không được coi là đã kiểm tra thành công.


## Thiết kế lại bố cục Studio và hệ thống nút — 07/12/2026

Đã áp dụng premium-frontend-ui/web-design-reviewer theo yêu cầu (giữ vanilla, giao diện gọn, không thêm thư viện motion). Khảo sát DOM/ảnh PrintStyle công khai qua Chrome riêng; CUA lỗi khởi tạo được thay bằng review Chrome có sẵn, không bỏ qua chứng chỉ/đăng nhập hoặc dùng tài nguyên của trang tham khảo.

Đã triển khai source: rail trái10chức năng, panel mở theo nhu cầu; thông tin/bảngsize từ dữ liệu thật, chọn dáng→danh sách sản phẩm, Text/Art/upload/layers/thiết kế của tôi. Tên&số/QR disabled ghi chưa hỗ trợ. Toolbar trên cóundo/redo/save/preview/zoom/selectall; cạnhCanvas cócenter2chiều/dịch1px/lớp/xoay15/reset/nhân/xóa/thuộc tính. Panel thuộc tính chỉ mở theo chữ/ảnh, có lockratio; không nằm trong panel đặt hàng. Chọn tất cả mặt hiện tại hỗ trợ xóa nhóm, khóa biến đổi nhóm để giữ tọa độ đúng vùng; chỉnh hình học từng lớp.

Panel phải chỉ áo/màu/size-lượng/tồn/vùng/giá/giỏ, không yêu cầu chọnsize xemtrước; chọn nội bộ vẫn giữ để khôi phục. Giá áo thể hiện khoảng giá thật theo size/màu, tổng từng dòng giữ công thức cũ. Giữ4góc/6vùng, readonly/thiếu ảnh chung, dirty warning, lưu/mở/copy/UndoRedo và dữ liệu qua đổi màu/mặt. Không viết lại Canvas/API hoặc thay Schema/DB.

Sửa HTML/CSSStudio, controller thiet_ke_nen_tang.js, interaction thiet_ke_tuong_tac.js; mới thiet_ke_bo_cuc.js, cập nhật UI_UX/FRONTEND/TIEN_DO/LICH_SU_PROMPT. Rà cú pháp3module/ID/asset/CSS và logic source. Đã xem ảnh bố cục tĩnh375/768/1280/1920px/trước-sau/panel thuộc tính, không tràn ngang toàn trang; mobile dùng toolbar cuộn ngang. Ảnh trong .tmp/studio-review-a4280732a7ba4a69a922cc4e1b91ec7a/. Review tĩnh không chạy module/auth/API nên chưa xác minh tương tác thực tế, không coi đó là kiểm thử chức năng.

Không chạy test tự động, không filetest/commit/push/Backend/database hoặc dữ liệu mẫu. Size thiếu số đo hiển thị—, chưa cấu hình biến thể/ảnh/vùng vẫn có cảnh báo cũ, không tạo dữ liệu để dựng demo. Nhóm chọn nhiều hiện chỉ xóa, không kéo/resize nhiều vùng; Tên&số/QR vẫn chưa có chức năng.


## Mở thiết kế nháp độc lập màu/size/số lượng — 07/12/2026

Nguyên nhân: chi_xem phụ thuộc thiếu biến thể/ảnh đúng màu, nút Lưu bắt buộc ma_bien_the và mo_ban chỉ nhận integer dù Schema/Models/API không yêu cầu trường này. Vì vậy người dùng có ảnh chung/vùng vẫn bị khóa toàn bộ thiết kế. Đã bỏ điều kiện bán hàng khỏi quyền chỉnh; giữ khóa bản đã đặt/ownership/không rõ kết quả ghi và kiểm tra vùng/hình học.

Đã sửa2file: thiet_ke_nen_tang.js và css/thiet_ke.css. Có ảnh/vùng hợp lệ thì thêm/chỉnh/xóa/UndoRedo được, không cần chọn size/qty. Nháp có thể lưu và mở bằng metadata ma_bien_the:null; không thêm field vào API chi tiết hoặc đổi database. Mở nháp cũ null mà nay tự chọn màu hiện có thì đánh dấu chưa lưu lựa chọn mới, không tự ghi. Cart chỉ mở khi dữ liệu đặt áo/thiết kế hợp lệ, stock/price/save đầy đủ; số lượng mặc định0 chờ khách nhập, màu tự chọn nếu có. Ảnh cácsize cùngmàu tiếp tục dùng chung.

Thông báo màu bị ép vào một cột grid đã span toàn hàng, rút ngắn nội dung khách hàng. Toolbar2cột30px không cuộn dọc, mobile giữ cuộn ngang. Cập nhật NGHIEP_VU/UI_UX/FRONTEND/TIEN_DO/LICH_SU_PROMPT, ghi đè quyết định readonly ảnh chung bằng mục mới, giữ lịch sử. Rà cú pháp và logic source; không test tự động/filetest/APIghi/lưu thật/Backend/DB/commit/push, chưa xác minh tương tác runtime ở lượt này.


## Đồng bộ Giỏ hàng trên toàn bộ Frontend — 07/12/2026

Đã hoàn thành phần Frontend:

- Bỏ sự kiện popup Giỏ hàng chưa triển khai trong Header trang chủ. Header dùng chung và Header Studio đều dẫn đến `/trang/khach_hang/gio_hang.html`, dùng icon `shopping-bag` và nhãn Giỏ hàng. Giữ bố cục, màu sắc và CSS riêng của trang chủ.
- Thêm `js/gio_hang_chung.js` để tạo nút, đọc `GET /gio-hang`, hiển thị `tong_so_luong` và xử lý lỗi bộ đếm. Không đếm số dòng, tự cộng số lượng hoặc lưu bản sao giỏ vào trình duyệt. Khi chưa đăng nhập hiển thị 0; lỗi đọc giỏ hiển thị ? và hướng dẫn mở giỏ kiểm tra. Chỉ khởi tạo đọc giỏ cho tài khoản khách hàng đã xác thực.
- Trang sản phẩm, tài khoản, giỏ, đặt hàng và đơn hàng sử dụng Header chung. Bỏ các đoạn tự tạo nút/bộ đếm riêng ở giỏ, đặt hàng và đơn hàng; Studio giữ Header phù hợp Canvas nhưng dùng module đếm chung. Bổ sung CSS căn cụm tài khoản/giỏ trên các trang khách hàng khác, không sửa trang chủ.
- Đọc lại số áo sau thêm áo trơn, áo thiết kế nhiều size, đặt lại thiết kế, sửa/xóa dòng giỏ và đặt hàng thành công. Khi quay lại bằng lịch sử trình duyệt, bộ đếm đọc lại API. Lỗi đọc bộ đếm không biến thao tác thêm/đặt hàng đã thành công thành thất bại hoặc tự gửi lại thao tác.
- Rà các thông báo Chưa triển khai/Chưa mở trong Frontend: không còn popup Giỏ hàng cũ. Các mục menu nhân viên/quản trị đã hoàn thành đều có đường dẫn thật; nhánh dự phòng cho mục chưa có URL không được kích hoạt. Tên và số/QR trong Studio tiếp tục chưa mở theo giới hạn thực tế.

Đã rà cú pháp 8 module JavaScript và đường dẫn import, đối chiếu Schema giỏ và các điểm gọi API trong nguồn. Không chạy test tự động, không gọi API ghi, không sửa Backend/database và không commit/push. Chưa xác minh luồng bằng phiên khách hàng thực trên trình duyệt trong lượt này.


## Studio giới hạn mềm vùng in — 07/12/2026

Đã hoàn thành thay đổi trên `thiet_ke_tuong_tac.js` và `thiet_ke_nen_tang.js`:

- Nguyên nhân cũ: ghi thao tác/nhập thuộc tính/sửa chữ/toolbar đều từ chối khi vượt vùng; vẽ lại từ chối nháp ngoài vùng. Đã bỏ các chặn này, giữ kiểm tra dữ liệu số/kích thước/nội dung và các khóa quyền hiện có.
- Kéo, resize, xoay tự do từng đối tượng; không tự ép vào vùng hoặc cắt ảnh theo biên vùng. Viền đỏ cảnh báo cả lớp chưa chọn; quay về hợp lệ tự bỏ cảnh báo. Thuộc tính và danh sách lớp nêu Vượt vùng in. Chữ/ảnh/Art dùng chung cơ chế trên bốn mặt.
- Giữ nháp vượt vùng khi đổi mặt/màu hoặc Undo/Redo. Cảnh báo chỉ vẽ trên Canvas, không thành dữ liệu khách hàng; preview ẩn cảnh báo và khung vùng rồi phục hồi.
- Lưu kiểm tra toàn bộ mặt trước thao tác ghi; thêm giỏ kiểm tra cả trường hợp dùng bản đã lưu không đổi. Nếu lỗi, mở đúng mặt và chọn đúng lớp, thông báo nội dung/mã ảnh/mã vùng; không tự sửa dữ liệu để hợp lệ.

Giữ nguyên cấu hình vùng Admin, API/Schema, Backend và database. Cập nhật nghiệp vụ, UI_UX, Frontend và lịch sử. Chỉ rà cú pháp hai module và logic nguồn; không chạy test tự động, không gọi API ghi, không commit/push. Chưa xác minh thao tác bằng phiên khách hàng thực trên trình duyệt ở lượt này.


## Đổi màu áo trắng trực tiếp trong Studio — 07/12/2026

Đã triển khai:

- Thêm `thiet_ke_mau_ao.js`, dùng ColorMatrix của Fabric 5.3.0 nội bộ để tô ảnh áo trắng từ HEX thực tế; giữ alpha, ánh sáng/nếp và bóng ở mức mô phỏng. Không đổi màu Canvas, chữ, ảnh khách hoặc Art.
- Kiểm tra pixel trước filter: ảnh chưa tách nền, không đủ trắng hoặc bị chặn đọc pixel không được tô; hiển thị ảnh gốc với thông báo. Không tạo file ảnh theo mỗi màu và không upload tự động.
- Studio ưu tiên ảnh riêng đúng màu, rồi bộ trắng chung/biến thể trắng; dùng chung giữa size. Áp dụng bốn mặt, thumbnail và preview; giữ vùng Admin, thành phần, lịch sử và hình học. Cho lưu nháp khi chưa tô được; khóa thêm giỏ đối với mặt đang dùng bị lỗi tô màu.
- Lưu HEX/mã màu/cách tô trong JSON đang có, giữ MaBienThe và mã ảnh từng góc. Mở lại phục hồi màu/cách tô/ảnh nguồn; bản cũ chưa có metadata giữ cách xem trước đó, không tự ghi hoặc đổi dữ liệu cũ.

Sửa `thiet_ke_canvas.js`, `thiet_ke_tuong_tac.js`, `thiet_ke_nen_tang.js`, CSS thumbnail và thêm helper màu; cập nhật AGENTS, nghiệp vụ, Frontend, UI_UX và lịch sử. Không sửa Backend, Models, Schemas hoặc database.

Đã rà cú pháp/import bốn module và logic nguồn. Không chạy test tự động hoặc API ghi, không commit/push. Chưa xác minh Canvas/lưu/mở bằng tài khoản thật hoặc đọc lại ảnh thật từ database ở lượt này. Chất lượng phụ thuộc bộ ảnh trắng đã tách nền đúng; không tự xử lý nền, màu chỉ mô phỏng. Các trang giỏ/sản xuất ngoài Studio chưa bổ sung hiệu ứng tô màu trong nhiệm vụ này.


## Sửa Studio sau bổ sung đổi màu — 07/12/2026

Đối chiếu dữ liệu thật bằng GET API và đọc pixel ảnh13–16: đều1254×1254 nhưng alpha toàn255/nền xám, chưa tách nền. Vùng29 (440,300,370,650) và ba vùng30–32 nằm trong ảnh gốc. Có35biến thể/7màu/5size; không cần sửa database hoặc hardcode lại mã/kích thước.

Đã sửa ba file JS:

- thiet_ke_mau_ao: helper đọc kích thước nội tại có kiểm tra đã tải, tạo Fabric.Image theo pixel gốc và kiểm tra kích thước trước/sau filter.
- thiet_ke_nen_tang: tách thumbnail thành bitmap riêng, không tái sử dụng ảnh/Fabric nguồn làm DOM và sửa referrerPolicy của nguồn. Giữ kích thước gốc độc lập cho preload/khung/lưu; không dùng kích thước CSS/zoom.
- thiet_ke_canvas: kiểm tra vùng theo kích thước gốc, thông báo kèm kích thước nếu cấu hình sai thật; lỗi filter fallback ảnh gốc, không làm mất nền áo hoặc nội dung thiết kế.

Rà tương thích nguồn: không thêm clipPath/cắt vùng hoặc đổi dữ liệu UndoRedo/thành phần/metadata lưu-mở. Giữ kiểm tra vùng trước lưu/giỏ và vùng Admin. Cập nhật Frontend/lịch sử này; không sửa Backend/database/ảnh vật lý.

Đã rà cú pháp/import3module, GETJS đều200/MIMEJavaScript; GETAPI và đọc pixel thật. Không chạy test tự động, không ghi API/SQL/commit/push. CUA lỗi khởi tạo, chưa tái hiện/đo đầy đủ lỗi29 hoặc xác minh thao tác/lưu-mở runtime; nguồn ảnh dùng chung DOM đã được tách để loại rủi ro vòng đời/kích thước. Giới hạn còn lại: bốn PNG hiện có nền xám đặc, chưa đủ điều kiện tô vải; hiển thị ảnh gốc/cảnh báo là trạng thái đúng cho dữ liệu này, cần ảnh tách nền hoặc mặt nạ phù hợp.


## Đã xử lý ảnh thật để đổi màu sản phẩm15 — 07/12/2026

Nguyên nhân đã xác định trực tiếp: HinhAnhSanPham13–16 trong SQL/API vẫn trỏ PNG nền xám cũ, alpha toàn255. Chrome tải đúng file cũ (hash trùng), Cache-Control:no-store; hàm Fabric nhận đúng HEX xanh dương #0000FF nhưng từ chối tô ảnh chưa tách nền. Không có lỗi dữ liệu MauSac cần sửa.

Đã tạo bốn PNG hậu tố _trong_suot, alpha0..255, nguyên1254×1254 và RGB từng pixel/không dời áo. Đã đối chiếu thủ công mặt nạ và giữ nếp tối/chi tiết bên trong áo; giữ toàn bộ ảnh gốc. Cập nhật bốn DuongDanAnh trong một transaction, không đổi cột/bảng, mã ảnh/sản phẩm, biến thể, vùng29–32, giá/tồn hoặc thiết kế/đơn cũ. SQL/API/Chrome sau cập nhật đều dùng ảnh mới; hash browser bằng file mới thật.

Đã quan sát thủ công trắng/đen/đỏ/xanh dương trên bốn góc và thumbnail với module render Fabric5.3.0 đang có; ảnh/nếp/vùng giữ vị trí, nền không đổi màu. Bằng chứng .tmp/xu_ly_anh_ao_15/{trang,den,do,xanh_duong}.png. Dùng khung kiểm tra module trong Chrome riêng từ API thật, không giả đăng nhập/mock API; chưa xác minh đầy đủ trang Studio bằng phiên khách hàng hoặc lưu/giỏ. Cần tải lại Studio đang mở để nhận URL mới.

Không sửa source giao diện/Canvas/Backend, không refactor hoặc chạy test suite/commit/push. Cập nhật AGENTS để làm rõ tách nền offline được thực hiện khi người dùng yêu cầu rõ, cùng nghiệp vụ/Frontend/lịch sử. Công cụ xử lý ảnh nằm tạm ngoài ứng dụng, không thêm thư viện vào requirements.


## Studio clipPath theo vùng in — 07/12/2026

Đã triển khai trên bốn module JS:

- thiet_ke_canvas: helper tạo Rect clip tuyệt đối theo pixel vùng gốc, không đổi tọa độ/kích thước Admin; vùng thiếu dùng khung rỗng.
- thiet_ke_tuong_tac: gắn clip riêng lên chữ/ảnh tải lên/Art khi tạo/vẽ lại/nhân bản, giữ thao tác tự do và viền đỏ/cảnh báo. Dữ liệu đối tượng không bị cắt hay ép vị trí.
- thiet_ke_nen_tang: lưu marker gioi_han_hien_thi=vung_in_v1 trong JSON hiện có; giữ kiểm tra toàn bộ hình học khi lưu/thêm giỏ và thông báo chưa hỗ trợ in một phần. Preview vẫn clip nội dung dù ẩn chỉ dẫn UI.
- xem_san_xuat: áp clip cho dữ liệu có marker mới bằng đúng vùng snapshot, không đọc vùng hiện tại; dữ liệu cũ không marker giữ cách vẽ cũ.

UndoRedo/đổi màu dùng danh sách thành phần cũ và dựng lại clip, không đổi source ảnh hoặc filter màu. Không Backend/Schema/DB/data migration. Đã đối chiếu Backend: bảo toàn vùng/ảnh/hình học và JSON, chưa có quy tắc cắt in một phần hoặc kiểm tra nằm trọn vùng ở server; gate hình học hiện vẫn tại Studio, không khẳng định API server đã chặn đầy đủ hình học.

Đã rà cú pháp/import4JS và logic preview/lưu/snapshot; không test tự động/tạo test, không gọi API ghi hoặc sửa database/commit/push. Chưa xác minh thao tác clip trực tiếp trong trình duyệt ở lượt này. Cập nhật nghiệp vụ, UI_UX, Frontend và lịch sử, giữ các tài liệu cũ.


## Đồng bộ nghiệp vụ in phần giao — 08/12/2026

Đã triển khai:

- Đối chiếu Models/Schemas/API và CHECK thật: tọa độ âm được hỗ trợ; không cần sửa cấu trúc. Chặn cũ chủ yếu tại Frontend nam_trong_vung; API trước đó chưa kiểm tra hình học giao.
- Thêm SAT bốn trục trong JS và Services/vung_in.py, hỗ trợ đối tượng xoay. Cho lưu/in phần giao có diện tích; chạm cạnh hoặc hoàn toàn ngoài vùng bị từ chối, mở/chọn đúng lớp để sửa. Không tự co/dời/cắt file.
- JSON lưu quy_tac_vung_in=phan_giao_v1 và vung_cat trong các cột JSON đã có. Mở lại khôi phục crop theo vùng lưu; trước lưu đối chiếu cấu hình mới, xác nhận nếu Admin đã đổi vùng. UndoRedo/đổi màu vẫn dùng dữ liệu đối tượng cũ.
- API POST/PATCH chi tiết, tính giá/giỏ/checkout và bảo toàn snapshot gọi kiểm tra Backend. Kiểm tra vùng cắt theo DB thật, không nhận crop giả; giữ JWT/chủ sở hữu/khóa bản đã đặt, cùng Session/transaction, giá Decimal/mỗi vùng một phí.
- Snapshot giữ vùng cắt/ảnh/hình học. Renderer chung đơn hàng khách/nhân viên dùng snapshot đã clip; bỏ hiển thị preview mẫu có thể cũ cho quy tắc mới. Đặt lại bản mới đã bảo toàn kiểm hình học bằng vùng snapshot, không dùng vùng hiện tại để thay thế. Bản cũ không bị migration hoặc ghi lại; chưa metadata cắt thì lưu lại qua Studio để dùng in một phần.

Sửa8source: JS thiet_ke_du_lieu, thiet_ke_tuong_tac, thiet_ke_nen_tang, xem_san_xuat; Python api/thiet_ke, services/tinh_gia, services/san_xuat và mới services/vung_in. Cập nhật nghiệp vụ/Frontend/UI_UX/lịch sử.

Đã rà cú pháp/import4JS, AST4Python và đồ thị import Services, đọc logic/SELECT CHECK. Không chạy test tự động/tạo test, không API ghi/database write/migration/commit/push. Models/Schemas và dữ liệu hiện có không sửa trong lượt này; giữ các thay đổi từ trước. Chưa kiểm chứng runtime giao/lưu/giỏ/đặt hàng; luồng lưu nhiều request vẫn có giới hạn không nguyên tử đang được xử lý theo cơ chế cũ. FastAPI đang --reload, người dùng cần tải lại Studio để nhận JS mới.

## Đã thu gọn chọn dáng áo trên trang chủ — 08/12/2026

- Sửa app/static/index.html, css/trang_chu.css và js/khach_hang.js: bỏ khung cảnh báo chung/nút Thử lại và ghi chú dưới card; mặc định ẩn toàn bộ danh sách sản phẩm, không chiếm chỗ.
- Chọn dáng mới mở danh sách theo MaLoaiAo; thiếu sản phẩm chỉ thông báo ngắn sau khi chọn. Giữ chống kết quả cũ khi đổi dáng nhanh và phân biệt lỗi tải dữ liệu.
- Ba card giữ kích thước ảnh/chiều rộng đồng nhất, căn đầu; giữ lưới sản phẩm 4/3/2 cột và gap20px đang có. Header/Hero cuộn mượt về dáng áo, CTA card vẫn mở Studio đúng sản phẩm.
- Cập nhật UI_UX và lịch sử prompt. Đã rà logic/HTML/CSS và chạy node --check cho khach_hang.js (đạt); không chạy test hoặc kiểm chứng trình duyệt trong lượt này. Không sửa Backend/database, không commit/push; giữ nguyên các thay đổi đã có và các section trang chủ khác.

## Đã chỉnh khoảng cách và mô tả dáng áo — 08/12/2026

Chỉ sửa source css/trang_chu.css: padding-bottom #dang-ao96px desktop/48px mobile; danh sách sản phẩm khi mở có cùng khoảng cách cuối với Footer và không cộng dồn padding-top. Thêm ba mô tả bằng ::after theo data-dang hiện có, căn tên/icon/mô tả; giữ độ rộng card, khung ảnh và luồng chọn sản phẩm. Không sửa HTML/JavaScript/nghiệp vụ/Backend/database. Cập nhật UI_UX và lịch sử; đã rà selector và thứ tự CSS, không chạy test hoặc kiểm chứng trình duyệt, không commit/push.

## Ẩn ảnh phụ trong form vùng thiết kế — 08/12/2026

Đã thêm hidden cho nhóm “Ảnh phụ của vùng (tùy chọn)” trong trang/quan_tri/vung_thiet_ke.html. Form này dùng chung ở trang vùng thiết kế và tab vùng thiết kế của sản phẩm, áp dụng cả thêm/sửa. Giữ nguyên input/id và logic nạp giá trị, bỏ trường không đổi khi PATCH; không xóa hoặc đặt lại AnhPhu cũ. Không sửa JavaScript, Backend hoặc database. Đã rà HTML và logic lưu hiện có; không chạy test, không commit/push.

## Đã sửa chọn và chuyển vùng in ngực trong Studio — 08/12/2026

- Nguyên nhân: Rect vùng chỉ để hiển thị, chưa nhận click; kéo đối tượng không đổi MaVungThietKe hoặc clipPath nên vẫn cắt theo vùng mặt trước cũ.
- Sửa ba JS thiet_ke_canvas/thiet_ke_tuong_tac/thiet_ke_nen_tang và hướng dẫn trong thiet_ke.html: bấm khung/danh sách để chọn hoặc chuyển vùng lớp đang chọn, vùng sáng/nét liền và vùng khác nét đứt nhẹ. Giữ vùng chọn khi đổi màu/vẽ lại nếu còn trên cùng mặt.
- Kéo/đổi X,Y/dịch bằng nút xác định vùng theo tâm; chỉ đổi tự động khi đúng một vùng. Chồng lấp giữ vùng cũ và hướng dẫn chọn rõ, không đổi hình học. Chuyển vùng cập nhật clip tức thì, phí theo tập mã vùng và lịch sử Undo/Redo. Thêm chữ/ảnh/Art tiếp tục vào giữa vùng chọn và vừa khung ban đầu.
- Đã đối chiếu Models/Schemas/API/Services/renderer: ngực trái/phải thuộc mặt trước, PATCH hỗ trợ đổi mã, giá mỗi vùng một lần, snapshot và clip sản xuất đã theo mã vùng đúng. Không cần sửa Backend hoặc cấu trúc database; không ghi API/SQL hoặc đổi thiết kế/đơn cũ trong lượt này.
- Cập nhật nghiệp vụ/UI_UX/Frontend/lịch sử. Rà cú pháp ba JS bằng node --check đạt, đối chiếu tĩnh sự kiện/getPointer của Fabric5.3.0. Không chạy test tự động/tạo test, không commit/push. Chưa kiểm chứng runtime chọn/kéo/Undo/lưu/mở lại/đặt hàng trong trình duyệt; không khẳng định đã kiểm thử các luồng đó.

## Đã bổ sung tự động xóa nền ảnh sản phẩm — 08/12/2026

- Đọc SQL/file thật:8ảnh Studio của cổ tròn15/Polo16. Cổ tròn13–16 đã trong suốt nên giữ nguyên; đã tách4ảnh Polo17–20, alpha thật0..255, nguyên1254×1254 và RGB từng pixel. Sao lưu8ảnh trong du_lieu_noi_bo/anh_san_pham_goc, không ghi đè file gốc. Đã cập nhật đúng4đường dẫn trong một transaction,3snapshot sản xuất giữ nguyên hash. Không có sản phẩm/ảnh Oversize để xử lý; không tạo dữ liệu giả.
- Thêm Services/xoa_nen_anh bằng rembg CPU/isnet-general-use và Pillow; API upload thêm tùy chọn tu_dong_xoa_nen, bỏ nhận diện lại ảnh alpha hợp lệ, báo lỗi trước lưu. Giữ kiểm ảnh/quyền/5MB/vùng/mã lượt tải. requirements thêm rembg[cpu]==2.0.89; mô hình đã tải cục bộ, cache/bản gốc không đưa Git hoặc public static.
- Frontend checkbox theo từng ảnh dùng chung form sản phẩm/quản lý ảnh, mặc định bật cho nền Studio, đại diện được tắt hoặc bật theo ý Admin; preview ảnh kết quả và trạng thái xử lý. Đổi hướng dẫn ảnh chung cũ. API helper/proxy chỉ tăng thời gian chờ upload180giây; đã nạp lại proxy và đọc OpenAPI xác nhận tùy chọn Backend.
- Đã quan sát thủ công trắng/đen/đỏ/navy (#FFFFFF/#000000/#FF0000/#001F54 từ MauSac), đủ4góc/thumbnail cổ tròn và Polo bằng module Fabric hiện có qua API thật trong Chrome riêng. Ảnh bằng chứng .tmp/xoa_nen_san_pham/. CUA lỗi khởi tạo; khung renderer không thay thế xác minh toàn luồng Studio đăng nhập/upload Admin. Chưa thực hiện kiểm thử toàn luồng đó.
- Rà AST3Python và cú pháp các JS/proxy vừa sửa; không chạy test tự động/tạo test, không thay cấu trúc database/Canvas hoặc Git commit/push. Cập nhật nghiệp vụ/UI_UX/Frontend/lịch sử. Cần refresh trang đang mở; model CPU có thể mất thời gian lần đầu trên máy mới, Admin cần xem lại mép áo của ảnh mới.


## Đã cải tiến Xem trước Studio bốn mặt — 08/12/2026

- Sửa4file Frontend: thiet_ke_nen_tang.js, thiet_ke_tuong_tac.js, css/thiet_ke.css, trang/khach_hang/thiet_ke.html. Dựng bốn mặt từ nháp trên StaticCanvas riêng, dùng ảnh nền đã đổi màu, renderer thành phần/clipPath hiện có và thứ tự lớp; mặt trống hiện áo trơn, lỗi ảnh/màu/vùng báo riêng.
- Modal2×2, mobile1cột, rộng1200px/tối đa90vh, header cố định/nội dung cuộn/khóa cuộn trang nền. Phóng to pixel gốc, quay lại lưới/Đóng/Escape, giải phóng Blob URL và bỏ kết quả tải muộn. Không đổi mặt/selection/zoom/lịch sử; chặn phím Delete/Undo/Redo phía sau modal.
- Cập nhật FRONTEND/UI_UX/lịch sử prompt. Rà node --check hai JS đạt và đối chiếu selector/logic; không chạy test tự động/tạo test hoặc kiểm chứng runtime bằng trình duyệt. Không sửa Backend/database, không lưu ảnh preview lên server, không commit/push. Cần tải lại Studio để nhận phiên bản giao diện mới.


## Đã bổ sung khách hàng xóa bản thiết kế — 08/12/2026

- API thiet_ke.py trước chỉ có DELETE thành phần; thêm DELETE bản trả204, dependency JWT/khach_hang. Services/thiet_ke.py kiểm chủ sở hữu, khóa cùng thứ tự giỏ/đặt hàng, chặn giỏ/đơn/snapshot, xóa chi tiết và bản cùng transaction/rollback. Không đụng AnhTaiLen/file ảnh, không sửa đơn hay dữ liệu sản xuất.
- Không có cờ ẩn riêng trong Models/Schema; giữ DaLuu đúng ý nghĩa, bản đã đặt trả409 “chưa hỗ trợ ẩn”, không thay database.
- Frontend: mới js/ban_thiet_ke_chung.js; sửa js/khach_hang.js, js/thiet_ke_bo_cuc.js, js/thiet_ke_nen_tang.js và css/thiet_ke.css. Nút thùng rác/Xóa, xác nhận đúng nội dung, khóa gửi, báo lỗi, đọc lại danh sách; xóa bản đang mở chuyển về chọn sản phẩm, xóa bản khác giữ nháp hiện tại.
- Cập nhật NGHIEP_VU/FRONTEND/lịch sử. Rà cú pháp4JS/AST2Python đạt, đối chiếu khóa/quan hệ/permission/import. Không chạy test tự động/tạo test, không gọi API xóa hay ghi dữ liệu thật, không commit/push. Chưa kiểm chứng thao tác trên trình duyệt hoặc giao dịch đồng thời thực tế.


## Đã chỉnh luồng quản lý sản phẩm Admin — 08/12/2026

- Xác định source cũ: card một sản phẩm mở thẳng chi tiết; đổi loại không bỏ ma_chon; lớp tích hợp ảnh/vùng dùng mã toàn cục sau await, chưa loại lượt tải cũ.
- Sửa js/quan_tri_san_pham.js: ba card chỉ lọc MaLoaiAo, nhãn Xem sản phẩm, active đồng bộ dropdown; đổi loại đóng chi tiết và xóa tham số chọn. Dòng/nút Chi tiết mở đúng sản phẩm, tên/mã rõ, cuộn nhẹ; giữ4tab và URL san_pham/tab, reset nội dung khi đổi sản phẩm. Giữ tìm kiếm/lọc/phân trang/CRUD.
- Sửa js/quan_tri_vung_thiet_ke.js: thêm bỏ chọn/reset ảnh-vùng và vô hiệu hóa lượt API/preview trước. Lớp tích hợp chụp mã/lượt trước await, chỉ mở đúng kết quả mới; tải HTML một lần, không tạo trùng dialog. CSS quan_tri_san_pham.css thêm trạng thái card/dòng và căn nút đồng nhất.
- Cập nhật FRONTEND/lịch sử prompt. Đã rà node --check2JS và đối chiếu selector/logic với trang tồn kho dùng chung; không chạy test tự động hoặc kiểm chứng runtime trên trình duyệt, không sửa Backend/database, không commit/push. Cần tải lại trang quản trị để nhận JS mới.


## Cuộn tới bộ lọc sản phẩm Admin — 08/12/2026

Theo yêu cầu, chỉ thêm scrollIntoView smooth/start sau click card dáng áo hoặc nút Xem sản phẩm, tới .sp-bo-loc với scroll-margin-top24px. Dropdown không tự cuộn; giữ giao diện và logic lọc/CRUD hiện có. Sửa quan_tri_san_pham.js và quan_tri_san_pham.css; rà source, không chạy test/commit/push hoặc sửa Backend/database. Chưa kiểm chứng trình duyệt trong lượt này.


## Bỏ liên kết Vùng thiết kế trên Sidebar Admin — 08/12/2026

Theo yêu cầu, xóa duy nhất mục Vùng thiết kế trong menu của js/quan_tri_layout.js. Giữ tab Vùng thiết kế tại chi tiết sản phẩm và luồng Sản phẩm → Chọn dáng áo → Chọn sản phẩm → Vùng thiết kế; các mục Sidebar khác giữ nguyên. Không xóa chức năng/API/dữ liệu hoặc sửa Backend/database. Chỉ rà thay đổi nguồn, không chạy test, không commit/push.


## Xuất tài liệu ôn tập source TDO — 09/12/2026

Người dùng yêu cầu lưu bài học thành Markdown trong docs/ON_TAP, trước mắt chỉ lộ trình và toàn bộ Bài 1 đã giảng, không rút gọn. Đã tạo 00_LO_TRINH_ON_TAP.md và 01_KIEN_TRUC_DU_AN.md bằng UTF-8, giữ đủ13phần Bài1 với trích code, file/số dòng, Mermaid, ví dụ, hỏi đáp và5câu vấn đáp. Lộ trình ghi tên/phạm vi13bài và chỉ liên kết tới bài đã có; chưa tạo file Bài2–13, chỉ tạo khi người học yêu cầu. Bài1 ghi rõ đây là bản xuất buổi giảng, số dòng là mốc đã đọc lúc giảng; không tuyên bố đối chiếu lại runtime. Rà mã hóa, các phần và hàng rào khối code; không sửa source/database hoặc đọc .env, không chạy test, không commit/push.


## Đổi sang ôn trực tiếp từng file source — 09/12/2026

Người dùng đổi phương pháp: đọc từng file từ đầu tới cuối, giải thích import/biến/hàm/tham số/cú pháp/luồng gọi/bảng/lỗi/lý do và hậu quả sửa sai, ưu tiên hiểu code; API cần method/endpoint/Schema/Depends/quyền/transaction. Đã tạo docs/ON_TAP_CODE/00_LO_TRINH.md đối chiếu57file Python Backend hiện có, bổ sung Models/Schemas/Services hỗ trợ ảnh-vùng/API chẩn đoán và file khởi tạo gói. Chỉ tạo bài đầu 01_MAIN.md: phân tích đủ62dòng app/main.py,16router,app,handler và hai comprehension, phản hồi422, trường hợp không có endpoint/transaction, Mermaid và vấn đáp. Giữ docs/ON_TAP cũ; các bài tiếp theo chờ yêu cầu. Rà UTF-8/Markdown và khối code trích khớp source, không import/chạy ứng dụng, không đọc .env hoặc thay database/source, không chạy test/commit/push.


## Xuất đầy đủ lộ trình ôn trực tiếp Backend — 09/12/2026

- Theo yêu cầu “full lộ trình luôn đi”, bổ sung 56 bài còn lại trong docs/ON_TAP_CODE. Tổng cộng 57 bài tương ứng 57 file Python Backend trong app, cộng 00_LO_TRINH.md; cập nhật toàn bộ liên kết/trạng thái và chỉ dẫn cuối bài main.py. Giữ tài liệu ôn tập cũ.
- Mỗi bài đi theo source từ đầu đến cuối: trích nguyên code kèm số dòng, import/biến/tham số/đầu ra, lời gọi/nơi sử dụng, Model/Schema, điều kiện/lỗi, Session và hỏi đáp. Có Mermaid, tình huống đầu vào/đầu ra theo source, vấn đáp cuối bài; file khởi tạo rỗng được ghi đúng không có nghiệp vụ.
- Nội dung phân biệt kiểm quyền cấp router, hàm lồng và dependency, flush/commit/rollback, giá tính lại so với giá lưu trên đơn, bảo toàn sản xuất và phần giao vùng cắt. Các giới hạn hiện có được ghi rõ, không mô tả như tính năng đã chạy thành công.
- Chỉ đọc source và ghi tài liệu UTF-8; rà khối trích, phạm vi dòng và liên kết tài liệu. Không đọc .env, không import/chạy ứng dụng hoặc truy vấn DB, không chạy test, không sửa source, không commit/push. Phạm vi bài riêng là Backend Python; chưa soạn từng file Frontend hoặc SQL.
