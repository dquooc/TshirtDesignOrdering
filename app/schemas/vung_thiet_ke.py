"""Du lieu tao, cap nhat va tra ve cho vung thiet ke."""

from datetime import datetime
from decimal import Decimal
from typing import Annotated, Literal

from pydantic import AfterValidator, BaseModel, ConfigDict, Field, field_validator

from app.schemas.bien_the_san_pham import GIA_TRI_INT_TOI_DA
from app.schemas.san_pham import kiem_tra_do_dai_nvarchar


ViTriVungThietKe = Literal[
    "mat_truoc", "mat_sau", "nguc_trai", "nguc_phai", "tay_trai", "tay_phai"
]
ToaDoVungThietKe = Annotated[Decimal, Field(max_digits=10, decimal_places=2)]
KichThuocVungThietKe = Annotated[Decimal, Field(gt=0, max_digits=10, decimal_places=2)]
GiaInVungThietKe = Annotated[Decimal, Field(ge=0, max_digits=18, decimal_places=2)]
AnhPhuVungThietKe = Annotated[
    str,
    Field(max_length=500),
    AfterValidator(lambda gia_tri: kiem_tra_do_dai_nvarchar(gia_tri, 500)),
]


class TaoVungThietKe(BaseModel):
    model_config = ConfigDict(extra="forbid")

    ma_san_pham: int = Field(gt=0, le=GIA_TRI_INT_TOI_DA)
    vi_tri: ViTriVungThietKe
    gia_in: GiaInVungThietKe
    toa_do_x: ToaDoVungThietKe = Decimal("0")
    toa_do_y: ToaDoVungThietKe = Decimal("0")
    chieu_rong: KichThuocVungThietKe
    chieu_cao: KichThuocVungThietKe
    anh_phu: AnhPhuVungThietKe | None = None


class CapNhatVungThietKe(BaseModel):
    model_config = ConfigDict(extra="forbid")

    vi_tri: ViTriVungThietKe | None = None
    gia_in: GiaInVungThietKe | None = None
    toa_do_x: ToaDoVungThietKe | None = None
    toa_do_y: ToaDoVungThietKe | None = None
    chieu_rong: KichThuocVungThietKe | None = None
    chieu_cao: KichThuocVungThietKe | None = None
    anh_phu: AnhPhuVungThietKe | None = None

    @field_validator("vi_tri", "gia_in", "toa_do_x", "toa_do_y", "chieu_rong", "chieu_cao")
    @classmethod
    def khong_cho_phep_null(cls, gia_tri: str | Decimal | None) -> str | Decimal:
        if gia_tri is None:
            raise ValueError("Trường này phải có giá trị khi được gửi")
        return gia_tri


class ThongTinVungThietKe(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    ma_vung_thiet_ke: int
    ma_san_pham: int
    vi_tri: str
    gia_in: GiaInVungThietKe | None
    toa_do_x: Decimal
    toa_do_y: Decimal
    chieu_rong: Decimal
    chieu_cao: Decimal
    anh_phu: str | None
    ngay_tao: datetime
