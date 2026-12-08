# 17 — Đọc trực tiếp app/services/tinh_gia.py

Ngày đối chiếu: **09/12/2026** — Asia/Saigon. Source [app/services/tinh_gia.py](../../app/services/tinh_gia.py), **152 dòng**. [Lộ trình](00_LO_TRINH.md).

## Nhiệm vụ và điều cần hiểu

Giá chính thức, Decimal và phí theo vùng.

- tinh_don_gia = GiaBan biến thể + tổng GiaIn của tập mã vùng thật sự có thành phần; set loại trùng. Không cộng GiaCoBan và không tin tổng tiền Frontend.
- Bản đã bảo toàn có thể kiểm hình học bằng vùng snapshot nhưng mức GiaIn vẫn lấy hiện tại khi đặt lại; đơn cũ xem giá ChiTietDonHang lưu sẵn.
- tinh_tien_hang tạo các đối tượng ChiTietDonHang và tổng tiền, chưa tự commit. _ap_dung_ma_giam_gia có trong source dù UI không mở rộng khuyến mãi: phải giải thích là năng lực Backend, không bịa đã có trang mã giảm giá.
- Mã giảm được khóa, kiểm thời hạn/mức tối thiểu/lượt; tăng lượt trong cùng Session và làm tròn0.01 bằng ROUND_HALF_UP, không commit riêng.

Code trích nguyên văn theo từng khoảng dòng, tối đa 18 dòng mỗi khối. Một khối có thể là đoạn giữa hàm/câu lệnh nhiều dòng, không phải chương trình độc lập để copy chạy. Các đoạn lặp dùng cùng mục cú pháp; không bỏ qua nhánh có nghiệp vụ riêng. Số dòng là mốc source lúc xuất.

## Import và liên kết file

| Dòng | Import | Vai trò | Liên kết bài đích |
| --- | --- | --- | --- |
| 3 | `from collections.abc import Sequence` | Import `Sequence`. Sequence: chú thích một dãy có thứ tự; không phải câu truy vấn. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 4 | `from decimal import ROUND_HALF_UP, Decimal` | Import `ROUND_HALF_UP, Decimal`. Decimal: số thập phân để tính tiền; ROUND_HALF_UP làm tròn phần tiền giảm theo nửa lên. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 6 | `from fastapi import HTTPException` | Import `HTTPException`. FastAPI: nhận HTTP, khai báo tham số, dependency, quyền và phản hồi; từng tên được giải thích bên dưới khi xuất hiện. HTTPException: Dừng luồng bằng lỗi HTTP với status_code/detail; không tự rollback. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 7 | `from sqlalchemy import func, select` | Import `func, select`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. func: Biểu diễn hàm SQL như count/sum/sysdatetime, thực thi tại SQL Server. select: Tạo truy vấn đọc; where/join/order_by bổ sung điều kiện. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 8 | `from sqlalchemy.orm import Session` | Import `Session`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. Session: Phiên SQLAlchemy được truyền xuyên luồng; đóng sau request, không mở phiên khác cho từng bước. | Thư viện Python hoặc ngoài dự án; không có bài source riêng ở lộ trình Backend. |
| 10 | `from app.models import BanThietKe, BienTheSanPham, ChiTietBanThietKe, ChiTietDonHang, ChiTietGioHang, MaGiamGia, VungThietKe` | Lấy `BanThietKe, BienTheSanPham, ChiTietBanThietKe, ChiTietDonHang, ChiTietGioHang, MaGiamGia, VungThietKe` từ module dự án `app.models`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [BanThietKe](35_MODELS_THIET_KE.md), [BienTheSanPham](34_MODELS_SAN_PHAM.md), [ChiTietBanThietKe](35_MODELS_THIET_KE.md), [ChiTietDonHang](30_MODELS_DON_HANG.md), [ChiTietGioHang](31_MODELS_GIO_HANG.md), [MaGiamGia](30_MODELS_DON_HANG.md), [VungThietKe](34_MODELS_SAN_PHAM.md) |
| 14 | `from app.schemas.bien_the_san_pham import GIA_TRI_INT_TOI_DA` | Lấy `GIA_TRI_INT_TOI_DA` từ module dự án `app.schemas.bien_the_san_pham`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [GIA_TRI_INT_TOI_DA](37_SCHEMAS_BIEN_THE_SAN_PHAM.md) |
| 15 | `from app.schemas.tinh_gia import PhiVungIn, ThongTinGiaAo` | Lấy `PhiVungIn, ThongTinGiaAo` từ module dự án `app.schemas.tinh_gia`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [PhiVungIn](49_SCHEMAS_TINH_GIA.md), [ThongTinGiaAo](49_SCHEMAS_TINH_GIA.md) |
| 16 | `from app.services.thiet_ke import dung_goc_nhin` | Lấy `dung_goc_nhin` từ module dự án `app.services.thiet_ke`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [dung_goc_nhin](23_SERVICES_THIET_KE.md) |
| 17 | `from app.services.san_xuat import doc_du_lieu_san_xuat` | Lấy `doc_du_lieu_san_xuat` từ module dự án `app.services.san_xuat`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [doc_du_lieu_san_xuat](24_SERVICES_SAN_XUAT.md) |
| 18 | `from app.services.vung_in import doc_vung_cat, kiem_tra_phan_giao` | Lấy `doc_vung_cat, kiem_tra_phan_giao` từ module dự án `app.services.vung_in`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint. | [doc_vung_cat](25_SERVICES_VUNG_IN.md), [kiem_tra_phan_giao](25_SERVICES_VUNG_IN.md) |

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

**app/services/tinh_gia.py, dòng 1–1:**

```python
"""Tính giá đơn hàng và áp dụng mã giảm giá trong giao dịch hiện tại."""
```

- Dòng 1: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.

Dòng 2–2: chỉ là khoảng trống phân tách trình bày.

**app/services/tinh_gia.py, dòng 3–3:**

```python
from collections.abc import Sequence
```

- Dòng 3: Import `Sequence`. Sequence: chú thích một dãy có thứ tự; không phải câu truy vấn.

**app/services/tinh_gia.py, dòng 4–4:**

