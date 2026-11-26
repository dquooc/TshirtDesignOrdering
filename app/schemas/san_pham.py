"""Du lieu tao, cap nhat va tra ve cho san pham."""

from datetime import datetime
from decimal import Decimal
from typing import Annotated

from pydantic import AfterValidator, BaseModel, ConfigDict, Field, StrictBool, field_validator


def kiem_tra_do_dai_nvarchar(gia_tri: str, gioi_han: int) -> str:
    """Gioi han NVARCHAR tinh theo cap byte, moi cap gom hai byte."""
    if len(gia_tri.encode("utf-16-le")) > gioi_han * 2:
        raise ValueError(f"Chuỗi vượt giới hạn lưu trữ NVARCHAR({gioi_han})")
    return gia_tri


TenSanPham = Annotated[
    str,
    Field(min_length=1, max_length=200, pattern=r"\S"),
    AfterValidator(lambda gia_tri: kiem_tra_do_dai_nvarchar(gia_tri, 200)),
]
ChatLieuSanPham = Annotated[
    str,
    Field(max_length=150),
    AfterValidator(lambda gia_tri: kiem_tra_do_dai_nvarchar(gia_tri, 150)),
]


class TaoSanPham(BaseModel):
    model_config = ConfigDict(extra="forbid")

    ma_loai_ao: int
    ten_san_pham: TenSanPham
    mo_ta: str | None = None
    chat_lieu: ChatLieuSanPham | None = None
    gia_co_ban: Decimal = Field(ge=0, max_digits=18, decimal_places=2)


class CapNhatSanPham(BaseModel):
    model_config = ConfigDict(extra="forbid")

    ma_loai_ao: int | None = None
    ten_san_pham: TenSanPham | None = None
    mo_ta: str | None = None
    chat_lieu: ChatLieuSanPham | None = None
    gia_co_ban: Decimal | None = Field(
        default=None, ge=0, max_digits=18, decimal_places=2
    )

    @field_validator("ma_loai_ao", "ten_san_pham", "gia_co_ban")
    @classmethod
    def khong_cho_phep_null(
        cls, gia_tri: int | str | Decimal | None
    ) -> int | str | Decimal:
        """Cho phep bo qua truong, nhung khong gan NULL cho cot bat buoc."""
        if gia_tri is None:
            raise ValueError("Trường này phải có giá trị khi được gửi")
        return gia_tri


class CapNhatTrangThaiSanPham(BaseModel):
    model_config = ConfigDict(extra="forbid")

    trang_thai: StrictBool


class ThongTinSanPham(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    ma_san_pham: int
    ma_loai_ao: int
    ten_san_pham: str
    mo_ta: str | None
    chat_lieu: str | None
    gia_co_ban: Decimal
    trang_thai: bool
    ngay_tao: datetime
    ngay_cap_nhat: datetime
