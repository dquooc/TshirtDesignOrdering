"""Du lieu tao, cap nhat va tra ve cho danh muc loai ao."""

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, StrictBool, field_validator


class TaoLoaiAo(BaseModel):
    model_config = ConfigDict(extra="forbid")

    ten_loai_ao: str = Field(min_length=1, max_length=100, pattern=r"\S")
    mo_ta: str | None = Field(default=None, max_length=1000)
    hinh_anh: str | None = Field(default=None, max_length=500)


class CapNhatLoaiAo(BaseModel):
    model_config = ConfigDict(extra="forbid")

    ten_loai_ao: str | None = Field(
        default=None, min_length=1, max_length=100, pattern=r"\S"
    )
    mo_ta: str | None = Field(default=None, max_length=1000)
    hinh_anh: str | None = Field(default=None, max_length=500)

    @field_validator("ten_loai_ao")
    @classmethod
    def khong_cho_phep_null(cls, gia_tri: str | None) -> str:
        """Cho phep bo qua ten loai ao, nhung khong gan NULL."""
        if gia_tri is None:
            raise ValueError("Ten loai ao khong duoc la null")
        return gia_tri


class CapNhatTrangThaiLoaiAo(BaseModel):
    model_config = ConfigDict(extra="forbid")

    trang_thai: StrictBool


class ThongTinLoaiAo(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    ma_loai_ao: int
    ten_loai_ao: str
    mo_ta: str | None
    hinh_anh: str | None
    trang_thai: bool
    ngay_tao: datetime
