# 19 — Đọc trực tiếp app/services/don_hang.py

Ngày đối chiếu: **09/12/2026** — Asia/Saigon. Source [app/services/don_hang.py](../../app/services/don_hang.py), **439 dòng**. [Lộ trình](00_LO_TRINH.md).

## Nhiệm vụ và điều cần hiểu

Đặt đơn, đọc đơn, chuyển trạng thái và yêu cầu hủy.

- Checkout khóa khách→đọc giỏ→gom lượng theo biến thể→khóa/kiểm thiết kế→khóa tồn→tính giá→bảo toàn→tạo đơn/chi tiết/thanh toán/lịch sử→trừ tồn/xóa dòng giỏ→flush/commit. Lỗi rollback cùng Session.
- Tạo ThanhToan ghi phương thức/số tiền ở trạng thái mặc định, không chứng minh thanh toán online thành công. Phí vận chuyển hiện0; không có tích hợp vận chuyển ở đây.
- TRANG_THAI_TIEP_THEO chỉ cho bước liền kề; cùng trạng thái trả tóm tắt; có yêu cầu hủy chờ thì chặn chuyển. Không gọi da_xac_nhan là đã thu tiền.
- Hủy khóa đơn, kiểm trạng thái và lịch sử đã in/giao, cộng lại tồn theo tổng biến thể, ghi lịch sử cùng transaction. Đã hủy thì trả và rollback để nhả khóa, không hoàn lần hai.
- Yêu cầu/từ chối hủy không đổi trạng thái hay hoàn tồn. Chi tiết đơn lấy đơn giá/thành tiền đã lưu; tên sản phẩm/màu/size qua join danh mục hiện tại nên không khẳng định mọi nhãn tên đã snapshot.

Code trích nguyên văn theo từng khoảng dòng, tối đa 18 dòng mỗi khối. Một khối có thể là đoạn giữa hàm/câu lệnh nhiều dòng, không phải chương trình độc lập để copy chạy. Các đoạn lặp dùng cùng mục cú pháp; không bỏ qua nhánh có nghiệp vụ riêng. Số dòng là mốc source lúc xuất.

## Import và liên kết file

| Dòng | Import | Vai trò | Liên kết bài đích |
| --- | --- | --- | --- |
| 3 | `from collections.abc import Sequence` | Import `Sequence`. Sequence: chú thích một dãy có thứ tự; không phải câu truy vấn. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 4 | `from decimal import Decimal` | Import `Decimal`. Decimal: số thập phân để tính tiền; ROUND_HALF_UP làm tròn phần tiền giảm theo nửa lên. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 5 | `from uuid import uuid4` | Import `uuid4`. UUID/uuid4/uuid5: mã định dạng UUID, mã ngẫu nhiên hoặc mã xác định theo dữ liệu đầu vào. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 7 | `from fastapi import HTTPException, status` | Import `HTTPException, status`. FastAPI: nhận HTTP, khai báo tham số, dependency, quyền và phản hồi; từng tên được giải thích bên dưới khi xuất hiện. HTTPException: Dừng luồng bằng lỗi HTTP với status_code/detail; không tự rollback. status: Các hằng số mã HTTP, như HTTP_409_CONFLICT =409. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 8 | `from sqlalchemy import func, select` | Import `func, select`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. func: Biểu diễn hàm SQL như count/sum/sysdatetime, thực thi tại SQL Server. select: Tạo truy vấn đọc; where/join/order_by bổ sung điều kiện. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 9 | `from sqlalchemy.exc import SQLAlchemyError` | Import `SQLAlchemyError`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. SQLAlchemyError: Lớp lỗi chung của SQLAlchemy; xử lý503 theo code, không phải mọi lỗi Python. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 10 | `from sqlalchemy.orm import Session` | Import `Session`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. Session: Phiên SQLAlchemy được truyền xuyên luồng; đóng sau request, không mở phiên khác cho từng bước. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 12 | `from app.models import BanThietKe, BienTheSanPham, ChiTietDonHang, ChiTietGioHang, DonHang, GioHang, KichThuoc, LichSuTrangThaiDonHang, MauSac, NguoiDung, SanPham, ThanhToan` | Lấy `BanThietKe, BienTheSanPham, ChiTietDonHang, ChiTietGioHang, DonHang, GioHang, KichThuoc, LichSuTrangThaiDonHang, MauSac, NguoiDung, SanPham, ThanhToan` từ module dự án `app.models`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [BanThietKe](35_MODELS_THIET_KE.md), [BienTheSanPham](34_MODELS_SAN_PHAM.md), [ChiTietDonHang](30_MODELS_DON_HANG.md), [ChiTietGioHang](31_MODELS_GIO_HANG.md), [DonHang](30_MODELS_DON_HANG.md), [GioHang](31_MODELS_GIO_HANG.md), [KichThuoc](34_MODELS_SAN_PHAM.md), [LichSuTrangThaiDonHang](30_MODELS_DON_HANG.md), [MauSac](34_MODELS_SAN_PHAM.md), [NguoiDung](33_MODELS_NGUOI_DUNG.md), [SanPham](34_MODELS_SAN_PHAM.md), [ThanhToan](30_MODELS_DON_HANG.md) |
| 26 | `from app.schemas.don_hang import CapNhatTrangThaiDonHang, ChiTietDayDuDonHang, TaoDonHang, ThongTinDonHang, ThongTinTomTatDonHang` | Lấy `CapNhatTrangThaiDonHang, ChiTietDayDuDonHang, TaoDonHang, ThongTinDonHang, ThongTinTomTatDonHang` từ module dự án `app.schemas.don_hang`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [CapNhatTrangThaiDonHang](38_SCHEMAS_DON_HANG.md), [ChiTietDayDuDonHang](38_SCHEMAS_DON_HANG.md), [TaoDonHang](38_SCHEMAS_DON_HANG.md), [ThongTinDonHang](38_SCHEMAS_DON_HANG.md), [ThongTinTomTatDonHang](38_SCHEMAS_DON_HANG.md) |
| 33 | `from app.services.tinh_gia import _ap_dung_ma_giam_gia, tinh_tien_hang` | Lấy `_ap_dung_ma_giam_gia, tinh_tien_hang` từ module dự án `app.services.tinh_gia`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [_ap_dung_ma_giam_gia](17_SERVICES_TINH_GIA.md), [tinh_tien_hang](17_SERVICES_TINH_GIA.md) |
| 34 | `from app.services.ton_kho import _lay_bien_the_dat_hang, cap_nhat_ton_kho, hoan_ton_kho` | Lấy `_lay_bien_the_dat_hang, cap_nhat_ton_kho, hoan_ton_kho` từ module dự án `app.services.ton_kho`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [_lay_bien_the_dat_hang](20_SERVICES_TON_KHO.md), [cap_nhat_ton_kho](20_SERVICES_TON_KHO.md), [hoan_ton_kho](20_SERVICES_TON_KHO.md) |
| 35 | `from app.services.san_xuat import bao_toan_ban_thiet_ke` | Lấy `bao_toan_ban_thiet_ke` từ module dự án `app.services.san_xuat`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [bao_toan_ban_thiet_ke](24_SERVICES_SAN_XUAT.md) |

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

**app/services/don_hang.py, dòng 1–1:**

```python
"""Nghiệp vụ đơn hàng, dùng Session được truyền từ API."""
```

- Dòng 1: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.

Dòng 2–2: chỉ là khoảng trống phân tách trình bày.

**app/services/don_hang.py, dòng 3–3:**

```python
from collections.abc import Sequence
```

- Dòng 3: Import `Sequence`. Sequence: chú thích một dãy có thứ tự; không phải câu truy vấn.

**app/services/don_hang.py, dòng 4–4:**

```python
from decimal import Decimal
```

- Dòng 4: Import `Decimal`. Decimal: số thập phân để tính tiền; ROUND_HALF_UP làm tròn phần tiền giảm theo nửa lên.

**app/services/don_hang.py, dòng 5–5:**

```python
from uuid import uuid4
```

- Dòng 5: Import `uuid4`. UUID/uuid4/uuid5: mã định dạng UUID, mã ngẫu nhiên hoặc mã xác định theo dữ liệu đầu vào.

Dòng 6–6: chỉ là khoảng trống phân tách trình bày.

**app/services/don_hang.py, dòng 7–7:**

```python
from fastapi import HTTPException, status
```

- Dòng 7: Import `HTTPException, status`. FastAPI: nhận HTTP, khai báo tham số, dependency, quyền và phản hồi; từng tên được giải thích bên dưới khi xuất hiện. HTTPException: Dừng luồng bằng lỗi HTTP với status_code/detail; không tự rollback. status: Các hằng số mã HTTP, như HTTP_409_CONFLICT =409.

**app/services/don_hang.py, dòng 8–8:**

```python
from sqlalchemy import func, select
```

- Dòng 8: Import `func, select`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. func: Biểu diễn hàm SQL như count/sum/sysdatetime, thực thi tại SQL Server. select: Tạo truy vấn đọc; where/join/order_by bổ sung điều kiện.

**app/services/don_hang.py, dòng 9–9:**

```python
from sqlalchemy.exc import SQLAlchemyError
```

- Dòng 9: Import `SQLAlchemyError`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. SQLAlchemyError: Lớp lỗi chung của SQLAlchemy; xử lý503 theo code, không phải mọi lỗi Python.

**app/services/don_hang.py, dòng 10–10:**

```python
from sqlalchemy.orm import Session
```

- Dòng 10: Import `Session`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. Session: Phiên SQLAlchemy được truyền xuyên luồng; đóng sau request, không mở phiên khác cho từng bước.

Dòng 11–11: chỉ là khoảng trống phân tách trình bày.

**app/services/don_hang.py, dòng 12–25:**

```python
from app.models import (
    BanThietKe,
    BienTheSanPham,
    ChiTietDonHang,
    ChiTietGioHang,
    DonHang,
    GioHang,
    KichThuoc,
    LichSuTrangThaiDonHang,
    MauSac,
    NguoiDung,
    SanPham,
    ThanhToan,
)
```

- Dòng 12: Lấy `BanThietKe, BienTheSanPham, ChiTietDonHang, ChiTietGioHang, DonHang, GioHang, KichThuoc, LichSuTrangThaiDonHang, MauSac, NguoiDung, SanPham, ThanhToan` từ module dự án `app.models`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/services/don_hang.py, dòng 26–32:**

```python
from app.schemas.don_hang import (
    CapNhatTrangThaiDonHang,
    ChiTietDayDuDonHang,
    TaoDonHang,
    ThongTinDonHang,
    ThongTinTomTatDonHang,
)
```

- Dòng 26: Lấy `CapNhatTrangThaiDonHang, ChiTietDayDuDonHang, TaoDonHang, ThongTinDonHang, ThongTinTomTatDonHang` từ module dự án `app.schemas.don_hang`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/services/don_hang.py, dòng 33–33:**

```python
from app.services.tinh_gia import _ap_dung_ma_giam_gia, tinh_tien_hang
```

- Dòng 33: Lấy `_ap_dung_ma_giam_gia, tinh_tien_hang` từ module dự án `app.services.tinh_gia`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/services/don_hang.py, dòng 34–34:**

```python
from app.services.ton_kho import _lay_bien_the_dat_hang, cap_nhat_ton_kho, hoan_ton_kho
```

- Dòng 34: Lấy `_lay_bien_the_dat_hang, cap_nhat_ton_kho, hoan_ton_kho` từ module dự án `app.services.ton_kho`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/services/don_hang.py, dòng 35–35:**

```python
from app.services.san_xuat import bao_toan_ban_thiet_ke
```

- Dòng 35: Lấy `bao_toan_ban_thiet_ke` từ module dự án `app.services.san_xuat`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

Dòng 36–37: chỉ là khoảng trống phân tách trình bày.

**app/services/don_hang.py, dòng 38–44:**

```python
TRANG_THAI_TIEP_THEO = {
    "cho_xac_nhan": "da_xac_nhan",
    "da_xac_nhan": "dang_xu_ly",
    "dang_xu_ly": "dang_in",
    "dang_in": "dang_giao",
    "dang_giao": "da_giao",
}
```

