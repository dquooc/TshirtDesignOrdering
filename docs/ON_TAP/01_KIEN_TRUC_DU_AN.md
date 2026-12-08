# Bài 1: Tổng quan kiến trúc dự án

> Xuất ngày 09/12/2026 (Asia/Saigon). Dưới đây giữ đầy đủ nội dung Bài 1 đã giải thích trong hội thoại, bao gồm lời dẫn, ví dụ, câu hỏi và lời kết. Những câu mô tả “lượt này” thuộc buổi giảng đã được ghi lại. Số dòng là mốc source khi giảng, không phải kết quả kiểm tra lại ở lần xuất tài liệu.
>
> [Về lộ trình ôn tập](00_LO_TRINH_ON_TAP.md)

Mình đã đọc yêu cầu, AGENTS.md, README.md, tài liệu nghiệp vụ và kiểm tra cấu trúc source hiện tại. Lượt này chỉ đọc, không sửa file, không đọc `.env`, không truy cập database hoặc chạy test.

Chúng ta bắt đầu **Bài 1: Tổng quan kiến trúc dự án**. Mục tiêu hôm nay là bạn hiểu **mỗi phần nằm ở đâu, làm nhiệm vụ gì và một yêu cầu đi qua hệ thống như thế nào**. Chưa cần học thuộc từng dòng của toàn bộ dự án.

**Lưu ý về tài liệu:** README.md còn ghi “chưa có Frontend”. Thực tế source đã có giao diện khách hàng, nhân viên, quản trị và Studio thiết kế. Khi bảo vệ, bạn nên mô tả theo source hiện tại.

---

**1. Kiến thức cơ bản cần biết**

Website TDO có ba phần chính:

| Phần | Hiểu đơn giản | Trong TDO |
|---|---|---|
| Frontend — giao diện phía người dùng | Phần chạy trong trình duyệt, nhận thao tác và hiển thị kết quả | Trang chủ, Studio, giỏ hàng, trang quản trị |
| Backend — phần xử lý phía máy chủ | Nhận yêu cầu, kiểm tra quyền và thực hiện nghiệp vụ | FastAPI và các file Python trong `app/` |
| Database — cơ sở dữ liệu | Lưu thông tin lâu dài | SQL Server lưu sản phẩm, thiết kế, giỏ hàng, đơn hàng |

Ví dụ: khách bấm **Thêm vào giỏ hàng**.

- Frontend gửi mã biến thể, mã thiết kế và số lượng.
- Backend kiểm tra người dùng, thiết kế, giá và tồn kho.
- Database lưu dòng giỏ hàng.
- Backend trả kết quả để Frontend thông báo.

**Trình duyệt không kết nối trực tiếp với SQL Server.**

Các công nghệ đang có trong source:

| Công nghệ | Vai trò |
|---|---|
| HTML, CSS, JavaScript thuần | Xây dựng giao diện và xử lý thao tác |
| Fabric.js 5.3.0 | Thao tác chữ, ảnh và Art trên Canvas thiết kế |
| Python | Ngôn ngữ lập trình Backend |
| FastAPI | Xây dựng API, tiếp nhận yêu cầu và trả dữ liệu |
| Uvicorn | Chạy ứng dụng FastAPI để nhận kết nối HTTP |
| Pydantic | Quy định và kiểm tra cấu trúc dữ liệu API |
| SQLAlchemy | Viết truy vấn và làm việc với dữ liệu bằng Python |
| pyodbc và ODBC Driver | Kết nối đến SQL Server |
| SQL Server | Lưu trữ dữ liệu nghiệp vụ |
| JWT và Argon2 | Xác thực bằng token và băm mật khẩu |
| Pillow và rembg | Xử lý ảnh, hỗ trợ xóa nền ảnh áo |
| Node.js | Chạy máy chủ phát triển Frontend và chuyển tiếp yêu cầu API |

