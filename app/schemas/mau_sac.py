"""Du lieu tao, cap nhat va tra ve cho danh muc mau sac."""

from pydantic import BaseModel, ConfigDict, Field, field_validator


class TaoMauSac(BaseModel):
    model_config = ConfigDict(extra="forbid")

    ten_mau: str = Field(min_length=1, max_length=100, pattern=r"\S")
    ma_hex: str | None = Field(default=None, max_length=20)


class CapNhatMauSac(BaseModel):
    model_config = ConfigDict(extra="forbid")

    ten_mau: str | None = Field(
        default=None, min_length=1, max_length=100, pattern=r"\S"
    )
    ma_hex: str | None = Field(default=None, max_length=20)
    trang_thai: bool | None = None

    @field_validator("ten_mau", "trang_thai")
    @classmethod
    def khong_cho_phep_null(cls, gia_tri: str | bool | None) -> str | bool:
        """Cho phep bo qua truong, nhung khong gan NULL cho cot bat buoc."""
        if gia_tri is None:
            raise ValueError("Ten mau va trang thai khong duoc la null")
        return gia_tri


class ThongTinMauSac(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    ma_mau: int
    ten_mau: str
    ma_hex: str | None
    trang_thai: bool
