"""API gio hang cua khach hang."""

from fastapi import APIRouter, Depends, Response, status
from sqlalchemy.orm import Session

from app.core.phan_quyen import yeu_cau_vai_tro
from app.db.database import lay_phien_csdl
from app.models import NguoiDung
from app.schemas.gio_hang import (
    CapNhatChiTietGioHang,
    ThemChiTietGioHang,
    ThongTinChiTietGioHang,
    ThongTinGioHangDayDu,
)
from app.services import gio_hang as dich_vu_gio_hang


router = APIRouter(prefix="/gio-hang", tags=["gio-hang"])


@router.get("", response_model=ThongTinGioHangDayDu)
def lay_gio_hang(
    khach_hang: NguoiDung = Depends(yeu_cau_vai_tro("khach_hang")),
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinGioHangDayDu:
    """Doc gio dang hoat dong moi nhat cua khach hang, khong tao gio moi."""
    return dich_vu_gio_hang.lay_gio_hang(khach_hang, phien_csdl)


@router.delete("", status_code=status.HTTP_204_NO_CONTENT)
def xoa_toan_bo_gio_hang(
    khach_hang: NguoiDung = Depends(yeu_cau_vai_tro("khach_hang")),
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> Response:
    """Xoa cac dong trong gio dang hoat dong, giu nguyen gio cha."""
    dich_vu_gio_hang.xoa_toan_bo_gio_hang(khach_hang, phien_csdl)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.patch("/chi-tiet/{ma_chi_tiet}", response_model=ThongTinChiTietGioHang)
def cap_nhat_so_luong_gio_hang(
    ma_chi_tiet: int,
    du_lieu: CapNhatChiTietGioHang,
    khach_hang: NguoiDung = Depends(yeu_cau_vai_tro("khach_hang")),
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinChiTietGioHang:
    """Thay so luong cua mot dong gio hang thuoc khach hang hien tai."""
    return dich_vu_gio_hang.cap_nhat_so_luong_gio_hang(
        ma_chi_tiet, du_lieu, khach_hang, phien_csdl
    )


@router.delete("/chi-tiet/{ma_chi_tiet}", status_code=status.HTTP_204_NO_CONTENT)
def xoa_chi_tiet_gio_hang(
    ma_chi_tiet: int,
    khach_hang: NguoiDung = Depends(yeu_cau_vai_tro("khach_hang")),
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> Response:
    """Xoa mot dong gio hang thuoc khach hang hien tai, khong xoa gio cha."""
    dich_vu_gio_hang.xoa_chi_tiet_gio_hang(ma_chi_tiet, khach_hang, phien_csdl)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post(
    "/chi-tiet",
    response_model=ThongTinChiTietGioHang,
    status_code=status.HTTP_201_CREATED,
)
def them_chi_tiet_gio_hang(
    du_lieu: ThemChiTietGioHang,
    khach_hang: NguoiDung = Depends(yeu_cau_vai_tro("khach_hang")),
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinChiTietGioHang:
    """Them ao vao gio, giu dung ban thiet ke va khong tru ton kho."""
    return dich_vu_gio_hang.them_chi_tiet_gio_hang(du_lieu, khach_hang, phien_csdl)