- Dòng 38: Tính vế phải rồi gán cho `TRANG_THAI_TIEP_THEO`: `{'cho_xac_nhan': 'da_xac_nhan', 'da_xac_nhan': 'dang_xu_ly', 'dang_xu_ly': 'dang_in', 'dang_in': 'dang_giao', 'dang_giao': 'da_giao'}`. Tạo cấu trúc dữ liệu trong bộ nhớ; chưa ghi DB. 

Dòng 45–46: chỉ là khoảng trống phân tách trình bày.

### Hàm `_kiem_tra_thiet_ke_dat_hang` — dòng 47–80

**Nhiệm vụ theo source:** Hàm phụ thực hiện các bước theo phần thân bên dưới; tên `_kiem_tra_thiet_ke_dat_hang` không tự tạo endpoint.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- **Chú thích trả về:** `dict[int, BanThietKe]`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `phien_csdl` | `Session` | `Không có — bắt buộc khi gọi trực tiếp` | Session do bên gọi truyền, tiếp tục cùng giao dịch; không tự nhận từ khách. |
| `ma_nguoi_dung` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Mã tài khoản/chủ sở hữu; ở API bảo vệ thường lấy từ người dùng đã xác thực. |
| `cac_dong_gio` | `Sequence[ChiTietGioHang]` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu do bên gọi truyền; đối chiếu bảng nơi gọi và biểu thức sử dụng bên dưới. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- Không xác định lời gọi đích nội bộ khác từ các tên import/tên gọi tường minh; lời gọi thư viện/động được đọc ngay trong khối source.

**Ai gọi/đăng ký tên này?**

- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — gọi ở dòng 123.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.BanThietKe`, `dbo.BienTheSanPham`, `dbo.ChiTietDonHang`, `dbo.ChiTietGioHang`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 67 | `422` | `'Giỏ hàng có bản thiết kế sai chủ sở hữu hoặc không đúng sản phẩm'` |
| 78 | `409` | `'Thiết kế thuộc đơn cũ chưa có dữ liệu sản xuất được bảo toàn'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/services/don_hang.py, dòng 47–64:**

```python
def _kiem_tra_thiet_ke_dat_hang(
    phien_csdl: Session,
    ma_nguoi_dung: int,
    cac_dong_gio: Sequence[ChiTietGioHang],
) -> dict[int, BanThietKe]:
    cac_ban_thiet_ke = {}
    cac_dong_thiet_ke = [dong for dong in cac_dong_gio if dong.ma_ban_thiet_ke is not None]
    for dong in sorted(cac_dong_thiet_ke, key=lambda dong: dong.ma_ban_thiet_ke):
        ban_thiet_ke = phien_csdl.scalar(
            select(BanThietKe)
            .join(BienTheSanPham, BienTheSanPham.ma_san_pham == BanThietKe.ma_san_pham)
            .where(
                BanThietKe.ma_ban_thiet_ke == dong.ma_ban_thiet_ke,
                BanThietKe.ma_nguoi_dung == ma_nguoi_dung,
                BienTheSanPham.ma_bien_the == dong.ma_bien_the,
            )
            .with_hint(BanThietKe.__table__, "WITH (UPDLOCK, HOLDLOCK)", dialect_name="mssql")
            .with_hint(BienTheSanPham.__table__, "WITH (HOLDLOCK)", dialect_name="mssql")
```

- Dòng 52: Tính vế phải rồi gán cho `cac_ban_thiet_ke`: `{}`. Tạo cấu trúc dữ liệu trong bộ nhớ; chưa ghi DB. 
- Dòng 53: Tính vế phải rồi gán cho `cac_dong_thiet_ke`: `[dong for dong in cac_dong_gio if dong.ma_ban_thiet_ke is not None]`. 
  - Biểu thức tạo list bằng cách duyệt `cac_dong_gio` với tên `dong` và chỉ giữ nếu `dong.ma_ban_thiet_ke is not None`. Generator cho từng phần tử khi được tiêu thụ; list/dict/set tạo tập kết quả trong bộ nhớ.
- Dòng 54: Duyệt `sorted(cac_dong_thiet_ke, key=lambda dong: dong.ma_ban_thiet_ke)`; mỗi lượt gán cho `dong`, rồi chạy thân. sorted giữ thứ tự xử lý, hữu ích để các giao dịch khóa cùng thứ tự. Tách nhiều biến từ tuple/cặp không phải nhiều request; break/continue/return trong thân quyết định khi nào dừng.
- Dòng 55: Tính vế phải rồi gán cho `ban_thiet_ke`: `phien_csdl.scalar(select(BanThietKe).join(BienTheSanPham, BienTheSanPham.ma_san_pham == BanThietKe.ma_san_pham).where(BanThietKe.ma_ban_thiet_ke == dong.ma_ban_thiet_ke, BanThietKe.ma_nguoi_dung == ma_nguoi_dung, BienThe… (xem đầy đủ trong khối source)`. 
  - `phien_csdl.scalar`: Với Session.scalar: thực hiện câu và lấy giá trị đầu của hàng đầu hoặc None. Khi func.scalar_subquery/biểu thức khác thì đọc đúng ngữ cảnh, không tự coi là chạy Session.
  - `select(BanThietKe).join(BienTheSanPham, BienTheSanPham.ma_san_pham == BanThietKe.ma_san_pham).where(BanThietKe.ma_ban_thiet_ke == dong.ma_ban_thiet_ke, BanThietKe.ma_nguoi_dung == ma_nguoi_dung, BienTheSanPham.ma_bien_the == dong.ma_bien_the).with_hint(BanThietKe.__table__, 'WITH (UPDLOCK, HOLDLOCK)', dialect_name='mssql').with_hint`: Gắn gợi ý SQL Server: HOLDLOCK giữ khóa đọc theo phạm vi giao dịch; UPDLOCK khóa cập nhật; ROWLOCK yêu cầu ưu tiên khóa dòng, vẫn có thể nâng cấp khóa.
  - `select(BanThietKe).join(BienTheSanPham, BienTheSanPham.ma_san_pham == BanThietKe.ma_san_pham).where(BanThietKe.ma_ban_thiet_ke == dong.ma_ban_thiet_ke, BanThietKe.ma_nguoi_dung == ma_nguoi_dung, BienTheSanPham.ma_bien_the == dong.ma_bien_the).with_hint`: Gắn gợi ý SQL Server: HOLDLOCK giữ khóa đọc theo phạm vi giao dịch; UPDLOCK khóa cập nhật; ROWLOCK yêu cầu ưu tiên khóa dòng, vẫn có thể nâng cấp khóa.
  - `select(BanThietKe).join(BienTheSanPham, BienTheSanPham.ma_san_pham == BanThietKe.ma_san_pham).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
  - `select(BanThietKe).join`: Nối bảng bằng quan hệ/điều kiện để chỉ lấy các bản ghi khớp liên kết.

**app/services/don_hang.py, dòng 65–80:**

```python
        )
        if ban_thiet_ke is None:
            raise HTTPException(
                status_code=422,
                detail="Giỏ hàng có bản thiết kế sai chủ sở hữu hoặc không đúng sản phẩm",
            )
        if ban_thiet_ke.du_lieu_san_xuat is None:
            don_cu = phien_csdl.scalar(
                select(ChiTietDonHang.ma_chi_tiet_don_hang)
                .where(ChiTietDonHang.ma_ban_thiet_ke == ban_thiet_ke.ma_ban_thiet_ke)
                .limit(1)
            )
            if don_cu is not None:
                raise HTTPException(status_code=409, detail="Thiết kế thuộc đơn cũ chưa có dữ liệu sản xuất được bảo toàn")
        cac_ban_thiet_ke[ban_thiet_ke.ma_ban_thiet_ke] = ban_thiet_ke
    return cac_ban_thiet_ke
```

- Dòng 66: Kiểm điều kiện `ban_thiet_ke is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 67: Ném `HTTPException(status_code=422, detail='Giỏ hàng có bản thiết kế sai chủ sở hữu hoặc không đúng sản phẩm')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 71: Kiểm điều kiện `ban_thiet_ke.du_lieu_san_xuat is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 72: Tính vế phải rồi gán cho `don_cu`: `phien_csdl.scalar(select(ChiTietDonHang.ma_chi_tiet_don_hang).where(ChiTietDonHang.ma_ban_thiet_ke == ban_thiet_ke.ma_ban_thiet_ke).limit(1))`. 
  - `select(ChiTietDonHang.ma_chi_tiet_don_hang).where(ChiTietDonHang.ma_ban_thiet_ke == ban_thiet_ke.ma_ban_thiet_ke).limit`: Giới hạn số hàng; trên SQL Server được SQLAlchemy biên dịch theo dialect phù hợp.
  - `select(ChiTietDonHang.ma_chi_tiet_don_hang).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
- Dòng 77: Kiểm điều kiện `don_cu is not None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 78: Ném `HTTPException(status_code=409, detail='Thiết kế thuộc đơn cũ chưa có dữ liệu sản xuất được bảo toàn')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 79: Tính vế phải rồi gán cho `cac_ban_thiet_ke[ban_thiet_ke.ma_ban_thiet_ke]`: `ban_thiet_ke`. 
- Dòng 80: Kết thúc nhánh hiện tại và trả `cac_ban_thiet_ke`. 


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 66 `ban_thiet_ke is None`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 80 trả `cac_ban_thiet_ke`
Dòng 81–82: chỉ là khoảng trống phân tách trình bày.

### Hàm `dat_hang_tu_gio` — dòng 83–179

**Nhiệm vụ theo source:** Dat toan bo gio dang hoat dong cua khach hang trong mot giao dich.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- **Chú thích trả về:** `ThongTinDonHang`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `du_lieu` | `TaoDonHang` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu do bên gọi truyền; đối chiếu bảng nơi gọi và biểu thức sử dụng bên dưới. |
| `khach_hang` | `NguoiDung` | `Không có — bắt buộc khi gọi trực tiếp` | Đối tượng người dùng do bên gọi đã xác thực/kiểm quyền truyền vào; service không tự thay JWT. |
| `phien_csdl` | `Session` | `Không có — bắt buộc khi gọi trực tiếp` | Session do bên gọi truyền, tiếp tục cùng giao dịch; không tự nhận từ khách. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [_kiem_tra_thiet_ke_dat_hang](19_SERVICES_DON_HANG.md) — source dòng 47; xem thân hàm đó để theo tiếp tác động.
- [_lay_bien_the_dat_hang](20_SERVICES_TON_KHO.md) — source dòng 10; xem thân hàm đó để theo tiếp tác động.
- [tinh_tien_hang](17_SERVICES_TINH_GIA.md) — source dòng 84; xem thân hàm đó để theo tiếp tác động.
- [_ap_dung_ma_giam_gia](17_SERVICES_TINH_GIA.md) — source dòng 115; xem thân hàm đó để theo tiếp tác động.
- [bao_toan_ban_thiet_ke](24_SERVICES_SAN_XUAT.md) — source dòng 81; xem thân hàm đó để theo tiếp tác động.
- [DonHang](30_MODELS_DON_HANG.md) — source dòng 57; xem thân hàm đó để theo tiếp tác động.
- [ThanhToan](30_MODELS_DON_HANG.md) — source dòng 232; xem thân hàm đó để theo tiếp tác động.
- [LichSuTrangThaiDonHang](30_MODELS_DON_HANG.md) — source dòng 189; xem thân hàm đó để theo tiếp tác động.
- [cap_nhat_ton_kho](20_SERVICES_TON_KHO.md) — source dòng 41; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- [app/api/don_hang.py](18_API_DON_HANG.md) — gọi ở dòng 31.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.ChiTietGioHang`, `dbo.DonHang`, `dbo.GioHang`, `dbo.LichSuTrangThaiDonHang`, `dbo.NguoiDung`, `dbo.ThanhToan`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** dòng 160 `phien_csdl.add(don_hang)`; dòng 164 `phien_csdl.delete(dong)`; dòng 167 `phien_csdl.flush()`; dòng 169 `phien_csdl.commit()`; dòng 172 `phien_csdl.rollback()`; dòng 178 `phien_csdl.rollback()`

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 104 | `409` | `'Giỏ hàng đang trống'` |
| 112 | `409` | `'Giỏ hàng đang trống'` |
| 117 | `422` | `'Giỏ hàng có số lượng không hợp lệ'` |
| 173 | `503 (status.HTTP_503_SERVICE_UNAVAILABLE)` | `'Không thể đặt hàng từ giỏ hàng'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/services/don_hang.py, dòng 83–100:**

```python
def dat_hang_tu_gio(
    du_lieu: TaoDonHang,
    khach_hang: NguoiDung,
    phien_csdl: Session,
) -> ThongTinDonHang:
    """Dat toan bo gio dang hoat dong cua khach hang trong mot giao dich."""
    try:
        ma_nguoi_dung = khach_hang.ma_nguoi_dung
        # Giong API sua gio: khoa khach hang truoc khi doc gio va khoa ton kho.
        phien_csdl.scalar(
            select(NguoiDung.ma_nguoi_dung)
            .where(NguoiDung.ma_nguoi_dung == ma_nguoi_dung)
            .with_hint(NguoiDung.__table__, "WITH (UPDLOCK, HOLDLOCK)", dialect_name="mssql")
        )
        gio_hang = phien_csdl.scalar(
            select(GioHang)
            .where(GioHang.ma_nguoi_dung == ma_nguoi_dung, GioHang.trang_thai == 1)
            .order_by(GioHang.ma_gio_hang.desc())
```

- Dòng 88: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 89: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 90: Tính vế phải rồi gán cho `ma_nguoi_dung`: `khach_hang.ma_nguoi_dung`. 
- Dòng 92: Thực hiện `phien_csdl.scalar(select(NguoiDung.ma_nguoi_dung).where(NguoiDung.ma_nguoi_dung == ma_nguoi_dung).with_hint(NguoiDung.__table__, 'WITH (UPDLOCK, HOLDLOCK)', dialect_name='mssql'))`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `select(NguoiDung.ma_nguoi_dung).where(NguoiDung.ma_nguoi_dung == ma_nguoi_dung).with_hint`: Gắn gợi ý SQL Server: HOLDLOCK giữ khóa đọc theo phạm vi giao dịch; UPDLOCK khóa cập nhật; ROWLOCK yêu cầu ưu tiên khóa dòng, vẫn có thể nâng cấp khóa.
  - `select(NguoiDung.ma_nguoi_dung).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
- Dòng 97: Tính vế phải rồi gán cho `gio_hang`: `phien_csdl.scalar(select(GioHang).where(GioHang.ma_nguoi_dung == ma_nguoi_dung, GioHang.trang_thai == 1).order_by(GioHang.ma_gio_hang.desc()).limit(1))`. 
  - `select(GioHang).where(GioHang.ma_nguoi_dung == ma_nguoi_dung, GioHang.trang_thai == 1).order_by(GioHang.ma_gio_hang.desc()).limit`: Giới hạn số hàng; trên SQL Server được SQLAlchemy biên dịch theo dialect phù hợp.
  - `select(GioHang).where(GioHang.ma_nguoi_dung == ma_nguoi_dung, GioHang.trang_thai == 1).order_by`: Sắp xếp ổn định theo cột, asc tăng/desc giảm; đặc biệt quan trọng khi chọn giỏ mới nhất hoặc thứ tự khóa.
  - `select(GioHang).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.

**app/services/don_hang.py, dòng 101–118:**

```python
            .limit(1)
        )
        if gio_hang is None:
            raise HTTPException(status_code=409, detail="Giỏ hàng đang trống")

        cac_dong_gio = phien_csdl.scalars(
            select(ChiTietGioHang)
            .where(ChiTietGioHang.ma_gio_hang == gio_hang.ma_gio_hang)
            .order_by(ChiTietGioHang.ma_chi_tiet_gio_hang.asc())
        ).all()
        if not cac_dong_gio:
            raise HTTPException(status_code=409, detail="Giỏ hàng đang trống")

        so_luong_theo_bien_the: dict[int, int] = {}
        for dong in cac_dong_gio:
            if dong.so_luong <= 0:
                raise HTTPException(status_code=422, detail="Giỏ hàng có số lượng không hợp lệ")
            ma_bien_the = dong.ma_bien_the
