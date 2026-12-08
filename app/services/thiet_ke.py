"""Khóa và sao chép bản thiết kế bằng Session hiện tại."""

from fastapi import HTTPException
from sqlalchemy import delete, select
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session

from app.models import BanThietKe, ChiTietBanThietKe, ChiTietDonHang, ChiTietGioHang, NguoiDung
from app.schemas.thiet_ke import (
    ChiTietDayDuBanThietKe, SaoChepBanThietKe, TaoBanThietKe,
    TaoChiTietBanThietKe, ThongTinBanThietKe, ThongTinChiTietBanThietKe,
)


GOC_NHIN_THEO_VI_TRI = {
    "mat_truoc": "mat_truoc", "nguc_trai": "mat_truoc", "nguc_phai": "mat_truoc",
    "mat_sau": "mat_sau", "tay_trai": "tay_trai", "tay_phai": "tay_phai",
}


def dung_goc_nhin(mat_thiet_ke: str, vi_tri: str) -> bool:
    """Ngực thuộc mặt trước, hai tay theo phía người mặc áo."""
    return GOC_NHIN_THEO_VI_TRI.get(vi_tri) == mat_thiet_ke


def khoa_khach_hang(phien_csdl: Session, ma_nguoi_dung: int) -> None:
    """Cùng khóa đầu tiên với giỏ hàng và checkout."""
    phien_csdl.scalar(
        select(NguoiDung.ma_nguoi_dung).where(NguoiDung.ma_nguoi_dung == ma_nguoi_dung)
        .with_hint(NguoiDung.__table__, "WITH (UPDLOCK, HOLDLOCK)", dialect_name="mssql")
    )


def kiem_tra_duoc_sua(phien_csdl: Session, ban_thiet_ke: BanThietKe) -> None:
    """Kiểm tra sau khi đã khóa bản, bản đã đặt được giữ vĩnh viễn."""
    da_dat_hang = phien_csdl.scalar(
        select(ChiTietDonHang.ma_chi_tiet_don_hang)
        .where(ChiTietDonHang.ma_ban_thiet_ke == ban_thiet_ke.ma_ban_thiet_ke)
        .limit(1)
    )
    if da_dat_hang is not None or ban_thiet_ke.du_lieu_san_xuat is not None:
        raise HTTPException(status_code=409, detail="Bản thiết kế đã đặt hàng. Hãy sao chép để chỉnh sửa")


def sao_chep_ban_thiet_ke(
    ma_ban_thiet_ke: int,
    du_lieu: SaoChepBanThietKe,
    khach_hang: NguoiDung,
    phien_csdl: Session,
) -> ChiTietDayDuBanThietKe:
    """Tạo mã mới và các dòng thành phần mới, giữ nguyên bản nguồn."""
    try:
        khoa_khach_hang(phien_csdl, khach_hang.ma_nguoi_dung)
        ban_goc = phien_csdl.scalar(
            select(BanThietKe).where(
                BanThietKe.ma_ban_thiet_ke == ma_ban_thiet_ke,
                BanThietKe.ma_nguoi_dung == khach_hang.ma_nguoi_dung,
            ).with_hint(BanThietKe.__table__, "WITH (UPDLOCK, HOLDLOCK)", dialect_name="mssql")
        )
        if ban_goc is None:
            raise HTTPException(status_code=404, detail="Không tìm thấy bản thiết kế")
        cac_thanh_phan = phien_csdl.scalars(
            select(ChiTietBanThietKe)
            .where(ChiTietBanThietKe.ma_ban_thiet_ke == ma_ban_thiet_ke)
            .order_by(ChiTietBanThietKe.ma_chi_tiet.asc())
            .with_hint(ChiTietBanThietKe.__table__, "WITH (HOLDLOCK)", dialect_name="mssql")
        ).all()
        ban_moi = BanThietKe(**{
            ten: getattr(ban_goc, ten) for ten in TaoBanThietKe.model_fields
        }, ma_nguoi_dung=khach_hang.ma_nguoi_dung)
        if du_lieu.ten_ban_thiet_ke is not None:
            ban_moi.ten_ban_thiet_ke = du_lieu.ten_ban_thiet_ke
        phien_csdl.add(ban_moi)
        phien_csdl.flush()
        cac_ban_sao = []
        for thanh_phan in cac_thanh_phan:
            ban_sao = ChiTietBanThietKe(
                ma_ban_thiet_ke=ban_moi.ma_ban_thiet_ke,
                **{ten: getattr(thanh_phan, ten) for ten in TaoChiTietBanThietKe.model_fields},
            )
            phien_csdl.add(ban_sao)
            cac_ban_sao.append(ban_sao)
        phien_csdl.flush()
        phien_csdl.refresh(ban_moi)
        for thanh_phan in cac_ban_sao:
            phien_csdl.refresh(thanh_phan)
        ket_qua = ChiTietDayDuBanThietKe(
            ban_thiet_ke=ThongTinBanThietKe.model_validate(ban_moi),
            chi_tiet=[ThongTinChiTietBanThietKe.model_validate(dong) for dong in cac_ban_sao],
        )
        phien_csdl.commit()
        return ket_qua
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(status_code=503, detail="Không thể sao chép bản thiết kế") from loi
    except Exception:
        phien_csdl.rollback()
        raise


