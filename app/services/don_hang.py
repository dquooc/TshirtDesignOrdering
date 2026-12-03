"""Nghiệp vụ đơn hàng, dùng Session được truyền từ API."""

from collections.abc import Sequence
from decimal import Decimal
from uuid import uuid4

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.models import (
    BanThietKe,
    BienTheSanPham,
    ChiTietDonHang,
    ChiTietGioHang,
    DonHang,
    GioHang,
    KichThuoc,
    LichSuTrangThaiDonHang,
    MauSac,
    NguoiDung,
    SanPham,
    ThanhToan,
)
from app.schemas.don_hang import (
    CapNhatTrangThaiDonHang,
    ChiTietDayDuDonHang,
    TaoDonHang,
    ThongTinDonHang,
    ThongTinTomTatDonHang,
)
from app.services.tinh_gia import _ap_dung_ma_giam_gia, tinh_tien_hang
from app.services.ton_kho import _lay_bien_the_dat_hang, cap_nhat_ton_kho, hoan_ton_kho
from app.services.san_xuat import bao_toan_ban_thiet_ke


TRANG_THAI_TIEP_THEO = {
    "cho_xac_nhan": "da_xac_nhan",
    "da_xac_nhan": "dang_xu_ly",
    "dang_xu_ly": "dang_in",
    "dang_in": "dang_giao",
    "dang_giao": "da_giao",
}


def _kiem_tra_thiet_ke_dat_hang(
    phien_csdl: Session,
    ma_nguoi_dung: int,
    cac_dong_gio: Sequence[ChiTietGioHang],
) -> dict[int, BanThietKe]:
    cac_ban_thiet_ke = {}
    cac_dong_thiet_ke = [dong for dong in cac_dong_gio if dong.ma_ban_thiet_ke is not None]
    for dong in sorted(cac_dong_thiet_ke, key=lambda dong: dong.ma_ban_thiet_ke):
        ban_thiet_ke = phien_csdl.scalar(
            select(BanThietKe)
            .join(BienTheSanPham, BienTheSanPham.ma_san_pham == BanThietKe.ma_san_pham)
            .where(
                BanThietKe.ma_ban_thiet_ke == dong.ma_ban_thiet_ke,
                BanThietKe.ma_nguoi_dung == ma_nguoi_dung,
                BienTheSanPham.ma_bien_the == dong.ma_bien_the,
            )
            .with_hint(BanThietKe.__table__, "WITH (UPDLOCK, HOLDLOCK)", dialect_name="mssql")
            .with_hint(BienTheSanPham.__table__, "WITH (HOLDLOCK)", dialect_name="mssql")
        )
        if ban_thiet_ke is None:
            raise HTTPException(
                status_code=422,
                detail="Giỏ hàng có bản thiết kế sai chủ sở hữu hoặc không đúng sản phẩm",
            )
        if ban_thiet_ke.du_lieu_san_xuat is None:
            don_cu = phien_csdl.scalar(
                select(ChiTietDonHang.ma_chi_tiet_don_hang)
                .where(ChiTietDonHang.ma_ban_thiet_ke == ban_thiet_ke.ma_ban_thiet_ke)
                .limit(1)
            )
            if don_cu is not None:
                raise HTTPException(status_code=409, detail="Thiết kế thuộc đơn cũ chưa có dữ liệu sản xuất được bảo toàn")
        cac_ban_thiet_ke[ban_thiet_ke.ma_ban_thiet_ke] = ban_thiet_ke
    return cac_ban_thiet_ke


