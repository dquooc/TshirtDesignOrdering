"""API don hang cua khach hang va nhan vien."""

from fastapi import APIRouter, Depends, Path, status
from sqlalchemy.orm import Session

from app.core.phan_quyen import yeu_cau_vai_tro
from app.db.database import lay_phien_csdl
from app.models import NguoiDung
from app.schemas.bien_the_san_pham import GIA_TRI_INT_TOI_DA
from app.schemas.don_hang import (
    CapNhatTrangThaiDonHang,
    HuyDonHang,
    ChiTietDayDuDonHang,
    TaoDonHang,
    ThongTinDonHang,
    ThongTinTomTatDonHang,
)
from app.services import don_hang as dich_vu_don_hang


router = APIRouter(prefix="/don-hang", tags=["don-hang"])


@router.post("", response_model=ThongTinDonHang, status_code=status.HTTP_201_CREATED)
def dat_hang_tu_gio(
    du_lieu: TaoDonHang,
    khach_hang: NguoiDung = Depends(yeu_cau_vai_tro("khach_hang")),
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinDonHang:
    """Dat toan bo gio dang hoat dong cua khach hang trong mot giao dich."""
    return dich_vu_don_hang.dat_hang_tu_gio(du_lieu, khach_hang, phien_csdl)


@router.get(
    "/nhan-vien/danh-sach",
    response_model=list[ThongTinTomTatDonHang],
    dependencies=[Depends(yeu_cau_vai_tro("nhan_vien"))],
)
def lay_danh_sach_don_hang_cho_nhan_vien(
    phien_csdl: Session = Depends(lay_phien_csdl),
):
    """Doc tom tat cac don hang cho nhan vien."""
    return dich_vu_don_hang.lay_danh_sach_don_hang_cho_nhan_vien(phien_csdl)


@router.get("/nhan-vien/yeu-cau-huy", response_model=list[ThongTinDonHang],
            dependencies=[Depends(yeu_cau_vai_tro("nhan_vien"))])
def lay_yeu_cau_huy(phien_csdl: Session = Depends(lay_phien_csdl)):
    return dich_vu_don_hang.lay_yeu_cau_huy(phien_csdl)


@router.get(
    "/nhan-vien/{ma_don_hang}",
    response_model=ChiTietDayDuDonHang,
    dependencies=[Depends(yeu_cau_vai_tro("nhan_vien"))],
)
def lay_chi_tiet_don_hang_cho_nhan_vien(
    ma_don_hang: int = Path(gt=0, le=GIA_TRI_INT_TOI_DA),
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ChiTietDayDuDonHang:
    """Đọc chi tiết đơn hàng để nhân viên xử lý."""
    return dich_vu_don_hang._doc_chi_tiet_don_hang(ma_don_hang, phien_csdl)


@router.patch(
    "/nhan-vien/{ma_don_hang}/trang-thai",
    response_model=ThongTinTomTatDonHang,
)
def cap_nhat_trang_thai_don_hang(
    du_lieu: CapNhatTrangThaiDonHang,
    ma_don_hang: int = Path(gt=0, le=GIA_TRI_INT_TOI_DA),
    nhan_vien: NguoiDung = Depends(yeu_cau_vai_tro("nhan_vien")),
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinTomTatDonHang:
    """Chuyen don hang sang buoc xu ly tiep theo va ghi lich su."""
    return dich_vu_don_hang.cap_nhat_trang_thai_don_hang(
        du_lieu, ma_don_hang, nhan_vien, phien_csdl
    )


@router.get("/cua-toi", response_model=list[ThongTinTomTatDonHang])
def lay_danh_sach_don_hang_cua_toi(
    khach_hang: NguoiDung = Depends(yeu_cau_vai_tro("khach_hang")),
    phien_csdl: Session = Depends(lay_phien_csdl),
):
    """Doc danh sach don hang cua khach hang hien tai."""
    return dich_vu_don_hang.lay_danh_sach_don_hang_cua_toi(khach_hang, phien_csdl)


@router.get("/{ma_don_hang}", response_model=ChiTietDayDuDonHang)
def lay_chi_tiet_don_hang(
    ma_don_hang: int = Path(gt=0, le=GIA_TRI_INT_TOI_DA),
    khach_hang: NguoiDung = Depends(yeu_cau_vai_tro("khach_hang")),
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ChiTietDayDuDonHang:
    """Doc chi tiet mot don hang thuoc khach hang hien tai."""
    return dich_vu_don_hang._doc_chi_tiet_don_hang(
        ma_don_hang, phien_csdl, khach_hang.ma_nguoi_dung
    )


@router.post("/{ma_don_hang}/huy", response_model=ThongTinTomTatDonHang)
def khach_hang_huy_don(
    du_lieu: HuyDonHang,
    ma_don_hang: int = Path(gt=0, le=GIA_TRI_INT_TOI_DA),
    khach_hang: NguoiDung = Depends(yeu_cau_vai_tro("khach_hang")),
    phien_csdl: Session = Depends(lay_phien_csdl),
):
    return dich_vu_don_hang.huy_don_hang(ma_don_hang, du_lieu.ly_do, khach_hang, phien_csdl)


@router.post("/nhan-vien/{ma_don_hang}/huy", response_model=ThongTinTomTatDonHang)
def nhan_vien_huy_don(
    du_lieu: HuyDonHang,
    ma_don_hang: int = Path(gt=0, le=GIA_TRI_INT_TOI_DA),
    nhan_vien: NguoiDung = Depends(yeu_cau_vai_tro("nhan_vien")),
    phien_csdl: Session = Depends(lay_phien_csdl),
):
    return dich_vu_don_hang.huy_don_hang(ma_don_hang, du_lieu.ly_do, nhan_vien, phien_csdl, la_nhan_vien=True)


@router.post("/{ma_don_hang}/yeu-cau-huy", response_model=ThongTinDonHang)
def gui_yeu_cau_huy(
    du_lieu: HuyDonHang,
    ma_don_hang: int = Path(gt=0, le=GIA_TRI_INT_TOI_DA),
    khach_hang: NguoiDung = Depends(yeu_cau_vai_tro("khach_hang")),
    phien_csdl: Session = Depends(lay_phien_csdl),
):
    return dich_vu_don_hang.xu_ly_yeu_cau_huy(ma_don_hang, du_lieu.ly_do, khach_hang, phien_csdl)


@router.post("/nhan-vien/{ma_don_hang}/tu-choi-huy", response_model=ThongTinDonHang)
def tu_choi_yeu_cau_huy(
    du_lieu: HuyDonHang,
    ma_don_hang: int = Path(gt=0, le=GIA_TRI_INT_TOI_DA),
    nhan_vien: NguoiDung = Depends(yeu_cau_vai_tro("nhan_vien")),
    phien_csdl: Session = Depends(lay_phien_csdl),
):
    return dich_vu_don_hang.xu_ly_yeu_cau_huy(ma_don_hang, du_lieu.ly_do, nhan_vien, phien_csdl, tu_choi=True)
