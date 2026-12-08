# 23 — Đọc trực tiếp app/services/thiet_ke.py

Ngày đối chiếu: **09/12/2026** — Asia/Saigon. Source [app/services/thiet_ke.py](../../app/services/thiet_ke.py), **156 dòng**. [Lộ trình](00_LO_TRINH.md).

## Nhiệm vụ và điều cần hiểu

Khóa, sao chép, xóa và ánh xạ góc nhìn.

- GOC_NHIN_THEO_VI_TRI ánh xạ6vùng sang4mặt; ngực trái/phải dùng mat_truoc. Sao chép cấp mã bản và mã chi tiết mới, giữ nguồn/đơn cũ.
- Khóa người dùng trước bản giống giỏ/checkout; hàm kiểm sửa thấy đơn hoặc DuLieuSanXuat là chặn, không bỏ đơn hủy.
- DELETE dùng SQL delete chi tiết rồi bản trong cùng transaction, kiểm cả tham chiếu giỏ/đơn trước, không xóa ảnh hoặc snapshot cũ.

Code trích nguyên văn theo từng khoảng dòng, tối đa 18 dòng mỗi khối. Một khối có thể là đoạn giữa hàm/câu lệnh nhiều dòng, không phải chương trình độc lập để copy chạy. Các đoạn lặp dùng cùng mục cú pháp; không bỏ qua nhánh có nghiệp vụ riêng. Số dòng là mốc source lúc xuất.

## Import và liên kết file

| Dòng | Import | Vai trò | Liên kết bài đích |
| --- | --- | --- | --- |
| 3 | `from fastapi import HTTPException` | Import `HTTPException`. FastAPI: nhận HTTP, khai báo tham số, dependency, quyền và phản hồi; từng tên được giải thích bên dưới khi xuất hiện. HTTPException: Dừng luồng bằng lỗi HTTP với status_code/detail; không tự rollback. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 4 | `from sqlalchemy import delete, select` | Import `delete, select`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. delete: Tạo câu xóa SQL; khác Session.delete đánh dấu một đối tượng ORM. select: Tạo truy vấn đọc; where/join/order_by bổ sung điều kiện. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 5 | `from sqlalchemy.exc import IntegrityError, SQLAlchemyError` | Import `IntegrityError, SQLAlchemyError`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. IntegrityError: Lỗi vi phạm ràng buộc DB; có thể là trùng unique hoặc khóa ngoại. SQLAlchemyError: Lớp lỗi chung của SQLAlchemy; xử lý503 theo code, không phải mọi lỗi Python. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 6 | `from sqlalchemy.orm import Session` | Import `Session`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. Session: Phiên SQLAlchemy được truyền xuyên luồng; đóng sau request, không mở phiên khác cho từng bước. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 8 | `from app.models import BanThietKe, ChiTietBanThietKe, ChiTietDonHang, ChiTietGioHang, NguoiDung` | Lấy `BanThietKe, ChiTietBanThietKe, ChiTietDonHang, ChiTietGioHang, NguoiDung` từ module dự án `app.models`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [BanThietKe](35_MODELS_THIET_KE.md), [ChiTietBanThietKe](35_MODELS_THIET_KE.md), [ChiTietDonHang](30_MODELS_DON_HANG.md), [ChiTietGioHang](31_MODELS_GIO_HANG.md), [NguoiDung](33_MODELS_NGUOI_DUNG.md) |
| 9 | `from app.schemas.thiet_ke import ChiTietDayDuBanThietKe, SaoChepBanThietKe, TaoBanThietKe, TaoChiTietBanThietKe, ThongTinBanThietKe, ThongTinChiTietBanThietKe` | Lấy `ChiTietDayDuBanThietKe, SaoChepBanThietKe, TaoBanThietKe, TaoChiTietBanThietKe, ThongTinBanThietKe, ThongTinChiTietBanThietKe` từ module dự án `app.schemas.thiet_ke`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [ChiTietDayDuBanThietKe](47_SCHEMAS_THIET_KE.md), [SaoChepBanThietKe](47_SCHEMAS_THIET_KE.md), [TaoBanThietKe](47_SCHEMAS_THIET_KE.md), [TaoChiTietBanThietKe](47_SCHEMAS_THIET_KE.md), [ThongTinBanThietKe](47_SCHEMAS_THIET_KE.md), [ThongTinChiTietBanThietKe](47_SCHEMAS_THIET_KE.md) |

## Cú pháp dùng lại khi đọc các đoạn dưới

- `def` định nghĩa hàm; `async def` là hàm bất đồng bộ. Hàm chỉ chạy khi được gọi; annotation `x: Kieu` và `-> Kieu` mô tả kiểu, không tự tạo dữ liệu.
- `=` gán; `==` so bằng; `!=` khác; `is None` kiểm không có đối tượng. `and/or/not` nối điều kiện Python và có ngắt sớm; `&`, `or_`, `.in_` trong biểu thức SQL có ý nghĩa SQL riêng.
- `a > b`, `>=`, `<`, `<=` so giới hạn; `in`/`not in` kiểm thuộc tập/khóa theo đối tượng, không phải tự truy vấn. `len` đếm; `any` có ít nhất một điều kiện đúng; `all` tất cả đúng.
- `for` duyệt từng phần tử; `if/elif/else` chọn nhánh; `return` kết thúc và trả giá trị; không có return khi đi hết thân thì None. `yield` tạm đưa giá trị và chạy tiếp phần dọn sau đó.
- `try/except` chọn cách xử lý lỗi; `raise` ném lỗi, `raise` trống ném lại; `from loi` giữ nguyên nhân. `finally` dọn kể cả khi có lỗi. HTTPException không tự rollback.
- `list`, `dict`, `tuple`, `set` là danh sách, ánh xạ, bộ giá trị, tập không trùng. `{}` rỗng là dict, `set()` mới tạo tập rỗng. `*` bung dãy; `**` bung dict thành đối số có tên; dấu `*` ở tham số nhận nhiều đối số khác với nhân số.
- Comprehension là biểu thức duyệt để tạo list/dict/set; generator cho kết quả khi được tiêu thụ. `lambda` là hàm ngắn. Các biểu thức xuất hiện sẽ được diễn giải theo đúng biến nguồn ở từng dòng.
- `with` dùng cơ chế vào/ra ngữ cảnh để dọn file/khóa; không mặc định commit SQL. Chuỗi `f"...{x}..."` chèn giá trị; `r"..."` giữ ký tự escape theo raw string.
- Tạo `select/update/delete` là dựng câu SQL, `execute/scalar/scalars/get` của Session mới truy cập. Gán thuộc tính ORM là thay trong phiên; flush khác commit, rollback chỉ hủy phần chưa commit. Chi tiết mỗi phương thức được giải thích tại lần xuất hiện đầu trong bài.