def dat_hang_tu_gio(
    du_lieu: TaoDonHang,
    khach_hang: NguoiDung,
    phien_csdl: Session,
) -> ThongTinDonHang:
    """Dat toan bo gio dang hoat dong cua khach hang trong mot giao dich."""
    try:
        ma_nguoi_dung = khach_hang.ma_nguoi_dung
        # Giong API sua gio: khoa khach hang truoc khi doc gio va khoa ton kho.
        phien_csdl.scalar(
            select(NguoiDung.ma_nguoi_dung)
            .where(NguoiDung.ma_nguoi_dung == ma_nguoi_dung)
            .with_hint(NguoiDung.__table__, "WITH (UPDLOCK, HOLDLOCK)", dialect_name="mssql")
        )
        gio_hang = phien_csdl.scalar(
            select(GioHang)
            .where(GioHang.ma_nguoi_dung == ma_nguoi_dung, GioHang.trang_thai == 1)
            .order_by(GioHang.ma_gio_hang.desc())
            .limit(1)
        )
        if gio_hang is None:
            raise HTTPException(status_code=409, detail="Giỏ hàng đang trống")

        cac_dong_gio = phien_csdl.scalars(
            select(ChiTietGioHang)
            .where(ChiTietGioHang.ma_gio_hang == gio_hang.ma_gio_hang)
            .order_by(ChiTietGioHang.ma_chi_tiet_gio_hang.asc())
        ).all()
        if not cac_dong_gio:
            raise HTTPException(status_code=409, detail="Giỏ hàng đang trống")

        so_luong_theo_bien_the: dict[int, int] = {}
        for dong in cac_dong_gio:
            if dong.so_luong <= 0:
                raise HTTPException(status_code=422, detail="Giỏ hàng có số lượng không hợp lệ")
            ma_bien_the = dong.ma_bien_the
            so_luong_theo_bien_the[ma_bien_the] = (
                so_luong_theo_bien_the.get(ma_bien_the, 0) + dong.so_luong
            )

        cac_ban_thiet_ke = _kiem_tra_thiet_ke_dat_hang(phien_csdl, ma_nguoi_dung, cac_dong_gio)
        bien_the_theo_ma = _lay_bien_the_dat_hang(phien_csdl, so_luong_theo_bien_the)

        cac_chi_tiet_don, tien_hang = tinh_tien_hang(
            cac_dong_gio, bien_the_theo_ma, phien_csdl, ma_nguoi_dung
        )

        tien_giam = _ap_dung_ma_giam_gia(phien_csdl, du_lieu.ma_giam_gia, tien_hang)
        for ban_thiet_ke in cac_ban_thiet_ke.values():
            bao_toan_ban_thiet_ke(phien_csdl, ban_thiet_ke)
        phi_van_chuyen = Decimal("0.00")  # Muc mac dinh trong SQL Server.
        tong_thanh_toan = tien_hang + phi_van_chuyen - tien_giam
        trang_thai_ban_dau = "cho_xac_nhan"
        don_hang = DonHang(
            ma_nguoi_dung=ma_nguoi_dung,
            ma_giam_gia=du_lieu.ma_giam_gia,
            ma_don=f"DH-{uuid4().hex.upper()}",
            ten_nguoi_nhan=du_lieu.ten_nguoi_nhan,
            so_dien_thoai_nhan=du_lieu.so_dien_thoai_nhan,
            dia_chi_giao_hang=du_lieu.dia_chi_giao_hang,
            ghi_chu=du_lieu.ghi_chu,
            tien_hang=tien_hang,
            phi_van_chuyen=phi_van_chuyen,
            tien_giam=tien_giam,
            tong_thanh_toan=tong_thanh_toan,
            trang_thai=trang_thai_ban_dau,
            chi_tiet_don_hang=cac_chi_tiet_don,
            thanh_toan=[
                ThanhToan(phuong_thuc=du_lieu.phuong_thuc_thanh_toan, so_tien=tong_thanh_toan)
            ],
            lich_su_trang_thai=[
                LichSuTrangThaiDonHang(
                    trang_thai_moi=trang_thai_ban_dau,
                    ma_nguoi_thay_doi=ma_nguoi_dung,
                )
            ],
        )
        phien_csdl.add(don_hang)

        cap_nhat_ton_kho(bien_the_theo_ma, so_luong_theo_bien_the)
        for dong in cac_dong_gio:
            phien_csdl.delete(dong)
        gio_hang.ngay_cap_nhat = func.sysdatetime()

        phien_csdl.flush()
        thong_tin = ThongTinDonHang.model_validate(don_hang)
        phien_csdl.commit()
        return thong_tin
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể đặt hàng từ giỏ hàng",
        ) from loi
    except Exception:
        phien_csdl.rollback()
        raise


