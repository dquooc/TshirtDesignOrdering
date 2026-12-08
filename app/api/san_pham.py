"""API cho san pham."""

from collections.abc import Sequence

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, or_, select, update
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.phan_quyen import yeu_cau_vai_tro
from app.db.database import lay_phien_csdl
from app.models import BienTheSanPham, HinhAnhSanPham, LoaiAo, SanPham, VungThietKe
from app.schemas.bien_the_san_pham import ThongTinBienTheSanPham
from app.schemas.hinh_anh_san_pham import ThongTinHinhAnhSanPham
from app.schemas.san_pham import (
    CapNhatSanPham,
    CapNhatTrangThaiSanPham,
    TaoSanPham,
    ThongTinSanPham,
)
from app.schemas.vung_thiet_ke import ThongTinVungThietKe


router = APIRouter(prefix="/san-pham", tags=["san-pham"])
PHAM_VI_INT_SQL_SERVER = range(-2_147_483_648, 2_147_483_648)


def _kiem_tra_loai_ao_dang_hoat_dong(
    ma_loai_ao: int, phien_csdl: Session
) -> None:
    # Giu khoa doc cho den khi luu xong de loai ao khong bi an giua chung.
    cau_lenh = (
        select(LoaiAo.ma_loai_ao)
        .where(LoaiAo.ma_loai_ao == ma_loai_ao, LoaiAo.trang_thai == 1)
        .with_hint(LoaiAo.__table__, "WITH (HOLDLOCK)", dialect_name="mssql")
    )
    if ma_loai_ao not in PHAM_VI_INT_SQL_SERVER or phien_csdl.scalar(cau_lenh) is None:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Loại áo không tồn tại hoặc đang ẩn",
        )


def _kiem_tra_san_pham_dang_hoat_dong(ma_san_pham: int, phien_csdl: Session) -> None:
    # Giu khoa doc san pham trong luc doc du lieu lien quan.
    cau_lenh = (
        select(SanPham.ma_san_pham)
        .where(SanPham.ma_san_pham == ma_san_pham, SanPham.trang_thai == 1)
        .with_hint(SanPham.__table__, "WITH (HOLDLOCK)", dialect_name="mssql")
    )
    if ma_san_pham not in PHAM_VI_INT_SQL_SERVER or phien_csdl.scalar(cau_lenh) is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy sản phẩm"
        )


@router.get("", response_model=list[ThongTinSanPham])
def lay_danh_sach_san_pham(
    phien_csdl: Session = Depends(lay_phien_csdl),
    ma_loai_ao: int | None = None,
) -> Sequence[SanPham]:
    """Lay san pham dang hoat dong theo ma tang dan, co the loc theo loai ao."""
    cau_lenh = (
        select(SanPham)
        .where(SanPham.trang_thai == 1)
        .order_by(SanPham.ma_san_pham.asc())
    )
    if ma_loai_ao is not None:
        if ma_loai_ao not in PHAM_VI_INT_SQL_SERVER:
            return []
        cau_lenh = cau_lenh.where(SanPham.ma_loai_ao == ma_loai_ao)

    try:
        return phien_csdl.execute(cau_lenh).scalars().all()
    except SQLAlchemyError as loi:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể đọc danh sách sản phẩm",
        ) from loi


