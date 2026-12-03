from decimal import Decimal
from pydantic import BaseModel


class SoDonTheoTrangThai(BaseModel):
    trang_thai: str
    so_don: int


class SanPhamBanChay(BaseModel):
    ma_san_pham: int
    ten_san_pham: str
    so_luong_da_ban: int
    gia_tri_dong_hang: Decimal


class ThongKeTongQuan(BaseModel):
    tong_so_don: int
    don_theo_trang_thai: list[SoDonTheoTrangThai]
    tong_so_khach_hang: int
    tong_so_luong_da_ban: int
    top_5_san_pham: list[SanPhamBanChay]
    co_so_thong_ke: str


class GiaTriTheoKy(BaseModel):
    nam: int
    thang: int | None = None
    ngay: int | None = None
    so_don: int
    gia_tri_don_da_giao: Decimal


class ThongKeGiaTriDon(BaseModel):
    co_so_thong_ke: str
    xac_nhan_thanh_toan_da_trien_khai: bool
    ghi_chu: str
    cac_ky: list[GiaTriTheoKy]


class TonKhoSanPham(BaseModel):
    ma_san_pham: int
    ten_san_pham: str
    so_luong_ton: int


class TonKhoBienThe(TonKhoSanPham):
    ma_bien_the: int
    ma_sku: str
    ma_mau: int
    ma_kich_thuoc: int
    trang_thai: bool


class ThongKeTonKho(BaseModel):
    theo_san_pham: list[TonKhoSanPham]
    cac_bien_the: list[TonKhoBienThe]
    sap_het_hang: list[TonKhoBienThe]
    het_hang: list[TonKhoBienThe]
    ghi_chu: str