def lay_danh_sach_don_hang_cho_nhan_vien(
    phien_csdl: Session,
):
    """Doc tom tat cac don hang cho nhan vien."""
    cau_lenh = select(
        DonHang.ma_don_hang,
        DonHang.ma_don,
        DonHang.ngay_dat,
        DonHang.trang_thai,
        DonHang.tong_thanh_toan,
    ).order_by(DonHang.ngay_dat.desc(), DonHang.ma_don_hang.desc())
    try:
        return phien_csdl.execute(cau_lenh).mappings().all()
    except SQLAlchemyError as loi:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể đọc danh sách đơn hàng",
        ) from loi


def cap_nhat_trang_thai_don_hang(
    du_lieu: CapNhatTrangThaiDonHang,
    ma_don_hang: int,
    nhan_vien: NguoiDung,
    phien_csdl: Session,
) -> ThongTinTomTatDonHang:
    """Chuyen don hang sang buoc xu ly tiep theo va ghi lich su."""
    try:
        don_hang = phien_csdl.scalar(
            select(DonHang)
            .where(DonHang.ma_don_hang == ma_don_hang)
            .with_hint(DonHang.__table__, "WITH (UPDLOCK, HOLDLOCK)", dialect_name="mssql")
        )
        if don_hang is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Không tìm thấy đơn hàng",
            )

        trang_thai_cu = don_hang.trang_thai
        trang_thai_moi = du_lieu.trang_thai
        if trang_thai_moi == trang_thai_cu:
            return ThongTinTomTatDonHang.model_validate(don_hang, from_attributes=True)
        if don_hang.ly_do_yeu_cau_huy is not None:
            raise HTTPException(409, "Cần xử lý yêu cầu hủy trước khi chuyển trạng thái")
        if TRANG_THAI_TIEP_THEO.get(trang_thai_cu) != trang_thai_moi:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Không thể chuyển đơn hàng sang trạng thái này",
            )

        don_hang.trang_thai = trang_thai_moi
        don_hang.ngay_cap_nhat = func.sysdatetime()
        phien_csdl.add(
            LichSuTrangThaiDonHang(
                ma_don_hang=don_hang.ma_don_hang,
                trang_thai_cu=trang_thai_cu,
                trang_thai_moi=trang_thai_moi,
                ma_nguoi_thay_doi=nhan_vien.ma_nguoi_dung,
            )
        )
        thong_tin = ThongTinTomTatDonHang.model_validate(don_hang, from_attributes=True)
        phien_csdl.commit()
        return thong_tin
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể cập nhật trạng thái đơn hàng",
        ) from loi
    except Exception:
        phien_csdl.rollback()
        raise


def lay_danh_sach_don_hang_cua_toi(
    khach_hang: NguoiDung,
    phien_csdl: Session,
):
    """Doc danh sach don hang cua khach hang hien tai."""
    cau_lenh = (
        select(
            DonHang.ma_don_hang,
            DonHang.ma_don,
            DonHang.ngay_dat,
            DonHang.trang_thai,
            DonHang.tong_thanh_toan,
        )
        .where(DonHang.ma_nguoi_dung == khach_hang.ma_nguoi_dung)
        .order_by(DonHang.ngay_dat.desc(), DonHang.ma_don_hang.desc())
    )
    try:
        return phien_csdl.execute(cau_lenh).mappings().all()
    except SQLAlchemyError as loi:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể đọc danh sách đơn hàng",
        ) from loi


