"""Du lieu dat hang tu gio hang va thong tin don hang."""

from datetime import datetime
from decimal import Decimal
from typing import Annotated, Literal

from pydantic import AfterValidator, BaseModel, ConfigDict, Field, field_validator

from app.schemas.bien_the_san_pham import GIA_TRI_INT_TOI_DA
from app.schemas.san_pham import kiem_tra_do_dai_nvarchar
from app.schemas.san_xuat import DuLieuSanXuat


# Cac gia tri dung theo CHECK constraint cua SQL Server.
TrangThaiDonHang = Literal[
    "cho_xac_nhan", "da_xac_nhan", "dang_xu_ly", "dang_in",
    "dang_giao", "da_giao", "da_huy",
]
PhuongThucThanhToan = Literal["cod", "chuyen_khoan", "vnpay", "momo"]
SoTienDonHang = Annotated[Decimal, Field(ge=0, max_digits=18, decimal_places=2)]
TenNguoiNhan = Annotated[
    str,
    Field(min_length=1, max_length=150, pattern=r"\S"),
    AfterValidator(lambda gia_tri: kiem_tra_do_dai_nvarchar(gia_tri, 150)),
]
DiaChiGiaoHang = Annotated[
    str,
    Field(min_length=1, max_length=500, pattern=r"\S"),
    AfterValidator(lambda gia_tri: kiem_tra_do_dai_nvarchar(gia_tri, 500)),
]
GhiChuDonHang = Annotated[
    str,
    Field(max_length=1000),
    AfterValidator(lambda gia_tri: kiem_tra_do_dai_nvarchar(gia_tri, 1000)),
]


class TaoDonHang(BaseModel):
    """Chu so huu, cac dong hang va so tien se do API xac dinh."""

    model_config = ConfigDict(extra="forbid")

    ten_nguoi_nhan: TenNguoiNhan
    so_dien_thoai_nhan: str = Field(min_length=1, max_length=20)
    dia_chi_giao_hang: DiaChiGiaoHang
    ghi_chu: GhiChuDonHang | None = None
    ma_giam_gia: int | None = Field(default=None, gt=0, le=GIA_TRI_INT_TOI_DA)
    # Luu vao ThanhToan.PhuongThuc, khong phai cot cua DonHang.
    phuong_thuc_thanh_toan: PhuongThucThanhToan

    @field_validator("so_dien_thoai_nhan")
    @classmethod
    def kiem_tra_so_dien_thoai_nhan(cls, gia_tri: str) -> str:
        chu_so = gia_tri.removeprefix("+")
        if not chu_so.isascii() or not chu_so.isdigit():
            raise ValueError("Số điện thoại chỉ gồm chữ số 0–9 và có thể bắt đầu bằng dấu +")
        return gia_tri


class ThongTinTomTatDonHang(BaseModel):
    ma_don_hang: int
    ma_don: str
    ngay_dat: datetime
    trang_thai: TrangThaiDonHang
    tong_thanh_toan: SoTienDonHang


class ThongTinDonHang(BaseModel):
    ly_do_yeu_cau_huy: str | None = None

    model_config = ConfigDict(from_attributes=True)

    ma_don_hang: int
    ma_nguoi_dung: int
    ma_giam_gia: int | None
    ma_don: str
    ten_nguoi_nhan: str
    so_dien_thoai_nhan: str
    dia_chi_giao_hang: str
    tien_hang: SoTienDonHang
    phi_van_chuyen: SoTienDonHang
    tien_giam: SoTienDonHang
    tong_thanh_toan: SoTienDonHang
    trang_thai: TrangThaiDonHang
    ghi_chu: str | None
    ngay_dat: datetime
    ngay_cap_nhat: datetime


class ThongTinChiTietDonHang(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    ma_chi_tiet_don_hang: int
    ma_don_hang: int
    ma_bien_the: int
    # Bản thiết kế được khóa sau lần đặt đầu tiên.
    ma_ban_thiet_ke: int | None
    so_luong: int = Field(gt=0, le=GIA_TRI_INT_TOI_DA)
    don_gia: SoTienDonHang
    thanh_tien: SoTienDonHang
    ngay_tao: datetime


class ThongTinDongDonHang(ThongTinChiTietDonHang):
    du_lieu_san_xuat: DuLieuSanXuat | None = None
    ten_san_pham: str | None = None
    ten_mau: str | None = None
    ten_kich_thuoc: str | None = None

    @field_validator("du_lieu_san_xuat", mode="before")
    @classmethod
    def doc_json_san_xuat(cls, gia_tri: str | DuLieuSanXuat | dict | None) -> DuLieuSanXuat | dict | None:
        if isinstance(gia_tri, str):
            return DuLieuSanXuat.model_validate_json(gia_tri)
        return gia_tri


class ChiTietDayDuDonHang(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    don_hang: ThongTinDonHang
    chi_tiet: list[ThongTinDongDonHang]
    cac_phuong_thuc_thanh_toan: list[str] = Field(default_factory=list)


class CapNhatTrangThaiDonHang(BaseModel):
    """Trang thai moi do nhan vien yeu cau."""

    model_config = ConfigDict(extra="forbid")

    trang_thai: TrangThaiDonHang


class HuyDonHang(BaseModel):
    model_config = ConfigDict(extra="forbid")
    ly_do: Annotated[str, Field(min_length=1, max_length=450, pattern=r"\S"),
        AfterValidator(lambda gia_tri: kiem_tra_do_dai_nvarchar(gia_tri, 450))]