Các từ/đoạn lặp lại không được diễn giải lại toàn bộ cú pháp; đối chiếu phần này và lần dùng đầu, nhưng từng điều kiện/tham số/hành vi vẫn được chỉ đúng dòng.

## Đọc từ dòng đầu đến dòng cuối

**app/services/thiet_ke.py, dòng 1–1:**

```python
"""Khóa và sao chép bản thiết kế bằng Session hiện tại."""
```

- Dòng 1: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.

Dòng 2–2: chỉ là khoảng trống phân tách trình bày.

**app/services/thiet_ke.py, dòng 3–3:**

```python
from fastapi import HTTPException
```

- Dòng 3: Import `HTTPException`. FastAPI: nhận HTTP, khai báo tham số, dependency, quyền và phản hồi; từng tên được giải thích bên dưới khi xuất hiện. HTTPException: Dừng luồng bằng lỗi HTTP với status_code/detail; không tự rollback.

**app/services/thiet_ke.py, dòng 4–4:**

```python
from sqlalchemy import delete, select
```

- Dòng 4: Import `delete, select`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. delete: Tạo câu xóa SQL; khác Session.delete đánh dấu một đối tượng ORM. select: Tạo truy vấn đọc; where/join/order_by bổ sung điều kiện.

**app/services/thiet_ke.py, dòng 5–5:**

```python
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
```

- Dòng 5: Import `IntegrityError, SQLAlchemyError`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. IntegrityError: Lỗi vi phạm ràng buộc DB; có thể là trùng unique hoặc khóa ngoại. SQLAlchemyError: Lớp lỗi chung của SQLAlchemy; xử lý503 theo code, không phải mọi lỗi Python.

**app/services/thiet_ke.py, dòng 6–6:**

```python
from sqlalchemy.orm import Session
```

- Dòng 6: Import `Session`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. Session: Phiên SQLAlchemy được truyền xuyên luồng; đóng sau request, không mở phiên khác cho từng bước.

Dòng 7–7: chỉ là khoảng trống phân tách trình bày.

**app/services/thiet_ke.py, dòng 8–8:**

```python
from app.models import BanThietKe, ChiTietBanThietKe, ChiTietDonHang, ChiTietGioHang, NguoiDung
```

- Dòng 8: Lấy `BanThietKe, ChiTietBanThietKe, ChiTietDonHang, ChiTietGioHang, NguoiDung` từ module dự án `app.models`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/services/thiet_ke.py, dòng 9–12:**

```python
from app.schemas.thiet_ke import (
    ChiTietDayDuBanThietKe, SaoChepBanThietKe, TaoBanThietKe,
    TaoChiTietBanThietKe, ThongTinBanThietKe, ThongTinChiTietBanThietKe,
)
```

- Dòng 9: Lấy `ChiTietDayDuBanThietKe, SaoChepBanThietKe, TaoBanThietKe, TaoChiTietBanThietKe, ThongTinBanThietKe, ThongTinChiTietBanThietKe` từ module dự án `app.schemas.thiet_ke`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

Dòng 13–14: chỉ là khoảng trống phân tách trình bày.

**app/services/thiet_ke.py, dòng 15–18:**

```python
GOC_NHIN_THEO_VI_TRI = {
    "mat_truoc": "mat_truoc", "nguc_trai": "mat_truoc", "nguc_phai": "mat_truoc",
    "mat_sau": "mat_sau", "tay_trai": "tay_trai", "tay_phai": "tay_phai",
}
```

- Dòng 15: Tính vế phải rồi gán cho `GOC_NHIN_THEO_VI_TRI`: `{'mat_truoc': 'mat_truoc', 'nguc_trai': 'mat_truoc', 'nguc_phai': 'mat_truoc', 'mat_sau': 'mat_sau', 'tay_trai': 'tay_trai', 'tay_phai': 'tay_phai'}`. Tạo cấu trúc dữ liệu trong bộ nhớ; chưa ghi DB. 

Dòng 19–20: chỉ là khoảng trống phân tách trình bày.

### Hàm `dung_goc_nhin` — dòng 21–23

**Nhiệm vụ theo source:** Ngực thuộc mặt trước, hai tay theo phía người mặc áo.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- **Chú thích trả về:** `bool`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `mat_thiet_ke` | `str` | `Không có — bắt buộc khi gọi trực tiếp` | Một trong4mặt; ngực là vị trí thuộc mat_truoc. |
| `vi_tri` | `str` | `Không có — bắt buộc khi gọi trực tiếp` | Một trong6vị trí in khi ở VungThietKe. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- Không xác định lời gọi đích nội bộ khác từ các tên import/tên gọi tường minh; lời gọi thư viện/động được đọc ngay trong khối source.

**Ai gọi/đăng ký tên này?**

