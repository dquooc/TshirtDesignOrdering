# 16 — Đọc trực tiếp app/services/gio_hang.py

Ngày đối chiếu: **09/12/2026** — Asia/Saigon. Source [app/services/gio_hang.py](../../app/services/gio_hang.py), **341 dòng**. [Lộ trình](00_LO_TRINH.md).

## Nhiệm vụ và điều cần hiểu

Từng bước thêm/sửa/xóa/đọc giỏ và transaction.

- GET chọn giỏ hoạt động mới nhất; chưa có trả giỏ rỗng, không tự tạo giỏ. Giá được tính lại; giữ don_gia_luc_them và gia_da_thay_doi để cảnh báo.
- Các thao tác ghi khóa khách trước; cùng biến thể khác thiết kế vẫn phải cộng tổng lượng để so tồn. Cùng MaBienThe và cùng MaBanThietKe thì cộng vào dòng cũ; khác thiết kế là dòng khác.
- Lưu giỏ chỉ kiểm tồn; không gọi cap_nhat_ton_kho. POST/PATCH lấy giá/chủ sở hữu thật. Xóa dòng/toàn bộ không hoàn tồn vì chưa trừ.

Code trích nguyên văn theo từng khoảng dòng, tối đa 18 dòng mỗi khối. Một khối có thể là đoạn giữa hàm/câu lệnh nhiều dòng, không phải chương trình độc lập để copy chạy. Các đoạn lặp dùng cùng mục cú pháp; không bỏ qua nhánh có nghiệp vụ riêng. Số dòng là mốc source lúc xuất.

## Import và liên kết file

| Dòng | Import | Vai trò | Liên kết bài đích |
| --- | --- | --- | --- |
| 3 | `from decimal import Decimal` | Import `Decimal`. Decimal: số thập phân để tính tiền; ROUND_HALF_UP làm tròn phần tiền giảm theo nửa lên. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 5 | `from fastapi import HTTPException, status` | Import `HTTPException, status`. FastAPI: nhận HTTP, khai báo tham số, dependency, quyền và phản hồi; từng tên được giải thích bên dưới khi xuất hiện. HTTPException: Dừng luồng bằng lỗi HTTP với status_code/detail; không tự rollback. status: Các hằng số mã HTTP, như HTTP_409_CONFLICT =409. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 6 | `from sqlalchemy import func, select` | Import `func, select`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. func: Biểu diễn hàm SQL như count/sum/sysdatetime, thực thi tại SQL Server. select: Tạo truy vấn đọc; where/join/order_by bổ sung điều kiện. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 7 | `from sqlalchemy.exc import SQLAlchemyError` | Import `SQLAlchemyError`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. SQLAlchemyError: Lớp lỗi chung của SQLAlchemy; xử lý503 theo code, không phải mọi lỗi Python. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 8 | `from sqlalchemy.orm import Session` | Import `Session`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. Session: Phiên SQLAlchemy được truyền xuyên luồng; đóng sau request, không mở phiên khác cho từng bước. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 10 | `from app.models import BanThietKe, BienTheSanPham, ChiTietGioHang, GioHang, NguoiDung, SanPham` | Lấy `BanThietKe, BienTheSanPham, ChiTietGioHang, GioHang, NguoiDung, SanPham` từ module dự án `app.models`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [BanThietKe](35_MODELS_THIET_KE.md), [BienTheSanPham](34_MODELS_SAN_PHAM.md), [ChiTietGioHang](31_MODELS_GIO_HANG.md), [GioHang](31_MODELS_GIO_HANG.md), [NguoiDung](33_MODELS_NGUOI_DUNG.md), [SanPham](34_MODELS_SAN_PHAM.md) |
| 11 | `from app.schemas.bien_the_san_pham import ThongTinBienTheSanPham` | Lấy `ThongTinBienTheSanPham` từ module dự án `app.schemas.bien_the_san_pham`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [ThongTinBienTheSanPham](37_SCHEMAS_BIEN_THE_SAN_PHAM.md) |
| 12 | `from app.schemas.gio_hang import CapNhatChiTietGioHang, ThemChiTietGioHang, ThongTinChiTietGioHang, ThongTinDongGioHang, ThongTinGioHang, ThongTinGioHangDayDu` | Lấy `CapNhatChiTietGioHang, ThemChiTietGioHang, ThongTinChiTietGioHang, ThongTinDongGioHang, ThongTinGioHang, ThongTinGioHangDayDu` từ module dự án `app.schemas.gio_hang`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [CapNhatChiTietGioHang](39_SCHEMAS_GIO_HANG.md), [ThemChiTietGioHang](39_SCHEMAS_GIO_HANG.md), [ThongTinChiTietGioHang](39_SCHEMAS_GIO_HANG.md), [ThongTinDongGioHang](39_SCHEMAS_GIO_HANG.md), [ThongTinGioHang](39_SCHEMAS_GIO_HANG.md), [ThongTinGioHangDayDu](39_SCHEMAS_GIO_HANG.md) |
| 20 | `from app.schemas.thiet_ke import ThongTinBanThietKe` | Lấy `ThongTinBanThietKe` từ module dự án `app.schemas.thiet_ke`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [ThongTinBanThietKe](47_SCHEMAS_THIET_KE.md) |
| 21 | `from app.services.tinh_gia import tinh_don_gia` | Lấy `tinh_don_gia` từ module dự án `app.services.tinh_gia`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [tinh_don_gia](17_SERVICES_TINH_GIA.md) |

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

**app/services/gio_hang.py, dòng 1–1:**

```python
"""Nghiệp vụ giỏ hàng, dùng Session được truyền từ API."""
```

- Dòng 1: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.

Dòng 2–2: chỉ là khoảng trống phân tách trình bày.

**app/services/gio_hang.py, dòng 3–3:**

```python
from decimal import Decimal
```

- Dòng 3: Import `Decimal`. Decimal: số thập phân để tính tiền; ROUND_HALF_UP làm tròn phần tiền giảm theo nửa lên.

Dòng 4–4: chỉ là khoảng trống phân tách trình bày.

**app/services/gio_hang.py, dòng 5–5:**

```python
from fastapi import HTTPException, status
```

- Dòng 5: Import `HTTPException, status`. FastAPI: nhận HTTP, khai báo tham số, dependency, quyền và phản hồi; từng tên được giải thích bên dưới khi xuất hiện. HTTPException: Dừng luồng bằng lỗi HTTP với status_code/detail; không tự rollback. status: Các hằng số mã HTTP, như HTTP_409_CONFLICT =409.

**app/services/gio_hang.py, dòng 6–6:**

```python
from sqlalchemy import func, select
```

- Dòng 6: Import `func, select`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. func: Biểu diễn hàm SQL như count/sum/sysdatetime, thực thi tại SQL Server. select: Tạo truy vấn đọc; where/join/order_by bổ sung điều kiện.

**app/services/gio_hang.py, dòng 7–7:**

```python
from sqlalchemy.exc import SQLAlchemyError
```

- Dòng 7: Import `SQLAlchemyError`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. SQLAlchemyError: Lớp lỗi chung của SQLAlchemy; xử lý503 theo code, không phải mọi lỗi Python.

**app/services/gio_hang.py, dòng 8–8:**

```python
from sqlalchemy.orm import Session
```

- Dòng 8: Import `Session`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. Session: Phiên SQLAlchemy được truyền xuyên luồng; đóng sau request, không mở phiên khác cho từng bước.

Dòng 9–9: chỉ là khoảng trống phân tách trình bày.

**app/services/gio_hang.py, dòng 10–10:**

```python
from app.models import BanThietKe, BienTheSanPham, ChiTietGioHang, GioHang, NguoiDung, SanPham
```

- Dòng 10: Lấy `BanThietKe, BienTheSanPham, ChiTietGioHang, GioHang, NguoiDung, SanPham` từ module dự án `app.models`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/services/gio_hang.py, dòng 11–11:**

```python
from app.schemas.bien_the_san_pham import ThongTinBienTheSanPham
```

- Dòng 11: Lấy `ThongTinBienTheSanPham` từ module dự án `app.schemas.bien_the_san_pham`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/services/gio_hang.py, dòng 12–19:**

```python
from app.schemas.gio_hang import (
    CapNhatChiTietGioHang,
    ThemChiTietGioHang,
    ThongTinChiTietGioHang,
    ThongTinDongGioHang,
    ThongTinGioHang,
    ThongTinGioHangDayDu,
)
```

