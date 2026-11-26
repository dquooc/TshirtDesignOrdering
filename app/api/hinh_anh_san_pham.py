"""API cho hinh anh san pham."""

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import select, update
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.phan_quyen import yeu_cau_vai_tro
from app.db.database import lay_phien_csdl
from app.models import BienTheSanPham, HinhAnhSanPham, SanPham
from app.schemas.bien_the_san_pham import GIA_TRI_INT_TOI_DA
from app.schemas.hinh_anh_san_pham import (
    CapNhatHinhAnhSanPham,
    TaoHinhAnhSanPham,
    ThongTinHinhAnhSanPham,
)


router = APIRouter(prefix="/hinh-anh", tags=["hinh-anh"])


def _kiem_tra_bien_the_cua_san_pham(
    ma_bien_the: int, ma_san_pham: int, phien_csdl: Session
) -> None:
    cau_lenh = (
        select(BienTheSanPham.ma_bien_the)
        .where(
            BienTheSanPham.ma_bien_the == ma_bien_the,
            BienTheSanPham.ma_san_pham == ma_san_pham,
        )
        .with_hint(BienTheSanPham.__table__, "WITH (HOLDLOCK)", dialect_name="mssql")
    )
    if phien_csdl.scalar(cau_lenh) is None:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Biến thể không tồn tại hoặc không thuộc sản phẩm",
        )


def _khoa_san_pham(ma_san_pham: int, phien_csdl: Session) -> bool:
    # Cac thao tac dat anh chinh cung khoa san pham truoc khi sua anh.
    cau_lenh = (
        select(SanPham.ma_san_pham)
        .where(SanPham.ma_san_pham == ma_san_pham)
        .with_hint(SanPham.__table__, "WITH (UPDLOCK)", dialect_name="mssql")
    )
    return phien_csdl.scalar(cau_lenh) is not None


def _bo_co_anh_chinh(
    ma_san_pham: int, phien_csdl: Session, ma_anh_giu_lai: int | None = None
) -> None:
    cau_lenh = (
        update(HinhAnhSanPham)
        .where(
            HinhAnhSanPham.ma_san_pham == ma_san_pham,
            HinhAnhSanPham.la_anh_chinh == 1,
        )
        .values(la_anh_chinh=False)
        .execution_options(synchronize_session=False)
    )
    if ma_anh_giu_lai is not None:
        cau_lenh = cau_lenh.where(HinhAnhSanPham.ma_hinh_anh != ma_anh_giu_lai)
    phien_csdl.execute(cau_lenh)


def _lay_hinh_anh_de_cap_nhat(ma_hinh_anh: int, phien_csdl: Session) -> HinhAnhSanPham:
    cau_lenh = (
        select(HinhAnhSanPham)
        .where(HinhAnhSanPham.ma_hinh_anh == ma_hinh_anh)
        .with_hint(HinhAnhSanPham.__table__, "WITH (UPDLOCK)", dialect_name="mssql")
    )
    hinh_anh = None
    if -GIA_TRI_INT_TOI_DA - 1 <= ma_hinh_anh <= GIA_TRI_INT_TOI_DA:
        hinh_anh = phien_csdl.scalar(cau_lenh)
    if hinh_anh is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy hình ảnh sản phẩm"
        )
    return hinh_anh


@router.post(
    "",
    response_model=ThongTinHinhAnhSanPham,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def tao_hinh_anh_san_pham(
    du_lieu: TaoHinhAnhSanPham,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinHinhAnhSanPham:
    """Luu duong dan anh va cap nhat anh chinh neu duoc yeu cau."""
    try:
        if not _khoa_san_pham(du_lieu.ma_san_pham, phien_csdl):
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Sản phẩm không tồn tại",
            )

        if du_lieu.ma_bien_the is not None:
            _kiem_tra_bien_the_cua_san_pham(
                du_lieu.ma_bien_the, du_lieu.ma_san_pham, phien_csdl
            )

        if du_lieu.la_anh_chinh:
            _bo_co_anh_chinh(du_lieu.ma_san_pham, phien_csdl)

        hinh_anh = HinhAnhSanPham(
            ma_san_pham=du_lieu.ma_san_pham,
            ma_bien_the=du_lieu.ma_bien_the,
            duong_dan_anh=du_lieu.duong_dan_anh,
            loai_anh=du_lieu.loai_anh,
            la_anh_chinh=du_lieu.la_anh_chinh,
        )
        phien_csdl.add(hinh_anh)
        phien_csdl.flush()
        phien_csdl.refresh(hinh_anh)
        thong_tin = ThongTinHinhAnhSanPham.model_validate(hinh_anh)
        phien_csdl.commit()
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể lưu hình ảnh sản phẩm",
        ) from loi

    return thong_tin