- [app/api/thiet_ke.py](13_API_THIET_KE.md) — gọi ở dòng 58.
- [app/services/san_xuat.py](24_SERVICES_SAN_XUAT.md) — import ở dòng 20; gọi ở dòng 102; tham chiếu ở dòng 102.
- [app/services/tinh_gia.py](17_SERVICES_TINH_GIA.md) — import ở dòng 16; gọi ở dòng 65; tham chiếu ở dòng 65.
- [app/services/vung_in.py](25_SERVICES_VUNG_IN.md) — import ở dòng 9; gọi ở dòng 50; tham chiếu ở dòng 50.

**Model/bảng xuất hiện trực tiếp trong hàm:** Không có tên Model bảng được dùng trực tiếp. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

**app/services/thiet_ke.py, dòng 21–23:**

```python
def dung_goc_nhin(mat_thiet_ke: str, vi_tri: str) -> bool:
    """Ngực thuộc mặt trước, hai tay theo phía người mặc áo."""
    return GOC_NHIN_THEO_VI_TRI.get(vi_tri) == mat_thiet_ke
```

- Dòng 22: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 23: Kết thúc nhánh hiện tại và trả `GOC_NHIN_THEO_VI_TRI.get(vi_tri) == mat_thiet_ke`. 
  - `GOC_NHIN_THEO_VI_TRI.get`: Đọc phần tử: Session.get(Model,id) tìm theo khóa chính; dict.get lấy giá trị hoặc mặc định. Đọc đúng đối tượng đứng trước .get.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 23 trả `GOC_NHIN_THEO_VI_TRI.get(vi_tri) == mat_thiet_ke`
Dòng 24–25: chỉ là khoảng trống phân tách trình bày.

### Hàm `khoa_khach_hang` — dòng 26–31

**Nhiệm vụ theo source:** Cùng khóa đầu tiên với giỏ hàng và checkout.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- **Chú thích trả về:** `None`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `phien_csdl` | `Session` | `Không có — bắt buộc khi gọi trực tiếp` | Session do bên gọi truyền, tiếp tục cùng giao dịch; không tự nhận từ khách. |
| `ma_nguoi_dung` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Mã tài khoản/chủ sở hữu; ở API bảo vệ thường lấy từ người dùng đã xác thực. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- Không xác định lời gọi đích nội bộ khác từ các tên import/tên gọi tường minh; lời gọi thư viện/động được đọc ngay trong khối source.

**Ai gọi/đăng ký tên này?**

- [app/api/anh_tai_len.py](14_API_ANH_TAI_LEN.md) — import ở dòng 14; gọi ở dòng 99; tham chiếu ở dòng 99.
- [app/api/thiet_ke.py](13_API_THIET_KE.md) — gọi ở dòng 188, 234, 279, 370.
- [app/services/thiet_ke.py](23_SERVICES_THIET_KE.md) — gọi ở dòng 53, 107.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.NguoiDung`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

**app/services/thiet_ke.py, dòng 26–31:**

```python
def khoa_khach_hang(phien_csdl: Session, ma_nguoi_dung: int) -> None:
    """Cùng khóa đầu tiên với giỏ hàng và checkout."""
    phien_csdl.scalar(
        select(NguoiDung.ma_nguoi_dung).where(NguoiDung.ma_nguoi_dung == ma_nguoi_dung)
        .with_hint(NguoiDung.__table__, "WITH (UPDLOCK, HOLDLOCK)", dialect_name="mssql")
    )
```

- Dòng 27: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 28: Thực hiện `phien_csdl.scalar(select(NguoiDung.ma_nguoi_dung).where(NguoiDung.ma_nguoi_dung == ma_nguoi_dung).with_hint(NguoiDung.__table__, 'WITH (UPDLOCK, HOLDLOCK)', dialect_name='mssql'))`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.scalar`: Với Session.scalar: thực hiện câu và lấy giá trị đầu của hàng đầu hoặc None. Khi func.scalar_subquery/biểu thức khác thì đọc đúng ngữ cảnh, không tự coi là chạy Session.
  - `select(NguoiDung.ma_nguoi_dung).where(NguoiDung.ma_nguoi_dung == ma_nguoi_dung).with_hint`: Gắn gợi ý SQL Server: HOLDLOCK giữ khóa đọc theo phạm vi giao dịch; UPDLOCK khóa cập nhật; ROWLOCK yêu cầu ưu tiên khóa dòng, vẫn có thể nâng cấp khóa.
  - `select(NguoiDung.ma_nguoi_dung).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: Không có return giá trị rõ ràng; nếu có yield thì bên dùng nhận giá trị qua generator, nếu đi hết thân bình thường thì trả None.
Dòng 32–33: chỉ là khoảng trống phân tách trình bày.

### Hàm `kiem_tra_duoc_sua` — dòng 34–42

**Nhiệm vụ theo source:** Kiểm tra sau khi đã khóa bản, bản đã đặt được giữ vĩnh viễn.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- **Chú thích trả về:** `None`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `phien_csdl` | `Session` | `Không có — bắt buộc khi gọi trực tiếp` | Session do bên gọi truyền, tiếp tục cùng giao dịch; không tự nhận từ khách. |
| `ban_thiet_ke` | `BanThietKe` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu do bên gọi truyền; đối chiếu bảng nơi gọi và biểu thức sử dụng bên dưới. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- Không xác định lời gọi đích nội bộ khác từ các tên import/tên gọi tường minh; lời gọi thư viện/động được đọc ngay trong khối source.

**Ai gọi/đăng ký tên này?**

- [app/api/thiet_ke.py](13_API_THIET_KE.md) — gọi ở dòng 198, 247, 292, 380.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.BanThietKe`, `dbo.ChiTietDonHang`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 42 | `409` | `'Bản thiết kế đã đặt hàng. Hãy sao chép để chỉnh sửa'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/services/thiet_ke.py, dòng 34–42:**

```python
def kiem_tra_duoc_sua(phien_csdl: Session, ban_thiet_ke: BanThietKe) -> None:
    """Kiểm tra sau khi đã khóa bản, bản đã đặt được giữ vĩnh viễn."""
    da_dat_hang = phien_csdl.scalar(
        select(ChiTietDonHang.ma_chi_tiet_don_hang)
        .where(ChiTietDonHang.ma_ban_thiet_ke == ban_thiet_ke.ma_ban_thiet_ke)
        .limit(1)
    )
    if da_dat_hang is not None or ban_thiet_ke.du_lieu_san_xuat is not None:
        raise HTTPException(status_code=409, detail="Bản thiết kế đã đặt hàng. Hãy sao chép để chỉnh sửa")