- Dòng 12: Lấy `CapNhatChiTietGioHang, ThemChiTietGioHang, ThongTinChiTietGioHang, ThongTinDongGioHang, ThongTinGioHang, ThongTinGioHangDayDu` từ module dự án `app.schemas.gio_hang`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/services/gio_hang.py, dòng 20–20:**

```python
from app.schemas.thiet_ke import ThongTinBanThietKe
```

- Dòng 20: Lấy `ThongTinBanThietKe` từ module dự án `app.schemas.thiet_ke`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/services/gio_hang.py, dòng 21–21:**

```python
from app.services.tinh_gia import tinh_don_gia
```

- Dòng 21: Lấy `tinh_don_gia` từ module dự án `app.services.tinh_gia`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

Dòng 22–23: chỉ là khoảng trống phân tách trình bày.

### Hàm `lay_gio_hang` — dòng 24–97

**Nhiệm vụ theo source:** Doc gio dang hoat dong moi nhat cua khach hang, khong tao gio moi.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- **Chú thích trả về:** `ThongTinGioHangDayDu`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `khach_hang` | `NguoiDung` | `Không có — bắt buộc khi gọi trực tiếp` | Đối tượng người dùng do bên gọi đã xác thực/kiểm quyền truyền vào; service không tự thay JWT. |
| `phien_csdl` | `Session` | `Không có — bắt buộc khi gọi trực tiếp` | Session do bên gọi truyền, tiếp tục cùng giao dịch; không tự nhận từ khách. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [ThongTinGioHangDayDu](39_SCHEMAS_GIO_HANG.md) — source dòng 67; xem thân hàm đó để theo tiếp tác động.
- [tinh_don_gia](17_SERVICES_TINH_GIA.md) — source dòng 21; xem thân hàm đó để theo tiếp tác động.
- [ThongTinDongGioHang](39_SCHEMAS_GIO_HANG.md) — source dòng 56; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- [app/api/gio_hang.py](15_API_GIO_HANG.md) — gọi ở dòng 27.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.BanThietKe`, `dbo.BienTheSanPham`, `dbo.ChiTietGioHang`, `dbo.GioHang`, `dbo.NguoiDung`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 94 | `503 (status.HTTP_503_SERVICE_UNAVAILABLE)` | `'Không thể đọc giỏ hàng'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/services/gio_hang.py, dòng 24–41:**

```python
def lay_gio_hang(
    khach_hang: NguoiDung,
    phien_csdl: Session,
) -> ThongTinGioHangDayDu:
    """Doc gio dang hoat dong moi nhat cua khach hang, khong tao gio moi."""
    try:
        gio_hang = phien_csdl.scalar(
            select(GioHang)
            .where(
                GioHang.ma_nguoi_dung == khach_hang.ma_nguoi_dung,
                GioHang.trang_thai == 1,
            )
            .order_by(GioHang.ma_gio_hang.desc())
            .limit(1)
        )
        if gio_hang is None:
            return ThongTinGioHangDayDu(gio_hang=None, chi_tiet=[])

```

- Dòng 28: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 29: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 30: Tính vế phải rồi gán cho `gio_hang`: `phien_csdl.scalar(select(GioHang).where(GioHang.ma_nguoi_dung == khach_hang.ma_nguoi_dung, GioHang.trang_thai == 1).order_by(GioHang.ma_gio_hang.desc()).limit(1))`. 
  - `phien_csdl.scalar`: Với Session.scalar: thực hiện câu và lấy giá trị đầu của hàng đầu hoặc None. Khi func.scalar_subquery/biểu thức khác thì đọc đúng ngữ cảnh, không tự coi là chạy Session.
  - `select(GioHang).where(GioHang.ma_nguoi_dung == khach_hang.ma_nguoi_dung, GioHang.trang_thai == 1).order_by(GioHang.ma_gio_hang.desc()).limit`: Giới hạn số hàng; trên SQL Server được SQLAlchemy biên dịch theo dialect phù hợp.
  - `select(GioHang).where(GioHang.ma_nguoi_dung == khach_hang.ma_nguoi_dung, GioHang.trang_thai == 1).order_by`: Sắp xếp ổn định theo cột, asc tăng/desc giảm; đặc biệt quan trọng khi chọn giỏ mới nhất hoặc thứ tự khóa.
  - `select(GioHang).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
- Dòng 39: Kiểm điều kiện `gio_hang is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 40: Kết thúc nhánh hiện tại và trả `ThongTinGioHangDayDu(gio_hang=None, chi_tiet=[])`. 

**app/services/gio_hang.py, dòng 42–59:**

```python
        cau_lenh = (
            select(ChiTietGioHang, BienTheSanPham, BanThietKe)
            .join(ChiTietGioHang.bien_the_san_pham)
            .outerjoin(
                BanThietKe,
                (ChiTietGioHang.ma_ban_thiet_ke == BanThietKe.ma_ban_thiet_ke)
                & (BanThietKe.ma_nguoi_dung == khach_hang.ma_nguoi_dung),
            )
            .where(ChiTietGioHang.ma_gio_hang == gio_hang.ma_gio_hang)
            .order_by(ChiTietGioHang.ma_chi_tiet_gio_hang.asc())
        )
        cac_dong = []
        tong_so_luong = 0
        tien_hang = Decimal("0.00")
        for chi_tiet, bien_the, ban_thiet_ke in phien_csdl.execute(cau_lenh):
            du_lieu_dong = ThongTinChiTietGioHang.model_validate(chi_tiet).model_dump()
            # Báo giá hiện tại giống checkout, giữ giá đã lưu để thông báo thay đổi.
            bao_gia = tinh_don_gia(
```

