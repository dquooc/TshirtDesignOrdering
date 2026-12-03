"""Tổng hợp tại SQL Server; không tính lại đơn giá sản phẩm."""
from datetime import date
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import BigInteger, Date, cast, func, select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.phan_quyen import yeu_cau_vai_tro
from app.db.database import lay_phien_csdl
from app.models import BienTheSanPham, ChiTietDonHang, DonHang, NguoiDung, SanPham

from app.schemas.thong_ke import ThongKeTongQuan, ThongKeGiaTriDon, ThongKeTonKho

router = APIRouter(prefix="/thong-ke", tags=["thong-ke"],
                   dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))])


def _loc_ngay(cot, tu_ngay: date | None, den_ngay: date | None):
    if tu_ngay and den_ngay and tu_ngay > den_ngay:
        raise HTTPException(422, "Từ ngày phải nhỏ hơn hoặc bằng đến ngày")
    dieu_kien = []
    if tu_ngay:
        dieu_kien.append(cast(cot, Date) >= tu_ngay)
    if den_ngay:
        dieu_kien.append(cast(cot, Date) <= den_ngay)
    return dieu_kien


@router.get("/tong-quan", response_model=ThongKeTongQuan)
def thong_ke_tong_quan(
    tu_ngay: date | None = None, den_ngay: date | None = None,
    phien_csdl: Session = Depends(lay_phien_csdl),
):
    loc_don = _loc_ngay(DonHang.ngay_dat, tu_ngay, den_ngay)
    loc_khach = _loc_ngay(NguoiDung.ngay_tao, tu_ngay, den_ngay)
    try:
        theo_trang_thai = list(phien_csdl.execute(select(
            DonHang.trang_thai, func.count().label("so_don")
        ).where(*loc_don).group_by(DonHang.trang_thai).order_by(DonHang.trang_thai)).mappings())
        so_khach = phien_csdl.scalar(select(func.count()).select_from(NguoiDung).where(
            NguoiDung.vai_tro == "khach_hang", *loc_khach))
        so_luong_ban = func.sum(cast(ChiTietDonHang.so_luong, BigInteger))
        cau_lenh_ban = select(so_luong_ban).select_from(ChiTietDonHang).join(
            DonHang, DonHang.ma_don_hang == ChiTietDonHang.ma_don_hang
        ).where(DonHang.trang_thai == "da_giao", *loc_don)
        tong_da_ban = phien_csdl.scalar(cau_lenh_ban) or 0
        top_san_pham = phien_csdl.execute(select(
            SanPham.ma_san_pham, SanPham.ten_san_pham,
            so_luong_ban.label("so_luong_da_ban"),
            func.sum(ChiTietDonHang.thanh_tien).label("gia_tri_dong_hang"),
        ).select_from(ChiTietDonHang).join(DonHang, DonHang.ma_don_hang == ChiTietDonHang.ma_don_hang)
            .join(BienTheSanPham, BienTheSanPham.ma_bien_the == ChiTietDonHang.ma_bien_the)
            .join(SanPham, SanPham.ma_san_pham == BienTheSanPham.ma_san_pham)
            .where(DonHang.trang_thai == "da_giao", *loc_don)
            .group_by(SanPham.ma_san_pham, SanPham.ten_san_pham)
            .order_by(so_luong_ban.desc(), SanPham.ma_san_pham).limit(5)).mappings().all()
        return {"tong_so_don": sum(dong["so_don"] for dong in theo_trang_thai),
                "don_theo_trang_thai": theo_trang_thai, "tong_so_khach_hang": so_khach,
                "tong_so_luong_da_ban": tong_da_ban, "top_5_san_pham": top_san_pham,
                "co_so_thong_ke": "Đơn theo ngày đặt; khách theo ngày tạo; đã bán chỉ gồm đơn đã giao"}
    except SQLAlchemyError as loi:
        raise HTTPException(503, "Không thể đọc thống kê tổng quan") from loi


@router.get("/gia-tri-don-da-giao", response_model=ThongKeGiaTriDon)
def thong_ke_gia_tri_da_giao(
    nhom_theo: Literal["ngay", "thang", "nam"] = "ngay",
    tu_ngay: date | None = None, den_ngay: date | None = None,
    phien_csdl: Session = Depends(lay_phien_csdl),
):
    loc_don = _loc_ngay(DonHang.ngay_dat, tu_ngay, den_ngay)
    nhom = [func.year(DonHang.ngay_dat).label("nam")]
    if nhom_theo in ("ngay", "thang"):
        nhom.append(func.month(DonHang.ngay_dat).label("thang"))
    if nhom_theo == "ngay":
        nhom.append(func.day(DonHang.ngay_dat).label("ngay"))
    try:
        cac_ky = phien_csdl.execute(select(*nhom, func.count().label("so_don"),
            func.sum(DonHang.tong_thanh_toan).label("gia_tri_don_da_giao")
        ).where(DonHang.trang_thai == "da_giao", *loc_don)
            .group_by(*nhom).order_by(*nhom)).mappings().all()
        return {"co_so_thong_ke": "Theo ngày đặt; dùng tổng thanh toán đã lưu của đơn đã giao",
                "xac_nhan_thanh_toan_da_trien_khai": False,
                "ghi_chu": "Giá trị đơn đã giao, chưa phải doanh thu thực thu", "cac_ky": cac_ky}
    except SQLAlchemyError as loi:
        raise HTTPException(503, "Không thể thống kê giá trị đơn đã giao") from loi


@router.get("/ton-kho", response_model=ThongKeTonKho)
def thong_ke_ton_kho(
    nguong_sap_het: int = Query(default=5, ge=0, le=2147483647),
    phien_csdl: Session = Depends(lay_phien_csdl),
):
    try:
        cac_bien_the = phien_csdl.execute(select(
            BienTheSanPham.ma_bien_the, BienTheSanPham.ma_san_pham, SanPham.ten_san_pham,
            BienTheSanPham.ma_sku, BienTheSanPham.ma_mau, BienTheSanPham.ma_kich_thuoc,
            BienTheSanPham.so_luong_ton, BienTheSanPham.trang_thai,
        ).join(SanPham, SanPham.ma_san_pham == BienTheSanPham.ma_san_pham)
            .order_by(BienTheSanPham.ma_san_pham, BienTheSanPham.ma_bien_the)).mappings().all()
        theo_san_pham = phien_csdl.execute(select(SanPham.ma_san_pham, SanPham.ten_san_pham,
            func.coalesce(func.sum(cast(BienTheSanPham.so_luong_ton, BigInteger)), 0).label("so_luong_ton")
        ).outerjoin(BienTheSanPham, BienTheSanPham.ma_san_pham == SanPham.ma_san_pham)
            .group_by(SanPham.ma_san_pham, SanPham.ten_san_pham).order_by(SanPham.ma_san_pham)).mappings().all()
        return {"theo_san_pham": theo_san_pham, "cac_bien_the": cac_bien_the,
                "sap_het_hang": [dong for dong in cac_bien_the if 0 < dong["so_luong_ton"] <= nguong_sap_het],
                "het_hang": [dong for dong in cac_bien_the if dong["so_luong_ton"] == 0],
                "ghi_chu": "Tồn hiện tại gồm cả biến thể ẩn; chưa có sổ biến động để lọc tồn lịch sử"}
    except SQLAlchemyError as loi:
        raise HTTPException(503, "Không thể thống kê tồn kho") from loi
