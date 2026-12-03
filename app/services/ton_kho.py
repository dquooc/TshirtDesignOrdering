"""Kiểm tra, khóa và cập nhật tồn kho trong giao dịch đặt hàng."""

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import BienTheSanPham, SanPham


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


def cap_nhat_ton_kho(
    bien_the_theo_ma: dict[int, BienTheSanPham],
    so_luong_theo_bien_the: dict[int, int],
) -> None:
    """Trừ tồn trên các biến thể đã khóa trong giao dịch đặt hàng."""
    for ma_bien_the, so_luong in so_luong_theo_bien_the.items():
        bien_the = bien_the_theo_ma[ma_bien_the]
        bien_the.so_luong_ton -= so_luong
        bien_the.ngay_cap_nhat = func.sysdatetime()


def hoan_ton_kho(phien_csdl: Session, so_luong_theo_bien_the: dict[int, int]) -> None:
    """Hoàn áo chưa in, kể cả biến thể đã ẩn; không tự commit."""
    for ma_bien_the in sorted(so_luong_theo_bien_the):
        bien_the = phien_csdl.scalar(select(BienTheSanPham).where(
            BienTheSanPham.ma_bien_the == ma_bien_the,
        ).with_hint(BienTheSanPham.__table__, "WITH (UPDLOCK, ROWLOCK)", dialect_name="mssql"))
        if bien_the is None:
            raise HTTPException(409, "Không tìm thấy biến thể để hoàn tồn")
        so_luong = so_luong_theo_bien_the[ma_bien_the]
        if so_luong <= 0 or bien_the.so_luong_ton + so_luong > 2147483647:
            raise HTTPException(409, "Số lượng hoàn tồn không hợp lệ")
        bien_the.so_luong_ton += so_luong
        bien_the.ngay_cap_nhat = func.sysdatetime()
