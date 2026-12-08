"""API cho danh muc mau sac."""

from collections.abc import Sequence

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select, update
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.phan_quyen import yeu_cau_vai_tro
from app.db.database import lay_phien_csdl
from app.models import MauSac
from app.schemas.mau_sac import (
    CapNhatMauSac,
    CapNhatTrangThaiMauSac,
    TaoMauSac,
    ThongTinMauSac,
)


router = APIRouter(prefix="/mau-sac", tags=["mau-sac"])


@router.get("", response_model=list[ThongTinMauSac])
def lay_danh_sach_mau_sac(
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> Sequence[MauSac]:
    """Lay cac mau sac dang hoat dong theo ma tang dan."""
    cau_lenh = (
        select(MauSac)
        .where(MauSac.trang_thai == 1)
        .order_by(MauSac.ma_mau.asc())
    )
    try:
        return phien_csdl.execute(cau_lenh).scalars().all()
    except SQLAlchemyError as loi:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể đọc danh sách màu sắc",
        ) from loi


@router.get(
    "/quan-tri/danh-sach",
    response_model=list[ThongTinMauSac],
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def lay_tat_ca_mau_sac_cho_quan_tri(
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> Sequence[MauSac]:
    """Đọc toàn bộ màu sắc, gồm cả mục đã ẩn, chỉ dành cho quản trị."""
    try:
        return phien_csdl.execute(
            select(MauSac).order_by(MauSac.ma_mau.asc())
        ).scalars().all()
    except SQLAlchemyError as loi:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể đọc toàn bộ danh sách màu sắc",
        ) from loi


@router.post(
    "",
    response_model=ThongTinMauSac,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def tao_mau_sac(
    du_lieu: TaoMauSac,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> MauSac:
    """Tao mau sac va de SQL Server gan ma va trang thai mac dinh."""
    thong_bao_trung_ten = "Tên màu đã tồn tại"
    try:
        ma_da_ton_tai = phien_csdl.scalar(
            select(MauSac.ma_mau).where(MauSac.ten_mau == du_lieu.ten_mau)
        )
        if ma_da_ton_tai is not None:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT, detail=thong_bao_trung_ten
            )

        mau_sac = MauSac(ten_mau=du_lieu.ten_mau, ma_hex=du_lieu.ma_hex)
        phien_csdl.add(mau_sac)
        phien_csdl.commit()
        phien_csdl.refresh(mau_sac)
    except IntegrityError as loi:
        phien_csdl.rollback()
        # Hai request cung ten co the deu vuot qua buoc kiem tra ban dau.
        if any(f"({ma_loi})" in str(loi.orig) for ma_loi in (2601, 2627)):
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT, detail=thong_bao_trung_ten
            ) from loi
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể lưu màu sắc",
        ) from loi
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể lưu màu sắc",
        ) from loi

    return mau_sac


@router.patch(
    "/{ma_mau}",
    response_model=ThongTinMauSac,
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def cap_nhat_mau_sac(
    ma_mau: int,
    du_lieu: CapNhatMauSac,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinMauSac:
    """Cap nhat ten mau hoac ma hex."""
    du_lieu_cap_nhat = du_lieu.model_dump(exclude_unset=True)
    if not du_lieu_cap_nhat:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Hãy gửi tên màu hoặc mã hex để cập nhật",
        )

    cau_lenh = (
        update(MauSac)
        .where(MauSac.ma_mau == ma_mau)
        .values(**du_lieu_cap_nhat)
        .execution_options(synchronize_session=False)
    )
    try:
        ket_qua_cap_nhat = phien_csdl.execute(cau_lenh)
        mau_sac = phien_csdl.get(MauSac, ma_mau)
        if ket_qua_cap_nhat.rowcount == 0 or mau_sac is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy màu sắc"
            )

        thong_tin = ThongTinMauSac.model_validate(mau_sac)
        phien_csdl.commit()
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        if isinstance(loi, IntegrityError) and any(
            f"({ma_loi})" in str(loi.orig) for ma_loi in (2601, 2627)
        ):
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT, detail="Tên màu đã tồn tại"
            ) from loi
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể cập nhật màu sắc",
        ) from loi

    return thong_tin


@router.patch(
    "/{ma_mau}/trang-thai",
    response_model=ThongTinMauSac,
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def cap_nhat_trang_thai_mau_sac(
    ma_mau: int,
    du_lieu: CapNhatTrangThaiMauSac,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinMauSac:
    """An hoac hien mau sac theo ma."""
    cau_lenh = (
        update(MauSac)
        .where(MauSac.ma_mau == ma_mau)
        .values(trang_thai=du_lieu.trang_thai)
        .execution_options(synchronize_session=False)
    )
    try:
        ket_qua_cap_nhat = phien_csdl.execute(cau_lenh)
        mau_sac = phien_csdl.get(MauSac, ma_mau)
        if ket_qua_cap_nhat.rowcount == 0 or mau_sac is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy màu sắc"
            )

        thong_tin = ThongTinMauSac.model_validate(mau_sac)
        phien_csdl.commit()
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể cập nhật trạng thái màu sắc",
        ) from loi

    return thong_tin