Bạn cần phân biệt: **Node.js trong dự án này phục vụ Frontend và chuyển tiếp yêu cầu; nghiệp vụ đặt áo được xử lý bằng Python/FastAPI.**

---

**2. Cấu trúc thư mục thực tế**

Các thư mục quan trọng để ôn:

```text
TshirtDesignOrdering/
├── app/
│   ├── main.py
│   ├── api/
│   ├── core/
│   ├── db/
│   ├── models/
│   ├── schemas/
│   ├── services/
│   └── static/
│       ├── css/
│       ├── js/
│       ├── libs/
│       ├── hinh_anh/
│       └── trang/
│           ├── khach_hang/
│           ├── nhan_vien/
│           └── quan_tri/
├── database/
├── docs/
├── scripts/
├── uploads/
├── tests/
├── requirements.txt
└── README.md
```

Vai trò từng phần:

| Vị trí | Nhiệm vụ | Ví dụ thực tế |
|---|---|---|
| `app/main.py` | Tạo ứng dụng FastAPI và đăng ký các nhóm API | Đăng ký API sản phẩm, thiết kế, giỏ hàng |
| `app/api/` | Nhận yêu cầu HTTP, kiểm tra dữ liệu/quyền, trả kết quả | `gio_hang.py`, `thiet_ke.py` |
| `app/core/` | Các chức năng bảo mật dùng chung | `security.py`, `phan_quyen.py` |
| `app/db/` | Quản lý kết nối và phiên làm việc với database | `database.py` |
| `app/models/` | Mô tả cách lớp Python liên hệ với bảng database | `LoaiAo`, `BanThietKe`, `DonHang` |
| `app/schemas/` | Quy định dữ liệu nhận vào và trả ra của API | `ThemChiTietGioHang`, `ThongTinLoaiAo` |
| `app/services/` | Xử lý các nghiệp vụ có nhiều bước | Tính giá, đặt hàng, tồn kho, bảo toàn thiết kế |
| `app/static/` | Chứa giao diện và tài nguyên trình duyệt sử dụng | HTML, CSS, JS, Fabric.js, ảnh |
| `database/` | Script SQL khởi tạo hoặc cập nhật database | `01_KhoiTaoDatabase.sql` |
| `scripts/` | Các chương trình hỗ trợ chạy dự án | `chay_frontend.mjs` |
| `uploads/` | Chứa tài nguyên tải lên | Ảnh của khách hàng |
| `docs/` | Tài liệu nghiệp vụ và tiến độ | `NGHIEP_VU.md`, `FRONTEND.md` |
| `tests/` | Chứa mã kiểm thử đã có | Chúng ta không chạy trong buổi học |

Hai thuật ngữ dễ nhầm:

- **Model:** mô tả dữ liệu gắn với bảng database.
- **Schema:** mô tả dữ liệu được phép gửi vào hoặc trả ra API.

Ví dụ: `LoaiAo` là Model; `ThongTinLoaiAo` là Schema trả thông tin loại áo.

---

**3. Danh sách file cần mở trong VS Code**

Trong **Bài 1**, bạn chỉ cần mở những file sau. Số dòng tính theo source hiện tại.