- Dòng 42: Tính vế phải rồi gán cho `cau_lenh`: `select(ChiTietGioHang, BienTheSanPham, BanThietKe).join(ChiTietGioHang.bien_the_san_pham).outerjoin(BanThietKe, (ChiTietGioHang.ma_ban_thiet_ke == BanThietKe.ma_ban_thiet_ke) & (BanThietKe.ma_nguoi_dung == khach_hang.ma_… (xem đầy đủ trong khối source)`. 
  - `select(ChiTietGioHang, BienTheSanPham, BanThietKe).join(ChiTietGioHang.bien_the_san_pham).outerjoin(BanThietKe, (ChiTietGioHang.ma_ban_thiet_ke == BanThietKe.ma_ban_thiet_ke) & (BanThietKe.ma_nguoi_dung == khach_hang.ma_nguoi_dung)).where(ChiTietGioHang.ma_gio_hang == gio_hang.ma_gio_hang).order_by`: Sắp xếp ổn định theo cột, asc tăng/desc giảm; đặc biệt quan trọng khi chọn giỏ mới nhất hoặc thứ tự khóa.
  - `select(ChiTietGioHang, BienTheSanPham, BanThietKe).join(ChiTietGioHang.bien_the_san_pham).outerjoin(BanThietKe, (ChiTietGioHang.ma_ban_thiet_ke == BanThietKe.ma_ban_thiet_ke) & (BanThietKe.ma_nguoi_dung == khach_hang.ma_nguoi_dung)).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
  - `select(ChiTietGioHang, BienTheSanPham, BanThietKe).join(ChiTietGioHang.bien_the_san_pham).outerjoin`: Nối trái để giữ hàng chính khi thiếu liên kết; code phải xử lý giá trị None phía được nối.
  - `select(ChiTietGioHang, BienTheSanPham, BanThietKe).join`: Nối bảng bằng quan hệ/điều kiện để chỉ lấy các bản ghi khớp liên kết.
- Dòng 53: Tính vế phải rồi gán cho `cac_dong`: `[]`. Tạo cấu trúc dữ liệu trong bộ nhớ; chưa ghi DB. 
- Dòng 54: Tính vế phải rồi gán cho `tong_so_luong`: `0`. 
- Dòng 55: Tính vế phải rồi gán cho `tien_hang`: `Decimal('0.00')`. 
- Dòng 56: Duyệt `phien_csdl.execute(cau_lenh)`; mỗi lượt gán cho `(chi_tiet, bien_the, ban_thiet_ke)`, rồi chạy thân. Tách nhiều biến từ tuple/cặp không phải nhiều request; break/continue/return trong thân quyết định khi nào dừng.
- Dòng 57: Tính vế phải rồi gán cho `du_lieu_dong`: `ThongTinChiTietGioHang.model_validate(chi_tiet).model_dump()`. 
  - `ThongTinChiTietGioHang.model_validate(chi_tiet).model_dump`: Chuyển Pydantic sang dict. exclude_unset=True giữ riêng trường thật sự đã gửi, không đồng nhất bỏ trường với gửi null.
  - `ThongTinChiTietGioHang.model_validate`: Kiểm/tạo đối tượng Pydantic từ dữ liệu hoặc thuộc tính ORM khi from_attributes được bật; không tự ghi DB.
- Dòng 59: Tính vế phải rồi gán cho `bao_gia`: `tinh_don_gia(phien_csdl, bien_the, khach_hang.ma_nguoi_dung, chi_tiet.ma_ban_thiet_ke)`. 

**app/services/gio_hang.py, dòng 60–77:**

```python
                phien_csdl, bien_the, khach_hang.ma_nguoi_dung, chi_tiet.ma_ban_thiet_ke
            )
            don_gia = bao_gia.don_gia
            thanh_tien = don_gia * chi_tiet.so_luong
            du_lieu_dong["don_gia"] = don_gia
            tong_so_luong += chi_tiet.so_luong
            tien_hang += thanh_tien
            # Chi an tham chieu sai chu so huu trong response, khong sua database.
            du_lieu_dong["ma_ban_thiet_ke"] = (
                ban_thiet_ke.ma_ban_thiet_ke if ban_thiet_ke is not None else None
            )
            cac_dong.append(
                ThongTinDongGioHang(
                    **du_lieu_dong,
                    don_gia_luc_them=chi_tiet.don_gia,
                    gia_da_thay_doi=don_gia != chi_tiet.don_gia,
                    thanh_tien=thanh_tien,
                    gia_ao=bao_gia.gia_ao,
```

- Dòng 62: Tính vế phải rồi gán cho `don_gia`: `bao_gia.don_gia`. 
- Dòng 63: Tính vế phải rồi gán cho `thanh_tien`: `don_gia * chi_tiet.so_luong`. 
- Dòng 64: Tính vế phải rồi gán cho `du_lieu_dong['don_gia']`: `don_gia`. 
- Dòng 65: Cập nhật tích lũy `tong_so_luong` bằng phép `tong_so_luong += chi_tiet.so_luong`. Nếu là thuộc tính ORM, thay đổi còn trong Session tới khi bên quản lý giao dịch flush/commit; không tự ghi bền ở phép gán.
- Dòng 66: Cập nhật tích lũy `tien_hang` bằng phép `tien_hang += thanh_tien`. Nếu là thuộc tính ORM, thay đổi còn trong Session tới khi bên quản lý giao dịch flush/commit; không tự ghi bền ở phép gán.
- Dòng 68: Tính vế phải rồi gán cho `du_lieu_dong['ma_ban_thiet_ke']`: `ban_thiet_ke.ma_ban_thiet_ke if ban_thiet_ke is not None else None`. 
  - Điều kiện rút gọn: kiểm `ban_thiet_ke is not None`; đúng lấy `ban_thiet_ke.ma_ban_thiet_ke`, sai lấy `None`.
- Dòng 71: Thực hiện `cac_dong.append(ThongTinDongGioHang(**du_lieu_dong, don_gia_luc_them=chi_tiet.don_gia, gia_da_thay_doi=don_gia != chi_tiet.don_gia, thanh_tien=thanh_tien, gia_ao=bao_gia.gia_ao, phi_in=bao_gia.phi_in, cac_vung_in=bao_gia… (xem đầy đủ trong khối source)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - Điều kiện rút gọn: kiểm `ban_thiet_ke is not None`; đúng lấy `ThongTinBanThietKe.model_validate(ban_thiet_ke)`, sai lấy `None`.
  - `cac_dong.append`: Thêm một phần tử vào danh sách; không phải INSERT vào DB nếu đó chỉ là list thường.
  - `ThongTinBienTheSanPham.model_validate`: Kiểm/tạo đối tượng Pydantic từ dữ liệu hoặc thuộc tính ORM khi from_attributes được bật; không tự ghi DB.
  - `ThongTinBanThietKe.model_validate`: Kiểm/tạo đối tượng Pydantic từ dữ liệu hoặc thuộc tính ORM khi from_attributes được bật; không tự ghi DB.

**app/services/gio_hang.py, dòng 78–95:**

```python
                    phi_in=bao_gia.phi_in,
                    cac_vung_in=bao_gia.cac_vung_in,
                    bien_the=ThongTinBienTheSanPham.model_validate(bien_the),
                    ban_thiet_ke=(
                        ThongTinBanThietKe.model_validate(ban_thiet_ke)
                        if ban_thiet_ke is not None else None
                    ),
                )
            )
        return ThongTinGioHangDayDu(
            gio_hang=ThongTinGioHang.model_validate(gio_hang),
            chi_tiet=cac_dong,
            tong_so_luong=tong_so_luong,
            tien_hang=tien_hang,
        )
    except SQLAlchemyError as loi:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
```

- Dòng 87: Kết thúc nhánh hiện tại và trả `ThongTinGioHangDayDu(gio_hang=ThongTinGioHang.model_validate(gio_hang), chi_tiet=cac_dong, tong_so_luong=tong_so_luong, tien_hang=tien_hang)`. 
  - `ThongTinGioHang.model_validate`: Kiểm/tạo đối tượng Pydantic từ dữ liệu hoặc thuộc tính ORM khi from_attributes được bật; không tự ghi DB.
- Dòng 93: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 94: Ném `HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail='Không thể đọc giỏ hàng')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.

**app/services/gio_hang.py, dòng 96–97:**

```python
            detail="Không thể đọc giỏ hàng",
        ) from loi
```



**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 39 `gio_hang is None`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 40 trả `ThongTinGioHangDayDu(gio_hang=None, chi_tiet=[])`; dòng 87 trả `ThongTinGioHangDayDu(gio_hang=ThongTinGioHang.model_validate(gio_hang), chi_tiet=cac_dong, tong_so_l… (xem đầy đủ trong khối source)`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [ThongTinGioHangDayDu](39_SCHEMAS_GIO_HANG.md), [tinh_don_gia](17_SERVICES_TINH_GIA.md), [ThongTinDongGioHang](39_SCHEMAS_GIO_HANG.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 98–99: chỉ là khoảng trống phân tách trình bày.

### Hàm `xoa_toan_bo_gio_hang` — dòng 100–137

**Nhiệm vụ theo source:** Xoa cac dong trong gio dang hoat dong, giu nguyen gio cha.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- **Chú thích trả về:** `None`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `khach_hang` | `NguoiDung` | `Không có — bắt buộc khi gọi trực tiếp` | Đối tượng người dùng do bên gọi đã xác thực/kiểm quyền truyền vào; service không tự thay JWT. |
| `phien_csdl` | `Session` | `Không có — bắt buộc khi gọi trực tiếp` | Session do bên gọi truyền, tiếp tục cùng giao dịch; không tự nhận từ khách. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- Không xác định lời gọi đích nội bộ khác từ các tên import/tên gọi tường minh; lời gọi thư viện/động được đọc ngay trong khối source.

**Ai gọi/đăng ký tên này?**

- [app/api/gio_hang.py](15_API_GIO_HANG.md) — gọi ở dòng 36.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.ChiTietGioHang`, `dbo.GioHang`, `dbo.NguoiDung`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** dòng 129 `phien_csdl.delete(chi_tiet)`; dòng 131 `phien_csdl.commit()`; dòng 133 `phien_csdl.rollback()`

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 134 | `503 (status.HTTP_503_SERVICE_UNAVAILABLE)` | `'Không thể xóa toàn bộ sản phẩm trong giỏ hàng'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/services/gio_hang.py, dòng 100–117:**

```python
def xoa_toan_bo_gio_hang(
    khach_hang: NguoiDung,
    phien_csdl: Session,
) -> None:
    """Xoa cac dong trong gio dang hoat dong, giu nguyen gio cha."""
    try:
        # Lay cung khoa khach hang nhu POST/PATCH/DELETE truoc khi doc gio.
        phien_csdl.scalar(
            select(NguoiDung.ma_nguoi_dung)
            .where(NguoiDung.ma_nguoi_dung == khach_hang.ma_nguoi_dung)
            .with_hint(NguoiDung.__table__, "WITH (UPDLOCK, HOLDLOCK)", dialect_name="mssql")
        )
        # Chon gio dang hoat dong giong API GET va POST.
        gio_hang = phien_csdl.scalar(
            select(GioHang)
            .where(
                GioHang.ma_nguoi_dung == khach_hang.ma_nguoi_dung,
                GioHang.trang_thai == 1,
```

- Dòng 104: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 105: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 107: Thực hiện `phien_csdl.scalar(select(NguoiDung.ma_nguoi_dung).where(NguoiDung.ma_nguoi_dung == khach_hang.ma_nguoi_dung).with_hint(NguoiDung.__table__, 'WITH (UPDLOCK, HOLDLOCK)', dialect_name='mssql'))`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `select(NguoiDung.ma_nguoi_dung).where(NguoiDung.ma_nguoi_dung == khach_hang.ma_nguoi_dung).with_hint`: Gắn gợi ý SQL Server: HOLDLOCK giữ khóa đọc theo phạm vi giao dịch; UPDLOCK khóa cập nhật; ROWLOCK yêu cầu ưu tiên khóa dòng, vẫn có thể nâng cấp khóa.
  - `select(NguoiDung.ma_nguoi_dung).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
- Dòng 113: Tính vế phải rồi gán cho `gio_hang`: `phien_csdl.scalar(select(GioHang).where(GioHang.ma_nguoi_dung == khach_hang.ma_nguoi_dung, GioHang.trang_thai == 1).order_by(GioHang.ma_gio_hang.desc()).limit(1))`. 

**app/services/gio_hang.py, dòng 118–135:**

```python
            )
            .order_by(GioHang.ma_gio_hang.desc())
            .limit(1)
        )
        if gio_hang is not None:
            cac_chi_tiet = phien_csdl.scalars(
                select(ChiTietGioHang)
                .where(ChiTietGioHang.ma_gio_hang == gio_hang.ma_gio_hang)
                .order_by(ChiTietGioHang.ma_chi_tiet_gio_hang.asc())
            ).all()
            for chi_tiet in cac_chi_tiet:
                phien_csdl.delete(chi_tiet)

        phien_csdl.commit()
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
```

- Dòng 122: Kiểm điều kiện `gio_hang is not None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 123: Tính vế phải rồi gán cho `cac_chi_tiet`: `phien_csdl.scalars(select(ChiTietGioHang).where(ChiTietGioHang.ma_gio_hang == gio_hang.ma_gio_hang).order_by(ChiTietGioHang.ma_chi_tiet_gio_hang.asc())).all()`. 
  - `phien_csdl.scalars(select(ChiTietGioHang).where(ChiTietGioHang.ma_gio_hang == gio_hang.ma_gio_hang).order_by(ChiTietGioHang.ma_chi_tiet_gio_hang.asc())).all`: Thu hết các phần tử kết quả. Danh sách rỗng hợp lệ; không đồng nghĩa404 nếu code không chủ động báo.
  - `phien_csdl.scalars`: Lấy chuỗi phần tử cột/đối tượng đầu thay vì tuple hàng; Session.scalars thực hiện câu SQL, Result.scalars chuyển cách đọc kết quả.
  - `select(ChiTietGioHang).where(ChiTietGioHang.ma_gio_hang == gio_hang.ma_gio_hang).order_by`: Sắp xếp ổn định theo cột, asc tăng/desc giảm; đặc biệt quan trọng khi chọn giỏ mới nhất hoặc thứ tự khóa.
  - `select(ChiTietGioHang).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
- Dòng 128: Duyệt `cac_chi_tiet`; mỗi lượt gán cho `chi_tiet`, rồi chạy thân. Tách nhiều biến từ tuple/cặp không phải nhiều request; break/continue/return trong thân quyết định khi nào dừng.
- Dòng 129: Thực hiện `phien_csdl.delete(chi_tiet)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.delete`: Session.delete đánh dấu xóa đối tượng ORM; delete(Model) dựng câu SQL. Chỉ xóa theo đúng đối tượng/where và cần transaction.
- Dòng 131: Thực hiện `phien_csdl.commit()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.commit`: Xác nhận transaction và flush thay đổi còn chờ. Nếu lỗi, phải xét nhánh rollback; commit không tự quản lý file trên ổ cứng.
- Dòng 132: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 133: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.rollback`: Hủy thay đổi chưa commit của giao dịch hiện tại và trả Session về trạng thái dùng tiếp được. Không hoàn tác một commit đã thành công.
- Dòng 134: Ném `HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail='Không thể xóa toàn bộ sản phẩm trong giỏ hàng')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.

**app/services/gio_hang.py, dòng 136–137:**

```python
            detail="Không thể xóa toàn bộ sản phẩm trong giỏ hàng",
        ) from loi
```



**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 122 `gio_hang is not None`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Bỏ hoặc đảo điều kiện làm phần xử lý chỉ dành cho trường hợp đó chạy sai/không chạy.
- Hỏi: Hàm có tự commit không?
  - Đáp: Có lệnh commit tại thân; phải chỉ đúng nhánh và đối chiếu rollback trong phần lỗi. Commit thành công trước lỗi về sau không bị rollback ngược lại.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: Không có return giá trị rõ ràng; nếu có yield thì bên dùng nhận giá trị qua generator, nếu đi hết thân bình thường thì trả None.
Dòng 138–139: chỉ là khoảng trống phân tách trình bày.

### Hàm `cap_nhat_so_luong_gio_hang` — dòng 140–201

**Nhiệm vụ theo source:** Thay so luong cua mot dong gio hang thuoc khach hang hien tai.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- **Chú thích trả về:** `ThongTinChiTietGioHang`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `ma_chi_tiet` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Mã thành phần thiết kế hoặc chi tiết theo ngữ cảnh Model. |
| `du_lieu` | `CapNhatChiTietGioHang` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu do bên gọi truyền; đối chiếu bảng nơi gọi và biểu thức sử dụng bên dưới. |
| `khach_hang` | `NguoiDung` | `Không có — bắt buộc khi gọi trực tiếp` | Đối tượng người dùng do bên gọi đã xác thực/kiểm quyền truyền vào; service không tự thay JWT. |
| `phien_csdl` | `Session` | `Không có — bắt buộc khi gọi trực tiếp` | Session do bên gọi truyền, tiếp tục cùng giao dịch; không tự nhận từ khách. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- Không xác định lời gọi đích nội bộ khác từ các tên import/tên gọi tường minh; lời gọi thư viện/động được đọc ngay trong khối source.

**Ai gọi/đăng ký tên này?**

- [app/api/gio_hang.py](15_API_GIO_HANG.md) — gọi ở dòng 48.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.BienTheSanPham`, `dbo.ChiTietGioHang`, `dbo.GioHang`, `dbo.NguoiDung`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** dòng 188 `phien_csdl.flush()`; dòng 189 `phien_csdl.refresh(chi_tiet)`; dòng 191 `phien_csdl.commit()`; dòng 194 `phien_csdl.rollback()`; dòng 197 `phien_csdl.rollback()`

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 163 | `404` | `'Không tìm thấy chi tiết giỏ hàng'` |
| 172 | `422` | `'Biến thể sản phẩm không còn tồn tại'` |
| 184 | `422` | `'Tồn kho không đủ cho tổng số lượng trong giỏ'` |
| 198 | `503 (status.HTTP_503_SERVICE_UNAVAILABLE)` | `'Không thể cập nhật số lượng trong giỏ hàng'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/services/gio_hang.py, dòng 140–157:**

```python
def cap_nhat_so_luong_gio_hang(
    ma_chi_tiet: int,
    du_lieu: CapNhatChiTietGioHang,
    khach_hang: NguoiDung,
    phien_csdl: Session,
) -> ThongTinChiTietGioHang:
    """Thay so luong cua mot dong gio hang thuoc khach hang hien tai."""
    try:
        # Dung cung thu tu khoa voi API them gio de tranh cap nhat dong thoi.
        phien_csdl.scalar(
            select(NguoiDung.ma_nguoi_dung)
            .where(NguoiDung.ma_nguoi_dung == khach_hang.ma_nguoi_dung)
            .with_hint(NguoiDung.__table__, "WITH (UPDLOCK, HOLDLOCK)", dialect_name="mssql")
        )
        ket_qua = phien_csdl.execute(
            select(ChiTietGioHang, GioHang)
            .join(ChiTietGioHang.gio_hang)
            .where(
```

- Dòng 146: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 147: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 149: Thực hiện `phien_csdl.scalar(select(NguoiDung.ma_nguoi_dung).where(NguoiDung.ma_nguoi_dung == khach_hang.ma_nguoi_dung).with_hint(NguoiDung.__table__, 'WITH (UPDLOCK, HOLDLOCK)', dialect_name='mssql'))`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 154: Tính vế phải rồi gán cho `ket_qua`: `phien_csdl.execute(select(ChiTietGioHang, GioHang).join(ChiTietGioHang.gio_hang).where(ChiTietGioHang.ma_chi_tiet_gio_hang == ma_chi_tiet, GioHang.ma_nguoi_dung == khach_hang.ma_nguoi_dung)).first()`. 
  - `phien_csdl.execute(select(ChiTietGioHang, GioHang).join(ChiTietGioHang.gio_hang).where(ChiTietGioHang.ma_chi_tiet_gio_hang == ma_chi_tiet, GioHang.ma_nguoi_dung == khach_hang.ma_nguoi_dung)).first`: Lấy hàng đầu hoặc None; code cần kiểm None trước khi tách bộ giá trị.
  - `phien_csdl.execute`: Thực hiện câu SQLAlchemy trong Session; kết quả có thể là các hàng, cần scalars/mappings theo cách lấy dữ liệu.
  - `select(ChiTietGioHang, GioHang).join(ChiTietGioHang.gio_hang).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
  - `select(ChiTietGioHang, GioHang).join`: Nối bảng bằng quan hệ/điều kiện để chỉ lấy các bản ghi khớp liên kết.

**app/services/gio_hang.py, dòng 158–175:**

```python
                ChiTietGioHang.ma_chi_tiet_gio_hang == ma_chi_tiet,
                GioHang.ma_nguoi_dung == khach_hang.ma_nguoi_dung,
            )
        ).first()
        if ket_qua is None:
            raise HTTPException(status_code=404, detail="Không tìm thấy chi tiết giỏ hàng")
        chi_tiet, gio_hang = ket_qua

        so_luong_ton = phien_csdl.scalar(
            select(BienTheSanPham.so_luong_ton)
            .where(BienTheSanPham.ma_bien_the == chi_tiet.ma_bien_the)
            .with_hint(BienTheSanPham.__table__, "WITH (HOLDLOCK)", dialect_name="mssql")
        )
        if so_luong_ton is None:
            raise HTTPException(status_code=422, detail="Biến thể sản phẩm không còn tồn tại")

        cac_so_luong_khac = phien_csdl.scalars(
            select(ChiTietGioHang.so_luong)
```

- Dòng 162: Kiểm điều kiện `ket_qua is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 163: Ném `HTTPException(status_code=404, detail='Không tìm thấy chi tiết giỏ hàng')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 164: Tính vế phải rồi gán cho `(chi_tiet, gio_hang)`: `ket_qua`. 
- Dòng 166: Tính vế phải rồi gán cho `so_luong_ton`: `phien_csdl.scalar(select(BienTheSanPham.so_luong_ton).where(BienTheSanPham.ma_bien_the == chi_tiet.ma_bien_the).with_hint(BienTheSanPham.__table__, 'WITH (HOLDLOCK)', dialect_name='mssql'))`. 
  - `select(BienTheSanPham.so_luong_ton).where(BienTheSanPham.ma_bien_the == chi_tiet.ma_bien_the).with_hint`: Gắn gợi ý SQL Server: HOLDLOCK giữ khóa đọc theo phạm vi giao dịch; UPDLOCK khóa cập nhật; ROWLOCK yêu cầu ưu tiên khóa dòng, vẫn có thể nâng cấp khóa.
  - `select(BienTheSanPham.so_luong_ton).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
- Dòng 171: Kiểm điều kiện `so_luong_ton is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 172: Ném `HTTPException(status_code=422, detail='Biến thể sản phẩm không còn tồn tại')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 174: Tính vế phải rồi gán cho `cac_so_luong_khac`: `phien_csdl.scalars(select(ChiTietGioHang.so_luong).where(ChiTietGioHang.ma_gio_hang == gio_hang.ma_gio_hang, ChiTietGioHang.ma_bien_the == chi_tiet.ma_bien_the, ChiTietGioHang.ma_chi_tiet_gio_hang != ma_chi_tiet).with_hi… (xem đầy đủ trong khối source)`. 
  - `phien_csdl.scalars(select(ChiTietGioHang.so_luong).where(ChiTietGioHang.ma_gio_hang == gio_hang.ma_gio_hang, ChiTietGioHang.ma_bien_the == chi_tiet.ma_bien_the, ChiTietGioHang.ma_chi_tiet_gio_hang != ma_chi_tiet).with_hint(ChiTietGioHang.__table__, 'WITH (UPDLOCK, HOLDLOCK)', dialect_name='mssql')).all`: Thu hết các phần tử kết quả. Danh sách rỗng hợp lệ; không đồng nghĩa404 nếu code không chủ động báo.
  - `select(ChiTietGioHang.so_luong).where(ChiTietGioHang.ma_gio_hang == gio_hang.ma_gio_hang, ChiTietGioHang.ma_bien_the == chi_tiet.ma_bien_the, ChiTietGioHang.ma_chi_tiet_gio_hang != ma_chi_tiet).with_hint`: Gắn gợi ý SQL Server: HOLDLOCK giữ khóa đọc theo phạm vi giao dịch; UPDLOCK khóa cập nhật; ROWLOCK yêu cầu ưu tiên khóa dòng, vẫn có thể nâng cấp khóa.
  - `select(ChiTietGioHang.so_luong).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.

**app/services/gio_hang.py, dòng 176–193:**

```python
            .where(
                ChiTietGioHang.ma_gio_hang == gio_hang.ma_gio_hang,
                ChiTietGioHang.ma_bien_the == chi_tiet.ma_bien_the,
                ChiTietGioHang.ma_chi_tiet_gio_hang != ma_chi_tiet,
            )
            .with_hint(ChiTietGioHang.__table__, "WITH (UPDLOCK, HOLDLOCK)", dialect_name="mssql")
        ).all()
        if du_lieu.so_luong + sum(cac_so_luong_khac) > so_luong_ton:
            raise HTTPException(status_code=422, detail="Tồn kho không đủ cho tổng số lượng trong giỏ")

        chi_tiet.so_luong = du_lieu.so_luong
        gio_hang.ngay_cap_nhat = func.sysdatetime()
        phien_csdl.flush()
        phien_csdl.refresh(chi_tiet)
        thong_tin = ThongTinChiTietGioHang.model_validate(chi_tiet)
        phien_csdl.commit()
        return thong_tin
    except HTTPException:
```

- Dòng 183: Kiểm điều kiện `du_lieu.so_luong + sum(cac_so_luong_khac) > so_luong_ton`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 184: Ném `HTTPException(status_code=422, detail='Tồn kho không đủ cho tổng số lượng trong giỏ')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 186: Tính vế phải rồi gán cho `chi_tiet.so_luong`: `du_lieu.so_luong`. 
- Dòng 187: Tính vế phải rồi gán cho `gio_hang.ngay_cap_nhat`: `func.sysdatetime()`. 
  - `func.sysdatetime`: Hàm SQL lấy giờ tại SQL Server, không phải đồng hồ trình duyệt.
- Dòng 188: Thực hiện `phien_csdl.flush()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.flush`: Đẩy thay đổi đang chờ xuống DB trong transaction, lấy ID/default khi cần; chưa xác nhận vĩnh viễn như commit.
- Dòng 189: Thực hiện `phien_csdl.refresh(chi_tiet)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.refresh`: Đọc lại thuộc tính đối tượng từ DB trong phiên hiện tại; thường lấy mã/ngày/default, không phải lệnh lưu.
- Dòng 190: Tính vế phải rồi gán cho `thong_tin`: `ThongTinChiTietGioHang.model_validate(chi_tiet)`. 
- Dòng 191: Thực hiện `phien_csdl.commit()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 192: Kết thúc nhánh hiện tại và trả `thong_tin`. 
- Dòng 193: Bắt `HTTPException`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.

**app/services/gio_hang.py, dòng 194–201:**

```python
        phien_csdl.rollback()
        raise
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể cập nhật số lượng trong giỏ hàng",
        ) from loi
```

- Dòng 194: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 195: Ném `lại ngoại lệ đang xử lý`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 196: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 197: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 198: Ném `HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail='Không thể cập nhật số lượng trong giỏ hàng')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 162 `ket_qua is None`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Có lệnh commit tại thân; phải chỉ đúng nhánh và đối chiếu rollback trong phần lỗi. Commit thành công trước lỗi về sau không bị rollback ngược lại.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 192 trả `thong_tin`
Dòng 202–203: chỉ là khoảng trống phân tách trình bày.

### Hàm `xoa_chi_tiet_gio_hang` — dòng 204–242

**Nhiệm vụ theo source:** Xoa mot dong gio hang thuoc khach hang hien tai, khong xoa gio cha.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- **Chú thích trả về:** `None`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `ma_chi_tiet` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Mã thành phần thiết kế hoặc chi tiết theo ngữ cảnh Model. |
| `khach_hang` | `NguoiDung` | `Không có — bắt buộc khi gọi trực tiếp` | Đối tượng người dùng do bên gọi đã xác thực/kiểm quyền truyền vào; service không tự thay JWT. |
| `phien_csdl` | `Session` | `Không có — bắt buộc khi gọi trực tiếp` | Session do bên gọi truyền, tiếp tục cùng giao dịch; không tự nhận từ khách. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- Không xác định lời gọi đích nội bộ khác từ các tên import/tên gọi tường minh; lời gọi thư viện/động được đọc ngay trong khối source.

**Ai gọi/đăng ký tên này?**

- [app/api/gio_hang.py](15_API_GIO_HANG.md) — gọi ở dòng 60.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.ChiTietGioHang`, `dbo.GioHang`, `dbo.NguoiDung`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** dòng 232 `phien_csdl.delete(chi_tiet)`; dòng 233 `phien_csdl.commit()`; dòng 235 `phien_csdl.rollback()`; dòng 238 `phien_csdl.rollback()`

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 227 | `404 (status.HTTP_404_NOT_FOUND)` | `'Không tìm thấy chi tiết giỏ hàng'` |
| 239 | `503 (status.HTTP_503_SERVICE_UNAVAILABLE)` | `'Không thể xóa chi tiết giỏ hàng'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/services/gio_hang.py, dòng 204–221:**

```python
def xoa_chi_tiet_gio_hang(
    ma_chi_tiet: int,
    khach_hang: NguoiDung,
    phien_csdl: Session,
) -> None:
    """Xoa mot dong gio hang thuoc khach hang hien tai, khong xoa gio cha."""
    try:
        # Lay cung khoa khach hang nhu POST/PATCH truoc khi doc dong gio.
        phien_csdl.scalar(
            select(NguoiDung.ma_nguoi_dung)
            .where(NguoiDung.ma_nguoi_dung == khach_hang.ma_nguoi_dung)
            .with_hint(NguoiDung.__table__, "WITH (UPDLOCK, HOLDLOCK)", dialect_name="mssql")
        )
        # Chi lay dong chi tiet thuoc gio cua khach hang trong JWT.
        chi_tiet = phien_csdl.scalar(
            select(ChiTietGioHang)
            .join(ChiTietGioHang.gio_hang)
            .where(
```

- Dòng 209: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 210: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 212: Thực hiện `phien_csdl.scalar(select(NguoiDung.ma_nguoi_dung).where(NguoiDung.ma_nguoi_dung == khach_hang.ma_nguoi_dung).with_hint(NguoiDung.__table__, 'WITH (UPDLOCK, HOLDLOCK)', dialect_name='mssql'))`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 218: Tính vế phải rồi gán cho `chi_tiet`: `phien_csdl.scalar(select(ChiTietGioHang).join(ChiTietGioHang.gio_hang).where(ChiTietGioHang.ma_chi_tiet_gio_hang == ma_chi_tiet, GioHang.ma_nguoi_dung == khach_hang.ma_nguoi_dung))`. 
  - `select(ChiTietGioHang).join(ChiTietGioHang.gio_hang).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
  - `select(ChiTietGioHang).join`: Nối bảng bằng quan hệ/điều kiện để chỉ lấy các bản ghi khớp liên kết.

**app/services/gio_hang.py, dòng 222–239:**

```python
                ChiTietGioHang.ma_chi_tiet_gio_hang == ma_chi_tiet,
                GioHang.ma_nguoi_dung == khach_hang.ma_nguoi_dung,
            )
        )
        if chi_tiet is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Không tìm thấy chi tiết giỏ hàng",
            )

        phien_csdl.delete(chi_tiet)
        phien_csdl.commit()
    except HTTPException:
        phien_csdl.rollback()
        raise
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
```

- Dòng 226: Kiểm điều kiện `chi_tiet is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 227: Ném `HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Không tìm thấy chi tiết giỏ hàng')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 232: Thực hiện `phien_csdl.delete(chi_tiet)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 233: Thực hiện `phien_csdl.commit()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 234: Bắt `HTTPException`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 235: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 236: Ném `lại ngoại lệ đang xử lý`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 237: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 238: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 239: Ném `HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail='Không thể xóa chi tiết giỏ hàng')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.

