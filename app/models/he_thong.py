from sqlalchemy import Column, Integer, UniqueConstraint
from sqlalchemy.dialects.mssql import NVARCHAR, VARBINARY

from app.db.database import Base


class SoDoHeThong(Base):
    """Ánh xạ bảng sysdiagrams do SQL Server/SSMS quản lý."""

    __tablename__ = "sysdiagrams"
    __table_args__ = (
        UniqueConstraint("principal_id", "name", name="UK_principal_name"),
        {"schema": "dbo"},
    )

    ten = Column(
        "name", NVARCHAR(128, collation="Vietnamese_CI_AS"), nullable=False
    )
    ma_nguoi_so_huu = Column("principal_id", Integer, nullable=False)
    ma_so_do = Column("diagram_id", Integer, primary_key=True, autoincrement=True)
    phien_ban = Column("version", Integer, nullable=True)
    du_lieu = Column("definition", VARBINARY(None), nullable=True)
