from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.db.database import lay_phien_csdl
from app.models import NguoiDung


router = APIRouter(prefix="/test", tags=["kiem-tra-model"])


@router.get("/nguoi-dung")
def doc_danh_sach_nguoi_dung(
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> list[dict[str, object]]:
    """Đọc tối đa 5 người dùng để kiểm tra model, không trả mật khẩu."""
    try:
        cau_lenh = select(NguoiDung).order_by(NguoiDung.ma_nguoi_dung).limit(5)
        danh_sach = phien_csdl.execute(cau_lenh).scalars().all()
    except SQLAlchemyError as loi:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Không thể đọc dữ liệu người dùng: {loi}",
        ) from loi

    return [
        {
            "ma_nguoi_dung": nguoi_dung.ma_nguoi_dung,
            "ho_ten": nguoi_dung.ho_ten,
            "vai_tro": nguoi_dung.vai_tro,
            "trang_thai": bool(nguoi_dung.trang_thai),
            "ngay_tao": nguoi_dung.ngay_tao.isoformat(),
        }
        for nguoi_dung in danh_sach
    ]
