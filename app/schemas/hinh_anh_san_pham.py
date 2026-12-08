"""Du lieu tao, cap nhat va tra ve cho hinh anh san pham."""

from datetime import datetime
from typing import Annotated, Literal

from pydantic import AfterValidator, BaseModel, ConfigDict, Field, field_validator

from app.schemas.bien_the_san_pham import GIA_TRI_INT_TOI_DA
from app.schemas.san_pham import kiem_tra_do_dai_nvarchar


DuongDanAnh = Annotated[
    str,
    Field(min_length=1, max_length=500, pattern=r"\S"),
    AfterValidator(lambda gia_tri: kiem_tra_do_dai_nvarchar(gia_tri, 500)),
]
LoaiAnhSanPham = Literal["mat_truoc", "mat_sau", "tay_trai", "tay_phai", "ben_hong", "chi_tiet", "khac"]
MaBienTheHinhAnh = Annotated[
    int, Field(ge=-GIA_TRI_INT_TOI_DA - 1, le=GIA_TRI_INT_TOI_DA)
]


class TaoHinhAnhSanPham(BaseModel):
    model_config = ConfigDict(extra="forbid")

    ma_san_pham: int = Field(gt=0, le=GIA_TRI_INT_TOI_DA)
    ma_bien_the: MaBienTheHinhAnh | None = None
    duong_dan_anh: DuongDanAnh
    loai_anh: LoaiAnhSanPham = "mat_truoc"
    la_anh_chinh: bool = False


class CapNhatHinhAnhSanPham(BaseModel):
    model_config = ConfigDict(extra="forbid")

    duong_dan_anh: DuongDanAnh | None = None
    loai_anh: LoaiAnhSanPham | None = None
    ma_bien_the: MaBienTheHinhAnh | None = None

    @field_validator("duong_dan_anh", "loai_anh")
    @classmethod
    def khong_cho_phep_null(cls, gia_tri: str | None) -> str:
        if gia_tri is None:
            raise ValueError("Trường này phải có giá trị khi được gửi")
        return gia_tri


class ThongTinHinhAnhSanPham(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    ma_hinh_anh: int
    ma_san_pham: int
    ma_bien_the: int | None
    duong_dan_anh: str
    loai_anh: str
    la_anh_chinh: bool
    ngay_tao: datetime