| File và vị trí | Hôm nay cần nhìn phần nào? |
|---|---|
| [app/main.py:24](E:/DO_AN/TshirtDesignOrdering/TshirtDesignOrdering/app/main.py:24) | Tạo ứng dụng FastAPI |
| [app/main.py:45](E:/DO_AN/TshirtDesignOrdering/TshirtDesignOrdering/app/main.py:45) | Đăng ký các nhóm API |
| [app/api/loai_ao.py:21](E:/DO_AN/TshirtDesignOrdering/TshirtDesignOrdering/app/api/loai_ao.py:21) | Ví dụ một API đọc dữ liệu đơn giản |
| [app/models/san_pham.py:8](E:/DO_AN/TshirtDesignOrdering/TshirtDesignOrdering/app/models/san_pham.py:8) | Model `LoaiAo` |
| [app/schemas/loai_ao.py:40](E:/DO_AN/TshirtDesignOrdering/TshirtDesignOrdering/app/schemas/loai_ao.py:40) | Schema `ThongTinLoaiAo` |
| [app/db/database.py:43](E:/DO_AN/TshirtDesignOrdering/TshirtDesignOrdering/app/db/database.py:43) | Kết nối và cung cấp phiên database |
| [app/api/gio_hang.py:64](E:/DO_AN/TshirtDesignOrdering/TshirtDesignOrdering/app/api/gio_hang.py:64) | Ví dụ API gọi tầng Services |
| [app/services/gio_hang.py:245](E:/DO_AN/TshirtDesignOrdering/TshirtDesignOrdering/app/services/gio_hang.py:245) | Nơi thực hiện nghiệp vụ thêm giỏ |
| [app/static/js/api.js:9](E:/DO_AN/TshirtDesignOrdering/TshirtDesignOrdering/app/static/js/api.js:9) | Hàm Frontend gọi Backend |
| [scripts/chay_frontend.mjs:13](E:/DO_AN/TshirtDesignOrdering/TshirtDesignOrdering/scripts/chay_frontend.mjs:13) | Chuyển tiếp yêu cầu từ Frontend đến Backend |

Danh sách file sẽ ôn ở những bài sau:

| Bài | Nhóm file chính |
|---|---|
| 2 — Server và FastAPI | `app/main.py`, `scripts/chay_frontend.mjs`, `app/static/js/api.js` |
| 3 — Kết nối database | `app/db/database.py` và các vị trí sử dụng `Depends(lay_phien_csdl)` |
| 4 — Models và Schemas | Các file trong `app/models/` và `app/schemas/` |
| 5 — API và HTTP | Bắt đầu bằng `app/api/loai_ao.py`, rồi đối chiếu các router khác |
| 6 — Xác thực, phân quyền | `app/api/auth.py`, `app/core/security.py`, `app/core/phan_quyen.py`, `app/static/js/xac_thuc.js` |
| 7 — Danh mục, sản phẩm | Các API `loai_ao.py`, `mau_sac.py`, `kich_thuoc.py`, `san_pham.py`, `bien_the_san_pham.py`, `hinh_anh_san_pham.py`, `vung_thiet_ke.py` |
| 8 — Thiết kế áo | `app/api/thiet_ke.py`, `app/api/anh_tai_len.py`, Services `thiet_ke.py`, `vung_in.py`, `tep_anh.py`, `xoa_nen_anh.py`, `san_xuat.py` |
| 9 — Giỏ hàng | API và Services `gio_hang.py`, Services `tinh_gia.py`, Schema `gio_hang.py` |
| 10 — Đặt hàng | API và Services `don_hang.py`, Services `ton_kho.py`, `tinh_gia.py`, `san_xuat.py` |
| 11 — Nhân viên | Các endpoint nhân viên trong `app/api/don_hang.py` và hàm Services tương ứng |
| 12 — Quản trị | `app/api/admin.py`, `app/api/thong_ke.py` và các API quản lý sản phẩm |
| 13 — Vấn đáp tổng hợp | Các file trên và script SQL liên quan |

Đây là danh sách định hướng, **hôm nay chưa cần đọc hết**.

---

**4. Điểm bắt đầu của Backend: `main.py`**

Tại `app/main.py`, dòng 24–27:

```python
app = FastAPI(
    title="T-shirt Design Ordering API",
    swagger_ui_parameters={"persistAuthorization": True},
)
```

Giải thích:

- `FastAPI(...)`: tạo ứng dụng Backend.
- `app`: biến giữ ứng dụng đó.
- `title`: tên hiển thị trong tài liệu API.
- `persistAuthorization`: cho Swagger UI giữ thông tin xác thực qua lần tải lại trang.

**Swagger UI** là giao diện tài liệu giúp xem và gọi API. Nó không phải giao diện mua áo của khách hàng.