```

- Dòng 103: Kiểm điều kiện `gio_hang is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 104: Ném `HTTPException(status_code=409, detail='Giỏ hàng đang trống')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 106: Tính vế phải rồi gán cho `cac_dong_gio`: `phien_csdl.scalars(select(ChiTietGioHang).where(ChiTietGioHang.ma_gio_hang == gio_hang.ma_gio_hang).order_by(ChiTietGioHang.ma_chi_tiet_gio_hang.asc())).all()`. 
  - `phien_csdl.scalars(select(ChiTietGioHang).where(ChiTietGioHang.ma_gio_hang == gio_hang.ma_gio_hang).order_by(ChiTietGioHang.ma_chi_tiet_gio_hang.asc())).all`: Thu hết các phần tử kết quả. Danh sách rỗng hợp lệ; không đồng nghĩa404 nếu code không chủ động báo.
  - `phien_csdl.scalars`: Lấy chuỗi phần tử cột/đối tượng đầu thay vì tuple hàng; Session.scalars thực hiện câu SQL, Result.scalars chuyển cách đọc kết quả.
  - `select(ChiTietGioHang).where(ChiTietGioHang.ma_gio_hang == gio_hang.ma_gio_hang).order_by`: Sắp xếp ổn định theo cột, asc tăng/desc giảm; đặc biệt quan trọng khi chọn giỏ mới nhất hoặc thứ tự khóa.
  - `select(ChiTietGioHang).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
- Dòng 111: Kiểm điều kiện `not cac_dong_gio`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 112: Ném `HTTPException(status_code=409, detail='Giỏ hàng đang trống')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 114: Khai báo `so_luong_theo_bien_the` kiểu `dict[int, int]`, `{}`. 
- Dòng 115: Duyệt `cac_dong_gio`; mỗi lượt gán cho `dong`, rồi chạy thân. Tách nhiều biến từ tuple/cặp không phải nhiều request; break/continue/return trong thân quyết định khi nào dừng.
- Dòng 116: Kiểm điều kiện `dong.so_luong <= 0`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 117: Ném `HTTPException(status_code=422, detail='Giỏ hàng có số lượng không hợp lệ')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 118: Tính vế phải rồi gán cho `ma_bien_the`: `dong.ma_bien_the`. 

**app/services/don_hang.py, dòng 119–136:**

```python
            so_luong_theo_bien_the[ma_bien_the] = (
                so_luong_theo_bien_the.get(ma_bien_the, 0) + dong.so_luong
            )

        cac_ban_thiet_ke = _kiem_tra_thiet_ke_dat_hang(phien_csdl, ma_nguoi_dung, cac_dong_gio)
        bien_the_theo_ma = _lay_bien_the_dat_hang(phien_csdl, so_luong_theo_bien_the)

        cac_chi_tiet_don, tien_hang = tinh_tien_hang(
            cac_dong_gio, bien_the_theo_ma, phien_csdl, ma_nguoi_dung
        )

        tien_giam = _ap_dung_ma_giam_gia(phien_csdl, du_lieu.ma_giam_gia, tien_hang)
        for ban_thiet_ke in cac_ban_thiet_ke.values():
            bao_toan_ban_thiet_ke(phien_csdl, ban_thiet_ke)
        phi_van_chuyen = Decimal("0.00")  # Muc mac dinh trong SQL Server.
        tong_thanh_toan = tien_hang + phi_van_chuyen - tien_giam
        trang_thai_ban_dau = "cho_xac_nhan"
        don_hang = DonHang(
```

- Dòng 119: Tính vế phải rồi gán cho `so_luong_theo_bien_the[ma_bien_the]`: `so_luong_theo_bien_the.get(ma_bien_the, 0) + dong.so_luong`. 
  - `so_luong_theo_bien_the.get`: Đọc phần tử: Session.get(Model,id) tìm theo khóa chính; dict.get lấy giá trị hoặc mặc định. Đọc đúng đối tượng đứng trước .get.
- Dòng 123: Tính vế phải rồi gán cho `cac_ban_thiet_ke`: `_kiem_tra_thiet_ke_dat_hang(phien_csdl, ma_nguoi_dung, cac_dong_gio)`. 
- Dòng 124: Tính vế phải rồi gán cho `bien_the_theo_ma`: `_lay_bien_the_dat_hang(phien_csdl, so_luong_theo_bien_the)`. 
- Dòng 126: Tính vế phải rồi gán cho `(cac_chi_tiet_don, tien_hang)`: `tinh_tien_hang(cac_dong_gio, bien_the_theo_ma, phien_csdl, ma_nguoi_dung)`. 
- Dòng 130: Tính vế phải rồi gán cho `tien_giam`: `_ap_dung_ma_giam_gia(phien_csdl, du_lieu.ma_giam_gia, tien_hang)`. 
- Dòng 131: Duyệt `cac_ban_thiet_ke.values()`; mỗi lượt gán cho `ban_thiet_ke`, rồi chạy thân. Tách nhiều biến từ tuple/cặp không phải nhiều request; break/continue/return trong thân quyết định khi nào dừng.
- Dòng 132: Thực hiện `bao_toan_ban_thiet_ke(phien_csdl, ban_thiet_ke)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 133: Tính vế phải rồi gán cho `phi_van_chuyen`: `Decimal('0.00')`. 
- Dòng 134: Tính vế phải rồi gán cho `tong_thanh_toan`: `tien_hang + phi_van_chuyen - tien_giam`. 
- Dòng 135: Tính vế phải rồi gán cho `trang_thai_ban_dau`: `'cho_xac_nhan'`. 
- Dòng 136: Tính vế phải rồi gán cho `don_hang`: `DonHang(ma_nguoi_dung=ma_nguoi_dung, ma_giam_gia=du_lieu.ma_giam_gia, ma_don=f'DH-{uuid4().hex.upper()}', ten_nguoi_nhan=du_lieu.ten_nguoi_nhan, so_dien_thoai_nhan=du_lieu.so_dien_thoai_nhan, dia_chi_giao_hang=du_lieu.di… (xem đầy đủ trong khối source)`. 

**app/services/don_hang.py, dòng 137–154:**

```python
            ma_nguoi_dung=ma_nguoi_dung,
            ma_giam_gia=du_lieu.ma_giam_gia,
            ma_don=f"DH-{uuid4().hex.upper()}",
            ten_nguoi_nhan=du_lieu.ten_nguoi_nhan,
            so_dien_thoai_nhan=du_lieu.so_dien_thoai_nhan,
            dia_chi_giao_hang=du_lieu.dia_chi_giao_hang,
            ghi_chu=du_lieu.ghi_chu,
            tien_hang=tien_hang,
            phi_van_chuyen=phi_van_chuyen,
            tien_giam=tien_giam,
            tong_thanh_toan=tong_thanh_toan,
            trang_thai=trang_thai_ban_dau,
            chi_tiet_don_hang=cac_chi_tiet_don,
            thanh_toan=[
                ThanhToan(phuong_thuc=du_lieu.phuong_thuc_thanh_toan, so_tien=tong_thanh_toan)
            ],
            lich_su_trang_thai=[
                LichSuTrangThaiDonHang(
```


**app/services/don_hang.py, dòng 155–172:**

```python
                    trang_thai_moi=trang_thai_ban_dau,
                    ma_nguoi_thay_doi=ma_nguoi_dung,
                )
            ],
        )
        phien_csdl.add(don_hang)

        cap_nhat_ton_kho(bien_the_theo_ma, so_luong_theo_bien_the)
        for dong in cac_dong_gio:
            phien_csdl.delete(dong)
        gio_hang.ngay_cap_nhat = func.sysdatetime()

        phien_csdl.flush()
        thong_tin = ThongTinDonHang.model_validate(don_hang)
        phien_csdl.commit()
        return thong_tin
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
```

- Dòng 160: Thực hiện `phien_csdl.add(don_hang)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.add`: Đưa đối tượng ORM vào Session để theo dõi/chèn khi flush. add tự nó chưa chứng minh bản ghi đã commit.
- Dòng 162: Thực hiện `cap_nhat_ton_kho(bien_the_theo_ma, so_luong_theo_bien_the)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 163: Duyệt `cac_dong_gio`; mỗi lượt gán cho `dong`, rồi chạy thân. Tách nhiều biến từ tuple/cặp không phải nhiều request; break/continue/return trong thân quyết định khi nào dừng.
- Dòng 164: Thực hiện `phien_csdl.delete(dong)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.delete`: Session.delete đánh dấu xóa đối tượng ORM; delete(Model) dựng câu SQL. Chỉ xóa theo đúng đối tượng/where và cần transaction.
- Dòng 165: Tính vế phải rồi gán cho `gio_hang.ngay_cap_nhat`: `func.sysdatetime()`. 
  - `func.sysdatetime`: Hàm SQL lấy giờ tại SQL Server, không phải đồng hồ trình duyệt.
