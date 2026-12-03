"""Nghiệp vụ giỏ hàng, dùng Session được truyền từ API."""

from decimal import Decimal

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.models import BanThietKe, BienTheSanPham, ChiTietGioHang, GioHang, NguoiDung, SanPham
from app.schemas.bien_the_san_pham import ThongTinBienTheSanPham
from app.schemas.gio_hang import (
    CapNhatChiTietGioHang,
    ThemChiTietGioHang,
    ThongTinChiTietGioHang,
    ThongTinDongGioHang,
    ThongTinGioHang,
    ThongTinGioHangDayDu,
)
from app.schemas.thiet_ke import ThongTinBanThietKe
from app.services.tinh_gia import tinh_don_gia


def lay_gio_hang(
    khach_hang: NguoiDung,
    phien_csdl: Session,
) -> ThongTinGioHangDayDu:
    """Doc gio dang hoat dong moi nhat cua khach hang, khong tao gio moi."""
    try:
        gio_hang = phien_csdl.scalar(
            select(GioHang)
            .where(
                GioHang.ma_nguoi_dung == khach_hang.ma_nguoi_dung,
                GioHang.trang_thai == 1,
            )
            .order_by(GioHang.ma_gio_hang.desc())
            .limit(1)
        )
        if gio_hang is None:
            return ThongTinGioHangDayDu(gio_hang=None, chi_tiet=[])

        cau_lenh = (
            select(ChiTietGioHang, BienTheSanPham, BanThietKe)
            .join(ChiTietGioHang.bien_the_san_pham)
            .outerjoin(
                BanThietKe,
                (ChiTietGioHang.ma_ban_thiet_ke == BanThietKe.ma_ban_thiet_ke)
                & (BanThietKe.ma_nguoi_dung == khach_hang.ma_nguoi_dung),
            )
            .where(ChiTietGioHang.ma_gio_hang == gio_hang.ma_gio_hang)
            .order_by(ChiTietGioHang.ma_chi_tiet_gio_hang.asc())
        )
        cac_dong = []
        tong_so_luong = 0
        tien_hang = Decimal("0.00")
        for chi_tiet, bien_the, ban_thiet_ke in phien_csdl.execute(cau_lenh):
            du_lieu_dong = ThongTinChiTietGioHang.model_validate(chi_tiet).model_dump()
            # Báo giá hiện tại giống checkout, giữ giá đã lưu để thông báo thay đổi.
            bao_gia = tinh_don_gia(
                phien_csdl, bien_the, khach_hang.ma_nguoi_dung, chi_tiet.ma_ban_thiet_ke
            )
            don_gia = bao_gia.don_gia
            thanh_tien = don_gia * chi_tiet.so_luong
            du_lieu_dong["don_gia"] = don_gia
            tong_so_luong += chi_tiet.so_luong
            tien_hang += thanh_tien
            # Chi an tham chieu sai chu so huu trong response, khong sua database.
            du_lieu_dong["ma_ban_thiet_ke"] = (
                ban_thiet_ke.ma_ban_thiet_ke if ban_thiet_ke is not None else None
            )
            cac_dong.append(
                ThongTinDongGioHang(
                    **du_lieu_dong,
                    don_gia_luc_them=chi_tiet.don_gia,
                    gia_da_thay_doi=don_gia != chi_tiet.don_gia,
                    thanh_tien=thanh_tien,
                    gia_ao=bao_gia.gia_ao,
                    phi_in=bao_gia.phi_in,
                    cac_vung_in=bao_gia.cac_vung_in,
                    bien_the=ThongTinBienTheSanPham.model_validate(bien_the),
                    ban_thiet_ke=(
                        ThongTinBanThietKe.model_validate(ban_thiet_ke)
                        if ban_thiet_ke is not None else None
                    ),
                )
            )
        return ThongTinGioHangDayDu(
            gio_hang=ThongTinGioHang.model_validate(gio_hang),
            chi_tiet=cac_dong,
            tong_so_luong=tong_so_luong,
            tien_hang=tien_hang,
        )
    except SQLAlchemyError as loi:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể đọc giỏ hàng",
        ) from loi