Ở dòng 49 và 57:

```python
app.include_router(router_loai_ao)
```

```python
app.include_router(router_gio_hang)
```

`router` là **bộ định tuyến**, tức nhóm đường dẫn API liên quan đến một chức năng.

Hai dòng trên đưa nhóm API loại áo và giỏ hàng vào ứng dụng.

Bạn có thể giải thích khi bảo vệ:

> “File main.py là điểm tập hợp của Backend. Em tạo đối tượng FastAPI rồi đăng ký các router theo từng nhóm chức năng.”

Chúng ta sẽ giải thích toàn bộ `main.py` trong Bài 2.

---

**5. Đọc một API thật: lấy danh sách loại áo**

Đây là ví dụ nhỏ để thấy API, Model, Schema và database phối hợp.

Tại `app/api/loai_ao.py`, dòng 21:

```python
router = APIRouter(prefix="/loai-ao", tags=["loai-ao"])
```

- `APIRouter`: tạo một nhóm API.
- `prefix="/loai-ao"`: tiền tố đường dẫn của nhóm.
- `tags`: nhóm hiển thị trong tài liệu Swagger UI.

Hàm tại dòng 24–40:

```python
@router.get("", response_model=list[ThongTinLoaiAo])
def lay_danh_sach_loai_ao(
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> Sequence[LoaiAo]:
    """Lay cac loai ao dang hoat dong theo ma tang dan."""
    cau_lenh = (
        select(LoaiAo)
        .where(LoaiAo.trang_thai == 1)
        .order_by(LoaiAo.ma_loai_ao.asc())
    )
    try:
        return phien_csdl.execute(cau_lenh).scalars().all()
    except SQLAlchemyError as loi:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể đọc danh sách loại áo",
        ) from loi
```

Thông tin API:

| Nội dung | Giá trị thực tế |
|---|---|
| Tên hàm | `lay_danh_sach_loai_ao` |
| Phương thức HTTP | `GET` — lấy dữ liệu |
| Endpoint — đường dẫn API | `/loai-ao` |
| Quyền | Công khai, không yêu cầu đăng nhập tại endpoint này |
| Dữ liệu khách phải gửi | Không có body hoặc tham số bắt buộc |
| Tham số Python | `phien_csdl`, do FastAPI cung cấp |
| Bảng được đọc | `dbo.LoaiAo` |
| Kết quả | Danh sách loại áo đang hoạt động |
| Schema trả ra | `list[ThongTinLoaiAo]` |
| Thành công | HTTP `200` |
| Lỗi database được xử lý | HTTP `503`, kèm thông báo |

Giải thích từng nhóm lệnh:

**Nhóm khai báo API**

```python
@router.get("", response_model=list[ThongTinLoaiAo])
```

Dòng bắt đầu bằng `@` gọi là **decorator** — cú pháp gắn thêm cách hoạt động cho hàm phía dưới.

Ở đây, nó đăng ký hàm để xử lý `GET /loai-ao`. Chuỗi `""` nối với tiền tố `/loai-ao`, nên không tạo thêm phần đường dẫn.

`response_model` quy định cấu trúc dữ liệu trả về.

**Nhóm lấy phiên database**

```python
phien_csdl: Session = Depends(lay_phien_csdl)
```

`Depends` yêu cầu FastAPI lấy một phiên làm việc với database từ hàm `lay_phien_csdl`.

Khách hàng không gửi `phien_csdl` từ trình duyệt. Đây là đối tượng Backend tự chuẩn bị.

**Nhóm xây dựng truy vấn**

```python
select(LoaiAo)
.where(LoaiAo.trang_thai == 1)
.order_by(LoaiAo.ma_loai_ao.asc())
```

Nghĩa là:

1. Lấy dữ liệu loại áo.
2. Chỉ lấy loại đang hoạt động.
3. Sắp xếp mã loại áo tăng dần.

**Nhóm thực hiện truy vấn**