- Dòng 167: Thực hiện `phien_csdl.flush()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.flush`: Đẩy thay đổi đang chờ xuống DB trong transaction, lấy ID/default khi cần; chưa xác nhận vĩnh viễn như commit.
- Dòng 168: Tính vế phải rồi gán cho `thong_tin`: `ThongTinDonHang.model_validate(don_hang)`. 
  - `ThongTinDonHang.model_validate`: Kiểm/tạo đối tượng Pydantic từ dữ liệu hoặc thuộc tính ORM khi from_attributes được bật; không tự ghi DB.
- Dòng 169: Thực hiện `phien_csdl.commit()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.commit`: Xác nhận transaction và flush thay đổi còn chờ. Nếu lỗi, phải xét nhánh rollback; commit không tự quản lý file trên ổ cứng.
- Dòng 170: Kết thúc nhánh hiện tại và trả `thong_tin`. 
- Dòng 171: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 172: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.rollback`: Hủy thay đổi chưa commit của giao dịch hiện tại và trả Session về trạng thái dùng tiếp được. Không hoàn tác một commit đã thành công.

**app/services/don_hang.py, dòng 173–179:**

```python
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể đặt hàng từ giỏ hàng",
        ) from loi
    except Exception:
        phien_csdl.rollback()
        raise
```

- Dòng 173: Ném `HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail='Không thể đặt hàng từ giỏ hàng')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 177: Bắt `Exception`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 178: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 179: Ném `lại ngoại lệ đang xử lý`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 103 `gio_hang is None`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Có lệnh commit tại thân; phải chỉ đúng nhánh và đối chiếu rollback trong phần lỗi. Commit thành công trước lỗi về sau không bị rollback ngược lại.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 170 trả `thong_tin`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [_kiem_tra_thiet_ke_dat_hang](19_SERVICES_DON_HANG.md), [_lay_bien_the_dat_hang](20_SERVICES_TON_KHO.md), [tinh_tien_hang](17_SERVICES_TINH_GIA.md), [_ap_dung_ma_giam_gia](17_SERVICES_TINH_GIA.md), [bao_toan_ban_thiet_ke](24_SERVICES_SAN_XUAT.md), [DonHang](30_MODELS_DON_HANG.md), [ThanhToan](30_MODELS_DON_HANG.md), [LichSuTrangThaiDonHang](30_MODELS_DON_HANG.md), [cap_nhat_ton_kho](20_SERVICES_TON_KHO.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 180–181: chỉ là khoảng trống phân tách trình bày.

### Hàm `lay_danh_sach_don_hang_cho_nhan_vien` — dòng 182–199

**Nhiệm vụ theo source:** Doc tom tat cac don hang cho nhan vien.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- Không ghi annotation trả về; giá trị thực tế được xác định ở từng return/yield, không đồng nghĩa luôn trả None.

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `phien_csdl` | `Session` | `Không có — bắt buộc khi gọi trực tiếp` | Session do bên gọi truyền, tiếp tục cùng giao dịch; không tự nhận từ khách. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- Không xác định lời gọi đích nội bộ khác từ các tên import/tên gọi tường minh; lời gọi thư viện/động được đọc ngay trong khối source.

**Ai gọi/đăng ký tên này?**

- [app/api/don_hang.py](18_API_DON_HANG.md) — gọi ở dòng 43.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.DonHang`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 196 | `503 (status.HTTP_503_SERVICE_UNAVAILABLE)` | `'Không thể đọc danh sách đơn hàng'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/services/don_hang.py, dòng 182–199:**

```python
def lay_danh_sach_don_hang_cho_nhan_vien(
    phien_csdl: Session,
):
    """Doc tom tat cac don hang cho nhan vien."""
    cau_lenh = select(
        DonHang.ma_don_hang,
        DonHang.ma_don,
        DonHang.ngay_dat,
        DonHang.trang_thai,
        DonHang.tong_thanh_toan,
    ).order_by(DonHang.ngay_dat.desc(), DonHang.ma_don_hang.desc())
    try:
        return phien_csdl.execute(cau_lenh).mappings().all()
    except SQLAlchemyError as loi:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể đọc danh sách đơn hàng",
        ) from loi
```

- Dòng 185: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 186: Tính vế phải rồi gán cho `cau_lenh`: `select(DonHang.ma_don_hang, DonHang.ma_don, DonHang.ngay_dat, DonHang.trang_thai, DonHang.tong_thanh_toan).order_by(DonHang.ngay_dat.desc(), DonHang.ma_don_hang.desc())`. 
  - `select(DonHang.ma_don_hang, DonHang.ma_don, DonHang.ngay_dat, DonHang.trang_thai, DonHang.tong_thanh_toan).order_by`: Sắp xếp ổn định theo cột, asc tăng/desc giảm; đặc biệt quan trọng khi chọn giỏ mới nhất hoặc thứ tự khóa.
- Dòng 193: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 194: Kết thúc nhánh hiện tại và trả `phien_csdl.execute(cau_lenh).mappings().all()`. 
  - `phien_csdl.execute(cau_lenh).mappings().all`: Thu hết các phần tử kết quả. Danh sách rỗng hợp lệ; không đồng nghĩa404 nếu code không chủ động báo.
  - `phien_csdl.execute(cau_lenh).mappings`: Lấy hàng theo ánh xạ tên trường→giá trị, tiện cho Schema tổng hợp thay vì đối tượng ORM đầy đủ.
  - `phien_csdl.execute`: Thực hiện câu SQLAlchemy trong Session; kết quả có thể là các hàng, cần scalars/mappings theo cách lấy dữ liệu.
- Dòng 195: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 196: Ném `HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail='Không thể đọc danh sách đơn hàng')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 194 trả `phien_csdl.execute(cau_lenh).mappings().all()`
Dòng 200–201: chỉ là khoảng trống phân tách trình bày.

### Hàm `cap_nhat_trang_thai_don_hang` — dòng 202–254

**Nhiệm vụ theo source:** Chuyen don hang sang buoc xu ly tiep theo va ghi lich su.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- **Chú thích trả về:** `ThongTinTomTatDonHang`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `du_lieu` | `CapNhatTrangThaiDonHang` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu do bên gọi truyền; đối chiếu bảng nơi gọi và biểu thức sử dụng bên dưới. |
| `ma_don_hang` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Khóa số nguyên của đơn trong DB, khác chuỗi ma_don hiển thị. |
| `nhan_vien` | `NguoiDung` | `Không có — bắt buộc khi gọi trực tiếp` | Đối tượng người dùng do bên gọi đã xác thực/kiểm quyền truyền vào; service không tự thay JWT. |
| `phien_csdl` | `Session` | `Không có — bắt buộc khi gọi trực tiếp` | Session do bên gọi truyền, tiếp tục cùng giao dịch; không tự nhận từ khách. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [LichSuTrangThaiDonHang](30_MODELS_DON_HANG.md) — source dòng 189; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- [app/api/don_hang.py](18_API_DON_HANG.md) — gọi ở dòng 76.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.DonHang`, `dbo.LichSuTrangThaiDonHang`, `dbo.NguoiDung`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** dòng 235 `phien_csdl.add(LichSuTrangThaiDonHang(ma_don_hang=don_hang.ma_don_hang, trang_thai_cu=trang_thai_cu, trang_thai_moi=trang_thai_moi, ma_nguoi_thay_doi=nhan_vien.ma_nguoi_dung))`; dòng 244 `phien_csdl.commit()`; dòng 247 `phien_csdl.rollback()`; dòng 253 `phien_csdl.rollback()`

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 216 | `404 (status.HTTP_404_NOT_FOUND)` | `'Không tìm thấy đơn hàng'` |
| 226 | `409` | `'Cần xử lý yêu cầu hủy trước khi chuyển trạng thái'` |
| 228 | `409 (status.HTTP_409_CONFLICT)` | `'Không thể chuyển đơn hàng sang trạng thái này'` |
| 248 | `503 (status.HTTP_503_SERVICE_UNAVAILABLE)` | `'Không thể cập nhật trạng thái đơn hàng'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/services/don_hang.py, dòng 202–219:**

```python
def cap_nhat_trang_thai_don_hang(
    du_lieu: CapNhatTrangThaiDonHang,
    ma_don_hang: int,
    nhan_vien: NguoiDung,
    phien_csdl: Session,
) -> ThongTinTomTatDonHang:
    """Chuyen don hang sang buoc xu ly tiep theo va ghi lich su."""
    try:
        don_hang = phien_csdl.scalar(
            select(DonHang)
            .where(DonHang.ma_don_hang == ma_don_hang)
            .with_hint(DonHang.__table__, "WITH (UPDLOCK, HOLDLOCK)", dialect_name="mssql")
        )
        if don_hang is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Không tìm thấy đơn hàng",
            )
```

- Dòng 208: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 209: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 210: Tính vế phải rồi gán cho `don_hang`: `phien_csdl.scalar(select(DonHang).where(DonHang.ma_don_hang == ma_don_hang).with_hint(DonHang.__table__, 'WITH (UPDLOCK, HOLDLOCK)', dialect_name='mssql'))`. 
  - `select(DonHang).where(DonHang.ma_don_hang == ma_don_hang).with_hint`: Gắn gợi ý SQL Server: HOLDLOCK giữ khóa đọc theo phạm vi giao dịch; UPDLOCK khóa cập nhật; ROWLOCK yêu cầu ưu tiên khóa dòng, vẫn có thể nâng cấp khóa.
  - `select(DonHang).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
- Dòng 215: Kiểm điều kiện `don_hang is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 216: Ném `HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Không tìm thấy đơn hàng')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.

**app/services/don_hang.py, dòng 220–237:**

```python

        trang_thai_cu = don_hang.trang_thai
        trang_thai_moi = du_lieu.trang_thai
        if trang_thai_moi == trang_thai_cu:
            return ThongTinTomTatDonHang.model_validate(don_hang, from_attributes=True)
        if don_hang.ly_do_yeu_cau_huy is not None:
            raise HTTPException(409, "Cần xử lý yêu cầu hủy trước khi chuyển trạng thái")
        if TRANG_THAI_TIEP_THEO.get(trang_thai_cu) != trang_thai_moi:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Không thể chuyển đơn hàng sang trạng thái này",
            )

        don_hang.trang_thai = trang_thai_moi
        don_hang.ngay_cap_nhat = func.sysdatetime()
        phien_csdl.add(
            LichSuTrangThaiDonHang(
                ma_don_hang=don_hang.ma_don_hang,
```

- Dòng 221: Tính vế phải rồi gán cho `trang_thai_cu`: `don_hang.trang_thai`. 
- Dòng 222: Tính vế phải rồi gán cho `trang_thai_moi`: `du_lieu.trang_thai`. 
- Dòng 223: Kiểm điều kiện `trang_thai_moi == trang_thai_cu`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 224: Kết thúc nhánh hiện tại và trả `ThongTinTomTatDonHang.model_validate(don_hang, from_attributes=True)`. 
  - `ThongTinTomTatDonHang.model_validate`: Kiểm/tạo đối tượng Pydantic từ dữ liệu hoặc thuộc tính ORM khi from_attributes được bật; không tự ghi DB.
