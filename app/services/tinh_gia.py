"""Tính giá đơn hàng và áp dụng mã giảm giá trong giao dịch hiện tại."""

from collections.abc import Sequence
from decimal import ROUND_HALF_UP, Decimal

from fastapi import HTTPException
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import (
    BanThietKe, BienTheSanPham, ChiTietBanThietKe, ChiTietDonHang,
    ChiTietGioHang, MaGiamGia, VungThietKe,
)
from app.schemas.bien_the_san_pham import GIA_TRI_INT_TOI_DA
from app.schemas.tinh_gia import PhiVungIn, ThongTinGiaAo
from app.services.thiet_ke import dung_goc_nhin
from app.services.san_xuat import doc_du_lieu_san_xuat
from app.services.vung_in import doc_vung_cat, kiem_tra_phan_giao


def tinh_don_gia(
    phien_csdl: Session,
    bien_the: BienTheSanPham,
    ma_nguoi_dung: int,
    ma_ban_thiet_ke: int | None = None,
) -> ThongTinGiaAo:
    """Lấy giá từ CSDL, mỗi vùng có thành phần chỉ tính một lần cho một áo."""
    cac_vung_in = []
    if ma_ban_thiet_ke is not None:
        ban_thiet_ke = phien_csdl.scalar(
            select(BanThietKe).where(
                BanThietKe.ma_ban_thiet_ke == ma_ban_thiet_ke,
                BanThietKe.ma_nguoi_dung == ma_nguoi_dung,
                BanThietKe.ma_san_pham == bien_the.ma_san_pham,
            ).with_hint(BanThietKe.__table__, "WITH (HOLDLOCK)", dialect_name="mssql")
        )
        if ban_thiet_ke is None:
            raise HTTPException(status_code=422, detail="Bản thiết kế không thuộc bạn hoặc không đúng sản phẩm")
        cac_thanh_phan = phien_csdl.execute(
            select(ChiTietBanThietKe, VungThietKe)
            .outerjoin(VungThietKe, ChiTietBanThietKe.ma_vung_thiet_ke == VungThietKe.ma_vung_thiet_ke)
            .where(ChiTietBanThietKe.ma_ban_thiet_ke == ma_ban_thiet_ke)
            .order_by(ChiTietBanThietKe.ma_chi_tiet.asc())
            .with_hint(ChiTietBanThietKe.__table__, "WITH (HOLDLOCK)", dialect_name="mssql")
            .with_hint(VungThietKe.__table__, "WITH (HOLDLOCK)", dialect_name="mssql")
        ).all()
        # Dữ liệu mặt áo cũ chưa ánh xạ thành phần không đủ để xác định phí.
        if not cac_thanh_phan and (ban_thiet_ke.du_lieu_mat_truoc or ban_thiet_ke.du_lieu_mat_sau):
            raise HTTPException(status_code=409, detail="Thiết kế chưa có thành phần xác định vùng in")
        cac_vung_bao_toan = None
        if ban_thiet_ke.du_lieu_san_xuat is not None and doc_vung_cat(ban_thiet_ke) is not None:
            du_lieu_goc = doc_du_lieu_san_xuat(ban_thiet_ke)
            cac_vung_bao_toan = {v.ma_vung_thiet_ke: v for v in du_lieu_goc.vung_in}
        cac_ma_da_tinh = set()
        for thanh_phan, vung in cac_thanh_phan:
            if thanh_phan.ma_vung_thiet_ke is None or vung is None:
                raise HTTPException(status_code=409, detail="Có thành phần thiết kế chưa xác định vùng in")
            if vung.ma_san_pham != bien_the.ma_san_pham:
                raise HTTPException(status_code=422, detail="Vùng in không thuộc sản phẩm của bản thiết kế")
            vung_kiem_tra = vung
            if cac_vung_bao_toan is not None:
                vung_kiem_tra = cac_vung_bao_toan.get(vung.ma_vung_thiet_ke)
                if vung_kiem_tra is None:
                    raise HTTPException(409, "Thiếu vùng cắt đã bảo toàn của bản thiết kế")
            if not dung_goc_nhin(thanh_phan.mat_thiet_ke, vung_kiem_tra.vi_tri):
                raise HTTPException(status_code=409, detail="Vùng in không khớp góc nhìn của thành phần thiết kế")
            kiem_tra_phan_giao(ban_thiet_ke, thanh_phan, vung_kiem_tra)
            if vung.gia_in is None:
                raise HTTPException(status_code=409, detail="Vùng in đang dùng chưa được thiết lập giá")
            if vung.ma_vung_thiet_ke not in cac_ma_da_tinh:
                cac_ma_da_tinh.add(vung.ma_vung_thiet_ke)
                cac_vung_in.append(PhiVungIn(
                    ma_vung_thiet_ke=vung.ma_vung_thiet_ke, vi_tri=vung_kiem_tra.vi_tri, gia_in=vung.gia_in,
                ))
    phi_in = sum((vung.gia_in for vung in cac_vung_in), Decimal("0.00"))
    don_gia = bien_the.gia_ban + phi_in
    if don_gia > Decimal("9999999999999999.99"):
        raise HTTPException(status_code=422, detail="Đơn giá vượt giới hạn cho phép")
    return ThongTinGiaAo(
        gia_ao=bien_the.gia_ban, phi_in=phi_in, don_gia=don_gia, cac_vung_in=cac_vung_in,
    )


