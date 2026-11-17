"""Cac chuc nang chi danh cho tai khoan quan tri."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.phan_quyen import yeu_cau_vai_tro
from app.core.security import bam_mat_khau
from app.db.database import lay_phien_csdl
from app.models import NguoiDung
from app.schemas.nguoi_dung import TaoNhanVien, ThongTinNguoiDung


router = APIRouter(
    prefix="/admin",
    tags=["admin"],
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)


@router.post(
    "/nhan-vien",
    response_model=ThongTinNguoiDung,
    status_code=status.HTTP_201_CREATED,
)
def tao_nhan_vien(
    du_lieu: TaoNhanVien,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> NguoiDung:
    """Tao nhan vien voi mat khau Argon2 va vai tro do backend gan."""
    try:
        da_ton_tai = phien_csdl.scalar(
            select(NguoiDung.ma_nguoi_dung).where(NguoiDung.email == du_lieu.email)
        )
    except SQLAlchemyError as loi:
        raise HTTPException(
            status_code=503, detail="Không thể truy cập cơ sở dữ liệu"
        ) from loi

    if da_ton_tai is not None:
        raise HTTPException(status_code=409, detail="Email đã được sử dụng")

    nhan_vien = NguoiDung(
        ho_ten=du_lieu.ho_ten,
        email=du_lieu.email,
        mat_khau=bam_mat_khau(du_lieu.mat_khau),
        so_dien_thoai=du_lieu.so_dien_thoai,
        vai_tro="nhan_vien",
    )
    phien_csdl.add(nhan_vien)
    try:
        phien_csdl.commit()
        phien_csdl.refresh(nhan_vien)
    except IntegrityError as loi:
        phien_csdl.rollback()
        # Email co the bi trung sau buoc kiem tra neu hai request cung tao.
        if any(f"({ma_loi})" in str(loi.orig) for ma_loi in (2601, 2627)):
            raise HTTPException(
                status_code=409, detail="Email đã được sử dụng"
            ) from loi
        raise HTTPException(
            status_code=503, detail="Không thể lưu nhân viên"
        ) from loi
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=503, detail="Không thể lưu nhân viên"
        ) from loi

    return nhan_vien