- Dòng 225: Kiểm điều kiện `don_hang.ly_do_yeu_cau_huy is not None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 226: Ném `HTTPException(409, 'Cần xử lý yêu cầu hủy trước khi chuyển trạng thái')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 227: Kiểm điều kiện `TRANG_THAI_TIEP_THEO.get(trang_thai_cu) != trang_thai_moi`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 228: Ném `HTTPException(status_code=status.HTTP_409_CONFLICT, detail='Không thể chuyển đơn hàng sang trạng thái này')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 233: Tính vế phải rồi gán cho `don_hang.trang_thai`: `trang_thai_moi`. 
- Dòng 234: Tính vế phải rồi gán cho `don_hang.ngay_cap_nhat`: `func.sysdatetime()`. 
- Dòng 235: Thực hiện `phien_csdl.add(LichSuTrangThaiDonHang(ma_don_hang=don_hang.ma_don_hang, trang_thai_cu=trang_thai_cu, trang_thai_moi=trang_thai_moi, ma_nguoi_thay_doi=nhan_vien.ma_nguoi_dung))`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.

**app/services/don_hang.py, dòng 238–254:**

```python
                trang_thai_cu=trang_thai_cu,
                trang_thai_moi=trang_thai_moi,
                ma_nguoi_thay_doi=nhan_vien.ma_nguoi_dung,
            )
        )
        thong_tin = ThongTinTomTatDonHang.model_validate(don_hang, from_attributes=True)
        phien_csdl.commit()
        return thong_tin
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể cập nhật trạng thái đơn hàng",
        ) from loi
    except Exception:
        phien_csdl.rollback()
        raise
```

- Dòng 243: Tính vế phải rồi gán cho `thong_tin`: `ThongTinTomTatDonHang.model_validate(don_hang, from_attributes=True)`. 
- Dòng 244: Thực hiện `phien_csdl.commit()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 245: Kết thúc nhánh hiện tại và trả `thong_tin`. 
- Dòng 246: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 247: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 248: Ném `HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail='Không thể cập nhật trạng thái đơn hàng')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 252: Bắt `Exception`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 253: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 254: Ném `lại ngoại lệ đang xử lý`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 215 `don_hang is None`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Có lệnh commit tại thân; phải chỉ đúng nhánh và đối chiếu rollback trong phần lỗi. Commit thành công trước lỗi về sau không bị rollback ngược lại.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 224 trả `ThongTinTomTatDonHang.model_validate(don_hang, from_attributes=True)`; dòng 245 trả `thong_tin`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [LichSuTrangThaiDonHang](30_MODELS_DON_HANG.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 255–256: chỉ là khoảng trống phân tách trình bày.

### Hàm `lay_danh_sach_don_hang_cua_toi` — dòng 257–279

**Nhiệm vụ theo source:** Doc danh sach don hang cua khach hang hien tai.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- Không ghi annotation trả về; giá trị thực tế được xác định ở từng return/yield, không đồng nghĩa luôn trả None.

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `khach_hang` | `NguoiDung` | `Không có — bắt buộc khi gọi trực tiếp` | Đối tượng người dùng do bên gọi đã xác thực/kiểm quyền truyền vào; service không tự thay JWT. |
| `phien_csdl` | `Session` | `Không có — bắt buộc khi gọi trực tiếp` | Session do bên gọi truyền, tiếp tục cùng giao dịch; không tự nhận từ khách. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- Không xác định lời gọi đích nội bộ khác từ các tên import/tên gọi tường minh; lời gọi thư viện/động được đọc ngay trong khối source.

**Ai gọi/đăng ký tên này?**

- [app/api/don_hang.py](18_API_DON_HANG.md) — gọi ở dòng 87.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.DonHang`, `dbo.NguoiDung`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 276 | `503 (status.HTTP_503_SERVICE_UNAVAILABLE)` | `'Không thể đọc danh sách đơn hàng'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/services/don_hang.py, dòng 257–274:**

```python
def lay_danh_sach_don_hang_cua_toi(
    khach_hang: NguoiDung,
    phien_csdl: Session,
):
    """Doc danh sach don hang cua khach hang hien tai."""
    cau_lenh = (
        select(
            DonHang.ma_don_hang,
            DonHang.ma_don,
            DonHang.ngay_dat,
            DonHang.trang_thai,
            DonHang.tong_thanh_toan,
        )
        .where(DonHang.ma_nguoi_dung == khach_hang.ma_nguoi_dung)
        .order_by(DonHang.ngay_dat.desc(), DonHang.ma_don_hang.desc())
    )
    try:
        return phien_csdl.execute(cau_lenh).mappings().all()
```

- Dòng 261: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 262: Tính vế phải rồi gán cho `cau_lenh`: `select(DonHang.ma_don_hang, DonHang.ma_don, DonHang.ngay_dat, DonHang.trang_thai, DonHang.tong_thanh_toan).where(DonHang.ma_nguoi_dung == khach_hang.ma_nguoi_dung).order_by(DonHang.ngay_dat.desc(), DonHang.ma_don_hang.de… (xem đầy đủ trong khối source)`. 
  - `select(DonHang.ma_don_hang, DonHang.ma_don, DonHang.ngay_dat, DonHang.trang_thai, DonHang.tong_thanh_toan).where(DonHang.ma_nguoi_dung == khach_hang.ma_nguoi_dung).order_by`: Sắp xếp ổn định theo cột, asc tăng/desc giảm; đặc biệt quan trọng khi chọn giỏ mới nhất hoặc thứ tự khóa.
  - `select(DonHang.ma_don_hang, DonHang.ma_don, DonHang.ngay_dat, DonHang.trang_thai, DonHang.tong_thanh_toan).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
- Dòng 273: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 274: Kết thúc nhánh hiện tại và trả `phien_csdl.execute(cau_lenh).mappings().all()`. 

**app/services/don_hang.py, dòng 275–279:**

```python
    except SQLAlchemyError as loi:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể đọc danh sách đơn hàng",
        ) from loi
```

- Dòng 275: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 276: Ném `HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail='Không thể đọc danh sách đơn hàng')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 274 trả `phien_csdl.execute(cau_lenh).mappings().all()`
Dòng 280–281: chỉ là khoảng trống phân tách trình bày.

### Hàm `_doc_chi_tiet_don_hang` — dòng 282–350

**Nhiệm vụ theo source:** Dùng chung truy vấn chi tiết, chỉ lọc chủ đơn khi khách hàng xem.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- **Chú thích trả về:** `ChiTietDayDuDonHang`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `ma_don_hang` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Khóa số nguyên của đơn trong DB, khác chuỗi ma_don hiển thị. |
| `phien_csdl` | `Session` | `Không có — bắt buộc khi gọi trực tiếp` | Session do bên gọi truyền, tiếp tục cùng giao dịch; không tự nhận từ khách. |
| `ma_nguoi_dung` | `int \| None` | `None` | Mã tài khoản/chủ sở hữu; ở API bảo vệ thường lấy từ người dùng đã xác thực. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- Không xác định lời gọi đích nội bộ khác từ các tên import/tên gọi tường minh; lời gọi thư viện/động được đọc ngay trong khối source.

**Ai gọi/đăng ký tên này?**

- [app/api/don_hang.py](18_API_DON_HANG.md) — gọi ở dòng 62, 97.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.BanThietKe`, `dbo.BienTheSanPham`, `dbo.ChiTietDonHang`, `dbo.DonHang`, `dbo.KichThuoc`, `dbo.MauSac`, `dbo.SanPham`, `dbo.ThanhToan`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 298 | `404 (status.HTTP_404_NOT_FOUND)` | `'Không tìm thấy đơn hàng'` |
| 339 | `503 (status.HTTP_503_SERVICE_UNAVAILABLE)` | `'Không thể đọc chi tiết đơn hàng'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/services/don_hang.py, dòng 282–299:**

```python
def _doc_chi_tiet_don_hang(
    ma_don_hang: int,
    phien_csdl: Session,
    ma_nguoi_dung: int | None = None,
) -> ChiTietDayDuDonHang:
    """Dùng chung truy vấn chi tiết, chỉ lọc chủ đơn khi khách hàng xem."""
    try:
        cau_lenh_don_hang = select(DonHang).where(
            DonHang.ma_don_hang == ma_don_hang
        )
        if ma_nguoi_dung is not None:
            cau_lenh_don_hang = cau_lenh_don_hang.where(
                DonHang.ma_nguoi_dung == ma_nguoi_dung
            )
        don_hang = phien_csdl.scalar(cau_lenh_don_hang)
        if don_hang is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
```

- Dòng 287: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 288: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 289: Tính vế phải rồi gán cho `cau_lenh_don_hang`: `select(DonHang).where(DonHang.ma_don_hang == ma_don_hang)`. 
- Dòng 292: Kiểm điều kiện `ma_nguoi_dung is not None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 293: Tính vế phải rồi gán cho `cau_lenh_don_hang`: `cau_lenh_don_hang.where(DonHang.ma_nguoi_dung == ma_nguoi_dung)`. 
  - `cau_lenh_don_hang.where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
- Dòng 296: Tính vế phải rồi gán cho `don_hang`: `phien_csdl.scalar(cau_lenh_don_hang)`. 
- Dòng 297: Kiểm điều kiện `don_hang is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 298: Ném `HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Không tìm thấy đơn hàng')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.

**app/services/don_hang.py, dòng 300–317:**

```python
                detail="Không tìm thấy đơn hàng",
            )

        cau_lenh_chi_tiet = (
            select(
                ChiTietDonHang.ma_chi_tiet_don_hang,
                ChiTietDonHang.ma_don_hang,
                ChiTietDonHang.ma_bien_the,
                BanThietKe.ma_ban_thiet_ke,
                BanThietKe.du_lieu_san_xuat,
                ChiTietDonHang.so_luong,
                ChiTietDonHang.don_gia,
                ChiTietDonHang.thanh_tien,
                ChiTietDonHang.ngay_tao,
                SanPham.ten_san_pham,
                MauSac.ten_mau,
                KichThuoc.ten_kich_thuoc,
            )
```

- Dòng 303: Tính vế phải rồi gán cho `cau_lenh_chi_tiet`: `select(ChiTietDonHang.ma_chi_tiet_don_hang, ChiTietDonHang.ma_don_hang, ChiTietDonHang.ma_bien_the, BanThietKe.ma_ban_thiet_ke, BanThietKe.du_lieu_san_xuat, ChiTietDonHang.so_luong, ChiTietDonHang.don_gia, ChiTietDonHang… (xem đầy đủ trong khối source)`. 
  - `select(ChiTietDonHang.ma_chi_tiet_don_hang, ChiTietDonHang.ma_don_hang, ChiTietDonHang.ma_bien_the, BanThietKe.ma_ban_thiet_ke, BanThietKe.du_lieu_san_xuat, ChiTietDonHang.so_luong, ChiTietDonHang.don_gia, ChiTietDonHang.thanh_tien, ChiTietDonHang.ngay_tao, SanPham.ten_san_pham, MauSac.ten_mau, KichThuoc.ten_kich_thuoc).select_from(ChiTietDonHang).outerjoin(ChiTietDonHang.bien_the_san_pham).outerjoin(BienTheSanPham.san_pham).outerjoin(BienTheSanPham.mau_sac).outerjoin(BienTheSanPham.kich_thuoc).outerjoin(ChiTietDonHang.ban_thiet_ke.and_(BanThietKe.ma_nguoi_dung == don_hang.ma_nguoi_dung)).where(ChiTietDonHang.ma_don_hang == don_hang.ma_don_hang).order_by`: Sắp xếp ổn định theo cột, asc tăng/desc giảm; đặc biệt quan trọng khi chọn giỏ mới nhất hoặc thứ tự khóa.
  - `select(ChiTietDonHang.ma_chi_tiet_don_hang, ChiTietDonHang.ma_don_hang, ChiTietDonHang.ma_bien_the, BanThietKe.ma_ban_thiet_ke, BanThietKe.du_lieu_san_xuat, ChiTietDonHang.so_luong, ChiTietDonHang.don_gia, ChiTietDonHang.thanh_tien, ChiTietDonHang.ngay_tao, SanPham.ten_san_pham, MauSac.ten_mau, KichThuoc.ten_kich_thuoc).select_from(ChiTietDonHang).outerjoin(ChiTietDonHang.bien_the_san_pham).outerjoin(BienTheSanPham.san_pham).outerjoin(BienTheSanPham.mau_sac).outerjoin(BienTheSanPham.kich_thuoc).outerjoin(ChiTietDonHang.ban_thiet_ke.and_(BanThietKe.ma_nguoi_dung == don_hang.ma_nguoi_dung)).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
  - `select(ChiTietDonHang.ma_chi_tiet_don_hang, ChiTietDonHang.ma_don_hang, ChiTietDonHang.ma_bien_the, BanThietKe.ma_ban_thiet_ke, BanThietKe.du_lieu_san_xuat, ChiTietDonHang.so_luong, ChiTietDonHang.don_gia, ChiTietDonHang.thanh_tien, ChiTietDonHang.ngay_tao, SanPham.ten_san_pham, MauSac.ten_mau, KichThuoc.ten_kich_thuoc).select_from(ChiTietDonHang).outerjoin(ChiTietDonHang.bien_the_san_pham).outerjoin(BienTheSanPham.san_pham).outerjoin(BienTheSanPham.mau_sac).outerjoin(BienTheSanPham.kich_thuoc).outerjoin`: Nối trái để giữ hàng chính khi thiếu liên kết; code phải xử lý giá trị None phía được nối.
  - `select(ChiTietDonHang.ma_chi_tiet_don_hang, ChiTietDonHang.ma_don_hang, ChiTietDonHang.ma_bien_the, BanThietKe.ma_ban_thiet_ke, BanThietKe.du_lieu_san_xuat, ChiTietDonHang.so_luong, ChiTietDonHang.don_gia, ChiTietDonHang.thanh_tien, ChiTietDonHang.ngay_tao, SanPham.ten_san_pham, MauSac.ten_mau, KichThuoc.ten_kich_thuoc).select_from(ChiTietDonHang).outerjoin(ChiTietDonHang.bien_the_san_pham).outerjoin(BienTheSanPham.san_pham).outerjoin(BienTheSanPham.mau_sac).outerjoin`: Nối trái để giữ hàng chính khi thiếu liên kết; code phải xử lý giá trị None phía được nối.
  - `select(ChiTietDonHang.ma_chi_tiet_don_hang, ChiTietDonHang.ma_don_hang, ChiTietDonHang.ma_bien_the, BanThietKe.ma_ban_thiet_ke, BanThietKe.du_lieu_san_xuat, ChiTietDonHang.so_luong, ChiTietDonHang.don_gia, ChiTietDonHang.thanh_tien, ChiTietDonHang.ngay_tao, SanPham.ten_san_pham, MauSac.ten_mau, KichThuoc.ten_kich_thuoc).select_from(ChiTietDonHang).outerjoin(ChiTietDonHang.bien_the_san_pham).outerjoin(BienTheSanPham.san_pham).outerjoin`: Nối trái để giữ hàng chính khi thiếu liên kết; code phải xử lý giá trị None phía được nối.
  - `select(ChiTietDonHang.ma_chi_tiet_don_hang, ChiTietDonHang.ma_don_hang, ChiTietDonHang.ma_bien_the, BanThietKe.ma_ban_thiet_ke, BanThietKe.du_lieu_san_xuat, ChiTietDonHang.so_luong, ChiTietDonHang.don_gia, ChiTietDonHang.thanh_tien, ChiTietDonHang.ngay_tao, SanPham.ten_san_pham, MauSac.ten_mau, KichThuoc.ten_kich_thuoc).select_from(ChiTietDonHang).outerjoin(ChiTietDonHang.bien_the_san_pham).outerjoin`: Nối trái để giữ hàng chính khi thiếu liên kết; code phải xử lý giá trị None phía được nối.
  - `select(ChiTietDonHang.ma_chi_tiet_don_hang, ChiTietDonHang.ma_don_hang, ChiTietDonHang.ma_bien_the, BanThietKe.ma_ban_thiet_ke, BanThietKe.du_lieu_san_xuat, ChiTietDonHang.so_luong, ChiTietDonHang.don_gia, ChiTietDonHang.thanh_tien, ChiTietDonHang.ngay_tao, SanPham.ten_san_pham, MauSac.ten_mau, KichThuoc.ten_kich_thuoc).select_from(ChiTietDonHang).outerjoin`: Nối trái để giữ hàng chính khi thiếu liên kết; code phải xử lý giá trị None phía được nối.

**app/services/don_hang.py, dòng 318–335:**

```python
            .select_from(ChiTietDonHang)
            .outerjoin(ChiTietDonHang.bien_the_san_pham)
            .outerjoin(BienTheSanPham.san_pham)
            .outerjoin(BienTheSanPham.mau_sac)
            .outerjoin(BienTheSanPham.kich_thuoc)
            .outerjoin(
                ChiTietDonHang.ban_thiet_ke.and_(
                    BanThietKe.ma_nguoi_dung == don_hang.ma_nguoi_dung
                )
            )
            .where(ChiTietDonHang.ma_don_hang == don_hang.ma_don_hang)
            .order_by(ChiTietDonHang.ma_chi_tiet_don_hang.asc())
        )
        cac_dong_chi_tiet = phien_csdl.execute(cau_lenh_chi_tiet).mappings().all()
        cac_phuong_thuc_thanh_toan = phien_csdl.scalars(
            select(ThanhToan.phuong_thuc)
            .where(ThanhToan.ma_don_hang == don_hang.ma_don_hang)
            .distinct()
```

- Dòng 331: Tính vế phải rồi gán cho `cac_dong_chi_tiet`: `phien_csdl.execute(cau_lenh_chi_tiet).mappings().all()`. 
  - `phien_csdl.execute(cau_lenh_chi_tiet).mappings().all`: Thu hết các phần tử kết quả. Danh sách rỗng hợp lệ; không đồng nghĩa404 nếu code không chủ động báo.
  - `phien_csdl.execute(cau_lenh_chi_tiet).mappings`: Lấy hàng theo ánh xạ tên trường→giá trị, tiện cho Schema tổng hợp thay vì đối tượng ORM đầy đủ.
- Dòng 332: Tính vế phải rồi gán cho `cac_phuong_thuc_thanh_toan`: `phien_csdl.scalars(select(ThanhToan.phuong_thuc).where(ThanhToan.ma_don_hang == don_hang.ma_don_hang).distinct().order_by(ThanhToan.phuong_thuc)).all()`. 
  - `phien_csdl.scalars(select(ThanhToan.phuong_thuc).where(ThanhToan.ma_don_hang == don_hang.ma_don_hang).distinct().order_by(ThanhToan.phuong_thuc)).all`: Thu hết các phần tử kết quả. Danh sách rỗng hợp lệ; không đồng nghĩa404 nếu code không chủ động báo.
  - `select(ThanhToan.phuong_thuc).where(ThanhToan.ma_don_hang == don_hang.ma_don_hang).distinct().order_by`: Sắp xếp ổn định theo cột, asc tăng/desc giảm; đặc biệt quan trọng khi chọn giỏ mới nhất hoặc thứ tự khóa.
  - `select(ThanhToan.phuong_thuc).where(ThanhToan.ma_don_hang == don_hang.ma_don_hang).distinct`: Loại giá trị trùng ở SQL, ví dụ danh sách phương thức thanh toán của đơn.
  - `select(ThanhToan.phuong_thuc).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.

**app/services/don_hang.py, dòng 336–350:**

```python
            .order_by(ThanhToan.phuong_thuc)
        ).all()
    except SQLAlchemyError as loi:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể đọc chi tiết đơn hàng",
        ) from loi

    return ChiTietDayDuDonHang.model_validate(
        {
            "don_hang": don_hang,
            "chi_tiet": cac_dong_chi_tiet,
            "cac_phuong_thuc_thanh_toan": cac_phuong_thuc_thanh_toan,
        }
    )
