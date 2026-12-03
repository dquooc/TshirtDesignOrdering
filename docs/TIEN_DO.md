# Tiến độ TshirtDesignOrdering

Cập nhật ngày 04/12/2026 theo múi giờ Asia/Saigon.

## Trạng thái bàn giao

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
| `app/static/` | Thư mục tài nguyên, hiện chưa có giao diện người dùng |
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
- Chưa có frontend, trình thiết kế trực quan, luồng hoàn tiền, tích hợp thanh toán/vận chuyển hoặc công thức phí giao hàng mới.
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
