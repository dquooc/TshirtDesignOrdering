"""Du lieu tao, cap nhat va tra ve cho bien the san pham."""

from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field, StrictBool, field_validator


GIA_TRI_INT_TOI_DA = 2_147_483_647


class TaoBienTheSanPham(BaseModel):
    model_config = ConfigDict(extra="forbid")

    ma_san_pham: int = Field(gt=0, le=GIA_TRI_INT_TOI_DA)
    ma_mau: int = Field(gt=0, le=GIA_TRI_INT_TOI_DA)
    ma_kich_thuoc: int = Field(gt=0, le=GIA_TRI_INT_TOI_DA)
    ma_sku: str = Field(min_length=1, max_length=100, pattern=r"\S")
    gia_ban: Decimal = Field(ge=0, max_digits=18, decimal_places=2)
    so_luong_ton: int = Field(default=0, ge=0, le=GIA_TRI_INT_TOI_DA)


class CapNhatBienTheSanPham(BaseModel):
    model_config = ConfigDict(extra="forbid")

    gia_ban: Decimal | None = Field(
        default=None, ge=0, max_digits=18, decimal_places=2
    )
    so_luong_ton: int | None = Field(default=None, ge=0, le=GIA_TRI_INT_TOI_DA)

    @field_validator("gia_ban", "so_luong_ton")
    @classmethod
    def khong_cho_phep_null(cls, gia_tri: Decimal | int | None) -> Decimal | int:
        if gia_tri is None:
            raise ValueError("Trường này phải có giá trị khi được gửi")
        return gia_tri


class CapNhatTrangThaiBienThe(BaseModel):
    model_config = ConfigDict(extra="forbid")

    trang_thai: StrictBool


class ThongTinBienTheSanPham(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    ma_bien_the: int
    ma_san_pham: int
    ma_mau: int
    ma_kich_thuoc: int
    ma_sku: str
    gia_ban: Decimal
    so_luong_ton: int
    trang_thai: bool
    ngay_tao: datetime
    ngay_cap_nhat: datetime