```

- Dòng 338: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 339: Ném `HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail='Không thể đọc chi tiết đơn hàng')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 344: Kết thúc nhánh hiện tại và trả `ChiTietDayDuDonHang.model_validate({'don_hang': don_hang, 'chi_tiet': cac_dong_chi_tiet, 'cac_phuong_thuc_thanh_toan': cac_phuong_thuc_thanh_toan})`. 
  - `ChiTietDayDuDonHang.model_validate`: Kiểm/tạo đối tượng Pydantic từ dữ liệu hoặc thuộc tính ORM khi from_attributes được bật; không tự ghi DB.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 292 `ma_nguoi_dung is not None`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Bỏ hoặc đảo điều kiện làm phần xử lý chỉ dành cho trường hợp đó chạy sai/không chạy.
- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 344 trả `ChiTietDayDuDonHang.model_validate({'don_hang': don_hang, 'chi_tiet': cac_dong_chi_tiet, 'cac_phuong… (xem đầy đủ trong khối source)`
Dòng 351–352: chỉ là khoảng trống phân tách trình bày.

### Hàm `huy_don_hang` — dòng 353–397

**Nhiệm vụ theo source:** Khóa đơn cùng cách chuyển trạng thái, hoàn tồn đúng một lần.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- **Chú thích trả về:** `ThongTinTomTatDonHang`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `ma_don_hang` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Khóa số nguyên của đơn trong DB, khác chuỗi ma_don hiển thị. |
| `ly_do` | `str` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu do bên gọi truyền; đối chiếu bảng nơi gọi và biểu thức sử dụng bên dưới. |
| `nguoi_dung` | `NguoiDung` | `Không có — bắt buộc khi gọi trực tiếp` | Đối tượng người dùng do bên gọi đã xác thực/kiểm quyền truyền vào; service không tự thay JWT. |
| `phien_csdl` | `Session` | `Không có — bắt buộc khi gọi trực tiếp` | Session do bên gọi truyền, tiếp tục cùng giao dịch; không tự nhận từ khách. |
| `la_nhan_vien` | `bool` | `False` | Dữ liệu do bên gọi truyền; đối chiếu bảng nơi gọi và biểu thức sử dụng bên dưới. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [hoan_ton_kho](20_SERVICES_TON_KHO.md) — source dòng 52; xem thân hàm đó để theo tiếp tác động.
- [LichSuTrangThaiDonHang](30_MODELS_DON_HANG.md) — source dòng 189; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- [app/api/don_hang.py](18_API_DON_HANG.md) — gọi ở dòng 109, 119.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.ChiTietDonHang`, `dbo.DonHang`, `dbo.LichSuTrangThaiDonHang`, `dbo.NguoiDung`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** dòng 367 `phien_csdl.rollback()`; dòng 386 `phien_csdl.add(LichSuTrangThaiDonHang(ma_don_hang=ma_don_hang, trang_thai_cu=trang_thai_cu, trang_thai_moi='da_huy', ghi_chu=ly_do, ma_nguoi_thay_doi=nguoi_dung.ma_nguoi_dung))`; dòng 390 `phien_csdl.commit()`; dòng 393 `phien_csdl.rollback()`; dòng 396 `phien_csdl.rollback()`

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 363 | `404` | `'Không tìm thấy đơn hàng'` |
| 371 | `409` | `'Không thể tự hủy đơn ở trạng thái này; liên hệ nhân viên nếu đơn chưa in'` |
| 378 | `409` | `'Đơn đã đưa vào sản xuất, không thể hoàn áo trơn'` |
| 397 | `503` | `'Không thể hủy đơn hàng'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/services/don_hang.py, dòng 353–370:**

```python
def huy_don_hang(ma_don_hang: int, ly_do: str, nguoi_dung: NguoiDung,
                 phien_csdl: Session, la_nhan_vien: bool = False) -> ThongTinTomTatDonHang:
    """Khóa đơn cùng cách chuyển trạng thái, hoàn tồn đúng một lần."""
    try:
        cau_lenh = select(DonHang).where(DonHang.ma_don_hang == ma_don_hang)
        if not la_nhan_vien:
            cau_lenh = cau_lenh.where(DonHang.ma_nguoi_dung == nguoi_dung.ma_nguoi_dung)
        don_hang = phien_csdl.scalar(cau_lenh.with_hint(
            DonHang.__table__, "WITH (UPDLOCK, HOLDLOCK)", dialect_name="mssql"))
        if don_hang is None:
            raise HTTPException(404, "Không tìm thấy đơn hàng")
        trang_thai_cu = don_hang.trang_thai
        if trang_thai_cu == "da_huy":
            ket_qua = ThongTinTomTatDonHang.model_validate(don_hang, from_attributes=True)
            phien_csdl.rollback()
            return ket_qua
        cac_trang_thai = ("cho_xac_nhan", "da_xac_nhan", "dang_xu_ly") if la_nhan_vien else ("cho_xac_nhan",)
        if trang_thai_cu not in cac_trang_thai:
```

