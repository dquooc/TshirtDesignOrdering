"""Kiem tra vai tro hien tai cua nguoi dung trong database."""

from fastapi import Depends, HTTPException, status

from app.api.auth import lay_nguoi_dung_hien_tai
from app.models import NguoiDung


def yeu_cau_vai_tro(*cac_vai_tro: str):
    """Tao dependency chi cho phep cac vai tro duoc chi dinh."""

    def kiem_tra_vai_tro(
        nguoi_dung: NguoiDung = Depends(lay_nguoi_dung_hien_tai),
    ) -> NguoiDung:
        """Kiem tra quyen sau khi JWT va trang thai da duoc xac thuc."""
        # Nguoi dung duoc lay tu database, khong lay quyen tu JWT.
        if nguoi_dung.vai_tro not in cac_vai_tro:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Bạn không có quyền thực hiện chức năng này",
            )
        return nguoi_dung

    return kiem_tra_vai_tro
