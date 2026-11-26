"""Du lieu tao, cap nhat va tra ve cho danh muc kich thuoc."""

from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field, StrictBool, field_validator


class TaoKichThuoc(BaseModel):
    model_config = ConfigDict(extra="forbid")

    ten_kich_thuoc: str = Field(min_length=1, max_length=20, pattern=r"\S")
    chieu_rong_cm: Decimal | None = Field(
        default=None, max_digits=6, decimal_places=2
    )
    chieu_dai_cm: Decimal | None = Field(
        default=None, max_digits=6, decimal_places=2
    )
    can_nang_goi_y: str | None = Field(default=None, max_length=100)


class CapNhatKichThuoc(BaseModel):
    model_config = ConfigDict(extra="forbid")

    ten_kich_thuoc: str | None = Field(
        default=None, min_length=1, max_length=20, pattern=r"\S"
    )
    chieu_rong_cm: Decimal | None = Field(
        default=None, max_digits=6, decimal_places=2
    )
    chieu_dai_cm: Decimal | None = Field(
        default=None, max_digits=6, decimal_places=2
    )
    can_nang_goi_y: str | None = Field(default=None, max_length=100)
    trang_thai: bool | None = None

    @field_validator("ten_kich_thuoc", "trang_thai")
    @classmethod
    def khong_cho_phep_null(cls, gia_tri: str | bool | None) -> str | bool:
        """Cho phep bo qua truong, nhung khong gan NULL cho cot bat buoc."""
        if gia_tri is None:
            raise ValueError("Ten kich thuoc va trang thai khong duoc la null")
        return gia_tri


class CapNhatTrangThaiKichThuoc(BaseModel):
    model_config = ConfigDict(extra="forbid")

    trang_thai: StrictBool


class ThongTinKichThuoc(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    ma_kich_thuoc: int
    ten_kich_thuoc: str
    chieu_rong_cm: Decimal | None
    chieu_dai_cm: Decimal | None
    can_nang_goi_y: str | None
    trang_thai: bool