**app/services/gio_hang.py, dòng 240–242:**

```python
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể xóa chi tiết giỏ hàng",
        ) from loi
```



**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 226 `chi_tiet is None`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Có lệnh commit tại thân; phải chỉ đúng nhánh và đối chiếu rollback trong phần lỗi. Commit thành công trước lỗi về sau không bị rollback ngược lại.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: Không có return giá trị rõ ràng; nếu có yield thì bên dùng nhận giá trị qua generator, nếu đi hết thân bình thường thì trả None.
Dòng 243–244: chỉ là khoảng trống phân tách trình bày.

### Hàm `them_chi_tiet_gio_hang` — dòng 245–341

**Nhiệm vụ theo source:** Them ao vao gio, giu dung ban thiet ke va khong tru ton kho.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- **Chú thích trả về:** `ThongTinChiTietGioHang`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `du_lieu` | `ThemChiTietGioHang` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu do bên gọi truyền; đối chiếu bảng nơi gọi và biểu thức sử dụng bên dưới. |
| `khach_hang` | `NguoiDung` | `Không có — bắt buộc khi gọi trực tiếp` | Đối tượng người dùng do bên gọi đã xác thực/kiểm quyền truyền vào; service không tự thay JWT. |
| `phien_csdl` | `Session` | `Không có — bắt buộc khi gọi trực tiếp` | Session do bên gọi truyền, tiếp tục cùng giao dịch; không tự nhận từ khách. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [tinh_don_gia](17_SERVICES_TINH_GIA.md) — source dòng 21; xem thân hàm đó để theo tiếp tác động.
- [GioHang](31_MODELS_GIO_HANG.md) — source dòng 8; xem thân hàm đó để theo tiếp tác động.
- [ChiTietGioHang](31_MODELS_GIO_HANG.md) — source dòng 36; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- [app/api/gio_hang.py](15_API_GIO_HANG.md) — gọi ở dòng 75.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.BienTheSanPham`, `dbo.ChiTietGioHang`, `dbo.GioHang`, `dbo.NguoiDung`, `dbo.SanPham`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** dòng 306 `phien_csdl.add(gio_hang)`; dòng 307 `phien_csdl.flush()`; dòng 322 `phien_csdl.add(chi_tiet)`; dòng 328 `phien_csdl.flush()`; dòng 329 `phien_csdl.refresh(chi_tiet)`; dòng 331 `phien_csdl.commit()`; dòng 334 `phien_csdl.rollback()`; dòng 337 `phien_csdl.rollback()`

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 270 | `422` | `'Biến thể hoặc sản phẩm không tồn tại hoặc đang ẩn'` |
| 302 | `422` | `'Tồn kho không đủ cho tổng số lượng trong giỏ'` |
| 338 | `503 (status.HTTP_503_SERVICE_UNAVAILABLE)` | `'Không thể thêm sản phẩm vào giỏ hàng'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/services/gio_hang.py, dòng 245–262:**

