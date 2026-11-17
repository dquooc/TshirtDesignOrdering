from sqlalchemy import BigInteger, Column, ForeignKey, Integer, UniqueConstraint, text
from sqlalchemy.dialects.mssql import BIT, DATETIME2, NVARCHAR, VARCHAR
from sqlalchemy.orm import relationship

from app.db.database import Base


class NguoiDung(Base):
    __tablename__ = "NguoiDung"
    __table_args__ = (
        UniqueConstraint("Email", name="UQ__NguoiDun__A9D10534940FB735"),
        {"schema": "dbo"},
    )

    ma_nguoi_dung = Column("MaNguoiDung", Integer, primary_key=True, autoincrement=True)
    ho_ten = Column(
        "HoTen", NVARCHAR(150, collation="Vietnamese_CI_AS"), nullable=False
    )
    email = Column(
        "Email",
        VARCHAR(255, collation="Vietnamese_CI_AS"),
        nullable=False,
    )
    mat_khau = Column(
        "MatKhau", VARCHAR(255, collation="Vietnamese_CI_AS"), nullable=False
    )
    so_dien_thoai = Column(
        "SoDienThoai", VARCHAR(20, collation="Vietnamese_CI_AS"), nullable=True
    )
    vai_tro = Column(
        "VaiTro",
        VARCHAR(20, collation="Vietnamese_CI_AS"),
        nullable=False,
        server_default=text("('khach_hang')"),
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

    dia_chi = relationship("DiaChi", back_populates="nguoi_dung")
    anh_tai_len = relationship("AnhTaiLen", back_populates="nguoi_dung")
    ban_thiet_ke = relationship("BanThietKe", back_populates="nguoi_dung")
    gio_hang = relationship("GioHang", back_populates="nguoi_dung")
    don_hang = relationship("DonHang", back_populates="nguoi_dung")
    lich_su_thay_doi_trang_thai = relationship(
        "LichSuTrangThaiDonHang", back_populates="nguoi_thay_doi"
    )


class DiaChi(Base):
    __tablename__ = "DiaChi"
    __table_args__ = {"schema": "dbo"}

    ma_dia_chi = Column("MaDiaChi", Integer, primary_key=True, autoincrement=True)
    ma_nguoi_dung = Column(
        "MaNguoiDung",
        Integer,
        ForeignKey(
            "dbo.NguoiDung.MaNguoiDung",
            name="FK_DiaChi_NguoiDung",
            ondelete="CASCADE",
        ),
        nullable=False,
    )
    ten_nguoi_nhan = Column(
        "TenNguoiNhan", NVARCHAR(150, collation="Vietnamese_CI_AS"), nullable=False
    )
    so_dien_thoai = Column(
        "SoDienThoai", VARCHAR(20, collation="Vietnamese_CI_AS"), nullable=False
    )
    dia_chi_chi_tiet = Column(
        "DiaChiChiTiet",
        NVARCHAR(255, collation="Vietnamese_CI_AS"),
        nullable=False,
    )
    phuong_xa = Column(
        "PhuongXa", NVARCHAR(100, collation="Vietnamese_CI_AS"), nullable=True
    )
    quan_huyen = Column(
        "QuanHuyen", NVARCHAR(100, collation="Vietnamese_CI_AS"), nullable=True
    )
    tinh_thanh = Column(
        "TinhThanh", NVARCHAR(100, collation="Vietnamese_CI_AS"), nullable=False
    )
    la_dia_chi_mac_dinh = Column(
        "LaDiaChiMacDinh", BIT, nullable=False, server_default=text("((0))")
    )
    ngay_tao = Column(
        "NgayTao", DATETIME2, nullable=False, server_default=text("(sysdatetime())")
    )

    nguoi_dung = relationship("NguoiDung", back_populates="dia_chi")


class AnhTaiLen(Base):
    __tablename__ = "AnhTaiLen"
    __table_args__ = {"schema": "dbo"}

    ma_anh_tai_len = Column(
        "MaAnhTaiLen", Integer, primary_key=True, autoincrement=True
    )
    ma_nguoi_dung = Column(
        "MaNguoiDung",
        Integer,
        ForeignKey(
            "dbo.NguoiDung.MaNguoiDung",
            name="FK_AnhTaiLen_NguoiDung",
            ondelete="CASCADE",
        ),
        nullable=False,
    )
    ten_tep = Column(
        "TenTep", NVARCHAR(255, collation="Vietnamese_CI_AS"), nullable=False
    )
    duong_dan_tep = Column(
        "DuongDanTep", NVARCHAR(500, collation="Vietnamese_CI_AS"), nullable=False
    )
    loai_tep = Column(
        "LoaiTep", VARCHAR(50, collation="Vietnamese_CI_AS"), nullable=True
    )
    kich_thuoc_tep = Column("KichThuocTep", BigInteger, nullable=True)
    ngay_tai_len = Column(
        "NgayTaiLen",
        DATETIME2,
        nullable=False,
        server_default=text("(sysdatetime())"),
    )

    nguoi_dung = relationship("NguoiDung", back_populates="anh_tai_len")
    chi_tiet_ban_thiet_ke = relationship(
        "ChiTietBanThietKe", back_populates="anh_tai_len"
    )