```python
phien_csdl.execute(cau_lenh).scalars().all()
```

- `execute`: thực hiện câu truy vấn.
- `scalars`: lấy các đối tượng `LoaiAo` từ kết quả.
- `all`: thu toàn bộ kết quả thành danh sách.

API này chỉ đọc dữ liệu nên không cần `commit()` để lưu thay đổi.

**Nhóm xử lý lỗi**

`except SQLAlchemyError` bắt lỗi từ thao tác database và chuyển thành thông báo API phù hợp.

---

**6. Model và Schema xuất hiện ở đâu trong ví dụ?**

Model `LoaiAo` nằm tại `app/models/san_pham.py`, bắt đầu dòng 8:

```python
class LoaiAo(Base):
    __tablename__ = "LoaiAo"
```

Dòng 15:

```python
ma_loai_ao = Column(
    "MaLoaiAo", Integer, primary_key=True, autoincrement=True
)
```

Dòng này thực tế nằm trên một dòng trong source; ở đây xuống dòng để dễ đọc.

Ý nghĩa:

- `ma_loai_ao`: tên thuộc tính dùng trong Python.
- `"MaLoaiAo"`: tên cột trong SQL Server.
- `Integer`: kiểu số nguyên.
- `primary_key=True`: đây là khóa chính, dùng xác định một bản ghi.
- `autoincrement=True`: mã được tăng tự động theo cấu hình tương ứng của bảng.

Model còn khai báo schema database là `dbo`, nên bảng đầy đủ là `dbo.LoaiAo`.

Schema trả thông tin nằm tại `app/schemas/loai_ao.py`, dòng 40–48:

```python
class ThongTinLoaiAo(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    ma_loai_ao: int
    ten_loai_ao: str
    mo_ta: str | None
    hinh_anh: str | None
    trang_thai: bool
    ngay_tao: datetime
```

Giải thích:

- `BaseModel`: lớp nền của Pydantic.
- `from_attributes=True`: cho phép đọc dữ liệu từ thuộc tính của đối tượng, chẳng hạn đối tượng SQLAlchemy.
- `int`: số nguyên.
- `str`: chuỗi văn bản.
- `str | None`: có thể là chuỗi hoặc không có giá trị.
- `bool`: đúng hoặc sai.
- `datetime`: ngày và giờ.

**Model biết dữ liệu nằm ở bảng/cột nào. Schema biết API phải trả những trường nào và kiểu dữ liệu gì.**

---

**7. Hàm được gọi từ đâu và gọi những hàm nào?**

Đường gọi thực tế từ trang chủ:

```text
trang_chu()
    → hàm tai() bên trong trang_chu()
    → doc_nhom_dang_ao()
    → goi_api('/loai-ao', ...)
    → máy chủ Frontend chuyển tiếp yêu cầu
    → FastAPI gọi lay_danh_sach_loai_ao()
    → SQLAlchemy đọc bảng LoaiAo
```

Các vị trí để bạn mở:

- `trang_chu()`: `app/static/js/khach_hang.js`, dòng 12.
- Hàm `tai()` gọi `doc_nhom_dang_ao()`: cùng file, dòng 81–85.
- `doc_nhom_dang_ao()`: `app/static/js/dang_ao.js`, dòng 29.

Code thật:

```javascript
export async function doc_nhom_dang_ao() {
    const ds = await Promise.all([
        goi_api('/san-pham',{xac_thuc:false}),
        goi_api('/loai-ao',{xac_thuc:false})
    ]);
    return nhom_theo_dang(ds[0],ds[1]);
}
```

Đoạn trên được xuống dòng cho dễ đọc, giữ nguyên nội dung lệnh.

Hàm này:

- Không nhận tham số.
- Gọi hai API để đọc sản phẩm và loại áo.
- `Promise.all` chờ hai yêu cầu cùng hoàn thành.
- Gọi `nhom_theo_dang` để ghép sản phẩm vào đúng loại áo.
- Trả kết quả bất đồng bộ, tức phải chờ dữ liệu tải xong.