@router.patch(
    "/{ma_hinh_anh}",
    response_model=ThongTinHinhAnhSanPham,
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def cap_nhat_hinh_anh_san_pham(
    ma_hinh_anh: int,
    du_lieu: CapNhatHinhAnhSanPham,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinHinhAnhSanPham:
    """Cap nhat duong dan, loai anh hoac bien the gan voi anh."""
    du_lieu_cap_nhat = du_lieu.model_dump(exclude_unset=True)
    if not du_lieu_cap_nhat:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Hãy gửi ít nhất một trường để cập nhật hình ảnh",
        )

    try:
        hinh_anh = _lay_hinh_anh_de_cap_nhat(ma_hinh_anh, phien_csdl)
        if du_lieu.ma_bien_the is not None:
            _kiem_tra_bien_the_cua_san_pham(
                du_lieu.ma_bien_the, hinh_anh.ma_san_pham, phien_csdl
            )

        for ten_truong, gia_tri in du_lieu_cap_nhat.items():
            setattr(hinh_anh, ten_truong, gia_tri)
        phien_csdl.flush()
        phien_csdl.refresh(hinh_anh)
        thong_tin = ThongTinHinhAnhSanPham.model_validate(hinh_anh)
        phien_csdl.commit()
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể cập nhật hình ảnh sản phẩm",
        ) from loi

    return thong_tin


@router.patch(
    "/{ma_hinh_anh}/anh-chinh",
    response_model=ThongTinHinhAnhSanPham,
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def dat_anh_chinh(
    ma_hinh_anh: int,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinHinhAnhSanPham:
    """Dat anh chinh cho san pham chua anh duoc chon."""
    try:
        ma_san_pham = None
        if -GIA_TRI_INT_TOI_DA - 1 <= ma_hinh_anh <= GIA_TRI_INT_TOI_DA:
            ma_san_pham = phien_csdl.scalar(
                select(HinhAnhSanPham.ma_san_pham).where(
                    HinhAnhSanPham.ma_hinh_anh == ma_hinh_anh
                )
            )
        if ma_san_pham is None or not _khoa_san_pham(ma_san_pham, phien_csdl):
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy hình ảnh sản phẩm"
            )

        cau_lenh = (
            select(HinhAnhSanPham)
            .where(
                HinhAnhSanPham.ma_hinh_anh == ma_hinh_anh,
                HinhAnhSanPham.ma_san_pham == ma_san_pham,
            )
            .with_hint(HinhAnhSanPham.__table__, "WITH (UPDLOCK)", dialect_name="mssql")
        )
        hinh_anh = phien_csdl.scalar(cau_lenh)
        if hinh_anh is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy hình ảnh sản phẩm"
            )

        _bo_co_anh_chinh(ma_san_pham, phien_csdl, ma_anh_giu_lai=ma_hinh_anh)
        hinh_anh.la_anh_chinh = True
        phien_csdl.flush()
        phien_csdl.refresh(hinh_anh)
        thong_tin = ThongTinHinhAnhSanPham.model_validate(hinh_anh)
        phien_csdl.commit()
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể đặt ảnh chính cho sản phẩm",
        ) from loi

    return thong_tin


@router.delete(
    "/{ma_hinh_anh}",
    status_code=status.HTTP_204_NO_CONTENT,
    response_class=Response,
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def xoa_hinh_anh_san_pham(
    ma_hinh_anh: int,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> Response:
    """Xoa ban ghi hinh anh theo ma."""
    try:
        hinh_anh = _lay_hinh_anh_de_cap_nhat(ma_hinh_anh, phien_csdl)
        phien_csdl.delete(hinh_anh)
        phien_csdl.commit()
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể xóa hình ảnh sản phẩm",
        ) from loi

    return Response(status_code=status.HTTP_204_NO_CONTENT)