- Dòng 355: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 356: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 357: Tính vế phải rồi gán cho `cau_lenh`: `select(DonHang).where(DonHang.ma_don_hang == ma_don_hang)`. 
- Dòng 358: Kiểm điều kiện `not la_nhan_vien`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 359: Tính vế phải rồi gán cho `cau_lenh`: `cau_lenh.where(DonHang.ma_nguoi_dung == nguoi_dung.ma_nguoi_dung)`. 
  - `cau_lenh.where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
- Dòng 360: Tính vế phải rồi gán cho `don_hang`: `phien_csdl.scalar(cau_lenh.with_hint(DonHang.__table__, 'WITH (UPDLOCK, HOLDLOCK)', dialect_name='mssql'))`. 
  - `cau_lenh.with_hint`: Gắn gợi ý SQL Server: HOLDLOCK giữ khóa đọc theo phạm vi giao dịch; UPDLOCK khóa cập nhật; ROWLOCK yêu cầu ưu tiên khóa dòng, vẫn có thể nâng cấp khóa.
- Dòng 362: Kiểm điều kiện `don_hang is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 363: Ném `HTTPException(404, 'Không tìm thấy đơn hàng')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 364: Tính vế phải rồi gán cho `trang_thai_cu`: `don_hang.trang_thai`. 
- Dòng 365: Kiểm điều kiện `trang_thai_cu == 'da_huy'`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 366: Tính vế phải rồi gán cho `ket_qua`: `ThongTinTomTatDonHang.model_validate(don_hang, from_attributes=True)`. 
- Dòng 367: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 368: Kết thúc nhánh hiện tại và trả `ket_qua`. 
- Dòng 369: Tính vế phải rồi gán cho `cac_trang_thai`: `('cho_xac_nhan', 'da_xac_nhan', 'dang_xu_ly') if la_nhan_vien else ('cho_xac_nhan',)`. 
  - Điều kiện rút gọn: kiểm `la_nhan_vien`; đúng lấy `('cho_xac_nhan', 'da_xac_nhan', 'dang_xu_ly')`, sai lấy `('cho_xac_nhan',)`.
- Dòng 370: Kiểm điều kiện `trang_thai_cu not in cac_trang_thai`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.

**app/services/don_hang.py, dòng 371–388:**

```python
            raise HTTPException(409, "Không thể tự hủy đơn ở trạng thái này; liên hệ nhân viên nếu đơn chưa in")
        # Không hoàn tồn nếu dữ liệu lịch sử cho thấy đơn đã đi vào sản xuất.
        da_san_xuat = phien_csdl.scalar(select(LichSuTrangThaiDonHang.ma_lich_su).where(
            LichSuTrangThaiDonHang.ma_don_hang == ma_don_hang,
            LichSuTrangThaiDonHang.trang_thai_moi.in_(("dang_in", "dang_giao", "da_giao")),
        ).limit(1))
        if da_san_xuat is not None:
            raise HTTPException(409, "Đơn đã đưa vào sản xuất, không thể hoàn áo trơn")
        cac_dong = phien_csdl.execute(select(
            ChiTietDonHang.ma_bien_the, func.sum(ChiTietDonHang.so_luong)
        ).where(ChiTietDonHang.ma_don_hang == ma_don_hang).group_by(ChiTietDonHang.ma_bien_the)).all()
        hoan_ton_kho(phien_csdl, dict(cac_dong))
        don_hang.ly_do_yeu_cau_huy = None
        don_hang.trang_thai = "da_huy"
        don_hang.ngay_cap_nhat = func.sysdatetime()
        phien_csdl.add(LichSuTrangThaiDonHang(
            ma_don_hang=ma_don_hang, trang_thai_cu=trang_thai_cu, trang_thai_moi="da_huy",
            ghi_chu=ly_do, ma_nguoi_thay_doi=nguoi_dung.ma_nguoi_dung))
```

- Dòng 371: Ném `HTTPException(409, 'Không thể tự hủy đơn ở trạng thái này; liên hệ nhân viên nếu đơn chưa in')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 373: Tính vế phải rồi gán cho `da_san_xuat`: `phien_csdl.scalar(select(LichSuTrangThaiDonHang.ma_lich_su).where(LichSuTrangThaiDonHang.ma_don_hang == ma_don_hang, LichSuTrangThaiDonHang.trang_thai_moi.in_(('dang_in', 'dang_giao', 'da_giao'))).limit(1))`. 
  - `select(LichSuTrangThaiDonHang.ma_lich_su).where(LichSuTrangThaiDonHang.ma_don_hang == ma_don_hang, LichSuTrangThaiDonHang.trang_thai_moi.in_(('dang_in', 'dang_giao', 'da_giao'))).limit`: Giới hạn số hàng; trên SQL Server được SQLAlchemy biên dịch theo dialect phù hợp.
  - `select(LichSuTrangThaiDonHang.ma_lich_su).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
  - `LichSuTrangThaiDonHang.trang_thai_moi.in_`: SQL IN kiểm một giá trị thuộc tập; không phải vòng for.
- Dòng 377: Kiểm điều kiện `da_san_xuat is not None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 378: Ném `HTTPException(409, 'Đơn đã đưa vào sản xuất, không thể hoàn áo trơn')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 379: Tính vế phải rồi gán cho `cac_dong`: `phien_csdl.execute(select(ChiTietDonHang.ma_bien_the, func.sum(ChiTietDonHang.so_luong)).where(ChiTietDonHang.ma_don_hang == ma_don_hang).group_by(ChiTietDonHang.ma_bien_the)).all()`. 
  - `phien_csdl.execute(select(ChiTietDonHang.ma_bien_the, func.sum(ChiTietDonHang.so_luong)).where(ChiTietDonHang.ma_don_hang == ma_don_hang).group_by(ChiTietDonHang.ma_bien_the)).all`: Thu hết các phần tử kết quả. Danh sách rỗng hợp lệ; không đồng nghĩa404 nếu code không chủ động báo.
  - `select(ChiTietDonHang.ma_bien_the, func.sum(ChiTietDonHang.so_luong)).where(ChiTietDonHang.ma_don_hang == ma_don_hang).group_by`: Gom các hàng SQL theo khóa nhóm để count/sum có ý nghĩa từng nhóm.
  - `select(ChiTietDonHang.ma_bien_the, func.sum(ChiTietDonHang.so_luong)).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
  - `func.sum`: Cộng các giá trị; Python sum và func.sum SQL khác nơi thực hiện. Đọc đúng đối tượng gọi.
- Dòng 382: Thực hiện `hoan_ton_kho(phien_csdl, dict(cac_dong))`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 383: Tính vế phải rồi gán cho `don_hang.ly_do_yeu_cau_huy`: `None`. 
- Dòng 384: Tính vế phải rồi gán cho `don_hang.trang_thai`: `'da_huy'`. 
- Dòng 385: Tính vế phải rồi gán cho `don_hang.ngay_cap_nhat`: `func.sysdatetime()`. 
- Dòng 386: Thực hiện `phien_csdl.add(LichSuTrangThaiDonHang(ma_don_hang=ma_don_hang, trang_thai_cu=trang_thai_cu, trang_thai_moi='da_huy', ghi_chu=ly_do, ma_nguoi_thay_doi=nguoi_dung.ma_nguoi_dung))`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.

**app/services/don_hang.py, dòng 389–397:**

```python
        ket_qua = ThongTinTomTatDonHang.model_validate(don_hang, from_attributes=True)
        phien_csdl.commit()
        return ket_qua
    except HTTPException:
        phien_csdl.rollback()
        raise
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(503, "Không thể hủy đơn hàng") from loi
```