Trong `app/static/js/api.js`, dòng 19, hàm `goi_api` sử dụng:

```javascript
const phan_hoi = await fetch('/api' + duong_dan, {
```

`fetch` là chức năng JavaScript gửi yêu cầu HTTP.

Vì vậy:

```javascript
goi_api('/loai-ao', {xac_thuc:false})
```

sẽ yêu cầu đường dẫn `/api/loai-ao` trên máy chủ Frontend.

---

**8. Luồng đi từ Frontend đến database**

```mermaid
flowchart TD
    A["Trình duyệt: JavaScript gọi /api/loai-ao"]
    B["Node.js cổng 5173: chuyển tiếp /loai-ao"]
    C["Uvicorn cổng 8000: nhận kết nối HTTP"]
    D["FastAPI: chọn router và hàm xử lý"]
    E["lay_danh_sach_loai_ao"]
    F["Session + SQLAlchemy"]
    G["pyodbc + ODBC Driver"]
    H[("SQL Server: dbo.LoaiAo")]
    I["Schema ThongTinLoaiAo → JSON"]
    J["Frontend hiển thị kết quả"]

    A --> B --> C --> D --> E --> F --> G --> H
    H --> F --> I --> B --> J
```

**Proxy — bộ chuyển tiếp yêu cầu** nằm trong `scripts/chay_frontend.mjs`.

Dòng 17–18:

```javascript
const dich = http.request({
    hostname:'127.0.0.1',
    port:8000,
    path:url.pathname.slice(4)+url.search,
    method:yeu_cau.method,
    headers:tieu_de
}, (tra_ve) => {
```

Ý nghĩa ở mức kiến trúc:

- Frontend nhận `/api/loai-ao`.
- Bỏ phần `/api`.
- Chuyển `/loai-ao` đến Backend ở cổng `8000`.

Do đó, `/api` ở đây là tiền tố của máy chủ chuyển tiếp, **không phải tiền tố router trong FastAPI**.

Bảng liên quan trực tiếp đến ví dụ:

| Đoạn xử lý | Truy cập database? | Bảng |
|---|---|---|
| JavaScript `goi_api` | Không trực tiếp | Không |
| Proxy Node.js | Không | Không |
| `lay_phien_csdl` | Cung cấp phiên làm việc | Không tự chọn một bảng nghiệp vụ |
| `lay_danh_sach_loai_ao` | Có | `dbo.LoaiAo` |
| `ThongTinLoaiAo` | Không tự truy vấn | Chỉ mô tả dữ liệu trả ra |

---

**9. Tầng Services dùng khi nào?**

Không phải API nào trong TDO cũng đi qua Services.

Ví dụ lấy loại áo ở trên khá đơn giản nên truy vấn trực tiếp trong file API. Với nghiệp vụ nhiều bước như giỏ hàng và đặt hàng, dự án đã tách sang Services.

Tại `app/api/gio_hang.py`, dòng 69–75:

```python
def them_chi_tiet_gio_hang(
    du_lieu: ThemChiTietGioHang,
    khach_hang: NguoiDung = Depends(yeu_cau_vai_tro("khach_hang")),
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinChiTietGioHang:
    """Them ao vao gio, giu dung ban thiet ke va khong tru ton kho."""
    return dich_vu_gio_hang.them_chi_tiet_gio_hang(
        du_lieu, khach_hang, phien_csdl
    )
```

Ở mức Bài 1, bạn chỉ cần hiểu ba đầu vào:

- `du_lieu`: thông tin thêm giỏ, đã có Schema quy định.
- `khach_hang`: tài khoản đã được xác thực và kiểm tra vai trò.
- `phien_csdl`: phiên database được truyền vào Services.

Hàm API gọi hàm cùng tên tại:

`app/services/gio_hang.py`, dòng 245.

Services tiếp tục đọc biến thể và gọi:

