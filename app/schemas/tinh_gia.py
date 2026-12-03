"""Giá dự kiến của một áo và phí các vùng in đã dùng."""

from decimal import Decimal
from typing import Annotated

from pydantic import BaseModel, Field


SoTienAo = Annotated[Decimal, Field(ge=0, max_digits=18, decimal_places=2)]


class PhiVungIn(BaseModel):
    ma_vung_thiet_ke: int
    vi_tri: str
    gia_in: SoTienAo


class ThongTinGiaAo(BaseModel):
    gia_ao: SoTienAo
    phi_in: SoTienAo
    don_gia: SoTienAo
    cac_vung_in: list[PhiVungIn] = Field(default_factory=list)
