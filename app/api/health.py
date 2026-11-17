from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.db.database import lay_phien_csdl


router = APIRouter(prefix="/health", tags=["health"])


@router.get("/database")
def kiem_tra_ket_noi_csdl(
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> dict[str, str]:
    """Kiểm tra ứng dụng có kết nối được tới SQL Server hay không."""
    try:
        phien_csdl.execute(text("SELECT 1"))
    except SQLAlchemyError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Database connection failed: {exc}",
        ) from exc

    return {
        "status": "ok",
        "database": "connected",
    }