```python
def them_chi_tiet_gio_hang(
    du_lieu: ThemChiTietGioHang,
    khach_hang: NguoiDung,
    phien_csdl: Session,
) -> ThongTinChiTietGioHang:
    """Them ao vao gio, giu dung ban thiet ke va khong tru ton kho."""
    try:
        # Cac request them gio cua cung khach hang cho nhau den khi commit.
        phien_csdl.scalar(
            select(NguoiDung.ma_nguoi_dung)
            .where(NguoiDung.ma_nguoi_dung == khach_hang.ma_nguoi_dung)
            .with_hint(NguoiDung.__table__, "WITH (UPDLOCK, HOLDLOCK)", dialect_name="mssql")
        )
        bien_the = phien_csdl.scalar(
            select(BienTheSanPham)
            .join(BienTheSanPham.san_pham)
            .where(
                BienTheSanPham.ma_bien_the == du_lieu.ma_bien_the,
```

- Dòng 250: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 251: Bắt đầu vùng try: thực hiện thân, nếu có ngoại lệ phù hợp thì chuyển except; finally luôn thực hiện khi rời vùng. Chỉ loại được bắt mới được chuyển lỗi; không tự rollback nếu không có lệnh.
- Dòng 253: Thực hiện `phien_csdl.scalar(select(NguoiDung.ma_nguoi_dung).where(NguoiDung.ma_nguoi_dung == khach_hang.ma_nguoi_dung).with_hint(NguoiDung.__table__, 'WITH (UPDLOCK, HOLDLOCK)', dialect_name='mssql'))`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 258: Tính vế phải rồi gán cho `bien_the`: `phien_csdl.scalar(select(BienTheSanPham).join(BienTheSanPham.san_pham).where(BienTheSanPham.ma_bien_the == du_lieu.ma_bien_the, BienTheSanPham.trang_thai == 1, SanPham.trang_thai == 1).with_hint(BienTheSanPham.__table__,… (xem đầy đủ trong khối source)`. 
  - `select(BienTheSanPham).join(BienTheSanPham.san_pham).where(BienTheSanPham.ma_bien_the == du_lieu.ma_bien_the, BienTheSanPham.trang_thai == 1, SanPham.trang_thai == 1).with_hint(BienTheSanPham.__table__, 'WITH (HOLDLOCK)', dialect_name='mssql').with_hint`: Gắn gợi ý SQL Server: HOLDLOCK giữ khóa đọc theo phạm vi giao dịch; UPDLOCK khóa cập nhật; ROWLOCK yêu cầu ưu tiên khóa dòng, vẫn có thể nâng cấp khóa.
  - `select(BienTheSanPham).join(BienTheSanPham.san_pham).where(BienTheSanPham.ma_bien_the == du_lieu.ma_bien_the, BienTheSanPham.trang_thai == 1, SanPham.trang_thai == 1).with_hint`: Gắn gợi ý SQL Server: HOLDLOCK giữ khóa đọc theo phạm vi giao dịch; UPDLOCK khóa cập nhật; ROWLOCK yêu cầu ưu tiên khóa dòng, vẫn có thể nâng cấp khóa.
  - `select(BienTheSanPham).join(BienTheSanPham.san_pham).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
  - `select(BienTheSanPham).join`: Nối bảng bằng quan hệ/điều kiện để chỉ lấy các bản ghi khớp liên kết.

**app/services/gio_hang.py, dòng 263–280:**

```python
                BienTheSanPham.trang_thai == 1,
                SanPham.trang_thai == 1,
            )
            .with_hint(BienTheSanPham.__table__, "WITH (HOLDLOCK)", dialect_name="mssql")
            .with_hint(SanPham.__table__, "WITH (HOLDLOCK)", dialect_name="mssql")
        )
        if bien_the is None:
            raise HTTPException(
                status_code=422, detail="Biến thể hoặc sản phẩm không tồn tại hoặc đang ẩn"
            )

        bao_gia = tinh_don_gia(
            phien_csdl, bien_the, khach_hang.ma_nguoi_dung, du_lieu.ma_ban_thiet_ke
        )

        # Chon gio giong API GET; tao moi neu chua co gio dang hoat dong.
        gio_hang = phien_csdl.scalar(
            select(GioHang)
```

- Dòng 269: Kiểm điều kiện `bien_the is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 270: Ném `HTTPException(status_code=422, detail='Biến thể hoặc sản phẩm không tồn tại hoặc đang ẩn')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 274: Tính vế phải rồi gán cho `bao_gia`: `tinh_don_gia(phien_csdl, bien_the, khach_hang.ma_nguoi_dung, du_lieu.ma_ban_thiet_ke)`. 
- Dòng 279: Tính vế phải rồi gán cho `gio_hang`: `phien_csdl.scalar(select(GioHang).where(GioHang.ma_nguoi_dung == khach_hang.ma_nguoi_dung, GioHang.trang_thai == 1).order_by(GioHang.ma_gio_hang.desc()).limit(1))`. 

**app/services/gio_hang.py, dòng 281–298:**

```python
            .where(
                GioHang.ma_nguoi_dung == khach_hang.ma_nguoi_dung,
                GioHang.trang_thai == 1,
            )
            .order_by(GioHang.ma_gio_hang.desc())
            .limit(1)
        )
        cac_dong_cung_bien_the = []
        if gio_hang is not None:
            cac_dong_cung_bien_the = phien_csdl.scalars(
                select(ChiTietGioHang)
                .where(
                    ChiTietGioHang.ma_gio_hang == gio_hang.ma_gio_hang,
                    ChiTietGioHang.ma_bien_the == bien_the.ma_bien_the,
                )
                .order_by(ChiTietGioHang.ma_chi_tiet_gio_hang.asc())
                .with_hint(ChiTietGioHang.__table__, "WITH (UPDLOCK, HOLDLOCK)", dialect_name="mssql")
            ).all()
