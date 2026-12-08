"""Du lieu tao, cap nhat va tra ve cho ban thiet ke va cac thanh phan."""

from datetime import datetime
from decimal import Decimal
from typing import Annotated, Literal

from pydantic import AfterValidator, BaseModel, ConfigDict, Field, StrictBool, field_validator

from app.schemas.bien_the_san_pham import GIA_TRI_INT_TOI_DA
from app.schemas.san_pham import kiem_tra_do_dai_nvarchar


SoNguyenSQLServer = Annotated[
    int, Field(ge=-GIA_TRI_INT_TOI_DA - 1, le=GIA_TRI_INT_TOI_DA)
]
TenBanThietKe = Annotated[
    str,
    Field(max_length=200),
    AfterValidator(lambda gia_tri: kiem_tra_do_dai_nvarchar(gia_tri, 200)),
]
AnhXemTruoc = Annotated[
    str,
    Field(max_length=500),
    AfterValidator(lambda gia_tri: kiem_tra_do_dai_nvarchar(gia_tri, 500)),
]
PhongChu = Annotated[
    str,
    Field(max_length=100),
    AfterValidator(lambda gia_tri: kiem_tra_do_dai_nvarchar(gia_tri, 100)),
]
MauSacThanhPhan = Annotated[str, Field(max_length=20)]
LoaiThanhPhan = Literal["chu", "hinh_anh", "bieu_tuong"]
MatThietKe = Literal["mat_truoc", "mat_sau", "tay_trai", "tay_phai"]
ToaDoVaKichThuoc = Annotated[Decimal, Field(max_digits=10, decimal_places=2)]
GocXoayVaCoChu = Annotated[Decimal, Field(max_digits=8, decimal_places=2)]


class TaoBanThietKe(BaseModel):
    model_config = ConfigDict(extra="forbid")

    ma_san_pham: SoNguyenSQLServer
    ten_ban_thiet_ke: TenBanThietKe
    du_lieu_mat_truoc: str | None = None
    du_lieu_mat_sau: str | None = None
    anh_xem_truoc: AnhXemTruoc | None = None
    da_luu: bool = True


class CapNhatBanThietKe(BaseModel):
    model_config = ConfigDict(extra="forbid")

    ten_ban_thiet_ke: TenBanThietKe | None = None
    du_lieu_mat_truoc: str | None = None
    du_lieu_mat_sau: str | None = None
    anh_xem_truoc: AnhXemTruoc | None = None
    da_luu: StrictBool | None = None

    @field_validator("ten_ban_thiet_ke", "da_luu")
    @classmethod
    def khong_cho_phep_null(cls, gia_tri: str | bool | None) -> str | bool:
        if gia_tri is None:
            raise ValueError("Trường này phải có giá trị khi được gửi")
        if isinstance(gia_tri, str) and not gia_tri.strip():
            raise ValueError("Tên bản thiết kế không được rỗng hoặc chỉ chứa khoảng trắng")
        return gia_tri


class SaoChepBanThietKe(BaseModel):
    model_config = ConfigDict(extra="forbid")

    ten_ban_thiet_ke: TenBanThietKe | None = None


class ThongTinBanThietKe(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    ma_ban_thiet_ke: int
    ma_nguoi_dung: int
    ma_san_pham: int
    ten_ban_thiet_ke: str
    du_lieu_mat_truoc: str | None
    du_lieu_mat_sau: str | None
    anh_xem_truoc: str | None
    da_luu: bool
    ngay_tao: datetime
    ngay_cap_nhat: datetime


class TaoChiTietBanThietKe(BaseModel):
    model_config = ConfigDict(extra="forbid")

    ma_vung_thiet_ke: int = Field(gt=0, le=GIA_TRI_INT_TOI_DA)
    ma_anh_tai_len: SoNguyenSQLServer | None = None
    loai_thanh_phan: LoaiThanhPhan
    noi_dung: str | None = None
    mat_thiet_ke: MatThietKe = "mat_truoc"
    toa_do_x: ToaDoVaKichThuoc = Decimal("0")
    toa_do_y: ToaDoVaKichThuoc = Decimal("0")
    chieu_rong: ToaDoVaKichThuoc | None = None
    chieu_cao: ToaDoVaKichThuoc | None = None
    goc_xoay: GocXoayVaCoChu = Decimal("0")
    mau_sac: MauSacThanhPhan | None = None
    phong_chu: PhongChu | None = None
    co_chu: GocXoayVaCoChu | None = None
    thu_tu_lop: SoNguyenSQLServer = 0


class CapNhatChiTietBanThietKe(BaseModel):
    model_config = ConfigDict(extra="forbid")

    ma_vung_thiet_ke: int | None = Field(default=None, gt=0, le=GIA_TRI_INT_TOI_DA)
    ma_anh_tai_len: SoNguyenSQLServer | None = None
    loai_thanh_phan: LoaiThanhPhan | None = None
    noi_dung: str | None = None
    mat_thiet_ke: MatThietKe | None = None
    toa_do_x: ToaDoVaKichThuoc | None = None
    toa_do_y: ToaDoVaKichThuoc | None = None
    chieu_rong: ToaDoVaKichThuoc | None = None
    chieu_cao: ToaDoVaKichThuoc | None = None
    goc_xoay: GocXoayVaCoChu | None = None
    mau_sac: MauSacThanhPhan | None = None
    phong_chu: PhongChu | None = None
    co_chu: GocXoayVaCoChu | None = None
    thu_tu_lop: SoNguyenSQLServer | None = None

    @field_validator(
        "ma_vung_thiet_ke", "loai_thanh_phan", "mat_thiet_ke", "toa_do_x", "toa_do_y", "goc_xoay", "thu_tu_lop"
    )
    @classmethod
    def khong_cho_phep_null(
        cls, gia_tri: str | Decimal | int | None
    ) -> str | Decimal | int:
        if gia_tri is None:
            raise ValueError("Trường này phải có giá trị khi được gửi")
        return gia_tri


class ThongTinChiTietBanThietKe(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    ma_chi_tiet: int
    ma_vung_thiet_ke: int | None
    ma_ban_thiet_ke: int
    ma_anh_tai_len: int | None
    loai_thanh_phan: str
    noi_dung: str | None
    mat_thiet_ke: str
    toa_do_x: Decimal
    toa_do_y: Decimal
    chieu_rong: Decimal | None
    chieu_cao: Decimal | None
    goc_xoay: Decimal
    mau_sac: str | None
    phong_chu: str | None
    co_chu: Decimal | None
    thu_tu_lop: int
    ngay_tao: datetime


class ChiTietDayDuBanThietKe(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    ban_thiet_ke: ThongTinBanThietKe
    chi_tiet: list[ThongTinChiTietBanThietKe]
