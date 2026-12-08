"""API cho danh muc kich thuoc."""

from collections.abc import Sequence

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select, update
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.phan_quyen import yeu_cau_vai_tro
from app.db.database import lay_phien_csdl
from app.models import KichThuoc
from app.schemas.kich_thuoc import (
    CapNhatKichThuoc,
    CapNhatTrangThaiKichThuoc,
    TaoKichThuoc,
    ThongTinKichThuoc,
)


router = APIRouter(prefix="/kich-thuoc", tags=["kich-thuoc"])


@router.get("", response_model=list[ThongTinKichThuoc])
def lay_danh_sach_kich_thuoc(
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> Sequence[KichThuoc]:
    """Lay cac kich thuoc dang hoat dong theo ma tang dan."""
    cau_lenh = (
        select(KichThuoc)
        .where(KichThuoc.trang_thai == 1)
        .order_by(KichThuoc.ma_kich_thuoc.asc())
    )
    try:
        return phien_csdl.execute(cau_lenh).scalars().all()
    except SQLAlchemyError as loi:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể đọc danh sách kích thước",
        ) from loi


@router.get(
    "/quan-tri/danh-sach",
    response_model=list[ThongTinKichThuoc],
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def lay_tat_ca_kich_thuoc_cho_quan_tri(
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> Sequence[KichThuoc]:
    """Đọc toàn bộ kích thước, gồm cả mục đã ẩn, chỉ dành cho quản trị."""
    try:
        return phien_csdl.execute(
            select(KichThuoc).order_by(KichThuoc.ma_kich_thuoc.asc())
        ).scalars().all()
    except SQLAlchemyError as loi:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể đọc toàn bộ danh sách kích thước",
        ) from loi


@router.post(
    "",
    response_model=ThongTinKichThuoc,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def tao_kich_thuoc(
    du_lieu: TaoKichThuoc,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> KichThuoc:
    """Tao kich thuoc va de SQL Server gan ma va trang thai mac dinh."""
    thong_bao_trung_ten = "Tên kích thước đã tồn tại"
    try:
        ma_da_ton_tai = phien_csdl.scalar(
            select(KichThuoc.ma_kich_thuoc).where(
                KichThuoc.ten_kich_thuoc == du_lieu.ten_kich_thuoc
            )
        )
        if ma_da_ton_tai is not None:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT, detail=thong_bao_trung_ten
            )

        kich_thuoc = KichThuoc(
            ten_kich_thuoc=du_lieu.ten_kich_thuoc,
            chieu_rong_cm=du_lieu.chieu_rong_cm,
            chieu_dai_cm=du_lieu.chieu_dai_cm,
            can_nang_goi_y=du_lieu.can_nang_goi_y,
        )
        phien_csdl.add(kich_thuoc)
        phien_csdl.commit()
        phien_csdl.refresh(kich_thuoc)
    except IntegrityError as loi:
        phien_csdl.rollback()
        # Hai request cung ten co the deu vuot qua buoc kiem tra ban dau.
        if any(f"({ma_loi})" in str(loi.orig) for ma_loi in (2601, 2627)):
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT, detail=thong_bao_trung_ten
            ) from loi
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể lưu kích thước",
        ) from loi
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể lưu kích thước",
        ) from loi

    return kich_thuoc


@router.patch(
    "/{ma_kich_thuoc}",
    response_model=ThongTinKichThuoc,
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def cap_nhat_kich_thuoc(
    ma_kich_thuoc: int,
    du_lieu: CapNhatKichThuoc,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinKichThuoc:
    """Cap nhat ten, so do hoac goi y can nang. Khong gui truong trang_thai."""
    du_lieu_cap_nhat = du_lieu.model_dump(exclude_unset=True)
    if "trang_thai" in du_lieu_cap_nhat:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Không thể cập nhật trạng thái qua API này",
        )
    if not du_lieu_cap_nhat:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Hãy gửi tên, số đo hoặc gợi ý cân nặng để cập nhật",
        )

    cau_lenh = (
        update(KichThuoc)
        .where(KichThuoc.ma_kich_thuoc == ma_kich_thuoc)
        .values(**du_lieu_cap_nhat)
        .execution_options(synchronize_session=False)
    )
    try:
        ket_qua_cap_nhat = phien_csdl.execute(cau_lenh)
        kich_thuoc = phien_csdl.get(KichThuoc, ma_kich_thuoc)
        if ket_qua_cap_nhat.rowcount == 0 or kich_thuoc is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy kích thước"
            )

        thong_tin = ThongTinKichThuoc.model_validate(kich_thuoc)
        phien_csdl.commit()
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        if isinstance(loi, IntegrityError) and any(
            f"({ma_loi})" in str(loi.orig) for ma_loi in (2601, 2627)
        ):
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT, detail="Tên kích thước đã tồn tại"
            ) from loi
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể cập nhật kích thước",
        ) from loi

    return thong_tin


@router.patch(
    "/{ma_kich_thuoc}/trang-thai",
    response_model=ThongTinKichThuoc,
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def cap_nhat_trang_thai_kich_thuoc(
    ma_kich_thuoc: int,
    du_lieu: CapNhatTrangThaiKichThuoc,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinKichThuoc:
    """An hoac hien kich thuoc theo ma."""
    cau_lenh = (
        update(KichThuoc)
        .where(KichThuoc.ma_kich_thuoc == ma_kich_thuoc)
        .values(trang_thai=du_lieu.trang_thai)
        .execution_options(synchronize_session=False)
    )
    try:
        ket_qua_cap_nhat = phien_csdl.execute(cau_lenh)
        kich_thuoc = phien_csdl.get(KichThuoc, ma_kich_thuoc)
        if ket_qua_cap_nhat.rowcount == 0 or kich_thuoc is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy kích thước"
            )

        thong_tin = ThongTinKichThuoc.model_validate(kich_thuoc)
        phien_csdl.commit()
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể cập nhật trạng thái kích thước",
        ) from loi

    return thong_tin
