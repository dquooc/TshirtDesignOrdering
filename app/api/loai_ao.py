"""API cho danh muc loai ao."""

from collections.abc import Sequence

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select, update
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.phan_quyen import yeu_cau_vai_tro
from app.db.database import lay_phien_csdl
from app.models import LoaiAo
from app.schemas.loai_ao import (
    CapNhatLoaiAo,
    CapNhatTrangThaiLoaiAo,
    TaoLoaiAo,
    ThongTinLoaiAo,
)


router = APIRouter(prefix="/loai-ao", tags=["loai-ao"])


@router.get("", response_model=list[ThongTinLoaiAo])
def lay_danh_sach_loai_ao(
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> Sequence[LoaiAo]:
    """Lay cac loai ao dang hoat dong theo ma tang dan."""
    cau_lenh = (
        select(LoaiAo)
        .where(LoaiAo.trang_thai == 1)
        .order_by(LoaiAo.ma_loai_ao.asc())
    )
    try:
        return phien_csdl.execute(cau_lenh).scalars().all()
    except SQLAlchemyError as loi:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể đọc danh sách loại áo",
        ) from loi


@router.get(
    "/quan-tri/danh-sach",
    response_model=list[ThongTinLoaiAo],
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def lay_tat_ca_loai_ao_cho_quan_tri(
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> Sequence[LoaiAo]:
    """Đọc toàn bộ loại áo, gồm cả mục đã ẩn, chỉ dành cho quản trị."""
    try:
        return phien_csdl.execute(
            select(LoaiAo).order_by(LoaiAo.ma_loai_ao.asc())
        ).scalars().all()
    except SQLAlchemyError as loi:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể đọc toàn bộ danh sách loại áo",
        ) from loi


@router.post(
    "",
    response_model=ThongTinLoaiAo,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def tao_loai_ao(
    du_lieu: TaoLoaiAo,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> LoaiAo:
    """Tao loai ao va de SQL Server gan cac gia tri mac dinh."""
    thong_bao_trung_ten = "Tên loại áo đã tồn tại"
    try:
        ma_da_ton_tai = phien_csdl.scalar(
            select(LoaiAo.ma_loai_ao).where(LoaiAo.ten_loai_ao == du_lieu.ten_loai_ao)
        )
        if ma_da_ton_tai is not None:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT, detail=thong_bao_trung_ten
            )

        loai_ao = LoaiAo(
            ten_loai_ao=du_lieu.ten_loai_ao,
            mo_ta=du_lieu.mo_ta,
            hinh_anh=du_lieu.hinh_anh,
        )
        phien_csdl.add(loai_ao)
        phien_csdl.commit()
        phien_csdl.refresh(loai_ao)
    except IntegrityError as loi:
        phien_csdl.rollback()
        # Hai request cung ten co the deu vuot qua buoc kiem tra ban dau.
        if any(f"({ma_loi})" in str(loi.orig) for ma_loi in (2601, 2627)):
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT, detail=thong_bao_trung_ten
            ) from loi
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể lưu loại áo",
        ) from loi
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể lưu loại áo",
        ) from loi

    return loai_ao


@router.patch(
    "/{ma_loai_ao}",
    response_model=ThongTinLoaiAo,
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def cap_nhat_loai_ao(
    ma_loai_ao: int,
    du_lieu: CapNhatLoaiAo,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinLoaiAo:
    """Cap nhat ten, mo ta hoac hinh anh cua loai ao."""
    du_lieu_cap_nhat = du_lieu.model_dump(exclude_unset=True)
    if not du_lieu_cap_nhat:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Hãy gửi tên, mô tả hoặc hình ảnh để cập nhật",
        )

    cau_lenh = (
        update(LoaiAo)
        .where(LoaiAo.ma_loai_ao == ma_loai_ao)
        .values(**du_lieu_cap_nhat)
        .execution_options(synchronize_session=False)
    )
    try:
        ket_qua_cap_nhat = phien_csdl.execute(cau_lenh)
        loai_ao = phien_csdl.get(LoaiAo, ma_loai_ao)
        if ket_qua_cap_nhat.rowcount == 0 or loai_ao is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy loại áo"
            )

        thong_tin = ThongTinLoaiAo.model_validate(loai_ao)
        phien_csdl.commit()
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        if isinstance(loi, IntegrityError) and any(
            f"({ma_loi})" in str(loi.orig) for ma_loi in (2601, 2627)
        ):
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT, detail="Tên loại áo đã tồn tại"
            ) from loi
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể cập nhật loại áo",
        ) from loi

    return thong_tin


@router.patch(
    "/{ma_loai_ao}/trang-thai",
    response_model=ThongTinLoaiAo,
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def cap_nhat_trang_thai_loai_ao(
    ma_loai_ao: int,
    du_lieu: CapNhatTrangThaiLoaiAo,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinLoaiAo:
    """An hoac hien loai ao theo ma."""
    cau_lenh = (
        update(LoaiAo)
        .where(LoaiAo.ma_loai_ao == ma_loai_ao)
        .values(trang_thai=du_lieu.trang_thai)
        .execution_options(synchronize_session=False)
    )
    try:
        ket_qua_cap_nhat = phien_csdl.execute(cau_lenh)
        loai_ao = phien_csdl.get(LoaiAo, ma_loai_ao)
        if ket_qua_cap_nhat.rowcount == 0 or loai_ao is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy loại áo"
            )

        thong_tin = ThongTinLoaiAo.model_validate(loai_ao)
        phien_csdl.commit()
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể cập nhật trạng thái loại áo",
        ) from loi

    return thong_tin
