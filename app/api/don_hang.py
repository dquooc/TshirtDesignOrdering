"""API don hang cua khach hang va nhan vien."""

from collections.abc import Sequence
from decimal import ROUND_HALF_UP, Decimal
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, Path, status
from sqlalchemy import func, select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.phan_quyen import yeu_cau_vai_tro
from app.db.database import lay_phien_csdl
from app.models import (
    BanThietKe,
    BienTheSanPham,
    ChiTietDonHang,
    ChiTietGioHang,
    DonHang,
    GioHang,
    KichThuoc,
    LichSuTrangThaiDonHang,
    MaGiamGia,
    MauSac,
    NguoiDung,
    SanPham,
    ThanhToan,
)
from app.schemas.bien_the_san_pham import GIA_TRI_INT_TOI_DA
from app.schemas.don_hang import (
    CapNhatTrangThaiDonHang,
    ChiTietDayDuDonHang,
    TaoDonHang,
    ThongTinDonHang,
    ThongTinTomTatDonHang,
)


router = APIRouter(prefix="/don-hang", tags=["don-hang"])

TRANG_THAI_TIEP_THEO = {
    "cho_xac_nhan": "da_xac_nhan",
    "da_xac_nhan": "dang_xu_ly",
    "dang_xu_ly": "dang_in",
    "dang_in": "dang_giao",
    "dang_giao": "da_giao",
}


def _lay_bien_the_dat_hang(
    phien_csdl: Session, so_luong_theo_bien_the: dict[int, int],
) -> dict[int, BienTheSanPham]:
    """Khoa tung bien the theo thu tu ma va doc gia, ton kho hien tai."""
    bien_the_theo_ma = {}
    for ma_bien_the in sorted(so_luong_theo_bien_the):
        bien_the = phien_csdl.scalar(
            select(BienTheSanPham)
            .join(BienTheSanPham.san_pham)
            .where(
                BienTheSanPham.ma_bien_the == ma_bien_the,
                BienTheSanPham.trang_thai == 1,
                SanPham.trang_thai == 1,
            )
            .with_hint(BienTheSanPham.__table__, "WITH (UPDLOCK, ROWLOCK)", dialect_name="mssql")
            .with_hint(SanPham.__table__, "WITH (HOLDLOCK)", dialect_name="mssql")
        )
        if bien_the is None:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Giỏ hàng có sản phẩm hoặc biến thể không còn mở bán",
            )
        if so_luong_theo_bien_the[ma_bien_the] > bien_the.so_luong_ton:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Tồn kho không đủ cho tổng số lượng trong giỏ",
            )
        bien_the_theo_ma[ma_bien_the] = bien_the
    return bien_the_theo_ma


def _kiem_tra_thiet_ke_dat_hang(
    phien_csdl: Session,
    ma_nguoi_dung: int,
    cac_dong_gio: Sequence[ChiTietGioHang],
) -> None:
    cac_dong_thiet_ke = [dong for dong in cac_dong_gio if dong.ma_ban_thiet_ke is not None]
    for dong in cac_dong_thiet_ke:
        ma_thiet_ke_hop_le = phien_csdl.scalar(
            select(BanThietKe.ma_ban_thiet_ke)
            .join(BienTheSanPham, BienTheSanPham.ma_san_pham == BanThietKe.ma_san_pham)
            .where(
                BanThietKe.ma_ban_thiet_ke == dong.ma_ban_thiet_ke,
                BanThietKe.ma_nguoi_dung == ma_nguoi_dung,
                BienTheSanPham.ma_bien_the == dong.ma_bien_the,
            )
        )
        if ma_thiet_ke_hop_le is None:
            raise HTTPException(
                status_code=422,
                detail="Giỏ hàng có bản thiết kế sai chủ sở hữu hoặc không đúng sản phẩm",
            )
    # Don hang chi co FK toi ban goc van co the chinh sua. Giu nguyen ca gio.
    if cac_dong_thiet_ke:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Chưa thể đặt giỏ có áo thiết kế vì đơn hàng chưa lưu được bản thiết kế cố định",
        )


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


@router.post("", response_model=ThongTinDonHang, status_code=status.HTTP_201_CREATED)
def dat_hang_tu_gio(
    du_lieu: TaoDonHang,
    khach_hang: NguoiDung = Depends(yeu_cau_vai_tro("khach_hang")),
    phien_csdl: Session = Depends(lay_phien_csdl),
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

        _kiem_tra_thiet_ke_dat_hang(phien_csdl, ma_nguoi_dung, cac_dong_gio)
        bien_the_theo_ma = _lay_bien_the_dat_hang(phien_csdl, so_luong_theo_bien_the)

        cac_chi_tiet_don = []
        tien_hang = Decimal("0.00")
        for dong in cac_dong_gio:
            don_gia = bien_the_theo_ma[dong.ma_bien_the].gia_ban
            thanh_tien = don_gia * dong.so_luong
            tien_hang += thanh_tien
            cac_chi_tiet_don.append(
                ChiTietDonHang(
                    ma_bien_the=dong.ma_bien_the,
                    so_luong=dong.so_luong,
                    don_gia=don_gia,
                    thanh_tien=thanh_tien,
                )
            )
        if tien_hang > Decimal("9999999999999999.99"):
            raise HTTPException(status_code=422, detail="Tiền hàng vượt giới hạn cho phép")

        tien_giam = _ap_dung_ma_giam_gia(phien_csdl, du_lieu.ma_giam_gia, tien_hang)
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

        for ma_bien_the, so_luong in so_luong_theo_bien_the.items():
            bien_the = bien_the_theo_ma[ma_bien_the]
            bien_the.so_luong_ton -= so_luong
            bien_the.ngay_cap_nhat = func.sysdatetime()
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


@router.get(
    "/nhan-vien/danh-sach",
    response_model=list[ThongTinTomTatDonHang],
    dependencies=[Depends(yeu_cau_vai_tro("nhan_vien"))],
)
def lay_danh_sach_don_hang_cho_nhan_vien(
    phien_csdl: Session = Depends(lay_phien_csdl),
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


@router.get("/cua-toi", response_model=list[ThongTinTomTatDonHang])
def lay_danh_sach_don_hang_cua_toi(
    khach_hang: NguoiDung = Depends(yeu_cau_vai_tro("khach_hang")),
    phien_csdl: Session = Depends(lay_phien_csdl),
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


@router.get("/{ma_don_hang}", response_model=ChiTietDayDuDonHang)
def lay_chi_tiet_don_hang(
    ma_don_hang: int = Path(gt=0, le=GIA_TRI_INT_TOI_DA),
    khach_hang: NguoiDung = Depends(yeu_cau_vai_tro("khach_hang")),
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ChiTietDayDuDonHang:
    """Doc chi tiet mot don hang thuoc khach hang hien tai."""
    try:
        don_hang = phien_csdl.scalar(
            select(DonHang).where(
                DonHang.ma_don_hang == ma_don_hang,
                DonHang.ma_nguoi_dung == khach_hang.ma_nguoi_dung,
            )
        )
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
                    BanThietKe.ma_nguoi_dung == khach_hang.ma_nguoi_dung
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
