"""Cac chuc nang chi danh cho tai khoan quan tri."""

from collections.abc import Sequence

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select, update
from sqlalchemy.engine import RowMapping
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.phan_quyen import yeu_cau_vai_tro
from app.core.security import bam_mat_khau
from app.db.database import lay_phien_csdl
from app.models import NguoiDung
from app.schemas.nguoi_dung import (
    CapNhatNhanVien,
    CapNhatTrangThaiNhanVien,
    TaoNhanVien,
    ThongTinNguoiDung,
)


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


@router.get("/nhan-vien", response_model=list[ThongTinNguoiDung])
def lay_danh_sach_nhan_vien(
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> Sequence[RowMapping]:
    """Lay danh sach nhan vien theo ma nguoi dung tang dan."""
    cau_lenh = (
        select(
            NguoiDung.ma_nguoi_dung,
            NguoiDung.ho_ten,
            NguoiDung.email,
            NguoiDung.so_dien_thoai,
            NguoiDung.vai_tro,
            NguoiDung.trang_thai,
        )
        .where(NguoiDung.vai_tro == "nhan_vien")
        .order_by(NguoiDung.ma_nguoi_dung.asc())
    )
    try:
        return phien_csdl.execute(cau_lenh).mappings().all()
    except SQLAlchemyError as loi:
        raise HTTPException(
            status_code=503, detail="Không thể truy cập cơ sở dữ liệu"
        ) from loi


@router.patch("/nhan-vien/{ma_nhan_vien}", response_model=ThongTinNguoiDung)
def cap_nhat_nhan_vien(
    ma_nhan_vien: int,
    du_lieu: CapNhatNhanVien,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinNguoiDung:
    """Cap nhat ho ten va so dien thoai cua nhan vien."""
    du_lieu_cap_nhat = du_lieu.model_dump(exclude_unset=True)
    if not du_lieu_cap_nhat:
        raise HTTPException(
            status_code=422, detail="Hãy gửi họ tên hoặc số điện thoại để cập nhật"
        )

    dieu_kien = (
        NguoiDung.ma_nguoi_dung == ma_nhan_vien,
        NguoiDung.vai_tro == "nhan_vien",
    )
    cau_lenh = (
        update(NguoiDung)
        .where(*dieu_kien)
        .values(**du_lieu_cap_nhat, ngay_cap_nhat=func.sysdatetime())
        .execution_options(synchronize_session=False)
    )
    try:
        ket_qua_cap_nhat = phien_csdl.execute(cau_lenh)
        nhan_vien = phien_csdl.scalar(select(NguoiDung).where(*dieu_kien))
        if ket_qua_cap_nhat.rowcount == 0 or nhan_vien is None:
            raise HTTPException(status_code=404, detail="Không tìm thấy nhân viên")

        thong_tin = ThongTinNguoiDung.model_validate(nhan_vien)
        phien_csdl.commit()
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=503, detail="Không thể cập nhật nhân viên"
        ) from loi

    return thong_tin


@router.patch("/nhan-vien/{ma_nhan_vien}/trang-thai", response_model=ThongTinNguoiDung)
def cap_nhat_trang_thai_nhan_vien(
    ma_nhan_vien: int,
    du_lieu: CapNhatTrangThaiNhanVien,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinNguoiDung:
    """Khoa hoac mo khoa tai khoan nhan vien."""
    dieu_kien = (
        NguoiDung.ma_nguoi_dung == ma_nhan_vien,
        NguoiDung.vai_tro == "nhan_vien",
    )
    cau_lenh = (
        update(NguoiDung)
        .where(*dieu_kien)
        .values(trang_thai=du_lieu.trang_thai, ngay_cap_nhat=func.sysdatetime())
        .execution_options(synchronize_session=False)
    )
    try:
        ket_qua_cap_nhat = phien_csdl.execute(cau_lenh)
        nhan_vien = phien_csdl.scalar(select(NguoiDung).where(*dieu_kien))
        if ket_qua_cap_nhat.rowcount == 0 or nhan_vien is None:
            raise HTTPException(status_code=404, detail="Không tìm thấy nhân viên")

        thong_tin = ThongTinNguoiDung.model_validate(nhan_vien)
        phien_csdl.commit()
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=503, detail="Không thể cập nhật trạng thái nhân viên"
        ) from loi

    return thong_tin