```

- Dòng 35: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 36: Tính vế phải rồi gán cho `da_dat_hang`: `phien_csdl.scalar(select(ChiTietDonHang.ma_chi_tiet_don_hang).where(ChiTietDonHang.ma_ban_thiet_ke == ban_thiet_ke.ma_ban_thiet_ke).limit(1))`. 
  - `select(ChiTietDonHang.ma_chi_tiet_don_hang).where(ChiTietDonHang.ma_ban_thiet_ke == ban_thiet_ke.ma_ban_thiet_ke).limit`: Giới hạn số hàng; trên SQL Server được SQLAlchemy biên dịch theo dialect phù hợp.
  - `select(ChiTietDonHang.ma_chi_tiet_don_hang).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
- Dòng 41: Kiểm điều kiện `da_dat_hang is not None or ban_thiet_ke.du_lieu_san_xuat is not None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 42: Ném `HTTPException(status_code=409, detail='Bản thiết kế đã đặt hàng. Hãy sao chép để chỉnh sửa')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 41 `da_dat_hang is not None or ban_thiet_ke.du_lieu_san_xuat is not None`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: Không có return giá trị rõ ràng; nếu có yield thì bên dùng nhận giá trị qua generator, nếu đi hết thân bình thường thì trả None.
Dòng 43–44: chỉ là khoảng trống phân tách trình bày.

### Hàm `sao_chep_ban_thiet_ke` — dòng 45–98

**Nhiệm vụ theo source:** Tạo mã mới và các dòng thành phần mới, giữ nguyên bản nguồn.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- **Chú thích trả về:** `ChiTietDayDuBanThietKe`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `ma_ban_thiet_ke` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Mã bản thiết kế, không phải mã một thành phần. |
| `du_lieu` | `SaoChepBanThietKe` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu do bên gọi truyền; đối chiếu bảng nơi gọi và biểu thức sử dụng bên dưới. |
| `khach_hang` | `NguoiDung` | `Không có — bắt buộc khi gọi trực tiếp` | Đối tượng người dùng do bên gọi đã xác thực/kiểm quyền truyền vào; service không tự thay JWT. |
| `phien_csdl` | `Session` | `Không có — bắt buộc khi gọi trực tiếp` | Session do bên gọi truyền, tiếp tục cùng giao dịch; không tự nhận từ khách. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [khoa_khach_hang](23_SERVICES_THIET_KE.md) — source dòng 26; xem thân hàm đó để theo tiếp tác động.
- [BanThietKe](35_MODELS_THIET_KE.md) — source dòng 8; xem thân hàm đó để theo tiếp tác động.
- [ChiTietBanThietKe](35_MODELS_THIET_KE.md) — source dòng 69; xem thân hàm đó để theo tiếp tác động.
- [ChiTietDayDuBanThietKe](47_SCHEMAS_THIET_KE.md) — source dòng 160; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- [app/api/thiet_ke.py](13_API_THIET_KE.md) — gọi ở dòng 41.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.BanThietKe`, `dbo.ChiTietBanThietKe`, `dbo.NguoiDung`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** dòng 73 `phien_csdl.add(ban_moi)`; dòng 74 `phien_csdl.flush()`; dòng 81 `phien_csdl.add(ban_sao)`; dòng 83 `phien_csdl.flush()`; dòng 84 `phien_csdl.refresh(ban_moi)`; dòng 86 `phien_csdl.refresh(thanh_phan)`; dòng 91 `phien_csdl.commit()`; dòng 94 `phien_csdl.rollback()`; dòng 97 `phien_csdl.rollback()`

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 61 | `404` | `'Không tìm thấy bản thiết kế'` |
| 95 | `503` | `'Không thể sao chép bản thiết kế'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/services/thiet_ke.py, dòng 45–62:**

```python
def sao_chep_ban_thiet_ke(
    ma_ban_thiet_ke: int,
    du_lieu: SaoChepBanThietKe,
    khach_hang: NguoiDung,
    phien_csdl: Session,
) -> ChiTietDayDuBanThietKe:
    """Tạo mã mới và các dòng thành phần mới, giữ nguyên bản nguồn."""
    try:
        khoa_khach_hang(phien_csdl, khach_hang.ma_nguoi_dung)
        ban_goc = phien_csdl.scalar(
            select(BanThietKe).where(
                BanThietKe.ma_ban_thiet_ke == ma_ban_thiet_ke,
                BanThietKe.ma_nguoi_dung == khach_hang.ma_nguoi_dung,
            ).with_hint(BanThietKe.__table__, "WITH (UPDLOCK, HOLDLOCK)", dialect_name="mssql")
        )
        if ban_goc is None:
            raise HTTPException(status_code=404, detail="Không tìm thấy bản thiết kế")
        cac_thanh_phan = phien_csdl.scalars(
```