def tinh_tien_hang(
    cac_dong_gio: Sequence[ChiTietGioHang],
    bien_the_theo_ma: dict[int, BienTheSanPham],
    phien_csdl: Session,
    ma_nguoi_dung: int,
) -> tuple[list[ChiTietDonHang], Decimal]:
    """Tính tiền hàng theo giá biến thể và tạo các dòng đơn hàng."""
    cac_chi_tiet_don = []
    tien_hang = Decimal("0.00")
    for dong in cac_dong_gio:
        bao_gia = tinh_don_gia(
            phien_csdl, bien_the_theo_ma[dong.ma_bien_the], ma_nguoi_dung, dong.ma_ban_thiet_ke
        )
        don_gia = bao_gia.don_gia
        thanh_tien = don_gia * dong.so_luong
        tien_hang += thanh_tien
        cac_chi_tiet_don.append(
            ChiTietDonHang(
                ma_bien_the=dong.ma_bien_the,
                ma_ban_thiet_ke=dong.ma_ban_thiet_ke,
                so_luong=dong.so_luong,
                don_gia=don_gia,
                thanh_tien=thanh_tien,
            )
        )
    if tien_hang > Decimal("9999999999999999.99"):
        raise HTTPException(status_code=422, detail="Tiền hàng vượt giới hạn cho phép")

    return cac_chi_tiet_don, tien_hang


def _ap_dung_ma_giam_gia(
    phien_csdl: Session, ma_giam_gia: int | None, tien_hang: Decimal,
) -> Decimal:
    if ma_giam_gia is None:
        return Decimal("0.00")

    ma_ap_dung = phien_csdl.scalar(
        select(MaGiamGia)
        .where(
            MaGiamGia.ma_giam_gia == ma_giam_gia,
            MaGiamGia.trang_thai == 1,
            MaGiamGia.ngay_bat_dau <= func.sysdatetime(),
            MaGiamGia.ngay_ket_thuc >= func.sysdatetime(),
            MaGiamGia.gia_tri_don_toi_thieu <= tien_hang,
        )
        .with_hint(MaGiamGia.__table__, "WITH (UPDLOCK, ROWLOCK)", dialect_name="mssql")
    )
    if ma_ap_dung is None:
        raise HTTPException(status_code=409, detail="Mã giảm giá không áp dụng được cho đơn hàng")

    gioi_han = ma_ap_dung.gioi_han_su_dung or GIA_TRI_INT_TOI_DA
    if ma_ap_dung.so_lan_da_dung >= gioi_han:
        raise HTTPException(status_code=409, detail="Mã giảm giá đã hết lượt sử dụng")

    loai_giam_gia = ma_ap_dung.loai_giam_gia.strip().lower()
    if loai_giam_gia == "phan_tram":
        tien_giam = tien_hang * ma_ap_dung.gia_tri_giam / Decimal("100")
    elif loai_giam_gia == "so_tien":
        tien_giam = ma_ap_dung.gia_tri_giam
    else:
        raise HTTPException(status_code=409, detail="Loại mã giảm giá không hợp lệ")
    if ma_ap_dung.giam_toi_da is not None:
        tien_giam = min(tien_giam, ma_ap_dung.giam_toi_da)
    tien_giam = min(tien_hang, tien_giam).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
    ma_ap_dung.so_lan_da_dung += 1
    ma_ap_dung.ngay_cap_nhat = func.sysdatetime()
    return tien_giam

