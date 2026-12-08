"""API cho bien the san pham."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select, update
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.phan_quyen import yeu_cau_vai_tro
from app.db.database import lay_phien_csdl
from app.models import BienTheSanPham, KichThuoc, MauSac, SanPham
from app.schemas.bien_the_san_pham import (
    GIA_TRI_INT_TOI_DA,
    CapNhatBienTheSanPham,
    CapNhatTrangThaiBienThe,
    TaoBienTheSanPham,
    ThongTinBienTheSanPham,
)


router = APIRouter(prefix="/bien-the", tags=["bien-the"])


@router.get(
    "/quan-tri/danh-sach", response_model=list[ThongTinBienTheSanPham],
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def lay_tat_ca_bien_the_cho_quan_tri(
    phien_csdl: Session = Depends(lay_phien_csdl),
):
    """Đọc đầy đủ biến thể và tồn hiện tại, gồm cả mục đã ngừng kinh doanh."""
    try:
        return phien_csdl.scalars(select(BienTheSanPham).order_by(
            BienTheSanPham.ma_san_pham, BienTheSanPham.ma_bien_the,
        )).all()
    except SQLAlchemyError as loi:
        raise HTTPException(503, "Không thể đọc toàn bộ biến thể") from loi


@router.get("/{ma_bien_the}", response_model=ThongTinBienTheSanPham)
def lay_chi_tiet_bien_the(
    ma_bien_the: int,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> BienTheSanPham:
    """Lay bien the dang hoat dong cua san pham dang hoat dong."""
    cau_lenh = (
        select(BienTheSanPham)
        .join(BienTheSanPham.san_pham)
        .where(
            BienTheSanPham.ma_bien_the == ma_bien_the,
            BienTheSanPham.trang_thai == 1,
            SanPham.trang_thai == 1,
        )
    )
    try:
        bien_the = None
        if -GIA_TRI_INT_TOI_DA - 1 <= ma_bien_the <= GIA_TRI_INT_TOI_DA:
            bien_the = phien_csdl.scalar(cau_lenh)
    except SQLAlchemyError as loi:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể đọc thông tin biến thể sản phẩm",
        ) from loi

    if bien_the is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Không tìm thấy biến thể sản phẩm",
        )

    return bien_the


@router.post(
    "",
    response_model=ThongTinBienTheSanPham,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def tao_bien_the_san_pham(
    du_lieu: TaoBienTheSanPham,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinBienTheSanPham:
    """Tao bien the cho san pham, mau sac va kich thuoc dang hoat dong."""
    cac_tham_chieu = (
        (SanPham, SanPham.ma_san_pham, du_lieu.ma_san_pham, "Sản phẩm"),
        (MauSac, MauSac.ma_mau, du_lieu.ma_mau, "Màu sắc"),
        (KichThuoc, KichThuoc.ma_kich_thuoc, du_lieu.ma_kich_thuoc, "Kích thước"),
    )
    try:
        for bang, cot_ma, ma, ten in cac_tham_chieu:
            # Giu khoa doc den cuoi giao dich de tham chieu khong bi an khi dang tao.
            cau_lenh = (
                select(cot_ma)
                .where(cot_ma == ma, bang.trang_thai == 1)
                .with_hint(bang.__table__, "WITH (HOLDLOCK)", dialect_name="mssql")
            )
            if phien_csdl.scalar(cau_lenh) is None:
                raise HTTPException(
                    status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                    detail=f"{ten} không tồn tại hoặc đang ẩn",
                )

        cau_lenh_sku = select(BienTheSanPham.ma_bien_the).where(
            BienTheSanPham.ma_sku == du_lieu.ma_sku
        )
        if phien_csdl.scalar(cau_lenh_sku) is not None:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT, detail="Mã SKU đã được sử dụng"
            )

        cau_lenh_to_hop = select(BienTheSanPham.ma_bien_the).where(
            BienTheSanPham.ma_san_pham == du_lieu.ma_san_pham,
            BienTheSanPham.ma_mau == du_lieu.ma_mau,
            BienTheSanPham.ma_kich_thuoc == du_lieu.ma_kich_thuoc,
        )
        if phien_csdl.scalar(cau_lenh_to_hop) is not None:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Tổ hợp sản phẩm, màu sắc và kích thước đã tồn tại",
            )

        bien_the = BienTheSanPham(
            ma_san_pham=du_lieu.ma_san_pham,
            ma_mau=du_lieu.ma_mau,
            ma_kich_thuoc=du_lieu.ma_kich_thuoc,
            ma_sku=du_lieu.ma_sku,
            gia_ban=du_lieu.gia_ban,
            so_luong_ton=du_lieu.so_luong_ton,
        )
        phien_csdl.add(bien_the)
        phien_csdl.flush()
        phien_csdl.refresh(bien_the)
        thong_tin = ThongTinBienTheSanPham.model_validate(bien_the)
        phien_csdl.commit()
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        if isinstance(loi, IntegrityError) and any(
            f"({ma_loi})" in str(loi.orig) for ma_loi in (2601, 2627)
        ):
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Mã SKU hoặc tổ hợp sản phẩm, màu sắc và kích thước đã tồn tại",
            ) from loi
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể lưu biến thể sản phẩm",
        ) from loi

    return thong_tin


@router.patch(
    "/{ma_bien_the}",
    response_model=ThongTinBienTheSanPham,
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def cap_nhat_bien_the_san_pham(
    ma_bien_the: int,
    du_lieu: CapNhatBienTheSanPham,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinBienTheSanPham:
    """Cap nhat gia ban hoac so luong ton cua bien the theo ma."""
    du_lieu_cap_nhat = du_lieu.model_dump(exclude_unset=True)
    if not du_lieu_cap_nhat:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Hãy gửi giá bán hoặc số lượng tồn để cập nhật",
        )

    return _luu_cap_nhat_bien_the(ma_bien_the, du_lieu_cap_nhat, phien_csdl)


@router.patch(
    "/{ma_bien_the}/trang-thai",
    response_model=ThongTinBienTheSanPham,
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def cap_nhat_trang_thai_bien_the(
    ma_bien_the: int,
    du_lieu: CapNhatTrangThaiBienThe,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinBienTheSanPham:
    """An hoac hien bien the san pham theo ma."""
    return _luu_cap_nhat_bien_the(
        ma_bien_the, {"trang_thai": du_lieu.trang_thai}, phien_csdl
    )


def _luu_cap_nhat_bien_the(
    ma_bien_the: int,
    du_lieu_cap_nhat: dict[str, object],
    phien_csdl: Session,
) -> ThongTinBienTheSanPham:
    cau_lenh = (
        update(BienTheSanPham)
        .where(BienTheSanPham.ma_bien_the == ma_bien_the)
        .values(**du_lieu_cap_nhat, ngay_cap_nhat=func.sysdatetime())
        .execution_options(synchronize_session=False)
    )
    try:
        bien_the = None
        if -GIA_TRI_INT_TOI_DA - 1 <= ma_bien_the <= GIA_TRI_INT_TOI_DA:
            ket_qua_cap_nhat = phien_csdl.execute(cau_lenh)
            if ket_qua_cap_nhat.rowcount != 0:
                bien_the = phien_csdl.get(BienTheSanPham, ma_bien_the)
        if bien_the is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy biến thể sản phẩm"
            )

        thong_tin = ThongTinBienTheSanPham.model_validate(bien_the)
        phien_csdl.commit()
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể cập nhật biến thể sản phẩm",
        ) from loi

    return thong_tin