```

- Dòng 288: Tính vế phải rồi gán cho `cac_dong_cung_bien_the`: `[]`. Tạo cấu trúc dữ liệu trong bộ nhớ; chưa ghi DB. 
- Dòng 289: Kiểm điều kiện `gio_hang is not None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 290: Tính vế phải rồi gán cho `cac_dong_cung_bien_the`: `phien_csdl.scalars(select(ChiTietGioHang).where(ChiTietGioHang.ma_gio_hang == gio_hang.ma_gio_hang, ChiTietGioHang.ma_bien_the == bien_the.ma_bien_the).order_by(ChiTietGioHang.ma_chi_tiet_gio_hang.asc()).with_hint(ChiTie… (xem đầy đủ trong khối source)`. 
  - `phien_csdl.scalars(select(ChiTietGioHang).where(ChiTietGioHang.ma_gio_hang == gio_hang.ma_gio_hang, ChiTietGioHang.ma_bien_the == bien_the.ma_bien_the).order_by(ChiTietGioHang.ma_chi_tiet_gio_hang.asc()).with_hint(ChiTietGioHang.__table__, 'WITH (UPDLOCK, HOLDLOCK)', dialect_name='mssql')).all`: Thu hết các phần tử kết quả. Danh sách rỗng hợp lệ; không đồng nghĩa404 nếu code không chủ động báo.
  - `select(ChiTietGioHang).where(ChiTietGioHang.ma_gio_hang == gio_hang.ma_gio_hang, ChiTietGioHang.ma_bien_the == bien_the.ma_bien_the).order_by(ChiTietGioHang.ma_chi_tiet_gio_hang.asc()).with_hint`: Gắn gợi ý SQL Server: HOLDLOCK giữ khóa đọc theo phạm vi giao dịch; UPDLOCK khóa cập nhật; ROWLOCK yêu cầu ưu tiên khóa dòng, vẫn có thể nâng cấp khóa.
  - `select(ChiTietGioHang).where(ChiTietGioHang.ma_gio_hang == gio_hang.ma_gio_hang, ChiTietGioHang.ma_bien_the == bien_the.ma_bien_the).order_by`: Sắp xếp ổn định theo cột, asc tăng/desc giảm; đặc biệt quan trọng khi chọn giỏ mới nhất hoặc thứ tự khóa.