def _doc_chi_tiet_don_hang(
    ma_don_hang: int,
    phien_csdl: Session,
    ma_nguoi_dung: int | None = None,
) -> ChiTietDayDuDonHang:
    """Dùng chung truy vấn chi tiết, chỉ lọc chủ đơn khi khách hàng xem."""
    try:
        cau_lenh_don_hang = select(DonHang).where(
            DonHang.ma_don_hang == ma_don_hang
        )
        if ma_nguoi_dung is not None:
            cau_lenh_don_hang = cau_lenh_don_hang.where(
                DonHang.ma_nguoi_dung == ma_nguoi_dung
            )
        don_hang = phien_csdl.scalar(cau_lenh_don_hang)
        if don_hang is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Không tìm thấy đơn hàng",
            )

        cau_lenh_chi_tiet = (
            select(
                ChiTietDonHang.ma_chi_tiet_don_hang,
                ChiTietDonHang.ma_don_hang,
                ChiTietDonHang.ma_bien_the,
                BanThietKe.ma_ban_thiet_ke,
                BanThietKe.du_lieu_san_xuat,
                ChiTietDonHang.so_luong,
                ChiTietDonHang.don_gia,
                ChiTietDonHang.thanh_tien,
                ChiTietDonHang.ngay_tao,
                SanPham.ten_san_pham,
                MauSac.ten_mau,
                KichThuoc.ten_kich_thuoc,
            )
            .select_from(ChiTietDonHang)
            .outerjoin(ChiTietDonHang.bien_the_san_pham)
            .outerjoin(BienTheSanPham.san_pham)
            .outerjoin(BienTheSanPham.mau_sac)
            .outerjoin(BienTheSanPham.kich_thuoc)
            .outerjoin(
                ChiTietDonHang.ban_thiet_ke.and_(
                    BanThietKe.ma_nguoi_dung == don_hang.ma_nguoi_dung
                )
            )
            .where(ChiTietDonHang.ma_don_hang == don_hang.ma_don_hang)
            .order_by(ChiTietDonHang.ma_chi_tiet_don_hang.asc())
        )
        cac_dong_chi_tiet = phien_csdl.execute(cau_lenh_chi_tiet).mappings().all()
        cac_phuong_thuc_thanh_toan = phien_csdl.scalars(
            select(ThanhToan.phuong_thuc)
            .where(ThanhToan.ma_don_hang == don_hang.ma_don_hang)
            .distinct()
            .order_by(ThanhToan.phuong_thuc)
        ).all()
    except SQLAlchemyError as loi:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể đọc chi tiết đơn hàng",
        ) from loi

    return ChiTietDayDuDonHang.model_validate(
        {
            "don_hang": don_hang,
            "chi_tiet": cac_dong_chi_tiet,
            "cac_phuong_thuc_thanh_toan": cac_phuong_thuc_thanh_toan,
        }
    )


def huy_don_hang(ma_don_hang: int, ly_do: str, nguoi_dung: NguoiDung,
                 phien_csdl: Session, la_nhan_vien: bool = False) -> ThongTinTomTatDonHang:
    """Khóa đơn cùng cách chuyển trạng thái, hoàn tồn đúng một lần."""
    try:
        cau_lenh = select(DonHang).where(DonHang.ma_don_hang == ma_don_hang)
        if not la_nhan_vien:
            cau_lenh = cau_lenh.where(DonHang.ma_nguoi_dung == nguoi_dung.ma_nguoi_dung)
        don_hang = phien_csdl.scalar(cau_lenh.with_hint(
            DonHang.__table__, "WITH (UPDLOCK, HOLDLOCK)", dialect_name="mssql"))
        if don_hang is None:
            raise HTTPException(404, "Không tìm thấy đơn hàng")
        trang_thai_cu = don_hang.trang_thai
        if trang_thai_cu == "da_huy":
            ket_qua = ThongTinTomTatDonHang.model_validate(don_hang, from_attributes=True)
            phien_csdl.rollback()
            return ket_qua
        cac_trang_thai = ("cho_xac_nhan", "da_xac_nhan", "dang_xu_ly") if la_nhan_vien else ("cho_xac_nhan",)
        if trang_thai_cu not in cac_trang_thai:
            raise HTTPException(409, "Không thể tự hủy đơn ở trạng thái này; liên hệ nhân viên nếu đơn chưa in")
        # Không hoàn tồn nếu dữ liệu lịch sử cho thấy đơn đã đi vào sản xuất.
        da_san_xuat = phien_csdl.scalar(select(LichSuTrangThaiDonHang.ma_lich_su).where(
            LichSuTrangThaiDonHang.ma_don_hang == ma_don_hang,
            LichSuTrangThaiDonHang.trang_thai_moi.in_(("dang_in", "dang_giao", "da_giao")),
        ).limit(1))
        if da_san_xuat is not None:
            raise HTTPException(409, "Đơn đã đưa vào sản xuất, không thể hoàn áo trơn")
        cac_dong = phien_csdl.execute(select(
            ChiTietDonHang.ma_bien_the, func.sum(ChiTietDonHang.so_luong)
        ).where(ChiTietDonHang.ma_don_hang == ma_don_hang).group_by(ChiTietDonHang.ma_bien_the)).all()
        hoan_ton_kho(phien_csdl, dict(cac_dong))
        don_hang.ly_do_yeu_cau_huy = None
        don_hang.trang_thai = "da_huy"
        don_hang.ngay_cap_nhat = func.sysdatetime()
        phien_csdl.add(LichSuTrangThaiDonHang(
            ma_don_hang=ma_don_hang, trang_thai_cu=trang_thai_cu, trang_thai_moi="da_huy",
            ghi_chu=ly_do, ma_nguoi_thay_doi=nguoi_dung.ma_nguoi_dung))
        ket_qua = ThongTinTomTatDonHang.model_validate(don_hang, from_attributes=True)
        phien_csdl.commit()
        return ket_qua
    except HTTPException:
        phien_csdl.rollback()
        raise
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(503, "Không thể hủy đơn hàng") from loi


