"""Dang ky, dang nhap va thong tin tai khoan hien tai."""

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jwt import InvalidTokenError
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.security import (
    bam_mat_khau,
    giai_ma_token,
    kiem_tra_mat_khau,
    tao_access_token,
)
from app.db.database import lay_phien_csdl
from app.models import NguoiDung
from app.schemas.nguoi_dung import (
    DangKyKhachHang,
    DangNhapNguoiDung,
    ThongTinNguoiDung,
)


router = APIRouter(prefix="/auth", tags=["auth"])
bearer_scheme = HTTPBearer(auto_error=False)


@router.post(
    "/register",
    response_model=ThongTinNguoiDung,
    status_code=status.HTTP_201_CREATED,
)
def dang_ky_khach_hang(
    du_lieu: DangKyKhachHang,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> NguoiDung:
    try:
        da_ton_tai = phien_csdl.scalar(
            select(NguoiDung.ma_nguoi_dung).where(NguoiDung.email == du_lieu.email)
        )
    except SQLAlchemyError as loi:
        raise HTTPException(status_code=503, detail="Không thể truy cập cơ sở dữ liệu") from loi

    if da_ton_tai is not None:
        raise HTTPException(status_code=409, detail="Email đã được sử dụng")

    nguoi_dung = NguoiDung(
        ho_ten=du_lieu.ho_ten,
        email=du_lieu.email,
        mat_khau=bam_mat_khau(du_lieu.mat_khau),
        so_dien_thoai=du_lieu.so_dien_thoai,
        vai_tro="khach_hang",
    )
    phien_csdl.add(nguoi_dung)
    try:
        phien_csdl.commit()
        phien_csdl.refresh(nguoi_dung)
    except IntegrityError as loi:
        phien_csdl.rollback()
        raise HTTPException(status_code=409, detail="Email đã được sử dụng") from loi
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(status_code=503, detail="Không thể lưu người dùng") from loi

    return nguoi_dung


@router.post("/login")
def dang_nhap(
    du_lieu: DangNhapNguoiDung,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> dict[str, str]:
    try:
        nguoi_dung = phien_csdl.scalar(
            select(NguoiDung).where(NguoiDung.email == du_lieu.email)
        )
    except SQLAlchemyError as loi:
        raise HTTPException(status_code=503, detail="Không thể truy cập cơ sở dữ liệu") from loi

    if nguoi_dung is None or not kiem_tra_mat_khau(
        du_lieu.mat_khau, nguoi_dung.mat_khau
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email hoặc mật khẩu không đúng",
        )
    if not nguoi_dung.trang_thai:
        raise HTTPException(status_code=403, detail="Tài khoản đã bị khóa")

    return {
        "access_token": tao_access_token(
            nguoi_dung.ma_nguoi_dung, nguoi_dung.vai_tro
        ),
        "token_type": "bearer",
    }


def lay_nguoi_dung_hien_tai(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> NguoiDung:
    loi_xac_thuc = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Token không hợp lệ hoặc đã hết hạn",
        headers={"WWW-Authenticate": "Bearer"},
    )
    if credentials is None:
        raise loi_xac_thuc

    try:
        du_lieu = giai_ma_token(credentials.credentials)
    except InvalidTokenError as loi:
        raise loi_xac_thuc from loi

    ma_nguoi_dung = du_lieu.get("ma_nguoi_dung")
    if type(ma_nguoi_dung) is not int or ma_nguoi_dung <= 0:
        raise loi_xac_thuc

    try:
        nguoi_dung = phien_csdl.get(NguoiDung, ma_nguoi_dung)
    except SQLAlchemyError as loi:
        raise HTTPException(status_code=503, detail="Không thể truy cập cơ sở dữ liệu") from loi

    if nguoi_dung is None:
        raise loi_xac_thuc
    if not nguoi_dung.trang_thai:
        raise HTTPException(status_code=403, detail="Tài khoản đã bị khóa")
    return nguoi_dung


@router.get("/me", response_model=ThongTinNguoiDung)
def doc_nguoi_dung_hien_tai(
    nguoi_dung: NguoiDung = Depends(lay_nguoi_dung_hien_tai),
) -> NguoiDung:
    return nguoi_dung