**app/services/gio_hang.py, dòng 299–316:**

```python

        tong_so_luong = du_lieu.so_luong + sum(dong.so_luong for dong in cac_dong_cung_bien_the)
        if tong_so_luong > bien_the.so_luong_ton:
            raise HTTPException(status_code=422, detail="Tồn kho không đủ cho tổng số lượng trong giỏ")

        if gio_hang is None:
            gio_hang = GioHang(ma_nguoi_dung=khach_hang.ma_nguoi_dung)
            phien_csdl.add(gio_hang)
            phien_csdl.flush()

        chi_tiet = next(
            (dong for dong in cac_dong_cung_bien_the
             if dong.ma_ban_thiet_ke == du_lieu.ma_ban_thiet_ke),
            None,
        )
        if chi_tiet is None:
            chi_tiet = ChiTietGioHang(
                ma_gio_hang=gio_hang.ma_gio_hang,
```

- Dòng 300: Tính vế phải rồi gán cho `tong_so_luong`: `du_lieu.so_luong + sum((dong.so_luong for dong in cac_dong_cung_bien_the))`. 
  - Biểu thức tạo generator bằng cách duyệt `cac_dong_cung_bien_the` với tên `dong`. Generator cho từng phần tử khi được tiêu thụ; list/dict/set tạo tập kết quả trong bộ nhớ.
  - `sum`: Cộng các giá trị; Python sum và func.sum SQL khác nơi thực hiện. Đọc đúng đối tượng gọi.