```python
bao_gia = tinh_don_gia(
    phien_csdl,
    bien_the,
    khach_hang.ma_nguoi_dung,
    du_lieu.ma_ban_thiet_ke
)
```

Đoạn này nằm ở dòng 274–276.

`bao_gia` là kết quả tính giá từ Backend. Việc tách này giúp phần tiếp nhận HTTP gọn hơn và phần nghiệp vụ được tập trung để sử dụng, kiểm tra và bảo trì.

Chúng ta chưa phân tích toàn bộ API thêm giỏ trong Bài 1; phần quyền, bảng liên quan, lỗi và tính giá sẽ được học đầy đủ ở Bài 9.

---

**10. Ví dụ đầu vào và kết quả đầu ra**

Với API lấy loại áo:

```http
GET /loai-ao
```

Không cần gửi nội dung yêu cầu.

Nếu chưa có loại áo nào đang hoạt động, kết quả hợp lệ là:

```json
[]
```

Nếu có dữ liệu, mỗi phần tử có cấu trúc như ví dụ sau.

**Đây là dữ liệu giả định để học cấu trúc, không phải kết quả vừa đọc từ database của bạn:**

```json
[
  {
    "ma_loai_ao": 101,
    "ten_loai_ao": "Áo Polo",
    "mo_ta": null,
    "hinh_anh": null,
    "trang_thai": true,
    "ngay_tao": "2026-12-08T09:00:00"
  }
]
```

Frontend nhận dữ liệu này để xử lý và dựng giao diện. API không trả sẵn một card HTML.

Nếu thao tác database phát sinh lỗi mà hàm bắt được:

```json
{
  "detail": "Không thể đọc danh sách loại áo"
}
```

Kèm mã HTTP `503` — dịch vụ tạm thời không đáp ứng được yêu cầu.

---

**11. Tại sao tổ chức code như vậy? Nếu bỏ thì sao?**

| Thành phần | Tại sao cần? | Nếu bỏ hoặc làm sai |
|---|---|---|
| `include_router` | Đưa nhóm API vào ứng dụng | Đường dẫn của nhóm đó không được đăng ký |
| Model | Liên hệ thuộc tính Python với bảng/cột | Truy vấn dùng `LoaiAo` không có ánh xạ cần thiết |
| Schema | Quy định dữ liệu đầu vào/đầu ra | Mất hợp đồng kiểm tra và cấu trúc dữ liệu tương ứng |
| Điều kiện `trang_thai == 1` | API công khai chỉ trả loại đang hoạt động | Loại đã ẩn cũng có thể xuất hiện |
| Phiên database | Cung cấp môi trường thực hiện truy vấn | Hàm không thể gọi truy vấn theo cách hiện tại |
| Đóng phiên sau yêu cầu | Giải phóng tài nguyên và trả kết nối khi phù hợp | Có nguy cơ giữ tài nguyên không cần thiết |
| Kiểm tra quyền Backend | Bảo vệ dữ liệu và thao tác | Chỉ ẩn nút Frontend không ngăn được người khác tự gọi API |
| Services cho nghiệp vụ phức tạp | Tập trung các bước xử lý liên quan | Dồn tất cả vào router sẽ khó theo dõi và dùng lại |

Về lựa chọn công nghệ, source không ghi đầy đủ lý do ban đầu của tác giả. Bạn có thể giải thích **sự phù hợp với đồ án** như sau:

- **FastAPI:** phù hợp xây dựng API bằng Python; kết hợp khai báo kiểu dữ liệu và Pydantic; có tài liệu API tự động; hỗ trợ các thành phần dùng chung qua `Depends`.
- **SQL Server:** phù hợp dữ liệu có quan hệ như sản phẩm–biến thể–đơn hàng; có khóa chính, khóa ngoại và giao dịch để bảo vệ dữ liệu.
- **SQLAlchemy:** giúp làm việc với các bảng bằng đối tượng và câu truy vấn Python, đồng thời quản lý phiên làm việc.
- **JavaScript thuần:** phù hợp kiến trúc hiện tại và giúp theo dõi trực tiếp thao tác giao diện đến lời gọi API.

