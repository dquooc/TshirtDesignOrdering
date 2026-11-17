# Bước 5: Phân quyền người dùng

## Các file và hàm

| File | Nhiệm vụ |
|---|---|
| `app/core/phan_quyen.py` | `yeu_cau_vai_tro(*cac_vai_tro)` tạo dependency. Hàm bên trong `kiem_tra_vai_tro()` kiểm tra vai trò hiện tại từ database. |
| `app/api/admin.py` | `tao_nhan_vien()` xử lý `POST /admin/nhan-vien`: kiểm tra email, băm mật khẩu, gán vai trò nhân viên và lưu. |
| `app/main.py` | Đăng ký router admin. `xu_ly_loi_du_lieu()` giữ lỗi validation 422 nhưng không trả lại mật khẩu hoặc toàn bộ body đầu vào. |
| `tests/test_phan_quyen.py` | Kiểm tra API, JWT thật, Argon2 thật và các trường hợp từ chối truy cập; chỉ phiên SQLAlchemy được mock. |
| `requirements-dev.txt` | Phụ thuộc chạy test: thư viện hiện có và `httpx2` cho TestClient của Starlette đang sử dụng. |

Các file authentication, security, model, schema và cấu trúc bảng được giữ nguyên.
Schema `TaoNhanVien` đã có `extra="forbid"`, nên client gửi thêm `vai_tro` sẽ nhận 422.
Response dùng `ThongTinNguoiDung`, không có trường mật khẩu.

## Luồng admin tạo nhân viên

`POST /admin/nhan-vien` → router admin → `yeu_cau_vai_tro("quan_tri")`
→ `lay_nguoi_dung_hien_tai()` → `tao_nhan_vien()`.

Trong `app/api/auth.py`, `lay_nguoi_dung_hien_tai()` dùng `giai_ma_token()` để kiểm tra chữ ký và hạn JWT,
sau đó lấy người dùng theo ID từ database và kiểm tra `trang_thai`.
Dependency mới chỉ cho phép khi đối tượng vừa đọc có `vai_tro="quan_tri"`.
Vai trò ghi trong JWT không quyết định quyền truy cập: đổi vai trò trong database có hiệu lực với request tiếp theo.

`tao_nhan_vien()` kiểm tra trùng email, dùng lại hàm băm Argon2, gán cố định `nhan_vien`,
commit rồi refresh để nhận ID và các giá trị mặc định.
Nếu hai request cùng tạo một email, lỗi unique của SQL Server 2601/2627 được rollback và trả 409.
Lỗi CSDL khác trả 503 với thông báo chung.

## Kiểm tra qua Swagger

Khởi động:

```powershell
.\venv\Scripts\python.exe -m uvicorn app.main:app --reload --reload-dir app
```

Mở [Swagger](http://127.0.0.1:8000/docs).
Các thao tác thành công tạo tài khoản sẽ ghi dữ liệu; dùng CSDL kiểm thử nếu chỉ thử nghiệm.

1. Gọi `GET /health/database`: mong đợi 200 và `{"status":"ok","database":"connected"}`.
2. Dùng tài khoản admin hiện có, gọi `POST /auth/login` với email và mật khẩu admin.
   Cả ba vai trò đều đăng nhập qua endpoint này, dùng JSON:
   `{"email":"email-cua-ban@example.com","mat_khau":"<mat khau cua ban>"}`.
3. Sao chép giá trị `access_token`, bấm **Authorize**, dán riêng token.
   Swagger tự thêm tiền tố Bearer cho HTTPBearer.
4. Gọi `POST /admin/nhan-vien` với dữ liệu sau, thay email và mật khẩu phù hợp:

```json
{
  "ho_ten": "Nhan vien moi",
  "email": "nhanvien@example.com",
  "mat_khau": "<mat khau tu 8 ky tu>",
  "so_dien_thoai": "0901234567"
}
```

Kết quả mong đợi: 201, có `vai_tro="nhan_vien"` và không có mật khẩu.
Gửi lại email đó nhận 409; gửi thêm `"vai_tro":"quan_tri"` nhận 422.

5. Đăng nhập bằng nhân viên vừa tạo, đổi token trong **Authorize**, gọi `GET /auth/me`:
   nhận 200 và vai trò `nhan_vien`. Nhân viên gọi API tạo nhân viên nhận 403.
6. Khách hàng đăng ký qua `POST /auth/register`, đăng nhập và dùng token của mình:
   API tạo nhân viên trả 403.
7. Bấm **Logout** trong Authorize rồi gọi API tạo nhân viên: nhận 401.
   Token sai hoặc hết hạn cũng nhận 401.

**401**: thiếu token, token không hợp lệ/hết hạn hoặc tài khoản của token không còn tồn tại.
**403**: đã xác thực nhưng không đủ vai trò hoặc tài khoản bị khóa.

## Chạy kiểm thử tự động

Cài phụ thuộc kiểm thử vào venv của dự án:

```powershell
uv pip install --python .\venv\Scripts\python.exe -r requirements-dev.txt
.\venv\Scripts\python.exe -B -m unittest discover -s tests -v
```

Có thể dùng `python -m pip install -r requirements-dev.txt` nếu venv đã có pip.

Test thay `lay_phien_csdl` bằng Session giả, đồng thời chặn kết nối engine thật.
JWT và Argon2 vẫn dùng hàm thật, với khóa JWT chỉ dành riêng cho tiến trình kiểm thử.
Test không ghi dữ liệu vào database thật và không gọi `Base.metadata.create_all()`.

Các nhóm tình huống được kiểm tra: đăng nhập admin; tạo nhân viên; đăng nhập nhân viên và đọc me;
401/403; tài khoản bị khóa/xóa; vai trò cũ trong JWT; trùng email cả trước và khi commit;
dữ liệu thừa/sai; mật khẩu Argon2; lỗi CSDL/rollback; lỗi 422 không lộ mật khẩu; health.

Việc đăng nhập và ghi tài khoản trên SQL Server thật cần được thực hiện chủ động với thông tin phù hợp.