- Dòng 301: Kiểm điều kiện `tong_so_luong > bien_the.so_luong_ton`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 302: Ném `HTTPException(status_code=422, detail='Tồn kho không đủ cho tổng số lượng trong giỏ')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 304: Kiểm điều kiện `gio_hang is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 305: Tính vế phải rồi gán cho `gio_hang`: `GioHang(ma_nguoi_dung=khach_hang.ma_nguoi_dung)`. 
- Dòng 306: Thực hiện `phien_csdl.add(gio_hang)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `phien_csdl.add`: Đưa đối tượng ORM vào Session để theo dõi/chèn khi flush. add tự nó chưa chứng minh bản ghi đã commit.
- Dòng 307: Thực hiện `phien_csdl.flush()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 309: Tính vế phải rồi gán cho `chi_tiet`: `next((dong for dong in cac_dong_cung_bien_the if dong.ma_ban_thiet_ke == du_lieu.ma_ban_thiet_ke), None)`. 
  - Biểu thức tạo generator bằng cách duyệt `cac_dong_cung_bien_the` với tên `dong` và chỉ giữ nếu `dong.ma_ban_thiet_ke == du_lieu.ma_ban_thiet_ke`. Generator cho từng phần tử khi được tiêu thụ; list/dict/set tạo tập kết quả trong bộ nhớ.
- Dòng 314: Kiểm điều kiện `chi_tiet is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 315: Tính vế phải rồi gán cho `chi_tiet`: `ChiTietGioHang(ma_gio_hang=gio_hang.ma_gio_hang, ma_bien_the=bien_the.ma_bien_the, ma_ban_thiet_ke=du_lieu.ma_ban_thiet_ke, so_luong=du_lieu.so_luong, don_gia=bao_gia.don_gia)`. 

**app/services/gio_hang.py, dòng 317–334:**

```python
                ma_bien_the=bien_the.ma_bien_the,
                ma_ban_thiet_ke=du_lieu.ma_ban_thiet_ke,
                so_luong=du_lieu.so_luong,
                don_gia=bao_gia.don_gia,
            )
            phien_csdl.add(chi_tiet)
        else:
            chi_tiet.so_luong += du_lieu.so_luong
            chi_tiet.don_gia = bao_gia.don_gia

        gio_hang.ngay_cap_nhat = func.sysdatetime()
        phien_csdl.flush()
        phien_csdl.refresh(chi_tiet)
        thong_tin = ThongTinChiTietGioHang.model_validate(chi_tiet)
        phien_csdl.commit()
        return thong_tin
    except HTTPException:
        phien_csdl.rollback()
```

- Dòng 322: Thực hiện `phien_csdl.add(chi_tiet)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 324: Cập nhật tích lũy `chi_tiet.so_luong` bằng phép `chi_tiet.so_luong += du_lieu.so_luong`. Nếu là thuộc tính ORM, thay đổi còn trong Session tới khi bên quản lý giao dịch flush/commit; không tự ghi bền ở phép gán.
- Dòng 325: Tính vế phải rồi gán cho `chi_tiet.don_gia`: `bao_gia.don_gia`. 
- Dòng 327: Tính vế phải rồi gán cho `gio_hang.ngay_cap_nhat`: `func.sysdatetime()`. 
- Dòng 328: Thực hiện `phien_csdl.flush()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 329: Thực hiện `phien_csdl.refresh(chi_tiet)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 330: Tính vế phải rồi gán cho `thong_tin`: `ThongTinChiTietGioHang.model_validate(chi_tiet)`. 
- Dòng 331: Thực hiện `phien_csdl.commit()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 332: Kết thúc nhánh hiện tại và trả `thong_tin`. 
- Dòng 333: Bắt `HTTPException`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 334: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.

**app/services/gio_hang.py, dòng 335–341:**

```python
        raise
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể thêm sản phẩm vào giỏ hàng",
        ) from loi
```

- Dòng 335: Ném `lại ngoại lệ đang xử lý`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 336: Bắt `SQLAlchemyError` bằng biến `loi`. Thứ tự except quan trọng: lỗi cụ thể cần được xét trước lỗi cha nếu muốn xử lý riêng.
- Dòng 337: Thực hiện `phien_csdl.rollback()`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 338: Ném `HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail='Không thể thêm sản phẩm vào giỏ hàng')`. from `loi` giữ nguyên nhân lỗi gốc. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 269 `bien_the is None`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Có lệnh commit tại thân; phải chỉ đúng nhánh và đối chiếu rollback trong phần lỗi. Commit thành công trước lỗi về sau không bị rollback ngược lại.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 332 trả `thong_tin`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [tinh_don_gia](17_SERVICES_TINH_GIA.md), [GioHang](31_MODELS_GIO_HANG.md), [ChiTietGioHang](31_MODELS_GIO_HANG.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
## Sơ đồ lần theo source

```mermaid
flowchart TD
    A0["lay_gio_hang"] --> B0["app/schemas/gio_hang.py:ThongTinGioHangDayDu"]
    A1["lay_gio_hang"] --> B1["app/services/tinh_gia.py:tinh_don_gia"]
    A2["lay_gio_hang"] --> B2["app/schemas/gio_hang.py:ThongTinDongGioHang"]
    A3["them_chi_tiet_gio_hang"] --> B3["app/services/tinh_gia.py:tinh_don_gia"]
    A4["them_chi_tiet_gio_hang"] --> B4["app/models/gio_hang.py:GioHang"]
    A5["them_chi_tiet_gio_hang"] --> B5["app/models/gio_hang.py:ChiTietGioHang"]
```

Sơ đồ chỉ minh họa đường liên kết; thứ tự kiểm tra/nhánh lỗi cụ thể phải đọc theo khối source. Không giả định mọi dependency chạy sau kiểm body hoặc mọi hàm đều truy cập database.

## Ví dụ đọc luồng, không thực thi

**Đầu vào/tình huống:** Ví dụ số học giả định: cùng biến thể có dòng thiết kếA lượng2, B lượng3; khách thêm1, tồn5.

**Kết quả theo nhánh source:** Tổng yêu cầu6 lớn hơn tồn5 nên trả422, kể cả dòng đang thêm riêng lẻ chỉ1. Không trừ tồn lúc thêm.

**Điểm cần giải thích:** Dữ liệu ví dụ chỉ để đọc công thức, không phải số tồn thật.

Các mã/giá/lượng ví dụ chỉ minh họa khi có ghi giả định, không phải dữ liệu thật vừa đọc. Không có request được gửi trong lượt viết bài.

## Năm câu vấn đáp cuối file

1. Chỉ vào `lay_gio_hang`: nhiệm vụ và nơi được gọi/import là gì? Nếu file không có hàm, vì sao cần nhận diện đúng điều đó?
2. Chọn một tham số/trường/biến trong đoạn source trên: dữ liệu đến từ đâu, kiểu gì, mặc định hay bắt buộc?
3. Chỉ một điều kiện/validator/constraint trong file: nó chặn điều gì, bỏ đi ảnh hưởng cụ thể thế nào? Nếu file không có, trách nhiệm đó nằm ở file nào liên quan?
4. File này có trực tiếp truy vấn/commit DB hoặc ghi file không? Chỉ đúng dòng; phân biệt khai báo Model/Schema và tác động thực tế.
5. Lần theo một lời gọi sang bài đích: đầu ra được bên gọi sử dụng ra sao, lỗi lan về đâu? Với gói trống, giải thích vì sao không có response nghiệp vụ.

## Tự kiểm trước khi bảo vệ

Đọc lại bảng tham số/thuộc tính và hỏi đáp ngay sau từng hàm/lớp. Không học thuộc tên rồi bỏ qua nhánh; cần chỉ được dòng điều kiện, return và nơi chốt giao dịch cụ thể.

Tài liệu phân tích tĩnh từ source; không xác nhận đã chạy API, xử lý ảnh, kiểm DB hoặc tình huống đồng thời. Không đọc .env hoặc đưa token/hash người thật vào bài. Chưa có bằng chứng runtime không được nói là đã kiểm thử thành công.
