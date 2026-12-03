"""Du lieu them, cap nhat va tra ve cho gio hang."""

from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field, StrictInt, field_validator

from app.schemas.bien_the_san_pham import GIA_TRI_INT_TOI_DA, ThongTinBienTheSanPham
from app.schemas.thiet_ke import ThongTinBanThietKe
from app.schemas.tinh_gia import PhiVungIn, SoTienAo


class ThongTinGioHang(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    ma_gio_hang: int
    ma_nguoi_dung: int
    trang_thai: bool
    ngay_tao: datetime
    ngay_cap_nhat: datetime


class ThemChiTietGioHang(BaseModel):
    model_config = ConfigDict(extra="forbid")

    ma_bien_the: int = Field(gt=0, le=GIA_TRI_INT_TOI_DA)
    ma_ban_thiet_ke: int | None = Field(default=None, gt=0, le=GIA_TRI_INT_TOI_DA)
    so_luong: StrictInt = Field(default=1, gt=0, le=GIA_TRI_INT_TOI_DA)


class CapNhatChiTietGioHang(BaseModel):
    model_config = ConfigDict(extra="forbid")

    so_luong: StrictInt = Field(gt=0, le=GIA_TRI_INT_TOI_DA)

    @field_validator("so_luong", mode="before")
    @classmethod
    def huong_dan_xoa_khi_bang_khong(cls, gia_tri: object) -> object:
        if type(gia_tri) is int and gia_tri == 0:
            raise ValueError("Số lượng phải lớn hơn 0; hãy dùng API xóa để bỏ sản phẩm khỏi giỏ")
        return gia_tri


class ThongTinChiTietGioHang(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    ma_chi_tiet_gio_hang: int
    ma_gio_hang: int
    ma_bien_the: int
    ma_ban_thiet_ke: int | None
    so_luong: int
    don_gia: Decimal = Field(ge=0, max_digits=18, decimal_places=2)
    ngay_tao: datetime


class ThongTinDongGioHang(ThongTinChiTietGioHang):
    bien_the: ThongTinBienTheSanPham
    ban_thiet_ke: ThongTinBanThietKe | None
    don_gia_luc_them: Decimal = Field(ge=0, max_digits=18, decimal_places=2)
    gia_da_thay_doi: bool
    thanh_tien: Decimal = Field(ge=0)
    gia_ao: SoTienAo
    phi_in: SoTienAo
    cac_vung_in: list[PhiVungIn] = Field(default_factory=list)


class ThongTinGioHangDayDu(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    gio_hang: ThongTinGioHang | None
    chi_tiet: list[ThongTinDongGioHang]
    tong_so_luong: int = Field(default=0, ge=0)
    tien_hang: Decimal = Field(default=Decimal("0.00"), ge=0)