def xu_ly_yeu_cau_huy(ma_don_hang: int, ly_do: str, nguoi_dung: NguoiDung,
                       phien_csdl: Session, tu_choi: bool = False) -> ThongTinDonHang:
    """Lưu yêu cầu hoặc từ chối, không đổi trạng thái hay tồn kho."""
    try:
        cau_lenh = select(DonHang).where(DonHang.ma_don_hang == ma_don_hang)
        if not tu_choi:
            cau_lenh = cau_lenh.where(DonHang.ma_nguoi_dung == nguoi_dung.ma_nguoi_dung)
        don = phien_csdl.scalar(cau_lenh.with_hint(DonHang.__table__, "WITH (UPDLOCK, HOLDLOCK)", dialect_name="mssql"))
        if don is None:
            raise HTTPException(404, "Không tìm thấy đơn hàng")
        if don.trang_thai not in ("da_xac_nhan", "dang_xu_ly"):
            raise HTTPException(409, "Chỉ yêu cầu hủy đơn đã xác nhận hoặc đang xử lý trước khi in")
        if tu_choi and don.ly_do_yeu_cau_huy is None:
            raise HTTPException(409, "Đơn không có yêu cầu hủy đang chờ")
        if not tu_choi and don.ly_do_yeu_cau_huy is not None:
            raise HTTPException(409, "Đơn đã có yêu cầu hủy đang chờ")
        don.ly_do_yeu_cau_huy = None if tu_choi else ly_do
        don.ngay_cap_nhat = func.sysdatetime()
        phien_csdl.add(LichSuTrangThaiDonHang(ma_don_hang=ma_don_hang,
            trang_thai_cu=don.trang_thai, trang_thai_moi=don.trang_thai,
            ghi_chu=("Từ chối hủy: " if tu_choi else "Yêu cầu hủy: ") + ly_do,
            ma_nguoi_thay_doi=nguoi_dung.ma_nguoi_dung))
        phien_csdl.flush()
        phien_csdl.refresh(don)
        ket_qua = ThongTinDonHang.model_validate(don)
        phien_csdl.commit()
        return ket_qua
    except HTTPException:
        phien_csdl.rollback()
        raise
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(503, "Không thể xử lý yêu cầu hủy") from loi


def lay_yeu_cau_huy(phien_csdl: Session):
    return list(phien_csdl.scalars(select(DonHang).where(
        DonHang.ly_do_yeu_cau_huy.is_not(None),
        DonHang.trang_thai.in_(("da_xac_nhan", "dang_xu_ly")),
    ).order_by(DonHang.ngay_dat, DonHang.ma_don_hang)).all())