def xoa_toan_bo_gio_hang(
    khach_hang: NguoiDung,
    phien_csdl: Session,
) -> None:
    """Xoa cac dong trong gio dang hoat dong, giu nguyen gio cha."""
    try:
        # Lay cung khoa khach hang nhu POST/PATCH/DELETE truoc khi doc gio.
        phien_csdl.scalar(
            select(NguoiDung.ma_nguoi_dung)
            .where(NguoiDung.ma_nguoi_dung == khach_hang.ma_nguoi_dung)
            .with_hint(NguoiDung.__table__, "WITH (UPDLOCK, HOLDLOCK)", dialect_name="mssql")
        )
        # Chon gio dang hoat dong giong API GET va POST.
        gio_hang = phien_csdl.scalar(
            select(GioHang)
            .where(
                GioHang.ma_nguoi_dung == khach_hang.ma_nguoi_dung,
                GioHang.trang_thai == 1,
            )
            .order_by(GioHang.ma_gio_hang.desc())
            .limit(1)
        )
        if gio_hang is not None:
            cac_chi_tiet = phien_csdl.scalars(
                select(ChiTietGioHang)
                .where(ChiTietGioHang.ma_gio_hang == gio_hang.ma_gio_hang)
                .order_by(ChiTietGioHang.ma_chi_tiet_gio_hang.asc())
            ).all()
            for chi_tiet in cac_chi_tiet:
                phien_csdl.delete(chi_tiet)

        phien_csdl.commit()
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể xóa toàn bộ sản phẩm trong giỏ hàng",
        ) from loi


def cap_nhat_so_luong_gio_hang(
    ma_chi_tiet: int,
    du_lieu: CapNhatChiTietGioHang,
    khach_hang: NguoiDung,
    phien_csdl: Session,
) -> ThongTinChiTietGioHang:
    """Thay so luong cua mot dong gio hang thuoc khach hang hien tai."""
    try:
        # Dung cung thu tu khoa voi API them gio de tranh cap nhat dong thoi.
        phien_csdl.scalar(
            select(NguoiDung.ma_nguoi_dung)
            .where(NguoiDung.ma_nguoi_dung == khach_hang.ma_nguoi_dung)
            .with_hint(NguoiDung.__table__, "WITH (UPDLOCK, HOLDLOCK)", dialect_name="mssql")
        )
        ket_qua = phien_csdl.execute(
            select(ChiTietGioHang, GioHang)
            .join(ChiTietGioHang.gio_hang)
            .where(
                ChiTietGioHang.ma_chi_tiet_gio_hang == ma_chi_tiet,
                GioHang.ma_nguoi_dung == khach_hang.ma_nguoi_dung,
            )
        ).first()
        if ket_qua is None:
            raise HTTPException(status_code=404, detail="Không tìm thấy chi tiết giỏ hàng")
        chi_tiet, gio_hang = ket_qua

        so_luong_ton = phien_csdl.scalar(
            select(BienTheSanPham.so_luong_ton)
            .where(BienTheSanPham.ma_bien_the == chi_tiet.ma_bien_the)
            .with_hint(BienTheSanPham.__table__, "WITH (HOLDLOCK)", dialect_name="mssql")
        )
        if so_luong_ton is None:
            raise HTTPException(status_code=422, detail="Biến thể sản phẩm không còn tồn tại")

        cac_so_luong_khac = phien_csdl.scalars(
            select(ChiTietGioHang.so_luong)
            .where(
                ChiTietGioHang.ma_gio_hang == gio_hang.ma_gio_hang,
                ChiTietGioHang.ma_bien_the == chi_tiet.ma_bien_the,
                ChiTietGioHang.ma_chi_tiet_gio_hang != ma_chi_tiet,
            )
            .with_hint(ChiTietGioHang.__table__, "WITH (UPDLOCK, HOLDLOCK)", dialect_name="mssql")
        ).all()
        if du_lieu.so_luong + sum(cac_so_luong_khac) > so_luong_ton:
            raise HTTPException(status_code=422, detail="Tồn kho không đủ cho tổng số lượng trong giỏ")

        chi_tiet.so_luong = du_lieu.so_luong
        gio_hang.ngay_cap_nhat = func.sysdatetime()
        phien_csdl.flush()
        phien_csdl.refresh(chi_tiet)
        thong_tin = ThongTinChiTietGioHang.model_validate(chi_tiet)
        phien_csdl.commit()
        return thong_tin
    except HTTPException:
        phien_csdl.rollback()
        raise
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể cập nhật số lượng trong giỏ hàng",
        ) from loi


def xoa_chi_tiet_gio_hang(
    ma_chi_tiet: int,
    khach_hang: NguoiDung,
    phien_csdl: Session,
) -> None:
    """Xoa mot dong gio hang thuoc khach hang hien tai, khong xoa gio cha."""
    try:
        # Lay cung khoa khach hang nhu POST/PATCH truoc khi doc dong gio.
        phien_csdl.scalar(
            select(NguoiDung.ma_nguoi_dung)
            .where(NguoiDung.ma_nguoi_dung == khach_hang.ma_nguoi_dung)
            .with_hint(NguoiDung.__table__, "WITH (UPDLOCK, HOLDLOCK)", dialect_name="mssql")
        )
        # Chi lay dong chi tiet thuoc gio cua khach hang trong JWT.
        chi_tiet = phien_csdl.scalar(
            select(ChiTietGioHang)
            .join(ChiTietGioHang.gio_hang)
            .where(
                ChiTietGioHang.ma_chi_tiet_gio_hang == ma_chi_tiet,
                GioHang.ma_nguoi_dung == khach_hang.ma_nguoi_dung,
            )
        )
        if chi_tiet is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Không tìm thấy chi tiết giỏ hàng",
            )

        phien_csdl.delete(chi_tiet)
        phien_csdl.commit()
    except HTTPException:
        phien_csdl.rollback()
        raise
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể xóa chi tiết giỏ hàng",
        ) from loi


