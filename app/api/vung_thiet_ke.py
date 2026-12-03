"""API cho vung thiet ke cua san pham."""

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import select, update
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.phan_quyen import yeu_cau_vai_tro
from app.db.database import lay_phien_csdl
from app.models import SanPham, VungThietKe
from app.schemas.bien_the_san_pham import GIA_TRI_INT_TOI_DA
from app.schemas.vung_thiet_ke import CapNhatVungThietKe, TaoVungThietKe, ThongTinVungThietKe


router = APIRouter(prefix="/vung-thiet-ke", tags=["vung-thiet-ke"])


@router.get("/{ma_vung_thiet_ke}", response_model=ThongTinVungThietKe)
def lay_chi_tiet_vung_thiet_ke(
    ma_vung_thiet_ke: int,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> VungThietKe:
    """Lay vung thiet ke cua san pham dang hoat dong."""
    cau_lenh = (
        select(VungThietKe)
        .join(VungThietKe.san_pham)
        .where(
            VungThietKe.ma_vung_thiet_ke == ma_vung_thiet_ke,
            SanPham.trang_thai == 1,
        )
    )
    try:
        vung_thiet_ke = None
        if -GIA_TRI_INT_TOI_DA - 1 <= ma_vung_thiet_ke <= GIA_TRI_INT_TOI_DA:
            vung_thiet_ke = phien_csdl.scalar(cau_lenh)
    except SQLAlchemyError as loi:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể đọc thông tin vùng thiết kế",
        ) from loi

    if vung_thiet_ke is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy vùng thiết kế"
        )

    return vung_thiet_ke


@router.post(
    "",
    response_model=ThongTinVungThietKe,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def tao_vung_thiet_ke(
    du_lieu: TaoVungThietKe,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinVungThietKe:
    """Tao vung thiet ke cho san pham da ton tai."""
    # Giu khoa doc san pham den khi luu xong vung thiet ke.
    cau_lenh_san_pham = (
        select(SanPham.ma_san_pham)
        .where(SanPham.ma_san_pham == du_lieu.ma_san_pham)
        .with_hint(SanPham.__table__, "WITH (HOLDLOCK)", dialect_name="mssql")
    )
    try:
        if phien_csdl.scalar(cau_lenh_san_pham) is None:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Sản phẩm không tồn tại",
            )

        vung_thiet_ke = VungThietKe(
            ma_san_pham=du_lieu.ma_san_pham,
            vi_tri=du_lieu.vi_tri,
            gia_in=du_lieu.gia_in,
            toa_do_x=du_lieu.toa_do_x,
            toa_do_y=du_lieu.toa_do_y,
            chieu_rong=du_lieu.chieu_rong,
            chieu_cao=du_lieu.chieu_cao,
            anh_phu=du_lieu.anh_phu,
        )
        phien_csdl.add(vung_thiet_ke)
        phien_csdl.flush()
        phien_csdl.refresh(vung_thiet_ke)
        thong_tin = ThongTinVungThietKe.model_validate(vung_thiet_ke)
        phien_csdl.commit()
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể lưu vùng thiết kế",
        ) from loi

    return thong_tin


@router.patch(
    "/{ma_vung_thiet_ke}",
    response_model=ThongTinVungThietKe,
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def cap_nhat_vung_thiet_ke(
    ma_vung_thiet_ke: int,
    du_lieu: CapNhatVungThietKe,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinVungThietKe:
    """Cap nhat cac truong duoc gui cua mot vung thiet ke."""
    du_lieu_cap_nhat = du_lieu.model_dump(exclude_unset=True)
    if not du_lieu_cap_nhat:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Hãy gửi ít nhất một trường để cập nhật vùng thiết kế",
        )

    cau_lenh = (
        update(VungThietKe)
        .where(VungThietKe.ma_vung_thiet_ke == ma_vung_thiet_ke)
        .values(**du_lieu_cap_nhat)
        .execution_options(synchronize_session=False)
    )
    try:
        vung_thiet_ke = None
        if -GIA_TRI_INT_TOI_DA - 1 <= ma_vung_thiet_ke <= GIA_TRI_INT_TOI_DA:
            ket_qua_cap_nhat = phien_csdl.execute(cau_lenh)
            if ket_qua_cap_nhat.rowcount != 0:
                vung_thiet_ke = phien_csdl.get(VungThietKe, ma_vung_thiet_ke)
        if vung_thiet_ke is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy vùng thiết kế"
            )

        thong_tin = ThongTinVungThietKe.model_validate(vung_thiet_ke)
        phien_csdl.commit()
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể cập nhật vùng thiết kế",
        ) from loi

    return thong_tin


@router.delete(
    "/{ma_vung_thiet_ke}",
    status_code=status.HTTP_204_NO_CONTENT,
    response_class=Response,
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def xoa_vung_thiet_ke(
    ma_vung_thiet_ke: int,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> Response:
    """Xoa mot vung thiet ke theo ma."""
    cau_lenh = (
        select(VungThietKe)
        .where(VungThietKe.ma_vung_thiet_ke == ma_vung_thiet_ke)
        .with_hint(VungThietKe.__table__, "WITH (UPDLOCK)", dialect_name="mssql")
    )
    try:
        vung_thiet_ke = None
        if -GIA_TRI_INT_TOI_DA - 1 <= ma_vung_thiet_ke <= GIA_TRI_INT_TOI_DA:
            vung_thiet_ke = phien_csdl.scalar(cau_lenh)
        if vung_thiet_ke is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy vùng thiết kế"
            )

        phien_csdl.delete(vung_thiet_ke)
        phien_csdl.commit()
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        if isinstance(loi, IntegrityError) and "(547)" in str(loi.orig):
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Không thể xóa vùng thiết kế đang được tham chiếu",
            ) from loi
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể xóa vùng thiết kế",
        ) from loi

    return Response(status_code=status.HTTP_204_NO_CONTENT)