Không nên trả lời “FastAPI bảo đảm mọi yêu cầu đều nhanh” hoặc “dùng SQLAlchemy thì không cần hiểu SQL”. Bạn vẫn cần hiểu cách truy vấn và tổ chức nghiệp vụ.

---

**12. Câu hỏi giảng viên có thể hỏi và câu trả lời ngắn**

**Hỏi: Dự án em sử dụng kiến trúc gì?**

> Dự án có Frontend giao tiếp với Backend qua HTTP API. Backend chia thành router API, các thành phần bảo mật và database, Models, Schemas và Services cho nghiệp vụ phức tạp. Dữ liệu được lưu trong SQL Server.

**Hỏi: Frontend có truy cập SQL Server trực tiếp không?**

> Không. Frontend gửi yêu cầu đến Backend. Backend kiểm tra dữ liệu, quyền truy cập rồi làm việc với SQL Server.

**Hỏi: `models` và `schemas` khác nhau như thế nào?**

> Models ánh xạ bảng database sang lớp Python. Schemas quy định và kiểm tra cấu trúc dữ liệu API nhận vào hoặc trả ra.

**Hỏi: Tất cả API của em có đi qua Services không?**

> Không. CRUD đơn giản có thể truy vấn ngay trong router. Các nghiệp vụ nhiều bước như giỏ hàng, đặt hàng, tính giá và bảo toàn thiết kế được tách sang Services.

**Hỏi: Node.js làm gì khi Backend đã dùng FastAPI?**

> Node.js chạy máy chủ phát triển để phục vụ HTML, CSS, JavaScript và chuyển tiếp các yêu cầu `/api` đến FastAPI. Nghiệp vụ chính vẫn do FastAPI xử lý.

**Hỏi: File `main.py` có tự tạo database không?**

> Không. Source hiện tại tạo ứng dụng và đăng ký router. Cấu trúc database được chuẩn bị bằng các script SQL; khai báo Model không đồng nghĩa tự tạo bảng.

Bạn có thể tập nói đoạn giới thiệu này:

> “Website của em gồm giao diện HTML, CSS, JavaScript và Backend Python dùng FastAPI. Trình duyệt gọi API để đọc hoặc ghi dữ liệu. Backend dùng Pydantic kiểm tra cấu trúc dữ liệu, kiểm tra quyền bằng cơ chế JWT và vai trò từ database. Các nghiệp vụ phức tạp được xử lý trong Services. SQLAlchemy kết hợp pyodbc để truy cập SQL Server. Riêng Studio sử dụng Fabric.js để thao tác thiết kế trên Canvas.”

---

**13. Năm câu vấn đáp dành cho bạn**

Bạn hãy trả lời bằng cách hiểu của mình, mỗi câu khoảng 2–4 dòng:

1. Khi khách hàng chọn một dáng áo, vì sao JavaScript phải gọi API thay vì tự đọc bảng `LoaiAo` trong SQL Server?
2. Trong ví dụ `GET /loai-ao`, `LoaiAo` và `ThongTinLoaiAo` có nhiệm vụ khác nhau thế nào?
3. Nếu bỏ `app.include_router(router_loai_ao)` trong `main.py`, điều gì xảy ra khi Frontend gọi API loại áo?
4. Vì sao phần thêm giỏ hàng được tách sang Services, trong khi lấy danh sách loại áo đang truy vấn ngay trong router?
5. Trình duyệt gọi `/api/loai-ao` ở cổng `5173`, nhưng router FastAPI khai báo `/loai-ao`. Thành phần nào nối hai đường dẫn này?

Mình dừng ở Bài 1. Bạn trả lời 5 câu trên, mình sẽ nhận xét và giải thích lại những chỗ chưa rõ; chỉ sang Bài 2 khi bạn yêu cầu.