```python
from decimal import ROUND_HALF_UP, Decimal
```

- Dòng 4: Import `ROUND_HALF_UP, Decimal`. Decimal: số thập phân để tính tiền; ROUND_HALF_UP làm tròn phần tiền giảm theo nửa lên.

Dòng 5–5: chỉ là khoảng trống phân tách trình bày.

**app/services/tinh_gia.py, dòng 6–6:**

```python
from fastapi import HTTPException
```

- Dòng 6: Import `HTTPException`. FastAPI: nhận HTTP, khai báo tham số, dependency, quyền và phản hồi; từng tên được giải thích bên dưới khi xuất hiện. HTTPException: Dừng luồng bằng lỗi HTTP với status_code/detail; không tự rollback.

**app/services/tinh_gia.py, dòng 7–7:**

```python
from sqlalchemy import func, select
```

- Dòng 7: Import `func, select`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. func: Biểu diễn hàm SQL như count/sum/sysdatetime, thực thi tại SQL Server. select: Tạo truy vấn đọc; where/join/order_by bổ sung điều kiện.

**app/services/tinh_gia.py, dòng 8–8:**

```python
from sqlalchemy.orm import Session
```

- Dòng 8: Import `Session`. SQLAlchemy: ánh xạ/truy vấn/giao dịch. Tạo câu select chưa đồng nghĩa thực hiện; execute/scalar/scalars/get mới dùng Session để lấy dữ liệu. Session: Phiên SQLAlchemy được truyền xuyên luồng; đóng sau request, không mở phiên khác cho từng bước.

Dòng 9–9: chỉ là khoảng trống phân tách trình bày.

**app/services/tinh_gia.py, dòng 10–13:**

```python
from app.models import (
    BanThietKe, BienTheSanPham, ChiTietBanThietKe, ChiTietDonHang,
    ChiTietGioHang, MaGiamGia, VungThietKe,
)
```

- Dòng 10: Lấy `BanThietKe, BienTheSanPham, ChiTietBanThietKe, ChiTietDonHang, ChiTietGioHang, MaGiamGia, VungThietKe` từ module dự án `app.models`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/services/tinh_gia.py, dòng 14–14:**

```python
from app.schemas.bien_the_san_pham import GIA_TRI_INT_TOI_DA
```

- Dòng 14: Lấy `GIA_TRI_INT_TOI_DA` từ module dự án `app.schemas.bien_the_san_pham`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/services/tinh_gia.py, dòng 15–15:**

```python
from app.schemas.tinh_gia import PhiVungIn, ThongTinGiaAo
```

- Dòng 15: Lấy `PhiVungIn, ThongTinGiaAo` từ module dự án `app.schemas.tinh_gia`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/services/tinh_gia.py, dòng 16–16:**

```python
from app.services.thiet_ke import dung_goc_nhin
```

- Dòng 16: Lấy `dung_goc_nhin` từ module dự án `app.services.thiet_ke`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/services/tinh_gia.py, dòng 17–17:**

```python
from app.services.san_xuat import doc_du_lieu_san_xuat
```

- Dòng 17: Lấy `doc_du_lieu_san_xuat` từ module dự án `app.services.san_xuat`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

**app/services/tinh_gia.py, dòng 18–18:**

```python
from app.services.vung_in import doc_vung_cat, kiem_tra_phan_giao
```

- Dòng 18: Lấy `doc_vung_cat, kiem_tra_phan_giao` từ module dự án `app.services.vung_in`. Các kiểu Model/Schema dùng để khai báo và kiểm dữ liệu; import không tự thực hiện endpoint.

Dòng 19–20: chỉ là khoảng trống phân tách trình bày.

### Hàm `tinh_don_gia` — dòng 21–81

**Nhiệm vụ theo source:** Lấy giá từ CSDL, mỗi vùng có thành phần chỉ tính một lần cho một áo.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- **Chú thích trả về:** `ThongTinGiaAo`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `phien_csdl` | `Session` | `Không có — bắt buộc khi gọi trực tiếp` | Session do bên gọi truyền, tiếp tục cùng giao dịch; không tự nhận từ khách. |
| `bien_the` | `BienTheSanPham` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu do bên gọi truyền; đối chiếu bảng nơi gọi và biểu thức sử dụng bên dưới. |
| `ma_nguoi_dung` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Mã tài khoản/chủ sở hữu; ở API bảo vệ thường lấy từ người dùng đã xác thực. |
| `ma_ban_thiet_ke` | `int \| None` | `None` | Mã bản thiết kế, không phải mã một thành phần. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [doc_vung_cat](25_SERVICES_VUNG_IN.md) — source dòng 12; xem thân hàm đó để theo tiếp tác động.
- [doc_du_lieu_san_xuat](24_SERVICES_SAN_XUAT.md) — source dòng 69; xem thân hàm đó để theo tiếp tác động.
- [dung_goc_nhin](23_SERVICES_THIET_KE.md) — source dòng 21; xem thân hàm đó để theo tiếp tác động.
- [kiem_tra_phan_giao](25_SERVICES_VUNG_IN.md) — source dòng 73; xem thân hàm đó để theo tiếp tác động.
- [PhiVungIn](49_SCHEMAS_TINH_GIA.md) — source dòng 12; xem thân hàm đó để theo tiếp tác động.
- [ThongTinGiaAo](49_SCHEMAS_TINH_GIA.md) — source dòng 18; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- [app/services/gio_hang.py](16_SERVICES_GIO_HANG.md) — import ở dòng 21; gọi ở dòng 59, 274; tham chiếu ở dòng 59, 274.
- [app/services/tinh_gia.py](17_SERVICES_TINH_GIA.md) — gọi ở dòng 94.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.BanThietKe`, `dbo.BienTheSanPham`, `dbo.ChiTietBanThietKe`, `dbo.VungThietKe`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 38 | `422` | `'Bản thiết kế không thuộc bạn hoặc không đúng sản phẩm'` |
| 49 | `409` | `'Thiết kế chưa có thành phần xác định vùng in'` |
| 57 | `409` | `'Có thành phần thiết kế chưa xác định vùng in'` |
| 59 | `422` | `'Vùng in không thuộc sản phẩm của bản thiết kế'` |
| 64 | `409` | `'Thiếu vùng cắt đã bảo toàn của bản thiết kế'` |
| 66 | `409` | `'Vùng in không khớp góc nhìn của thành phần thiết kế'` |
| 69 | `409` | `'Vùng in đang dùng chưa được thiết lập giá'` |
| 78 | `422` | `'Đơn giá vượt giới hạn cho phép'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/services/tinh_gia.py, dòng 21–38:**