def them_chi_tiet_gio_hang(
    du_lieu: ThemChiTietGioHang,
    khach_hang: NguoiDung,
    phien_csdl: Session,
) -> ThongTinChiTietGioHang:
    """Them ao vao gio, giu dung ban thiet ke va khong tru ton kho."""
    try:
        # Cac request them gio cua cung khach hang cho nhau den khi commit.
        phien_csdl.scalar(
            select(NguoiDung.ma_nguoi_dung)
            .where(NguoiDung.ma_nguoi_dung == khach_hang.ma_nguoi_dung)
            .with_hint(NguoiDung.__table__, "WITH (UPDLOCK, HOLDLOCK)", dialect_name="mssql")
        )
        bien_the = phien_csdl.scalar(
            select(BienTheSanPham)
            .join(BienTheSanPham.san_pham)
            .where(
                BienTheSanPham.ma_bien_the == du_lieu.ma_bien_the,
                BienTheSanPham.trang_thai == 1,
                SanPham.trang_thai == 1,
            )
            .with_hint(BienTheSanPham.__table__, "WITH (HOLDLOCK)", dialect_name="mssql")
            .with_hint(SanPham.__table__, "WITH (HOLDLOCK)", dialect_name="mssql")
        )
        if bien_the is None:
            raise HTTPException(
                status_code=422, detail="Biến thể hoặc sản phẩm không tồn tại hoặc đang ẩn"
            )

        bao_gia = tinh_don_gia(
            phien_csdl, bien_the, khach_hang.ma_nguoi_dung, du_lieu.ma_ban_thiet_ke
        )

        # Chon gio giong API GET; tao moi neu chua co gio dang hoat dong.
        gio_hang = phien_csdl.scalar(
            select(GioHang)
            .where(
                GioHang.ma_nguoi_dung == khach_hang.ma_nguoi_dung,
                GioHang.trang_thai == 1,
            )
            .order_by(GioHang.ma_gio_hang.desc())
            .limit(1)
        )
        cac_dong_cung_bien_the = []
        if gio_hang is not None:
            cac_dong_cung_bien_the = phien_csdl.scalars(
                select(ChiTietGioHang)
                .where(
                    ChiTietGioHang.ma_gio_hang == gio_hang.ma_gio_hang,
                    ChiTietGioHang.ma_bien_the == bien_the.ma_bien_the,
                )
                .order_by(ChiTietGioHang.ma_chi_tiet_gio_hang.asc())
                .with_hint(ChiTietGioHang.__table__, "WITH (UPDLOCK, HOLDLOCK)", dialect_name="mssql")
            ).all()

        tong_so_luong = du_lieu.so_luong + sum(dong.so_luong for dong in cac_dong_cung_bien_the)
        if tong_so_luong > bien_the.so_luong_ton:
            raise HTTPException(status_code=422, detail="Tồn kho không đủ cho tổng số lượng trong giỏ")

        if gio_hang is None:
            gio_hang = GioHang(ma_nguoi_dung=khach_hang.ma_nguoi_dung)
            phien_csdl.add(gio_hang)
            phien_csdl.flush()

        chi_tiet = next(
            (dong for dong in cac_dong_cung_bien_the
             if dong.ma_ban_thiet_ke == du_lieu.ma_ban_thiet_ke),
            None,
        )
        if chi_tiet is None:
            chi_tiet = ChiTietGioHang(
                ma_gio_hang=gio_hang.ma_gio_hang,
                ma_bien_the=bien_the.ma_bien_the,
                ma_ban_thiet_ke=du_lieu.ma_ban_thiet_ke,
                so_luong=du_lieu.so_luong,
                don_gia=bao_gia.don_gia,
            )
            phien_csdl.add(chi_tiet)
        else:
            chi_tiet.so_luong += du_lieu.so_luong
            chi_tiet.don_gia = bao_gia.don_gia

        gio_hang.ngay_cap_nhat = func.sysdatetime()
        phien_csdl.flush()
        phien_csdl.refresh(chi_tiet)
        thong_tin = ThongTinChiTietGioHang.model_validate(chi_tiet)
        phien_csdl.commit()
        return thong_tin
    except HTTPException:
        phien_csdl.rollback()
        raise
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể thêm sản phẩm vào giỏ hàng",
        ) from loi
