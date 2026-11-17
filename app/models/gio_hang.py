from sqlalchemy import Column, DECIMAL, ForeignKey, Integer, text
from sqlalchemy.dialects.mssql import BIT, DATETIME2
from sqlalchemy.orm import relationship

from app.db.database import Base


class GioHang(Base):
    __tablename__ = "GioHang"
    __table_args__ = {"schema": "dbo"}

    ma_gio_hang = Column("MaGioHang", Integer, primary_key=True, autoincrement=True)
    ma_nguoi_dung = Column(
        "MaNguoiDung",
        Integer,
        ForeignKey("dbo.NguoiDung.MaNguoiDung", name="FK_GioHang_NguoiDung"),
        nullable=False,
    )
    trang_thai = Column(
        "TrangThai", BIT, nullable=False, server_default=text("((1))")
    )
    ngay_tao = Column(
        "NgayTao", DATETIME2, nullable=False, server_default=text("(sysdatetime())")
    )
    ngay_cap_nhat = Column(
        "NgayCapNhat",
        DATETIME2,
        nullable=False,
        server_default=text("(sysdatetime())"),
    )

    nguoi_dung = relationship("NguoiDung", back_populates="gio_hang")
    chi_tiet_gio_hang = relationship("ChiTietGioHang", back_populates="gio_hang")


class ChiTietGioHang(Base):
    __tablename__ = "ChiTietGioHang"
    __table_args__ = {"schema": "dbo"}

    ma_chi_tiet_gio_hang = Column(
        "MaChiTietGioHang", Integer, primary_key=True, autoincrement=True
    )
    ma_gio_hang = Column(
        "MaGioHang",
        Integer,
        ForeignKey(
            "dbo.GioHang.MaGioHang",
            name="FK_ChiTietGioHang_GioHang",
            ondelete="CASCADE",
        ),
        nullable=False,
    )
    ma_bien_the = Column(
        "MaBienThe",
        Integer,
        ForeignKey(
            "dbo.BienTheSanPham.MaBienThe", name="FK_ChiTietGioHang_BienThe"
        ),
        nullable=False,
    )
    ma_ban_thiet_ke = Column(
        "MaBanThietKe",
        Integer,
        ForeignKey(
            "dbo.BanThietKe.MaBanThietKe", name="FK_ChiTietGioHang_BanThietKe"
        ),
        nullable=True,
    )
    so_luong = Column(
        "SoLuong", Integer, nullable=False, server_default=text("((1))")
    )
    don_gia = Column("DonGia", DECIMAL(18, 2), nullable=False)
    ngay_tao = Column(
        "NgayTao", DATETIME2, nullable=False, server_default=text("(sysdatetime())")
    )

    gio_hang = relationship("GioHang", back_populates="chi_tiet_gio_hang")
    bien_the_san_pham = relationship(
        "BienTheSanPham", back_populates="chi_tiet_gio_hang"
    )
    ban_thiet_ke = relationship("BanThietKe", back_populates="chi_tiet_gio_hang")