```python
def tinh_don_gia(
    phien_csdl: Session,
    bien_the: BienTheSanPham,
    ma_nguoi_dung: int,
    ma_ban_thiet_ke: int | None = None,
) -> ThongTinGiaAo:
    """Lấy giá từ CSDL, mỗi vùng có thành phần chỉ tính một lần cho một áo."""
    cac_vung_in = []
    if ma_ban_thiet_ke is not None:
        ban_thiet_ke = phien_csdl.scalar(
            select(BanThietKe).where(
                BanThietKe.ma_ban_thiet_ke == ma_ban_thiet_ke,
                BanThietKe.ma_nguoi_dung == ma_nguoi_dung,
                BanThietKe.ma_san_pham == bien_the.ma_san_pham,
            ).with_hint(BanThietKe.__table__, "WITH (HOLDLOCK)", dialect_name="mssql")
        )
        if ban_thiet_ke is None:
            raise HTTPException(status_code=422, detail="Bản thiết kế không thuộc bạn hoặc không đúng sản phẩm")
```

- Dòng 27: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 28: Tính vế phải rồi gán cho `cac_vung_in`: `[]`. Tạo cấu trúc dữ liệu trong bộ nhớ; chưa ghi DB. 
- Dòng 29: Kiểm điều kiện `ma_ban_thiet_ke is not None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 30: Tính vế phải rồi gán cho `ban_thiet_ke`: `phien_csdl.scalar(select(BanThietKe).where(BanThietKe.ma_ban_thiet_ke == ma_ban_thiet_ke, BanThietKe.ma_nguoi_dung == ma_nguoi_dung, BanThietKe.ma_san_pham == bien_the.ma_san_pham).with_hint(BanThietKe.__table__, 'WITH (… (xem đầy đủ trong khối source)`. 
  - `phien_csdl.scalar`: Với Session.scalar: thực hiện câu và lấy giá trị đầu của hàng đầu hoặc None. Khi func.scalar_subquery/biểu thức khác thì đọc đúng ngữ cảnh, không tự coi là chạy Session.
  - `select(BanThietKe).where(BanThietKe.ma_ban_thiet_ke == ma_ban_thiet_ke, BanThietKe.ma_nguoi_dung == ma_nguoi_dung, BanThietKe.ma_san_pham == bien_the.ma_san_pham).with_hint`: Gắn gợi ý SQL Server: HOLDLOCK giữ khóa đọc theo phạm vi giao dịch; UPDLOCK khóa cập nhật; ROWLOCK yêu cầu ưu tiên khóa dòng, vẫn có thể nâng cấp khóa.
  - `select(BanThietKe).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
- Dòng 37: Kiểm điều kiện `ban_thiet_ke is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 38: Ném `HTTPException(status_code=422, detail='Bản thiết kế không thuộc bạn hoặc không đúng sản phẩm')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.

**app/services/tinh_gia.py, dòng 39–56:**

```python
        cac_thanh_phan = phien_csdl.execute(
            select(ChiTietBanThietKe, VungThietKe)
            .outerjoin(VungThietKe, ChiTietBanThietKe.ma_vung_thiet_ke == VungThietKe.ma_vung_thiet_ke)
            .where(ChiTietBanThietKe.ma_ban_thiet_ke == ma_ban_thiet_ke)
            .order_by(ChiTietBanThietKe.ma_chi_tiet.asc())
            .with_hint(ChiTietBanThietKe.__table__, "WITH (HOLDLOCK)", dialect_name="mssql")
            .with_hint(VungThietKe.__table__, "WITH (HOLDLOCK)", dialect_name="mssql")
        ).all()
        # Dữ liệu mặt áo cũ chưa ánh xạ thành phần không đủ để xác định phí.
        if not cac_thanh_phan and (ban_thiet_ke.du_lieu_mat_truoc or ban_thiet_ke.du_lieu_mat_sau):
            raise HTTPException(status_code=409, detail="Thiết kế chưa có thành phần xác định vùng in")
        cac_vung_bao_toan = None
        if ban_thiet_ke.du_lieu_san_xuat is not None and doc_vung_cat(ban_thiet_ke) is not None:
            du_lieu_goc = doc_du_lieu_san_xuat(ban_thiet_ke)
            cac_vung_bao_toan = {v.ma_vung_thiet_ke: v for v in du_lieu_goc.vung_in}
        cac_ma_da_tinh = set()
        for thanh_phan, vung in cac_thanh_phan:
            if thanh_phan.ma_vung_thiet_ke is None or vung is None:
```

- Dòng 39: Tính vế phải rồi gán cho `cac_thanh_phan`: `phien_csdl.execute(select(ChiTietBanThietKe, VungThietKe).outerjoin(VungThietKe, ChiTietBanThietKe.ma_vung_thiet_ke == VungThietKe.ma_vung_thiet_ke).where(ChiTietBanThietKe.ma_ban_thiet_ke == ma_ban_thiet_ke).order_by(Ch… (xem đầy đủ trong khối source)`. 
  - `phien_csdl.execute(select(ChiTietBanThietKe, VungThietKe).outerjoin(VungThietKe, ChiTietBanThietKe.ma_vung_thiet_ke == VungThietKe.ma_vung_thiet_ke).where(ChiTietBanThietKe.ma_ban_thiet_ke == ma_ban_thiet_ke).order_by(ChiTietBanThietKe.ma_chi_tiet.asc()).with_hint(ChiTietBanThietKe.__table__, 'WITH (HOLDLOCK)', dialect_name='mssql').with_hint(VungThietKe.__table__, 'WITH (HOLDLOCK)', dialect_name='mssql')).all`: Thu hết các phần tử kết quả. Danh sách rỗng hợp lệ; không đồng nghĩa404 nếu code không chủ động báo.
  - `phien_csdl.execute`: Thực hiện câu SQLAlchemy trong Session; kết quả có thể là các hàng, cần scalars/mappings theo cách lấy dữ liệu.
  - `select(ChiTietBanThietKe, VungThietKe).outerjoin(VungThietKe, ChiTietBanThietKe.ma_vung_thiet_ke == VungThietKe.ma_vung_thiet_ke).where(ChiTietBanThietKe.ma_ban_thiet_ke == ma_ban_thiet_ke).order_by(ChiTietBanThietKe.ma_chi_tiet.asc()).with_hint(ChiTietBanThietKe.__table__, 'WITH (HOLDLOCK)', dialect_name='mssql').with_hint`: Gắn gợi ý SQL Server: HOLDLOCK giữ khóa đọc theo phạm vi giao dịch; UPDLOCK khóa cập nhật; ROWLOCK yêu cầu ưu tiên khóa dòng, vẫn có thể nâng cấp khóa.
  - `select(ChiTietBanThietKe, VungThietKe).outerjoin(VungThietKe, ChiTietBanThietKe.ma_vung_thiet_ke == VungThietKe.ma_vung_thiet_ke).where(ChiTietBanThietKe.ma_ban_thiet_ke == ma_ban_thiet_ke).order_by(ChiTietBanThietKe.ma_chi_tiet.asc()).with_hint`: Gắn gợi ý SQL Server: HOLDLOCK giữ khóa đọc theo phạm vi giao dịch; UPDLOCK khóa cập nhật; ROWLOCK yêu cầu ưu tiên khóa dòng, vẫn có thể nâng cấp khóa.
  - `select(ChiTietBanThietKe, VungThietKe).outerjoin(VungThietKe, ChiTietBanThietKe.ma_vung_thiet_ke == VungThietKe.ma_vung_thiet_ke).where(ChiTietBanThietKe.ma_ban_thiet_ke == ma_ban_thiet_ke).order_by`: Sắp xếp ổn định theo cột, asc tăng/desc giảm; đặc biệt quan trọng khi chọn giỏ mới nhất hoặc thứ tự khóa.
  - `select(ChiTietBanThietKe, VungThietKe).outerjoin(VungThietKe, ChiTietBanThietKe.ma_vung_thiet_ke == VungThietKe.ma_vung_thiet_ke).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
  - `select(ChiTietBanThietKe, VungThietKe).outerjoin`: Nối trái để giữ hàng chính khi thiếu liên kết; code phải xử lý giá trị None phía được nối.
- Dòng 48: Kiểm điều kiện `not cac_thanh_phan and (ban_thiet_ke.du_lieu_mat_truoc or ban_thiet_ke.du_lieu_mat_sau)`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 49: Ném `HTTPException(status_code=409, detail='Thiết kế chưa có thành phần xác định vùng in')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 50: Tính vế phải rồi gán cho `cac_vung_bao_toan`: `None`. 
- Dòng 51: Kiểm điều kiện `ban_thiet_ke.du_lieu_san_xuat is not None and doc_vung_cat(ban_thiet_ke) is not None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 52: Tính vế phải rồi gán cho `du_lieu_goc`: `doc_du_lieu_san_xuat(ban_thiet_ke)`. 
- Dòng 53: Tính vế phải rồi gán cho `cac_vung_bao_toan`: `{v.ma_vung_thiet_ke: v for v in du_lieu_goc.vung_in}`. 
  - Biểu thức tạo dict bằng cách duyệt `du_lieu_goc.vung_in` với tên `v`. Generator cho từng phần tử khi được tiêu thụ; list/dict/set tạo tập kết quả trong bộ nhớ.
- Dòng 54: Tính vế phải rồi gán cho `cac_ma_da_tinh`: `set()`. 
- Dòng 55: Duyệt `cac_thanh_phan`; mỗi lượt gán cho `(thanh_phan, vung)`, rồi chạy thân. Tách nhiều biến từ tuple/cặp không phải nhiều request; break/continue/return trong thân quyết định khi nào dừng.
- Dòng 56: Kiểm điều kiện `thanh_phan.ma_vung_thiet_ke is None or vung is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.

**app/services/tinh_gia.py, dòng 57–74:**

```python
                raise HTTPException(status_code=409, detail="Có thành phần thiết kế chưa xác định vùng in")
            if vung.ma_san_pham != bien_the.ma_san_pham:
                raise HTTPException(status_code=422, detail="Vùng in không thuộc sản phẩm của bản thiết kế")
            vung_kiem_tra = vung
            if cac_vung_bao_toan is not None:
                vung_kiem_tra = cac_vung_bao_toan.get(vung.ma_vung_thiet_ke)
                if vung_kiem_tra is None:
                    raise HTTPException(409, "Thiếu vùng cắt đã bảo toàn của bản thiết kế")
            if not dung_goc_nhin(thanh_phan.mat_thiet_ke, vung_kiem_tra.vi_tri):
                raise HTTPException(status_code=409, detail="Vùng in không khớp góc nhìn của thành phần thiết kế")
            kiem_tra_phan_giao(ban_thiet_ke, thanh_phan, vung_kiem_tra)
            if vung.gia_in is None:
                raise HTTPException(status_code=409, detail="Vùng in đang dùng chưa được thiết lập giá")
            if vung.ma_vung_thiet_ke not in cac_ma_da_tinh:
                cac_ma_da_tinh.add(vung.ma_vung_thiet_ke)
                cac_vung_in.append(PhiVungIn(
                    ma_vung_thiet_ke=vung.ma_vung_thiet_ke, vi_tri=vung_kiem_tra.vi_tri, gia_in=vung.gia_in,
                ))
```

- Dòng 57: Ném `HTTPException(status_code=409, detail='Có thành phần thiết kế chưa xác định vùng in')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 58: Kiểm điều kiện `vung.ma_san_pham != bien_the.ma_san_pham`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 59: Ném `HTTPException(status_code=422, detail='Vùng in không thuộc sản phẩm của bản thiết kế')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 60: Tính vế phải rồi gán cho `vung_kiem_tra`: `vung`. 
- Dòng 61: Kiểm điều kiện `cac_vung_bao_toan is not None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 62: Tính vế phải rồi gán cho `vung_kiem_tra`: `cac_vung_bao_toan.get(vung.ma_vung_thiet_ke)`. 
  - `cac_vung_bao_toan.get`: Đọc phần tử: Session.get(Model,id) tìm theo khóa chính; dict.get lấy giá trị hoặc mặc định. Đọc đúng đối tượng đứng trước .get.
- Dòng 63: Kiểm điều kiện `vung_kiem_tra is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 64: Ném `HTTPException(409, 'Thiếu vùng cắt đã bảo toàn của bản thiết kế')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 65: Kiểm điều kiện `not dung_goc_nhin(thanh_phan.mat_thiet_ke, vung_kiem_tra.vi_tri)`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 66: Ném `HTTPException(status_code=409, detail='Vùng in không khớp góc nhìn của thành phần thiết kế')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 67: Thực hiện `kiem_tra_phan_giao(ban_thiet_ke, thanh_phan, vung_kiem_tra)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
- Dòng 68: Kiểm điều kiện `vung.gia_in is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 69: Ném `HTTPException(status_code=409, detail='Vùng in đang dùng chưa được thiết lập giá')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 70: Kiểm điều kiện `vung.ma_vung_thiet_ke not in cac_ma_da_tinh`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 71: Thực hiện `cac_ma_da_tinh.add(vung.ma_vung_thiet_ke)`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `cac_ma_da_tinh.add`: Đưa đối tượng ORM vào Session để theo dõi/chèn khi flush. add tự nó chưa chứng minh bản ghi đã commit.
- Dòng 72: Thực hiện `cac_vung_in.append(PhiVungIn(ma_vung_thiet_ke=vung.ma_vung_thiet_ke, vi_tri=vung_kiem_tra.vi_tri, gia_in=vung.gia_in))`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `cac_vung_in.append`: Thêm một phần tử vào danh sách; không phải INSERT vào DB nếu đó chỉ là list thường.

**app/services/tinh_gia.py, dòng 75–81:**

```python
    phi_in = sum((vung.gia_in for vung in cac_vung_in), Decimal("0.00"))
    don_gia = bien_the.gia_ban + phi_in
    if don_gia > Decimal("9999999999999999.99"):
        raise HTTPException(status_code=422, detail="Đơn giá vượt giới hạn cho phép")
    return ThongTinGiaAo(
        gia_ao=bien_the.gia_ban, phi_in=phi_in, don_gia=don_gia, cac_vung_in=cac_vung_in,
    )
```

- Dòng 75: Tính vế phải rồi gán cho `phi_in`: `sum((vung.gia_in for vung in cac_vung_in), Decimal('0.00'))`. 
  - Biểu thức tạo generator bằng cách duyệt `cac_vung_in` với tên `vung`. Generator cho từng phần tử khi được tiêu thụ; list/dict/set tạo tập kết quả trong bộ nhớ.
  - `sum`: Cộng các giá trị; Python sum và func.sum SQL khác nơi thực hiện. Đọc đúng đối tượng gọi.
- Dòng 76: Tính vế phải rồi gán cho `don_gia`: `bien_the.gia_ban + phi_in`. 
- Dòng 77: Kiểm điều kiện `don_gia > Decimal('9999999999999999.99')`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 78: Ném `HTTPException(status_code=422, detail='Đơn giá vượt giới hạn cho phép')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 79: Kết thúc nhánh hiện tại và trả `ThongTinGiaAo(gia_ao=bien_the.gia_ban, phi_in=phi_in, don_gia=don_gia, cac_vung_in=cac_vung_in)`. 


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 29 `ma_ban_thiet_ke is not None`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Bỏ hoặc đảo điều kiện làm phần xử lý chỉ dành cho trường hợp đó chạy sai/không chạy.
- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 79 trả `ThongTinGiaAo(gia_ao=bien_the.gia_ban, phi_in=phi_in, don_gia=don_gia, cac_vung_in=cac_vung_in)`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [doc_vung_cat](25_SERVICES_VUNG_IN.md), [doc_du_lieu_san_xuat](24_SERVICES_SAN_XUAT.md), [dung_goc_nhin](23_SERVICES_THIET_KE.md), [kiem_tra_phan_giao](25_SERVICES_VUNG_IN.md), [PhiVungIn](49_SCHEMAS_TINH_GIA.md), [ThongTinGiaAo](49_SCHEMAS_TINH_GIA.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 82–83: chỉ là khoảng trống phân tách trình bày.

### Hàm `tinh_tien_hang` — dòng 84–112

**Nhiệm vụ theo source:** Tính tiền hàng theo giá biến thể và tạo các dòng đơn hàng.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- **Chú thích trả về:** `tuple[list[ChiTietDonHang], Decimal]`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `cac_dong_gio` | `Sequence[ChiTietGioHang]` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu do bên gọi truyền; đối chiếu bảng nơi gọi và biểu thức sử dụng bên dưới. |
| `bien_the_theo_ma` | `dict[int, BienTheSanPham]` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu do bên gọi truyền; đối chiếu bảng nơi gọi và biểu thức sử dụng bên dưới. |
| `phien_csdl` | `Session` | `Không có — bắt buộc khi gọi trực tiếp` | Session do bên gọi truyền, tiếp tục cùng giao dịch; không tự nhận từ khách. |
| `ma_nguoi_dung` | `int` | `Không có — bắt buộc khi gọi trực tiếp` | Mã tài khoản/chủ sở hữu; ở API bảo vệ thường lấy từ người dùng đã xác thực. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- [tinh_don_gia](17_SERVICES_TINH_GIA.md) — source dòng 21; xem thân hàm đó để theo tiếp tác động.
- [ChiTietDonHang](30_MODELS_DON_HANG.md) — source dòng 142; xem thân hàm đó để theo tiếp tác động.

**Ai gọi/đăng ký tên này?**

- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — import ở dòng 33; gọi ở dòng 126; tham chiếu ở dòng 126.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.BienTheSanPham`, `dbo.ChiTietDonHang`, `dbo.ChiTietGioHang`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 110 | `422` | `'Tiền hàng vượt giới hạn cho phép'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/services/tinh_gia.py, dòng 84–101:**

```python
def tinh_tien_hang(
    cac_dong_gio: Sequence[ChiTietGioHang],
    bien_the_theo_ma: dict[int, BienTheSanPham],
    phien_csdl: Session,
    ma_nguoi_dung: int,
) -> tuple[list[ChiTietDonHang], Decimal]:
    """Tính tiền hàng theo giá biến thể và tạo các dòng đơn hàng."""
    cac_chi_tiet_don = []
    tien_hang = Decimal("0.00")
    for dong in cac_dong_gio:
        bao_gia = tinh_don_gia(
            phien_csdl, bien_the_theo_ma[dong.ma_bien_the], ma_nguoi_dung, dong.ma_ban_thiet_ke
        )
        don_gia = bao_gia.don_gia
        thanh_tien = don_gia * dong.so_luong
        tien_hang += thanh_tien
        cac_chi_tiet_don.append(
            ChiTietDonHang(
```

- Dòng 90: Chuỗi mô tả/docstring: giúp giải thích ý định, không tự kiểm dữ liệu hoặc lưu DB.
- Dòng 91: Tính vế phải rồi gán cho `cac_chi_tiet_don`: `[]`. Tạo cấu trúc dữ liệu trong bộ nhớ; chưa ghi DB. 
- Dòng 92: Tính vế phải rồi gán cho `tien_hang`: `Decimal('0.00')`. 
- Dòng 93: Duyệt `cac_dong_gio`; mỗi lượt gán cho `dong`, rồi chạy thân. Tách nhiều biến từ tuple/cặp không phải nhiều request; break/continue/return trong thân quyết định khi nào dừng.
- Dòng 94: Tính vế phải rồi gán cho `bao_gia`: `tinh_don_gia(phien_csdl, bien_the_theo_ma[dong.ma_bien_the], ma_nguoi_dung, dong.ma_ban_thiet_ke)`. 
- Dòng 97: Tính vế phải rồi gán cho `don_gia`: `bao_gia.don_gia`. 
- Dòng 98: Tính vế phải rồi gán cho `thanh_tien`: `don_gia * dong.so_luong`. 
- Dòng 99: Cập nhật tích lũy `tien_hang` bằng phép `tien_hang += thanh_tien`. Nếu là thuộc tính ORM, thay đổi còn trong Session tới khi bên quản lý giao dịch flush/commit; không tự ghi bền ở phép gán.
- Dòng 100: Thực hiện `cac_chi_tiet_don.append(ChiTietDonHang(ma_bien_the=dong.ma_bien_the, ma_ban_thiet_ke=dong.ma_ban_thiet_ke, so_luong=dong.so_luong, don_gia=don_gia, thanh_tien=thanh_tien))`. Xem ý nghĩa lời gọi tại mục cú pháp và liên kết hàm; chỉ dòng này không tự chứng minh cả nghiệp vụ đã hoàn tất.
  - `cac_chi_tiet_don.append`: Thêm một phần tử vào danh sách; không phải INSERT vào DB nếu đó chỉ là list thường.

**app/services/tinh_gia.py, dòng 102–112:**

```python
                ma_bien_the=dong.ma_bien_the,
                ma_ban_thiet_ke=dong.ma_ban_thiet_ke,
                so_luong=dong.so_luong,
                don_gia=don_gia,
                thanh_tien=thanh_tien,
            )
        )
    if tien_hang > Decimal("9999999999999999.99"):
        raise HTTPException(status_code=422, detail="Tiền hàng vượt giới hạn cho phép")

    return cac_chi_tiet_don, tien_hang
```

- Dòng 109: Kiểm điều kiện `tien_hang > Decimal('9999999999999999.99')`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 110: Ném `HTTPException(status_code=422, detail='Tiền hàng vượt giới hạn cho phép')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 112: Kết thúc nhánh hiện tại và trả `(cac_chi_tiet_don, tien_hang)`. Trả một tuple gồm nhiều kết quả, bên gọi có thể tách thành nhiều biến.


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 109 `tien_hang > Decimal('9999999999999999.99')`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 112 trả `(cac_chi_tiet_don, tien_hang)`
- Hỏi: Muốn xem kiểm tra sâu hơn thì mở đâu?
  - Đáp: Theo [tinh_don_gia](17_SERVICES_TINH_GIA.md), [ChiTietDonHang](30_MODELS_DON_HANG.md); đó là các đích dự án thấy trong lời gọi/dependency, không tự dựng tên hàm khác.
Dòng 113–114: chỉ là khoảng trống phân tách trình bày.

### Hàm `_ap_dung_ma_giam_gia` — dòng 115–151

**Nhiệm vụ theo source:** Hàm phụ thực hiện các bước theo phần thân bên dưới; tên `_ap_dung_ma_giam_gia` không tự tạo endpoint.

- **Endpoint/HTTP:** không có decorator HTTP riêng. Đây là hàm nội bộ/dependency; xem nơi gọi trước khi kết luận quyền.
- **Chú thích trả về:** `Decimal`

| Tham số | Kiểu | Mặc định | Nguồn và ý nghĩa |
| --- | --- | --- | --- |
| `phien_csdl` | `Session` | `Không có — bắt buộc khi gọi trực tiếp` | Session do bên gọi truyền, tiếp tục cùng giao dịch; không tự nhận từ khách. |
| `ma_giam_gia` | `int \| None` | `Không có — bắt buộc khi gọi trực tiếp` | Dữ liệu do bên gọi truyền; đối chiếu bảng nơi gọi và biểu thức sử dụng bên dưới. |
| `tien_hang` | `Decimal` | `Không có — bắt buộc khi gọi trực tiếp` | Tổng tiền các dòng trước phí vận chuyển/giảm cấp đơn. |

**Các hàm/lớp dự án được gọi trực tiếp hoặc dùng qua dependency:**

- Không xác định lời gọi đích nội bộ khác từ các tên import/tên gọi tường minh; lời gọi thư viện/động được đọc ngay trong khối source.

**Ai gọi/đăng ký tên này?**

- [app/services/don_hang.py](19_SERVICES_DON_HANG.md) — import ở dòng 33; gọi ở dòng 130; tham chiếu ở dòng 130.

**Model/bảng xuất hiện trực tiếp trong hàm:** `dbo.MaGiamGia`. Có tên Model có thể là annotation/đối tượng đầu vào; chỉ các đoạn Session/query hoặc thay thuộc tính ORM bên dưới mới xác định đọc/ghi. API gọi Services có thể tác động gián tiếp qua liên kết trên.

**Mốc giao dịch/Session trong thân:** Không có lời gọi quản lý ghi/commit trực tiếp trên phien_csdl trong hàm; không tự kết luận service được gọi cũng không commit.

| Dòng ném/tạo lỗi HTTP | Mã | Detail đúng trong source |
| --- | --- | --- |
| 133 | `409` | `'Mã giảm giá không áp dụng được cho đơn hàng'` |
| 137 | `409` | `'Mã giảm giá đã hết lượt sử dụng'` |
| 145 | `409` | `'Loại mã giảm giá không hợp lệ'` |

Các lỗi này chỉ liệt kê trong thân hàm; lỗi từ dependency/Schema/hàm được gọi xem ở bài đích. Chi tiết động/f-string còn phụ thuộc giá trị khi chạy.

**app/services/tinh_gia.py, dòng 115–132:**

```python
def _ap_dung_ma_giam_gia(
    phien_csdl: Session, ma_giam_gia: int | None, tien_hang: Decimal,
) -> Decimal:
    if ma_giam_gia is None:
        return Decimal("0.00")

    ma_ap_dung = phien_csdl.scalar(
        select(MaGiamGia)
        .where(
            MaGiamGia.ma_giam_gia == ma_giam_gia,
            MaGiamGia.trang_thai == 1,
            MaGiamGia.ngay_bat_dau <= func.sysdatetime(),
            MaGiamGia.ngay_ket_thuc >= func.sysdatetime(),
            MaGiamGia.gia_tri_don_toi_thieu <= tien_hang,
        )
        .with_hint(MaGiamGia.__table__, "WITH (UPDLOCK, ROWLOCK)", dialect_name="mssql")
    )
    if ma_ap_dung is None:
```

- Dòng 118: Kiểm điều kiện `ma_giam_gia is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 119: Kết thúc nhánh hiện tại và trả `Decimal('0.00')`. 
- Dòng 121: Tính vế phải rồi gán cho `ma_ap_dung`: `phien_csdl.scalar(select(MaGiamGia).where(MaGiamGia.ma_giam_gia == ma_giam_gia, MaGiamGia.trang_thai == 1, MaGiamGia.ngay_bat_dau <= func.sysdatetime(), MaGiamGia.ngay_ket_thuc >= func.sysdatetime(), MaGiamGia.gia_tri_do… (xem đầy đủ trong khối source)`. 
  - `select(MaGiamGia).where(MaGiamGia.ma_giam_gia == ma_giam_gia, MaGiamGia.trang_thai == 1, MaGiamGia.ngay_bat_dau <= func.sysdatetime(), MaGiamGia.ngay_ket_thuc >= func.sysdatetime(), MaGiamGia.gia_tri_don_toi_thieu <= tien_hang).with_hint`: Gắn gợi ý SQL Server: HOLDLOCK giữ khóa đọc theo phạm vi giao dịch; UPDLOCK khóa cập nhật; ROWLOCK yêu cầu ưu tiên khóa dòng, vẫn có thể nâng cấp khóa.
  - `select(MaGiamGia).where`: Bổ sung điều kiện SQL; nhiều đối số được kết hợp AND. Xóa điều kiện mã/chủ có thể truy cập nhầm hoặc ghi nhầm bản ghi.
  - `func.sysdatetime`: Hàm SQL lấy giờ tại SQL Server, không phải đồng hồ trình duyệt.
- Dòng 132: Kiểm điều kiện `ma_ap_dung is None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.

**app/services/tinh_gia.py, dòng 133–150:**

```python
        raise HTTPException(status_code=409, detail="Mã giảm giá không áp dụng được cho đơn hàng")

    gioi_han = ma_ap_dung.gioi_han_su_dung or GIA_TRI_INT_TOI_DA
    if ma_ap_dung.so_lan_da_dung >= gioi_han:
        raise HTTPException(status_code=409, detail="Mã giảm giá đã hết lượt sử dụng")

    loai_giam_gia = ma_ap_dung.loai_giam_gia.strip().lower()
    if loai_giam_gia == "phan_tram":
        tien_giam = tien_hang * ma_ap_dung.gia_tri_giam / Decimal("100")
    elif loai_giam_gia == "so_tien":
        tien_giam = ma_ap_dung.gia_tri_giam
    else:
        raise HTTPException(status_code=409, detail="Loại mã giảm giá không hợp lệ")
    if ma_ap_dung.giam_toi_da is not None:
        tien_giam = min(tien_giam, ma_ap_dung.giam_toi_da)
    tien_giam = min(tien_hang, tien_giam).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
    ma_ap_dung.so_lan_da_dung += 1
    ma_ap_dung.ngay_cap_nhat = func.sysdatetime()
```

- Dòng 133: Ném `HTTPException(status_code=409, detail='Mã giảm giá không áp dụng được cho đơn hàng')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 135: Tính vế phải rồi gán cho `gioi_han`: `ma_ap_dung.gioi_han_su_dung or GIA_TRI_INT_TOI_DA`. 
- Dòng 136: Kiểm điều kiện `ma_ap_dung.so_lan_da_dung >= gioi_han`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp. Nhánh này dừng bằng raise; bỏ điều kiện có thể bỏ kiểm tra hoặc từ chối sai trường hợp. Đọc bảng lỗi để biết mã/detail.
- Dòng 137: Ném `HTTPException(status_code=409, detail='Mã giảm giá đã hết lượt sử dụng')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 139: Tính vế phải rồi gán cho `loai_giam_gia`: `ma_ap_dung.loai_giam_gia.strip().lower()`. 
- Dòng 140: Kiểm điều kiện `loai_giam_gia == 'phan_tram'`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 141: Tính vế phải rồi gán cho `tien_giam`: `tien_hang * ma_ap_dung.gia_tri_giam / Decimal('100')`. 
- Dòng 142: Kiểm điều kiện `loai_giam_gia == 'so_tien'`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 143: Tính vế phải rồi gán cho `tien_giam`: `ma_ap_dung.gia_tri_giam`. 
- Dòng 145: Ném `HTTPException(status_code=409, detail='Loại mã giảm giá không hợp lệ')`. Dừng đường thực hiện bình thường; chỉ chạy tiếp ở handler/finally phù hợp, không tự thay đổi mã HTTP ngoài đối tượng lỗi đã tạo.
- Dòng 146: Kiểm điều kiện `ma_ap_dung.giam_toi_da is not None`. Đúng thì chạy nhánh thụt lề; sai thì sang else/elif nếu có hoặc đi tiếp.
- Dòng 147: Tính vế phải rồi gán cho `tien_giam`: `min(tien_giam, ma_ap_dung.giam_toi_da)`. 
- Dòng 148: Tính vế phải rồi gán cho `tien_giam`: `min(tien_hang, tien_giam).quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)`. 
  - `min(tien_hang, tien_giam).quantize`: Làm tròn Decimal theo đơn vị và quy tắc chỉ định; ví dụ0.01 tương ứng2chữ số lẻ.
- Dòng 149: Cập nhật tích lũy `ma_ap_dung.so_lan_da_dung` bằng phép `ma_ap_dung.so_lan_da_dung += 1`. Nếu là thuộc tính ORM, thay đổi còn trong Session tới khi bên quản lý giao dịch flush/commit; không tự ghi bền ở phép gán.
- Dòng 150: Tính vế phải rồi gán cho `ma_ap_dung.ngay_cap_nhat`: `func.sysdatetime()`. 

**app/services/tinh_gia.py, dòng 151–151:**

```python
    return tien_giam
```

- Dòng 151: Kết thúc nhánh hiện tại và trả `tien_giam`. 


**Hỏi đáp ngay sau hàm:**

- Hỏi: Vì sao có điều kiện dòng 118 `ma_giam_gia is None`?
  - Đáp: Điều kiện chọn đúng trường hợp trước khi vào nhánh ở các dòng kế tiếp. Nhánh này có raise/return nên có thể dừng sớm; bỏ nó sẽ cho chạy tiếp với trường hợp lẽ ra phải xử lý riêng.
- Hỏi: Hàm có tự commit không?
  - Đáp: Không thấy phien_csdl.commit trong thân. Phải lần tới nơi gọi/hàm đích để xác định ai chốt; không gọi close hoặc gán ORM là commit.
- Hỏi: Đầu ra của hàm này là gì?
  - Đáp: dòng 119 trả `Decimal('0.00')`; dòng 151 trả `tien_giam`
Dòng 152–152: chỉ khoảng trống cuối file.

## Sơ đồ lần theo source

```mermaid
flowchart TD
    A0["tinh_don_gia"] --> B0["app/services/vung_in.py:doc_vung_cat"]
    A1["tinh_don_gia"] --> B1["app/services/san_xuat.py:doc_du_lieu_san_xuat"]
    A2["tinh_don_gia"] --> B2["app/services/thiet_ke.py:dung_goc_nhin"]
    A3["tinh_don_gia"] --> B3["app/services/vung_in.py:kiem_tra_phan_giao"]
    A4["tinh_don_gia"] --> B4["app/schemas/tinh_gia.py:PhiVungIn"]
    A5["tinh_don_gia"] --> B5["app/schemas/tinh_gia.py:ThongTinGiaAo"]
    A6["tinh_tien_hang"] --> B6["app/models/don_hang.py:ChiTietDonHang"]
```

Sơ đồ chỉ minh họa đường liên kết; thứ tự kiểm tra/nhánh lỗi cụ thể phải đọc theo khối source. Không giả định mọi dependency chạy sau kiểm body hoặc mọi hàm đều truy cập database.

## Ví dụ đọc luồng, không thực thi

**Đầu vào/tình huống:** Ví dụ số học giả định: GiaBan100000; vùng trước20000 chứa3lớp; tay10000 chứa1lớp.

**Kết quả theo nhánh source:** Phí in30000, đơn giá130000; lượng2 thành260000. Vùng trước chỉ tính một lần theo mã.

**Điểm cần giải thích:** Đơn đã đặt dùng giá đã lưu khi hiển thị, không lấy kết quả tính giá mới để thay giá lịch sử.

Các mã/giá/lượng ví dụ chỉ minh họa khi có ghi giả định, không phải dữ liệu thật vừa đọc. Không có request được gửi trong lượt viết bài.

## Năm câu vấn đáp cuối file

1. Chỉ vào `tinh_don_gia`: nhiệm vụ và nơi được gọi/import là gì? Nếu file không có hàm, vì sao cần nhận diện đúng điều đó?
2. Chọn một tham số/trường/biến trong đoạn source trên: dữ liệu đến từ đâu, kiểu gì, mặc định hay bắt buộc?
3. Chỉ một điều kiện/validator/constraint trong file: nó chặn điều gì, bỏ đi ảnh hưởng cụ thể thế nào? Nếu file không có, trách nhiệm đó nằm ở file nào liên quan?
4. File này có trực tiếp truy vấn/commit DB hoặc ghi file không? Chỉ đúng dòng; phân biệt khai báo Model/Schema và tác động thực tế.
5. Lần theo một lời gọi sang bài đích: đầu ra được bên gọi sử dụng ra sao, lỗi lan về đâu? Với gói trống, giải thích vì sao không có response nghiệp vụ.

## Tự kiểm trước khi bảo vệ

Đọc lại bảng tham số/thuộc tính và hỏi đáp ngay sau từng hàm/lớp. Không học thuộc tên rồi bỏ qua nhánh; cần chỉ được dòng điều kiện, return và nơi chốt giao dịch cụ thể.

Tài liệu phân tích tĩnh từ source; không xác nhận đã chạy API, xử lý ảnh, kiểm DB hoặc tình huống đồng thời. Không đọc .env hoặc đưa token/hash người thật vào bài. Chưa có bằng chứng runtime không được nói là đã kiểm thử thành công.