def xoa_ban_thiet_ke(
    ma_ban_thiet_ke: int, khach_hang: NguoiDung, phien_csdl: Session,
) -> None:
    """Chỉ xóa bản chưa dùng, giữ ảnh tải lên và dữ liệu đơn hàng."""
    try:
        # Cùng thứ tự khóa với sửa thiết kế, thêm giỏ và đặt hàng.
        khoa_khach_hang(phien_csdl, khach_hang.ma_nguoi_dung)
        ban = phien_csdl.scalar(
            select(BanThietKe).where(
                BanThietKe.ma_ban_thiet_ke == ma_ban_thiet_ke,
                BanThietKe.ma_nguoi_dung == khach_hang.ma_nguoi_dung,
            ).with_hint(BanThietKe.__table__, "WITH (UPDLOCK, HOLDLOCK)", dialect_name="mssql")
        )
        if ban is None:
            raise HTTPException(status_code=404, detail="Không tìm thấy bản thiết kế")

        da_dat = phien_csdl.scalar(
            select(ChiTietDonHang.ma_chi_tiet_don_hang)
            .where(ChiTietDonHang.ma_ban_thiet_ke == ma_ban_thiet_ke).limit(1)
        )
        # Không bỏ qua đơn đã hủy; DaLuu không phải cờ ẩn thiết kế.
        if da_dat is not None or ban.du_lieu_san_xuat is not None:
            raise HTTPException(
                status_code=409,
                detail="Bản thiết kế đã phát sinh đơn hàng nên không thể xóa. Hiện chưa hỗ trợ ẩn bản thiết kế.",
            )
        trong_gio = phien_csdl.scalar(
            select(ChiTietGioHang.ma_chi_tiet_gio_hang)
            .where(ChiTietGioHang.ma_ban_thiet_ke == ma_ban_thiet_ke).limit(1)
        )
        if trong_gio is not None:
            raise HTTPException(
                status_code=409,
                detail="Bản thiết kế đang nằm trong giỏ hàng. Vui lòng xóa khỏi giỏ trước.",
            )

        # Xóa chi tiết rồi bản trong cùng transaction; không đụng tới AnhTaiLen.
        phien_csdl.execute(delete(ChiTietBanThietKe).where(
            ChiTietBanThietKe.ma_ban_thiet_ke == ma_ban_thiet_ke
        ))
        phien_csdl.execute(delete(BanThietKe).where(
            BanThietKe.ma_ban_thiet_ke == ma_ban_thiet_ke,
            BanThietKe.ma_nguoi_dung == khach_hang.ma_nguoi_dung,
        ))
        phien_csdl.commit()
    except HTTPException:
        phien_csdl.rollback()
        raise
    except IntegrityError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=409, detail="Bản thiết kế đang được dữ liệu khác sử dụng nên không thể xóa.",
        ) from loi
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(status_code=503, detail="Không thể xóa bản thiết kế. Vui lòng tải lại danh sách.") from loi
