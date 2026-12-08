from sqlalchemy import CheckConstraint, Column, DECIMAL, ForeignKey, Integer, text
from sqlalchemy.dialects.mssql import BIT, DATETIME2, NVARCHAR, VARCHAR
from sqlalchemy.orm import relationship

from app.db.database import Base


class BanThietKe(Base):
    __tablename__ = "BanThietKe"
    __table_args__ = (
        CheckConstraint("DuLieuSanXuat IS NULL OR ISJSON(DuLieuSanXuat) = 1", name="CK_BanThietKe_DuLieuSanXuat"),
        {"schema": "dbo"},
    )

    ma_ban_thiet_ke = Column(
        "MaBanThietKe", Integer, primary_key=True, autoincrement=True
    )
    ma_nguoi_dung = Column(
        "MaNguoiDung",
        Integer,
        ForeignKey("dbo.NguoiDung.MaNguoiDung", name="FK_BanThietKe_NguoiDung"),
        nullable=False,
    )
    ma_san_pham = Column(
        "MaSanPham",
        Integer,
        ForeignKey("dbo.SanPham.MaSanPham", name="FK_BanThietKe_SanPham"),
        nullable=False,
    )
    ten_ban_thiet_ke = Column(
        "TenBanThietKe",
        NVARCHAR(200, collation="Vietnamese_CI_AS"),
        nullable=False,
    )
    du_lieu_mat_truoc = Column(
        "DuLieuMatTruoc", NVARCHAR(None, collation="Vietnamese_CI_AS"), nullable=True
    )
    du_lieu_mat_sau = Column(
        "DuLieuMatSau", NVARCHAR(None, collation="Vietnamese_CI_AS"), nullable=True
    )
    anh_xem_truoc = Column(
        "AnhXemTruoc", NVARCHAR(500, collation="Vietnamese_CI_AS"), nullable=True
    )
    da_luu = Column("DaLuu", BIT, nullable=False, server_default=text("((1))"))
    du_lieu_san_xuat = Column("DuLieuSanXuat", NVARCHAR(None), nullable=True)
    ngay_tao = Column(
        "NgayTao", DATETIME2, nullable=False, server_default=text("(sysdatetime())")
    )
    ngay_cap_nhat = Column(
        "NgayCapNhat",
        DATETIME2,
        nullable=False,
        server_default=text("(sysdatetime())"),
    )

    nguoi_dung = relationship("NguoiDung", back_populates="ban_thiet_ke")
    san_pham = relationship("SanPham", back_populates="ban_thiet_ke")
    chi_tiet_ban_thiet_ke = relationship(
        "ChiTietBanThietKe", back_populates="ban_thiet_ke"
    )
    chi_tiet_gio_hang = relationship(
        "ChiTietGioHang", back_populates="ban_thiet_ke"
    )
    chi_tiet_don_hang = relationship(
        "ChiTietDonHang", back_populates="ban_thiet_ke"
    )


class ChiTietBanThietKe(Base):
    __tablename__ = "ChiTietBanThietKe"
    __table_args__ = (
        CheckConstraint("MatThietKe IN ('mat_truoc', 'mat_sau', 'tay_trai', 'tay_phai')", name="CK_ChiTietBanThietKe_Mat"),
        {"schema": "dbo"},
    )

    ma_chi_tiet = Column("MaChiTiet", Integer, primary_key=True, autoincrement=True)
    ma_vung_thiet_ke = Column(
        "MaVungThietKe", Integer,
        ForeignKey("dbo.VungThietKe.MaVungThietKe", name="FK_ChiTietBanThietKe_VungThietKe"),
        nullable=True,
    )
    ma_ban_thiet_ke = Column(
        "MaBanThietKe",
        Integer,
        ForeignKey(
            "dbo.BanThietKe.MaBanThietKe",
            name="FK_ChiTietBanThietKe_BanThietKe",
            ondelete="CASCADE",
        ),
        nullable=False,
    )
    ma_anh_tai_len = Column(
        "MaAnhTaiLen",
        Integer,
        ForeignKey(
            "dbo.AnhTaiLen.MaAnhTaiLen", name="FK_ChiTietBanThietKe_AnhTaiLen"
        ),
        nullable=True,
    )
    loai_thanh_phan = Column(
        "LoaiThanhPhan", VARCHAR(20, collation="Vietnamese_CI_AS"), nullable=False
    )
    noi_dung = Column(
        "NoiDung", NVARCHAR(None, collation="Vietnamese_CI_AS"), nullable=True
    )
    mat_thiet_ke = Column(
        "MatThietKe",
        VARCHAR(20, collation="Vietnamese_CI_AS"),
        nullable=False,
        server_default=text("('mat_truoc')"),
    )
    toa_do_x = Column(
        "ToaDoX", DECIMAL(10, 2), nullable=False, server_default=text("((0))")
    )
    toa_do_y = Column(
        "ToaDoY", DECIMAL(10, 2), nullable=False, server_default=text("((0))")
    )
    chieu_rong = Column("ChieuRong", DECIMAL(10, 2), nullable=True)
    chieu_cao = Column("ChieuCao", DECIMAL(10, 2), nullable=True)
    goc_xoay = Column(
        "GocXoay", DECIMAL(8, 2), nullable=False, server_default=text("((0))")
    )
    mau_sac = Column(
        "MauSac", VARCHAR(20, collation="Vietnamese_CI_AS"), nullable=True
    )
    phong_chu = Column(
        "PhongChu", NVARCHAR(100, collation="Vietnamese_CI_AS"), nullable=True
    )
    co_chu = Column("CoChu", DECIMAL(8, 2), nullable=True)
    thu_tu_lop = Column(
        "ThuTuLop", Integer, nullable=False, server_default=text("((0))")
    )
    ngay_tao = Column(
        "NgayTao", DATETIME2, nullable=False, server_default=text("(sysdatetime())")
    )

    ban_thiet_ke = relationship(
        "BanThietKe", back_populates="chi_tiet_ban_thiet_ke"
    )
    anh_tai_len = relationship(
        "AnhTaiLen", back_populates="chi_tiet_ban_thiet_ke"
    )