@router.get(
    "/quan-tri/danh-sach", response_model=list[ThongTinSanPham],
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def lay_tat_ca_san_pham_cho_quan_tri(
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> Sequence[SanPham]:
    """Đọc cả sản phẩm đã ngừng kinh doanh, chỉ dành cho quản trị."""
    try:
        return phien_csdl.scalars(select(SanPham).order_by(SanPham.ma_san_pham)).all()
    except SQLAlchemyError as loi:
        raise HTTPException(503, "Không thể đọc toàn bộ sản phẩm") from loi


@router.get(
    "/quan-tri/{ma_san_pham}/hinh-anh", response_model=list[ThongTinHinhAnhSanPham],
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def doc_anh_san_pham_cho_quan_tri(
    ma_san_pham: int, phien_csdl: Session = Depends(lay_phien_csdl),
) -> Sequence[HinhAnhSanPham]:
    """Chỉ đọc ảnh có sẵn để hiển thị sản phẩm kể cả khi đã ngừng bán."""
    try:
        if ma_san_pham not in PHAM_VI_INT_SQL_SERVER or phien_csdl.get(SanPham, ma_san_pham) is None:
            raise HTTPException(404, "Không tìm thấy sản phẩm")
        return phien_csdl.scalars(select(HinhAnhSanPham).where(
            HinhAnhSanPham.ma_san_pham == ma_san_pham,
        ).order_by(HinhAnhSanPham.la_anh_chinh.desc(), HinhAnhSanPham.ma_hinh_anh)).all()
    except SQLAlchemyError as loi:
        raise HTTPException(503, "Không thể đọc ảnh sản phẩm") from loi


@router.get(
    "/quan-tri/{ma_san_pham}/vung-thiet-ke", response_model=list[ThongTinVungThietKe],
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def doc_vung_thiet_ke_cho_quan_tri(
    ma_san_pham: int, phien_csdl: Session = Depends(lay_phien_csdl),
) -> Sequence[VungThietKe]:
    """Đọc vùng của cả sản phẩm ngừng bán để quản trị cấu hình và giá in."""
    try:
        if ma_san_pham not in PHAM_VI_INT_SQL_SERVER or phien_csdl.get(SanPham, ma_san_pham) is None:
            raise HTTPException(404, "Không tìm thấy sản phẩm")
        return phien_csdl.scalars(select(VungThietKe).where(
            VungThietKe.ma_san_pham == ma_san_pham,
        ).order_by(VungThietKe.ma_vung_thiet_ke)).all()
    except SQLAlchemyError as loi:
        raise HTTPException(503, "Không thể đọc vùng thiết kế của sản phẩm") from loi


@router.get("/{ma_san_pham}", response_model=ThongTinSanPham)
def lay_chi_tiet_san_pham(
    ma_san_pham: int,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> SanPham:
    """Lay chi tiet san pham dang hoat dong theo ma."""
    cau_lenh = select(SanPham).where(
        SanPham.ma_san_pham == ma_san_pham,
        SanPham.trang_thai == 1,
    )
    try:
        san_pham = phien_csdl.scalar(cau_lenh)
    except SQLAlchemyError as loi:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể đọc thông tin sản phẩm",
        ) from loi

    if san_pham is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Không tìm thấy sản phẩm",
        )

    return san_pham


@router.get("/{ma_san_pham}/bien-the", response_model=list[ThongTinBienTheSanPham])
def lay_danh_sach_bien_the(
    ma_san_pham: int,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> Sequence[BienTheSanPham]:
    """Lay bien the dang hoat dong cua san pham theo ma tang dan."""
    cau_lenh_bien_the = (
        select(BienTheSanPham)
        .where(
            BienTheSanPham.ma_san_pham == ma_san_pham,
            BienTheSanPham.trang_thai == 1,
        )
        .order_by(BienTheSanPham.ma_bien_the.asc())
    )
    try:
        _kiem_tra_san_pham_dang_hoat_dong(ma_san_pham, phien_csdl)
        return phien_csdl.scalars(cau_lenh_bien_the).all()
    except SQLAlchemyError as loi:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể đọc danh sách biến thể sản phẩm",
        ) from loi


@router.get("/{ma_san_pham}/hinh-anh", response_model=list[ThongTinHinhAnhSanPham])
def lay_danh_sach_hinh_anh(
    ma_san_pham: int,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> Sequence[HinhAnhSanPham]:
    """Lay anh chung va anh cua bien the dang hoat dong."""
    bien_the_hop_le = (
        select(BienTheSanPham.ma_bien_the)
        .where(
            BienTheSanPham.ma_bien_the == HinhAnhSanPham.ma_bien_the,
            BienTheSanPham.ma_san_pham == HinhAnhSanPham.ma_san_pham,
            BienTheSanPham.trang_thai == 1,
        )
        .exists()
    )
    cau_lenh = (
        select(HinhAnhSanPham)
        .where(
            HinhAnhSanPham.ma_san_pham == ma_san_pham,
            or_(HinhAnhSanPham.ma_bien_the.is_(None), bien_the_hop_le),
        )
        .order_by(HinhAnhSanPham.la_anh_chinh.desc(), HinhAnhSanPham.ma_hinh_anh.asc())
    )
    try:
        _kiem_tra_san_pham_dang_hoat_dong(ma_san_pham, phien_csdl)
        return phien_csdl.scalars(cau_lenh).all()
    except SQLAlchemyError as loi:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể đọc danh sách hình ảnh sản phẩm",
        ) from loi


@router.get("/{ma_san_pham}/vung-thiet-ke", response_model=list[ThongTinVungThietKe])
def lay_danh_sach_vung_thiet_ke(
    ma_san_pham: int,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> Sequence[VungThietKe]:
    """Lay cac vung thiet ke cua san pham theo ma tang dan."""
    cau_lenh = (
        select(VungThietKe)
        .where(VungThietKe.ma_san_pham == ma_san_pham)
        .order_by(VungThietKe.ma_vung_thiet_ke.asc())
    )
    try:
        _kiem_tra_san_pham_dang_hoat_dong(ma_san_pham, phien_csdl)
        return phien_csdl.scalars(cau_lenh).all()
    except SQLAlchemyError as loi:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể đọc danh sách vùng thiết kế",
        ) from loi


@router.post(
    "",
    response_model=ThongTinSanPham,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def tao_san_pham(
    du_lieu: TaoSanPham,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinSanPham:
    """Tao san pham thuoc mot loai ao dang hoat dong."""
    try:
        _kiem_tra_loai_ao_dang_hoat_dong(du_lieu.ma_loai_ao, phien_csdl)
        san_pham = SanPham(
            ma_loai_ao=du_lieu.ma_loai_ao,
            ten_san_pham=du_lieu.ten_san_pham,
            mo_ta=du_lieu.mo_ta,
            chat_lieu=du_lieu.chat_lieu,
            gia_co_ban=du_lieu.gia_co_ban,
        )
        phien_csdl.add(san_pham)
        phien_csdl.flush()
        phien_csdl.refresh(san_pham)
        thong_tin = ThongTinSanPham.model_validate(san_pham)
        phien_csdl.commit()
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể lưu sản phẩm",
        ) from loi

    return thong_tin


@router.patch(
    "/{ma_san_pham}",
    response_model=ThongTinSanPham,
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def cap_nhat_san_pham(
    ma_san_pham: int,
    du_lieu: CapNhatSanPham,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinSanPham:
    """Cap nhat cac truong duoc gui va ghi lai ngay cap nhat."""
    du_lieu_cap_nhat = du_lieu.model_dump(exclude_unset=True)
    if not du_lieu_cap_nhat:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Hãy gửi ít nhất một trường để cập nhật sản phẩm",
        )

    # Giu khoa cap nhat de so sanh ma loai ao trong cung giao dich.
    cau_lenh = (
        select(SanPham)
        .where(SanPham.ma_san_pham == ma_san_pham)
        .with_hint(SanPham.__table__, "WITH (UPDLOCK)", dialect_name="mssql")
    )
    try:
        san_pham = None
        if ma_san_pham in PHAM_VI_INT_SQL_SERVER:
            san_pham = phien_csdl.scalar(cau_lenh)
        if san_pham is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy sản phẩm"
            )

        ma_loai_ao_moi = du_lieu.ma_loai_ao
        if ma_loai_ao_moi is not None and ma_loai_ao_moi != san_pham.ma_loai_ao:
            _kiem_tra_loai_ao_dang_hoat_dong(ma_loai_ao_moi, phien_csdl)

        for ten_truong, gia_tri in du_lieu_cap_nhat.items():
            setattr(san_pham, ten_truong, gia_tri)
        san_pham.ngay_cap_nhat = func.sysdatetime()
        phien_csdl.flush()
        phien_csdl.refresh(san_pham)
        thong_tin = ThongTinSanPham.model_validate(san_pham)
        phien_csdl.commit()
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể cập nhật sản phẩm",
        ) from loi

    return thong_tin


@router.patch(
    "/{ma_san_pham}/trang-thai",
    response_model=ThongTinSanPham,
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def cap_nhat_trang_thai_san_pham(
    ma_san_pham: int,
    du_lieu: CapNhatTrangThaiSanPham,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinSanPham:
    """An hoac hien san pham theo ma."""
    cau_lenh = (
        update(SanPham)
        .where(SanPham.ma_san_pham == ma_san_pham)
        .values(trang_thai=du_lieu.trang_thai, ngay_cap_nhat=func.sysdatetime())
        .execution_options(synchronize_session=False)
    )
    try:
        san_pham = None
        if ma_san_pham in PHAM_VI_INT_SQL_SERVER:
            ket_qua_cap_nhat = phien_csdl.execute(cau_lenh)
            if ket_qua_cap_nhat.rowcount != 0:
                san_pham = phien_csdl.get(SanPham, ma_san_pham)
        if san_pham is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy sản phẩm"
            )

        thong_tin = ThongTinSanPham.model_validate(san_pham)
        phien_csdl.commit()
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể cập nhật trạng thái sản phẩm",
        ) from loi

    return thong_tin
