from datetime import datetime
from pydantic import BaseModel, ConfigDict


class ThongTinAnhTaiLen(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    ma_anh_tai_len: int
    ten_tep: str
    duong_dan_tep: str
    loai_tep: str | None
    kich_thuoc_tep: int | None
    ngay_tai_len: datetime
