"""Du lieu dau vao va dau ra cho nguoi dung."""

"""model_config = ConfigDict(extra="forbid") 
là cấu hình của Pydantic để không cho phép dữ liệu
 chứa các field không được khai báo trong model. 
 Nếu truyền field thừa thì sẽ báo lỗi validation.
 
extra: quy định cách xử lý các field dư (không khai báo trong model).
forbid: cấm field dư, nếu có sẽ báo lỗi.


extra="forbid" → báo lỗi.
extra="ignore" → bỏ qua age.
extra="allow" → cho phép age.
"""

from pydantic import BaseModel, ConfigDict, EmailStr, Field, StrictBool, field_validator


class DangKyKhachHang(BaseModel):
    model_config = ConfigDict(extra="forbid")

    ho_ten: str = Field(min_length=1, max_length=150)
    email: EmailStr = Field(max_length=255)
    mat_khau: str = Field(min_length=8, max_length=255)
    so_dien_thoai: str | None = Field(default=None, max_length=20)


class DangNhapNguoiDung(BaseModel):
    model_config = ConfigDict(extra="forbid")

    email: EmailStr = Field(max_length=255)
    mat_khau: str


class ThongTinNguoiDung(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    ma_nguoi_dung: int
    ho_ten: str
    email: EmailStr
    so_dien_thoai: str | None
    vai_tro: str
    trang_thai: bool


class CapNhatNguoiDung(BaseModel):
    model_config = ConfigDict(extra="forbid")

    ho_ten: str | None = Field(default=None, min_length=1, max_length=150)
    email: EmailStr | None = Field(default=None, max_length=255)
    so_dien_thoai: str | None = Field(default=None, max_length=20)


class TaoNhanVien(BaseModel):
    model_config = ConfigDict(extra="forbid")

    ho_ten: str = Field(min_length=1, max_length=150)
    email: EmailStr = Field(max_length=255)
    mat_khau: str = Field(min_length=8, max_length=255)
    so_dien_thoai: str | None = Field(default=None, max_length=20)


class CapNhatNhanVien(BaseModel):
    model_config = ConfigDict(extra="forbid")

    ho_ten: str | None = Field(default=None, min_length=1, max_length=150, pattern=r"\S")
    so_dien_thoai: str | None = Field(default=None, max_length=20)

    @field_validator("ho_ten")
    @classmethod
    def kiem_tra_ho_ten(cls, gia_tri: str | None) -> str:
        if gia_tri is None:
            raise ValueError("Họ tên không được là null")
        return gia_tri


class CapNhatTrangThaiNhanVien(BaseModel):
    model_config = ConfigDict(extra="forbid")

    trang_thai: StrictBool