- Dòng 51: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 52: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 53: Thực hiện `khoa_khach_hang(phien_csdl, khach_hang.ma_nguoi_dung)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 54: Tính vế phải rồi gán cho `ban_goc`: `phien_csdl.scalar(select(BanThietKe).where(BanThietKe.ma_ban_thiet_ke == ma_ban_thiet_ke, BanThietKe.ma_nguoi_dung == khach_hang.ma_nguoi_dung).with_hint(BanThietKe.__table__, 'WITH (UPDLOCK, HOLDLOCK)', dialect_name='ms… (xem đầy đủ trong khối source)`. 
  - `select(BanThietKe).where(BanThietKe.ma_ban_thiet_ke == ma_ban_thiet_ke, BanThietKe.ma_nguoi_dung == khach_hang.ma_nguoi_dung).with_hint`: Gắn gợi ý SQL Server: HOLDLOCK giữ khóa đọc theo phạm vi giao dịch; UPDLOCK khóa cập nhật; ROWLOCK yêu cầu ưu tiên khóa dòng, vẫn có thể nâng cấp khóa.
  - `select(BanThietKe).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
- Dòng 60: Kiểm điều kiện `ban_goc is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 61: Ném `HTTPException(status_code=404, detail='Không tìm thấy bản thiết kế')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 62: Tính vế phải rồi gán cho `cac_thanh_phan`: `phien_csdl.scalars(select(ChiTietBanThietKe).where(ChiTietBanThietKe.ma_ban_thiet_ke == ma_ban_thiet_ke).order_by(ChiTietBanThietKe.ma_chi_tiet.asc()).with_hint(ChiTietBanThietKe.__table__, 'WITH (HOLDLOCK)', dialect_nam… (xem đầy đủ trong khối source)`. 
  - `phien_csdl.scalars(select(ChiTietBanThietKe).where(ChiTietBanThietKe.ma_ban_thiet_ke == ma_ban_thiet_ke).order_by(ChiTietBanThietKe.ma_chi_tiet.asc()).with_hint(ChiTietBanThietKe.__table__, 'WITH (HOLDLOCK)', dialect_name='mssql')).all`: Thu hết các phần tử kết quả. Danh sách rỗng hợp lệ; không đồng nghĩa404 nếu code không chủ động báo.
  - `phien_csdl.scalars`: Lấy chuỗi phần tử cột/đối tượng đầu thay vì tuple hàng; Session.scalars thực hiện câu SQL, Result.scalars chuyển cách đọc kết quả.
  - `select(ChiTietBanThietKe).where(ChiTietBanThietKe.ma_ban_thiet_ke == ma_ban_thiet_ke).order_by(ChiTietBanThietKe.ma_chi_tiet.asc()).with_hint`: Gắn gợi ý SQL Server: HOLDLOCK giữ khóa đọc theo phạm vi giao dịch; UPDLOCK khóa cập nhật; ROWLOCK yêu cầu ưu tiên khóa dòng, vẫn có thể nâng cấp khóa.
  - `select(ChiTietBanThietKe).where(ChiTietBanThietKe.ma_ban_thiet_ke == ma_ban_thiet_ke).order_by`: Sắp xếp ổn định theo cột, asc tăng/desc giảm; đặc biệt quan trọng khi chọn giỏ mới nhất hoặc thứ tự khóa.
  - `select(ChiTietBanThietKe).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.

**app/services/thiet_ke.py, dòng 63–80:**

```python
            select(ChiTietBanThietKe)
            .where(ChiTietBanThietKe.ma_ban_thiet_ke == ma_ban_thiet_ke)
            .order_by(ChiTietBanThietKe.ma_chi_tiet.asc())
            .with_hint(ChiTietBanThietKe.__table__, "WITH (HOLDLOCK)", dialect_name="mssql")
        ).all()
        ban_moi = BanThietKe(**{
            ten: getattr(ban_goc, ten) for ten in TaoBanThietKe.model_fields
        }, ma_nguoi_dung=khach_hang.ma_nguoi_dung)
        if du_lieu.ten_ban_thiet_ke is not None:
            ban_moi.ten_ban_thiet_ke = du_lieu.ten_ban_thiet_ke
        phien_csdl.add(ban_moi)
        phien_csdl.flush()
        cac_ban_sao = []
        for thanh_phan in cac_thanh_phan:
            ban_sao = ChiTietBanThietKe(
                ma_ban_thiet_ke=ban_moi.ma_ban_thiet_ke,
                **{ten: getattr(thanh_phan, ten) for ten in TaoChiTietBanThietKe.model_fields},
            )
```

- Dòng 68: Tính vế phải rồi gán cho `ban_moi`: `BanThietKe(**{ten: getattr(ban_goc, ten) for ten in TaoBanThietKe.model_fields}, ma_nguoi_dung=khach_hang.ma_nguoi_dung)`. 
  - Biểu thức tạo dict bằng cách duyệt `TaoBanThietKe.model_fields` với tên `ten`. Generator cho từng phần tử khi được tiêu thụ; list/dict/set tạo tập kết quả trong bộ nhớ.
  - `getattr`: Đọc thuộc tính theo tên động, ví dụ đọc dữ liệu cũ trước khi ghép PATCH; khác dict.get.
- Dòng 71: Kiểm điều kiện `du_lieu.ten_ban_thiet_ke is not None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 72: Tính vế phải rồi gán cho `ban_moi.ten_ban_thiet_ke`: `du_lieu.ten_ban_thiet_ke`. 
- Dòng 73: Thực hiện `phien_csdl.add(ban_moi)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.add`: Đưa đối tượng ORM vào Session để theo dõi/chèn khi flush. add tự nó chưa chứng minh bản ghi đã commit.
- Dòng 74: Thực hiện `phien_csdl.flush()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.flush`: Đẩy thay đổi đang chờ xuống DB trong transaction, lấy ID/default khi cần; chưa xác nhận vĩnh viễn như commit.
- Dòng 75: Tính vế phải rồi gán cho `cac_ban_sao`: `[]`. Tạo cấu trúc dữ liệu trong bộ nhớ; chưa ghi DB. 
- Dòng 76: Duyệt `cac_thanh_phan`; mỗi lượt gán cho `thanh_phan`, rồi chạy thân. Tách nhiều biến từ tuple/cặp không phải nhiều request; break/continue/return trong thân quyết định khi nào dừng.
- Dòng 77: Tính vế phải rồi gán cho `ban_sao`: `ChiTietBanThietKe(ma_ban_thiet_ke=ban_moi.ma_ban_thiet_ke, **{ten: getattr(thanh_phan, ten) for ten in TaoChiTietBanThietKe.model_fields})`. 
  - Biểu thức tạo dict bằng cách duyệt `TaoChiTietBanThietKe.model_fields` với tên `ten`. Generator cho từng phần tử khi được tiêu thụ; list/dict/set tạo tập kết quả trong bộ nhớ.

**app/services/thiet_ke.py, dòng 81–98:**

```python
            phien_csdl.add(ban_sao)
            cac_ban_sao.append(ban_sao)
        phien_csdl.flush()
        phien_csdl.refresh(ban_moi)
        for thanh_phan in cac_ban_sao:
            phien_csdl.refresh(thanh_phan)
        ket_qua = ChiTietDayDuBanThietKe(
            ban_thiet_ke=ThongTinBanThietKe.model_validate(ban_moi),
            chi_tiet=[ThongTinChiTietBanThietKe.model_validate(dong) for dong in cac_ban_sao],
        )
        phien_csdl.commit()
        return ket_qua
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(status_code=503, detail="Không thể sao chép bản thiết kế") from loi
    except Exception:
        phien_csdl.rollback()
        raise
```

- Dòng 81: Thực hiện `phien_csdl.add(ban_sao)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 82: Thực hiện `cac_ban_sao.append(ban_sao)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `cac_ban_sao.append`: Thêm một phần tử vào danh sách; không phải INSERT vào DB nếu đó chỉ là list thường.
- Dòng 83: Thực hiện `phien_csdl.flush()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 84: Thực hiện `phien_csdl.refresh(ban_moi)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.refresh`: Đọc lại thuộc tính đối tượng từ DB trong phiên hiện tại; thường lấy mã/ngày/default, không phải lệnh lưu.
- Dòng 85: Duyệt `cac_ban_sao`; mỗi lượt gán cho `thanh_phan`, rồi chạy thân. Tách nhiều biến từ tuple/cặp không phải nhiều request; break/continue/return trong thân quyết định khi nào dừng.
- Dòng 86: Thực hiện `phien_csdl.refresh(thanh_phan)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 87: Tính vế phải rồi gán cho `ket_qua`: `ChiTietDayDuBanThietKe(ban_thiet_ke=ThongTinBanThietKe.model_validate(ban_moi), chi_tiet=[ThongTinChiTietBanThietKe.model_validate(dong) for dong in cac_ban_sao])`. 
  - Biểu thức tạo list bằng cách duyệt `cac_ban_sao` với tên `dong`. Generator cho từng phần tử khi được tiêu thụ; list/dict/set tạo tập kết quả trong bộ nhớ.
  - `ThongTinBanThietKe.model_validate`: Kiểm/tạo đối tượng Pydantic từ dữ liệu hoặc thuộc tính ORM khi from_attributes được bật; không tự ghi DB.
  - `ThongTinChiTietBanThietKe.model_validate`: Kiểm/tạo đối tượng Pydantic từ dữ liệu hoặc thuộc tính ORM khi from_attributes được bật; không tự ghi DB.
- Dòng 91: Thực hiện `phien_csdl.commit()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.commit`: Xác nhận transaction và flush thay đổi còn chờ. Nếu lỗi, phải xét nhánh rollback; commit không tự quản lý file trên ổ cứng.
- Dòng 92: Kết thúc nhánh hiện tại và trả `ket_qua`. 
- Dòng 93: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 94: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.rollback`: Hủy thay đổi chưa commit của giao dịch hiện tại và trả Session về trạng thái dùng tiếp được. Không hoàn tác một commit đã thành công.
- Dòng 95: Ném `HTTPException(status_code=503, detail='Không thể sao chép bản thiết kế')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 96: Bắt `Exception`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 97: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 98: Ném `lại ngoại lệ đang xử lý`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 60 `ban_goc is None`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Có lệnh commit tại thân; phải chỉ đúng nhánh và đối chiếu rollback trong phần lỗi. Commit thành công trước lỗi về sau không bị rollback ngược lại.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 92 trả `ket_qua`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [khoa_khach_hang](23_SERVICES_THIET_KE.md), [BanThietKe](35_MODELS_THIET_KE.md), [ChiTietBanThietKe](35_MODELS_THIET_KE.md), [ChiTietDayDuBanThietKe](47_SCHEMAS_THIET_KE.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 99–100: chỉ là khoảng trống phân tách trình bày.

### Hàm `xoa_ban_thiet_ke` — dòng 101–156

**Nhiệm vụ theo source:** Chỉ xóa bản chưa dùng, giữ ảnh tải lên và dữ liệu đơn hàng.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- **Chú thích trả về:** `None`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `ma_ban_thiet_ke` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Mã bản thiết kế, không phải mã một thành phần. |
| `khach_hang` | `NguoiDung` | `Không có — bắt buộc khi gọi trực tiếp` | Đối tượng người dùng do bên gọi đã xác thực/kiểm quyền truyền vào; service không tự thay JWT. |
| `phien_csdl` | `Session` | `Không có — bắt buộc khi gọi trực tiếp` | Session do bên gọi truyền, tiếp tục cùng giao dịch; không tự nhận từ khách. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [khoa_khach_hang](23_SERVICES_THIET_KE.md) — source dòng 26; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- [app/api/thiet_ke.py](13_API_THIET_KE.md) — gọi ở dòng 175.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.BanThietKe`, `dbo.ChiTietBanThietKe`, `dbo.ChiTietDonHang`, `dbo.ChiTietGioHang`, `dbo.NguoiDung`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** dòng 145 `phien_csdl.commit()`; dòng 147 `phien_csdl.rollback()`; dòng 150 `phien_csdl.rollback()`; dòng 155 `phien_csdl.rollback()`

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 115 | `404` | `'Không tìm thấy bản thiết kế'` |
| 123 | `409` | `'Bản thiết kế đã phát sinh đơn hàng nên không thể xóa. Hiện chưa hỗ trợ ẩn bản thiết kế.'` |
| 132 | `409` | `'Bản thiết kế đang nằm trong giỏ hàng. Vui lòng xóa khỏi giỏ trước.'` |
| 151 | `409` | `'Bản thiết kế đang được dữ liệu khác sử dụng nên không thể xóa.'` |
| 156 | `503` | `'Không thể xóa bản thiết kế. Vui lòng tải lại danh sách.'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/services/thiet_ke.py, dòng 101–118:**

```python
def xoa_ban_thiet_ke(
    ma_ban_thiet_ke: int, khach_hang: NguoiDung, phien_csdl: Session,
) -> None:
    """Chỉ xóa bản chưa dùng, giữ ảnh tải lên và dữ liệu đơn hàng."""
    try:
        # Cùng thứ tự khóa với sửa thiết kế, thêm giỏ và đặt hàng.
        khoa_khach_hang(phien_csdl, khach_hang.ma_nguoi_dung)
        ban = phien_csdl.scalar(
            select(BanThietKe).where(
                BanThietKe.ma_ban_thiet_ke == ma_ban_thiet_ke,
                BanThietKe.ma_nguoi_dung == khach_hang.ma_nguoi_dung,
            ).with_hint(BanThietKe.__table__, "WITH (UPDLOCK, HOLDLOCK)", dialect_name="mssql")
        )
        if ban is None:
            raise HTTPException(status_code=404, detail="Không tìm thấy bản thiết kế")

        da_dat = phien_csdl.scalar(
            select(ChiTietDonHang.ma_chi_tiet_don_hang)
```

- Dòng 104: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 105: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 107: Thực hiện `khoa_khach_hang(phien_csdl, khach_hang.ma_nguoi_dung)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 108: Tính vế phải rồi gán cho `ban`: `phien_csdl.scalar(select(BanThietKe).where(BanThietKe.ma_ban_thiet_ke == ma_ban_thiet_ke, BanThietKe.ma_nguoi_dung == khach_hang.ma_nguoi_dung).with_hint(BanThietKe.__table__, 'WITH (UPDLOCK, HOLDLOCK)', dialect_name='ms… (xem đầy đủ trong khối source)`. 
- Dòng 114: Kiểm điều kiện `ban is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 115: Ném `HTTPException(status_code=404, detail='Không tìm thấy bản thiết kế')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 117: Tính vế phải rồi gán cho `da_dat`: `phien_csdl.scalar(select(ChiTietDonHang.ma_chi_tiet_don_hang).where(ChiTietDonHang.ma_ban_thiet_ke == ma_ban_thiet_ke).limit(1))`. 
  - `select(ChiTietDonHang.ma_chi_tiet_don_hang).where(ChiTietDonHang.ma_ban_thiet_ke == ma_ban_thiet_ke).limit`: Giới hạn số hàng; trên SQL Server được SQLAlchemy biên dịch theo dialect phù hợp.

**app/services/thiet_ke.py, dòng 119–136:**

```python
            .where(ChiTietDonHang.ma_ban_thiet_ke == ma_ban_thiet_ke).limit(1)
        )
        # Không bỏ qua đơn đã hủy; DaLuu không phải cờ ẩn thiết kế.
        if da_dat is not None or ban.du_lieu_san_xuat is not None:
            raise HTTPException(
                status_code=409,
                detail="Bản thiết kế đã phát sinh đơn hàng nên không thể xóa. Hiện chưa hỗ trợ ẩn bản thiết kế.",
            )
        trong_gio = phien_csdl.scalar(
            select(ChiTietGioHang.ma_chi_tiet_gio_hang)
            .where(ChiTietGioHang.ma_ban_thiet_ke == ma_ban_thiet_ke).limit(1)
        )
        if trong_gio is not None:
            raise HTTPException(
                status_code=409,
                detail="Bản thiết kế đang nằm trong giỏ hàng. Vui lòng xóa khỏi giỏ trước.",
            )

```

- Dòng 122: Kiểm điều kiện `da_dat is not None or ban.du_lieu_san_xuat is not None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 123: Ném `HTTPException(status_code=409, detail='Bản thiết kế đã phát sinh đơn hàng nên không thể xóa. Hiện chưa hỗ trợ ẩn bản thiết kế.')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 127: Tính vế phải rồi gán cho `trong_gio`: `phien_csdl.scalar(select(ChiTietGioHang.ma_chi_tiet_gio_hang).where(ChiTietGioHang.ma_ban_thiet_ke == ma_ban_thiet_ke).limit(1))`. 
  - `select(ChiTietGioHang.ma_chi_tiet_gio_hang).where(ChiTietGioHang.ma_ban_thiet_ke == ma_ban_thiet_ke).limit`: Giới hạn số hàng; trên SQL Server được SQLAlchemy biên dịch theo dialect phù hợp.
  - `select(ChiTietGioHang.ma_chi_tiet_gio_hang).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
- Dòng 131: Kiểm điều kiện `trong_gio is not None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 132: Ném `HTTPException(status_code=409, detail='Bản thiết kế đang nằm trong giỏ hàng. Vui lòng xóa khỏi giỏ trước.')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.

**app/services/thiet_ke.py, dòng 137–154:**

```python
        # Xóa chi tiết rồi bản trong cùng transaction; không đụng tới AnhTaiLen.
        phien_csdl.execute(delete(ChiTietBanThietKe).where(
            ChiTietBanThietKe.ma_ban_thiet_ke == ma_ban_thiet_ke
        ))
        phien_csdl.execute(delete(BanThietKe).where(
            BanThietKe.ma_ban_thiet_ke == ma_ban_thiet_ke,
            BanThietKe.ma_nguoi_dung == khach_hang.ma_nguoi_dung,
        ))
        phien_csdl.commit()
    except HTTPException:
        phien_csdl.rollback()
        raise
    except IntegrityError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=409, detail="Bản thiết kế đang được dữ liệu khác sử dụng nên không thể xóa.",
        ) from loi
    except SQLAlchemyError as loi:
```

- Dòng 138: Thực hiện `phien_csdl.execute(delete(ChiTietBanThietKe).where(ChiTietBanThietKe.ma_ban_thiet_ke == ma_ban_thiet_ke))`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.execute`: Thực hiện câu SQLAlchemy trong Session; kết quả có thể là các hàng, cần scalars/mappings theo cách lấy dữ liệu.
  - `delete(ChiTietBanThietKe).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
  - `delete`: Session.delete đánh dấu xóa đối tượng ORM; delete(Model) dựng câu SQL. Chỉ xóa theo đúng đối tượng/where và cần transaction.
- Dòng 141: Thực hiện `phien_csdl.execute(delete(BanThietKe).where(BanThietKe.ma_ban_thiet_ke == ma_ban_thiet_ke, BanThietKe.ma_nguoi_dung == khach_hang.ma_nguoi_dung))`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `delete(BanThietKe).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
- Dòng 145: Thực hiện `phien_csdl.commit()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 146: Bắt `HTTPException`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 147: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 148: Ném `lại ngoại lệ đang xử lý`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 149: Bắt `IntegrityError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 150: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 151: Ném `HTTPException(status_code=409, detail='Bản thiết kế đang được dữ liệu khác sử dụng nên không thể xóa.')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 154: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.

**app/services/thiet_ke.py, dòng 155–156:**

```python
        phien_csdl.rollback()
        raise HTTPException(status_code=503, detail="Không thể xóa bản thiết kế. Vui lòng tải lại danh sách.") from loi
```

- Dòng 155: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 156: Ném `HTTPException(status_code=503, detail='Không thể xóa bản thiết kế. Vui lòng tải lại danh sách.')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 114 `ban is None`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Có lệnh commit tại thân; phải chỉ đúng nhánh và đối chiếu rollback trong phần lỗi. Commit thành công trước lỗi về sau không bị rollback ngược lại.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: Không có return giá trị rõ ràng; nếu có yield thì bên dùng nhận giá trị qua generator, nếu đi hết thân bình thường thì trả None.
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [khoa_khach_hang](23_SERVICES_THIET_KE.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
## Sơ đồ lần theo source

```mermaid
flowchart TD
    A0["sao_chep_ban_thiet_ke"] --> B0["app/models/thiet_ke.py:BanThietKe"]
    A1["sao_chep_ban_thiet_ke"] --> B1["app/models/thiet_ke.py:ChiTietBanThietKe"]
    A2["sao_chep_ban_thiet_ke"] --> B2["app/schemas/thiet_ke.py:ChiTietDayDuBanThietKe"]
```

Sơ đồ chỉ minh họa đường liên kết; thứ tự kiểm tra/nhánh lỗi cụ thể phải đọc theo khối source. Không giả định mọi dependency chạy sau kiểm body hoặc mọi hàm đều truy cập database.

## Ví dụ đọc luồng, không thực thi

**Đầu vào/tình huống:** Xóa bản có ChiTietGioHang tham chiếu nhưng chưa có đơn.

**Kết quả theo nhánh source:** HTTP409 yêu cầu bỏ khỏi giỏ trước; không xóa chi tiết/bản. Bản đã có đơn/snapshot cũng bị từ chối.

**Điểm cần giải thích:** Sao chép bản đã đặt tạo ID mới và chi tiết mới; sửa bản sao không sửa nguồn.

Các mã/giá/lượng ví dụ chỉ minh họa khi có ghi giả định, không phải dữ liệu thật vừa đọc. Không có request được gửi trong lượt viết bài.

## Năm câu vấn đáp cuối file

1. Chỉ vào `dung_goc_nhin`: nhiệm vụ và nơi được gọi/import là gì? Nếu file không có hàm, vì sao cần nhận diện đúng điều đó?
2. Chọn một tham số/trường/biến trong đoạn source trên: dữ liệu đến từ đâu, kiểu gì, mặc định hay bắt buộc?
3. Chỉ một điều kiện/validator/constraint trong file: nó chặn điều gì, bỏ đi ảnh hưởng cụ thể thế nào? Nếu file không có, trách nhiệm đó nằm ở file nào liên quan?
4. File này có trực tiếp truy vấn/commit DB hoặc ghi file không? Chỉ đúng dòng; phân biệt khai báo Model/Schema và tác động thực tế.
5. Lần theo một lời gọi sang bài đích: đầu ra được bên gọi sử dụng ra sao, lỗi lan về đâu? Với gói trống, giải thích vì sao không có response nghiệp vụ.

## Tự kiểm trước khi bảo vệ

Đọc lại bảng tham số/thuộc tính và hỏi đáp ngay sau từng hàm/lớp. Không học thuộc tên rồi bỏ qua nhánh; cần chỉ được dòng điều kiện, return và nơi chốt giao dịch cụ thể.

Tài liệu phân tích tĩnh từ source; không xác nhận đã chạy API, xử lý ảnh, kiểm DB hoặc tình huống đồng thời. Không đọc .env hoặc đưa token/hash người thật vào bài. Chưa có bằng chứng runtime không được nói là đã kiểm thử thành công.
