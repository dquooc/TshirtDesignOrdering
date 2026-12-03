"""Dữ liệu sản xuất được giữ tại lần đặt đầu tiên của bản thiết kế."""

from typing import Literal

from pydantic import BaseModel, Field

from app.schemas.thiet_ke import ThongTinChiTietBanThietKe
from app.schemas.vung_thiet_ke import ThongTinVungThietKe


class AnhSanXuat(BaseModel):
    ma_anh_tai_len: int
    ten_tep: str
    noi_dung_anh: str


class DuLieuSanXuat(BaseModel):
    phien_ban: Literal[1] = 1
    ma_ban_thiet_ke: int
    ma_san_pham: int
    ten_ban_thiet_ke: str
    du_lieu_mat_truoc: str | None
    du_lieu_mat_sau: str | None
    anh_xem_truoc: str | None
    chi_tiet: list[ThongTinChiTietBanThietKe]
    vung_in: list[ThongTinVungThietKe]
    anh_tai_len: list[AnhSanXuat] = Field(default_factory=list)