- Dòng 389: Tính vế phải rồi gán cho `ket_qua`: `ThongTinTomTatDonHang.model_validate(don_hang, from_attributes=True)`. 
- Dòng 390: Thực hiện `phien_csdl.commit()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 391: Kết thúc nhánh hiện tại và trả `ket_qua`. 
- Dòng 392: Bắt `HTTPException`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 393: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 394: Ném `lại ngoại lệ đang xử lý`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 395: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 396: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 397: Ném `HTTPException(503, 'Không thể hủy đơn hàng')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 358 `not la_nhan_vien`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Bỏ hoặc đảo điều kiện làm phần xử lý chỉ dành cho trường hợp đó chạy sai/không chạy.
- Hỏi: Hàm có tự commit không?
  - Đáp: Có lệnh commit tại thân; phải chỉ đúng nhánh và đối chiếu rollback trong phần lỗi. Commit thành công trước lỗi về sau không bị rollback ngược lại.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 368 trả `ket_qua`; dòng 391 trả `ket_qua`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [hoan_ton_kho](20_SERVICES_TON_KHO.md), [LichSuTrangThaiDonHang](30_MODELS_DON_HANG.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 398–399: chỉ là khoảng trống phân tách trình bày.

### Hàm `xu_ly_yeu_cau_huy` — dòng 400–432

**Nhiệm vụ theo source:** Lưu yêu cầu hoặc từ chối, không đổi trạng thái hay tồn kho.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- **Chú thích trả về:** `ThongTinDonHang`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `ma_don_hang` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Khóa số nguyên của đơn trong DB, khác chuỗi ma_don hiển thị. |
| `ly_do` | `str` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu do bên gọi truyền; đối chiếu bảng nơi gọi và biểu thức sử dụng bên dưới. |
| `nguoi_dung` | `NguoiDung` | `Không có — bắt buộc khi gọi trực tiếp` | Đối tượng người dùng do bên gọi đã xác thực/kiểm quyền truyền vào; service không tự thay JWT. |
| `phien_csdl` | `Session` | `Không có — bắt buộc khi gọi trực tiếp` | Session do bên gọi truyền, tiếp tục cùng giao dịch; không tự nhận từ khách. |
| `tu_choi` | `bool` | `False` | Dữ liệu do bên gọi truyền; đối chiếu bảng nơi gọi và biểu thức sử dụng bên dưới. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [LichSuTrangThaiDonHang](30_MODELS_DON_HANG.md) — source dòng 189; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- [app/api/don_hang.py](18_API_DON_HANG.md) — gọi ở dòng 129, 139.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.DonHang`, `dbo.LichSuTrangThaiDonHang`, `dbo.NguoiDung`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** dòng 418 `phien_csdl.add(LichSuTrangThaiDonHang(ma_don_hang=ma_don_hang, trang_thai_cu=don.trang_thai, trang_thai_moi=don.trang_thai, ghi_chu=('Từ chối hủy: ' if tu_choi else 'Yêu cầu hủy: ') + ly_do, ma_nguoi_thay_doi=nguoi_dung.ma_nguoi_dung))`; dòng 422 `phien_csdl.flush()`; dòng 423 `phien_csdl.refresh(don)`; dòng 425 `phien_csdl.commit()`; dòng 428 `phien_csdl.rollback()`; dòng 431 `phien_csdl.rollback()`

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 409 | `404` | `'Không tìm thấy đơn hàng'` |
| 411 | `409` | `'Chỉ yêu cầu hủy đơn đã xác nhận hoặc đang xử lý trước khi in'` |
| 413 | `409` | `'Đơn không có yêu cầu hủy đang chờ'` |
| 415 | `409` | `'Đơn đã có yêu cầu hủy đang chờ'` |
| 432 | `503` | `'Không thể xử lý yêu cầu hủy'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/services/don_hang.py, dòng 400–417:**

```python
def xu_ly_yeu_cau_huy(ma_don_hang: int, ly_do: str, nguoi_dung: NguoiDung,
                       phien_csdl: Session, tu_choi: bool = False) -> ThongTinDonHang:
    """Lưu yêu cầu hoặc từ chối, không đổi trạng thái hay tồn kho."""
    try:
        cau_lenh = select(DonHang).where(DonHang.ma_don_hang == ma_don_hang)
        if not tu_choi:
            cau_lenh = cau_lenh.where(DonHang.ma_nguoi_dung == nguoi_dung.ma_nguoi_dung)
        don = phien_csdl.scalar(cau_lenh.with_hint(DonHang.__table__, "WITH (UPDLOCK, HOLDLOCK)", dialect_name="mssql"))
        if don is None:
            raise HTTPException(404, "Không tìm thấy đơn hàng")
        if don.trang_thai not in ("da_xac_nhan", "dang_xu_ly"):
            raise HTTPException(409, "Chỉ yêu cầu hủy đơn đã xác nhận hoặc đang xử lý trước khi in")
        if tu_choi and don.ly_do_yeu_cau_huy is None:
            raise HTTPException(409, "Đơn không có yêu cầu hủy đang chờ")
        if not tu_choi and don.ly_do_yeu_cau_huy is not None:
            raise HTTPException(409, "Đơn đã có yêu cầu hủy đang chờ")
        don.ly_do_yeu_cau_huy = None if tu_choi else ly_do
        don.ngay_cap_nhat = func.sysdatetime()
```

- Dòng 402: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 403: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 404: Tính vế phải rồi gán cho `cau_lenh`: `select(DonHang).where(DonHang.ma_don_hang == ma_don_hang)`. 
- Dòng 405: Kiểm điều kiện `not tu_choi`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 406: Tính vế phải rồi gán cho `cau_lenh`: `cau_lenh.where(DonHang.ma_nguoi_dung == nguoi_dung.ma_nguoi_dung)`. 
- Dòng 407: Tính vế phải rồi gán cho `don`: `phien_csdl.scalar(cau_lenh.with_hint(DonHang.__table__, 'WITH (UPDLOCK, HOLDLOCK)', dialect_name='mssql'))`. 
- Dòng 408: Kiểm điều kiện `don is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 409: Ném `HTTPException(404, 'Không tìm thấy đơn hàng')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 410: Kiểm điều kiện `don.trang_thai not in ('da_xac_nhan', 'dang_xu_ly')`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 411: Ném `HTTPException(409, 'Chỉ yêu cầu hủy đơn đã xác nhận hoặc đang xử lý trước khi in')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 412: Kiểm điều kiện `tu_choi and don.ly_do_yeu_cau_huy is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 413: Ném `HTTPException(409, 'Đơn không có yêu cầu hủy đang chờ')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 414: Kiểm điều kiện `not tu_choi and don.ly_do_yeu_cau_huy is not None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 415: Ném `HTTPException(409, 'Đơn đã có yêu cầu hủy đang chờ')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 416: Tính vế phải rồi gán cho `don.ly_do_yeu_cau_huy`: `None if tu_choi else ly_do`. 
  - Điều kiện rút gọn: kiểm `tu_choi`; đúng lấy `None`, sai lấy `ly_do`.
- Dòng 417: Tính vế phải rồi gán cho `don.ngay_cap_nhat`: `func.sysdatetime()`. 

**app/services/don_hang.py, dòng 418–432:**

```python
        phien_csdl.add(LichSuTrangThaiDonHang(ma_don_hang=ma_don_hang,
            trang_thai_cu=don.trang_thai, trang_thai_moi=don.trang_thai,
            ghi_chu=("Từ chối hủy: " if tu_choi else "Yêu cầu hủy: ") + ly_do,
            ma_nguoi_thay_doi=nguoi_dung.ma_nguoi_dung))
        phien_csdl.flush()
        phien_csdl.refresh(don)
        ket_qua = ThongTinDonHang.model_validate(don)
        phien_csdl.commit()
        return ket_qua
    except HTTPException:
        phien_csdl.rollback()
        raise
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(503, "Không thể xử lý yêu cầu hủy") from loi
```

- Dòng 418: Thực hiện `phien_csdl.add(LichSuTrangThaiDonHang(ma_don_hang=ma_don_hang, trang_thai_cu=don.trang_thai, trang_thai_moi=don.trang_thai, ghi_chu=('Từ chối hủy: ' if tu_choi else 'Yêu cầu hủy: ') + ly_do, ma_nguoi_thay_doi=nguoi_dung.… (xem đầy đủ trong khối source)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - Điều kiện rút gọn: kiểm `tu_choi`; đúng lấy `'Từ chối hủy: '`, sai lấy `'Yêu cầu hủy: '`.
- Dòng 422: Thực hiện `phien_csdl.flush()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 423: Thực hiện `phien_csdl.refresh(don)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.refresh`: Đọc lại thuộc tính đối tượng từ DB trong phiên hiện tại; thường lấy mã/ngày/default, không phải lệnh lưu.
- Dòng 424: Tính vế phải rồi gán cho `ket_qua`: `ThongTinDonHang.model_validate(don)`. 
- Dòng 425: Thực hiện `phien_csdl.commit()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 426: Kết thúc nhánh hiện tại và trả `ket_qua`. 
- Dòng 427: Bắt `HTTPException`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 428: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 429: Ném `lại ngoại lệ đang xử lý`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 430: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 431: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 432: Ném `HTTPException(503, 'Không thể xử lý yêu cầu hủy')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 405 `not tu_choi`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Bỏ hoặc đảo điều kiện làm phần xử lý chỉ dành cho trường hợp đó chạy sai/không chạy.
- Hỏi: Hàm có tự commit không?
  - Đáp: Có lệnh commit tại thân; phải chỉ đúng nhánh và đối chiếu rollback trong phần lỗi. Commit thành công trước lỗi về sau không bị rollback ngược lại.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 426 trả `ket_qua`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [LichSuTrangThaiDonHang](30_MODELS_DON_HANG.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 433–434: chỉ là khoảng trống phân tách trình bày.

### Hàm `lay_yeu_cau_huy` — dòng 435–439

**Nhiệm vụ theo source:** Hàm phụ thực hiện các bước theo phần thân bên dưới; tên `lay_yeu_cau_huy` không tự tạo endpoint.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- Không ghi annotation trả về; giá trị thực tế được xác định ở từng return/yield, không đồng nghĩa luôn trả None.

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `phien_csdl` | `Session` | `Không có — bắt buộc khi gọi trực tiếp` | Session do bên gọi truyền, tiếp tục cùng giao dịch; không tự nhận từ khách. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- Không xác định lời gọi đích nội bộ khác từ các tên import/tên gọi tường minh; lời gọi thư viện/động được đọc ngay trong khối source.

**Ai gọi/đăng ký tên này?**

- [app/api/don_hang.py](18_API_DON_HANG.md) — gọi ở dòng 49.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.DonHang`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

**app/services/don_hang.py, dòng 435–439:**

```python
def lay_yeu_cau_huy(phien_csdl: Session):
    return list(phien_csdl.scalars(select(DonHang).where(
        DonHang.ly_do_yeu_cau_huy.is_not(None),
        DonHang.trang_thai.in_(("da_xac_nhan", "dang_xu_ly")),
    ).order_by(DonHang.ngay_dat, DonHang.ma_don_hang)).all())
```

- Dòng 436: Kết thúc nhánh hiện tại và trả `list(phien_csdl.scalars(select(DonHang).where(DonHang.ly_do_yeu_cau_huy.is_not(None), DonHang.trang_thai.in_(('da_xac_nhan', 'dang_xu_ly'))).order_by(DonHang.ngay_dat, DonHang.ma_don_hang)).all())`. 
  - `phien_csdl.scalars(select(DonHang).where(DonHang.ly_do_yeu_cau_huy.is_not(None), DonHang.trang_thai.in_(('da_xac_nhan', 'dang_xu_ly'))).order_by(DonHang.ngay_dat, DonHang.ma_don_hang)).all`: Thu hết các phần tử kết quả. Danh sách rỗng hợp lệ; không đồng nghĩa404 nếu code không chủ động báo.
  - `select(DonHang).where(DonHang.ly_do_yeu_cau_huy.is_not(None), DonHang.trang_thai.in_(('da_xac_nhan', 'dang_xu_ly'))).order_by`: Sắp xếp ổn định theo cột, asc tăng/desc giảm; đặc biệt quan trọng khi chọn giỏ mới nhất hoặc thứ tự khóa.
  - `DonHang.ly_do_yeu_cau_huy.is_not`: Biểu diễn SQL IS NOT NULL khi đối số None.
  - `DonHang.trang_thai.in_`: SQL IN kiểm một giá trị thuộc tập; không phải vòng for.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 436 trả `list(phien_csdl.scalars(select(DonHang).where(DonHang.ly_do_yeu_cau_huy.is_not(None), DonHang.trang_… (xem đầy đủ trong khối source)`
## Sơ đồ lần theo source

```mermaid
flowchart TD
    A[dat_hang_tu_gio] --> B[Khóa khách và đọc giỏ]
    B --> C[Gom lượng rồi khóa thiết kế và biến thể]
    C --> D[Tính giá và kiểm dữ liệu]
    D --> E[Bảo toàn dữ liệu sản xuất]
    E --> F[Tạo đơn và các dòng liên quan]
    F --> G[Trừ tồn và xóa các dòng giỏ trong cùng Session]
    G --> H[flush rồi commit]
    B -. Lỗi .-> X[rollback]
    D -. Lỗi .-> X
    E -. Lỗi .-> X
    F -. Lỗi .-> X
    G -. Lỗi .-> X
    H -. Lỗi .-> X
    H --> I[Trả thông tin đơn]
    J[huy_don_hang] --> K[Khóa đơn và kiểm điều kiện hủy]
    K --> L{Đã hủy?}
    L -- Có --> M[Không hoàn tồn lần hai]
    L -- Chưa --> N[Hoàn tồn và ghi lịch sử rồi commit]
```

Sơ đồ chỉ minh họa đường liên kết; thứ tự kiểm tra/nhánh lỗi cụ thể phải đọc theo khối source. Không giả định mọi dependency chạy sau kiểm body hoặc mọi hàm đều truy cập database.

## Ví dụ đọc luồng, không thực thi

**Đầu vào/tình huống:** Giả định đơn đang dang_xu_ly nhưng yêu cầu chuyển thẳng da_giao.

**Kết quả theo nhánh source:** TRANG_THAI_TIEP_THEO không khớp nên409. Nếu đã da_huy và gọi hủy lại, trả kết quả hiện có, không hoàn tồn lần nữa.

**Điểm cần giải thích:** Mới lưu yêu cầu hủy không hoàn tồn; cần đúng luồng hủy thành công.

Các mã/giá/lượng ví dụ chỉ minh họa khi có ghi giả định, không phải dữ liệu thật vừa đọc. Không có request được gửi trong lượt viết bài.

## Năm câu vấn đáp cuối file

1. Chỉ vào `_kiem_tra_thiet_ke_dat_hang`: nhiệm vụ và nơi được gọi/import là gì? Nếu file không có hàm, vì sao cần nhận diện đúng điều đó?
2. Chọn một tham số/trường/biến trong đoạn source trên: dữ liệu đến từ đâu, kiểu gì, mặc định hay bắt buộc?
3. Chỉ một điều kiện/validator/constraint trong file: nó chặn điều gì, bỏ đi ảnh hưởng cụ thể thế nào? Nếu file không có, trách nhiệm đó nằm ở file nào liên quan?
4. File này có trực tiếp truy vấn/commit DB hoặc ghi file không? Chỉ đúng dòng; phân biệt khai báo Model/Schema và tác động thực tế.
5. Lần theo một lời gọi sang bài đích: đầu ra được bên gọi sử dụng ra sao, lỗi lan về đâu? Với gói trống, giải thích vì sao không có response nghiệp vụ.

## Tự kiểm trước khi bảo vệ

Đọc lại bảng tham số/thuộc tính và hỏi đáp ngay sau từng hàm/lớp. Không học thuộc tên rồi bỏ qua nhánh; cần chỉ được dòng điều kiện, return và nơi chốt giao dịch cụ thể.

Tài liệu phân tích tĩnh từ source; không xác nhận đã chạy API, xử lý ảnh, kiểm DB hoặc tình huống đồng thời. Không đọc .env hoặc đưa token/hash người thật vào bài. Chưa có bằng chứng runtime không được nói là đã kiểm thử thành công.
