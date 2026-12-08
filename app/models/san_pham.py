from sqlalchemy import CheckConstraint, Column, DECIMAL, ForeignKey, Integer, UniqueConstraint, text
from sqlalchemy.dialects.mssql import BIT, DATETIME2, NVARCHAR, VARCHAR
from sqlalchemy.orm import relationship

from app.db.database import Base


class LoaiAo(Base):
    __tablename__ = "LoaiAo"
    __table_args__ = (
        UniqueConstraint("TenLoaiAo", name="UQ__LoaiAo__F4356AD0F096C11E"),
        {"schema": "dbo"},
    )

    ma_loai_ao = Column("MaLoaiAo", Integer, primary_key=True, autoincrement=True)
    ten_loai_ao = Column(
        "TenLoaiAo", NVARCHAR(100, collation="Vietnamese_CI_AS"), nullable=False
    )
    mo_ta = Column(
        "MoTa", NVARCHAR(1000, collation="Vietnamese_CI_AS"), nullable=True
    )
    hinh_anh = Column(
        "HinhAnh", NVARCHAR(500, collation="Vietnamese_CI_AS"), nullable=True
    )
    trang_thai = Column(
        "TrangThai", BIT, nullable=False, server_default=text("((1))")
    )
    ngay_tao = Column(
        "NgayTao", DATETIME2, nullable=False, server_default=text("(sysdatetime())")
    )

    san_pham = relationship("SanPham", back_populates="loai_ao")


class MauSac(Base):
    __tablename__ = "MauSac"
    __table_args__ = (
        UniqueConstraint("TenMau", name="UQ__MauSac__332F6A91A97CF81D"),
        {"schema": "dbo"},
    )

    ma_mau = Column("MaMau", Integer, primary_key=True, autoincrement=True)
    ten_mau = Column(
        "TenMau", NVARCHAR(100, collation="Vietnamese_CI_AS"), nullable=False
    )
    ma_hex = Column(
        "MaHex", VARCHAR(20, collation="Vietnamese_CI_AS"), nullable=True
    )
    trang_thai = Column(
        "TrangThai", BIT, nullable=False, server_default=text("((1))")
    )

    bien_the_san_pham = relationship("BienTheSanPham", back_populates="mau_sac")


class KichThuoc(Base):
    __tablename__ = "KichThuoc"
    __table_args__ = (
        UniqueConstraint("TenKichThuoc", name="UQ__KichThuo__9D0743DA730DEEFD"),
        {"schema": "dbo"},
    )

    ma_kich_thuoc = Column(
        "MaKichThuoc", Integer, primary_key=True, autoincrement=True
    )
    ten_kich_thuoc = Column(
        "TenKichThuoc", VARCHAR(20, collation="Vietnamese_CI_AS"), nullable=False
    )
    chieu_rong_cm = Column("ChieuRongCm", DECIMAL(6, 2), nullable=True)
    chieu_dai_cm = Column("ChieuDaiCm", DECIMAL(6, 2), nullable=True)
    can_nang_goi_y = Column(
        "CanNangGoiY", NVARCHAR(100, collation="Vietnamese_CI_AS"), nullable=True
    )
    trang_thai = Column(
        "TrangThai", BIT, nullable=False, server_default=text("((1))")
    )

    bien_the_san_pham = relationship(
        "BienTheSanPham", back_populates="kich_thuoc"
    )


class SanPham(Base):
    __tablename__ = "SanPham"
    __table_args__ = {"schema": "dbo"}

    ma_san_pham = Column("MaSanPham", Integer, primary_key=True, autoincrement=True)
    ma_loai_ao = Column(
        "MaLoaiAo",
        Integer,
        ForeignKey("dbo.LoaiAo.MaLoaiAo", name="FK_SanPham_LoaiAo"),
        nullable=False,
    )
    ten_san_pham = Column(
        "TenSanPham", NVARCHAR(200, collation="Vietnamese_CI_AS"), nullable=False
    )
    mo_ta = Column("MoTa", NVARCHAR(None, collation="Vietnamese_CI_AS"), nullable=True)
    chat_lieu = Column(
        "ChatLieu", NVARCHAR(150, collation="Vietnamese_CI_AS"), nullable=True
    )
    gia_co_ban = Column("GiaCoBan", DECIMAL(18, 2), nullable=False)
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

    loai_ao = relationship("LoaiAo", back_populates="san_pham")
    bien_the_san_pham = relationship("BienTheSanPham", back_populates="san_pham")
    hinh_anh_san_pham = relationship("HinhAnhSanPham", back_populates="san_pham")
    vung_thiet_ke = relationship("VungThietKe", back_populates="san_pham")
    ban_thiet_ke = relationship("BanThietKe", back_populates="san_pham")


class BienTheSanPham(Base):
    __tablename__ = "BienTheSanPham"
    __table_args__ = (
        UniqueConstraint("MaSKU", name="UQ__BienTheS__318FCC4903DD66CB"),
        UniqueConstraint(
            "MaSanPham", "MaMau", "MaKichThuoc", name="UQ_BienTheSanPham"
        ),
        {"schema": "dbo"},
    )

    ma_bien_the = Column("MaBienThe", Integer, primary_key=True, autoincrement=True)
    ma_san_pham = Column(
        "MaSanPham",
        Integer,
        ForeignKey("dbo.SanPham.MaSanPham", name="FK_BienTheSanPham_SanPham"),
        nullable=False,
    )
    ma_mau = Column(
        "MaMau",
        Integer,
        ForeignKey("dbo.MauSac.MaMau", name="FK_BienTheSanPham_MauSac"),
        nullable=False,
    )
    ma_kich_thuoc = Column(
        "MaKichThuoc",
        Integer,
        ForeignKey(
            "dbo.KichThuoc.MaKichThuoc", name="FK_BienTheSanPham_KichThuoc"
        ),
        nullable=False,
    )
    ma_sku = Column(
        "MaSKU", VARCHAR(100, collation="Vietnamese_CI_AS"), nullable=False
    )
    gia_ban = Column("GiaBan", DECIMAL(18, 2), nullable=False)
    so_luong_ton = Column(
        "SoLuongTon", Integer, nullable=False, server_default=text("((0))")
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

    san_pham = relationship("SanPham", back_populates="bien_the_san_pham")
    mau_sac = relationship("MauSac", back_populates="bien_the_san_pham")
    kich_thuoc = relationship("KichThuoc", back_populates="bien_the_san_pham")
    hinh_anh_san_pham = relationship(
        "HinhAnhSanPham", back_populates="bien_the_san_pham"
    )
    chi_tiet_gio_hang = relationship(
        "ChiTietGioHang", back_populates="bien_the_san_pham"
    )
    chi_tiet_don_hang = relationship(
        "ChiTietDonHang", back_populates="bien_the_san_pham"
    )


class HinhAnhSanPham(Base):
    __tablename__ = "HinhAnhSanPham"
    __table_args__ = (
        CheckConstraint("LoaiAnh IN ('mat_truoc', 'mat_sau', 'tay_trai', 'tay_phai', 'ben_hong', 'chi_tiet', 'khac')", name="CK_HinhAnhSanPham_LoaiAnh"),
        {"schema": "dbo"},
    )

    ma_hinh_anh = Column("MaHinhAnh", Integer, primary_key=True, autoincrement=True)
    ma_san_pham = Column(
        "MaSanPham",
        Integer,
        ForeignKey(
            "dbo.SanPham.MaSanPham",
            name="FK_HinhAnhSanPham_SanPham",
            ondelete="CASCADE",
        ),
        nullable=False,
    )
    ma_bien_the = Column(
        "MaBienThe",
        Integer,
        ForeignKey(
            "dbo.BienTheSanPham.MaBienThe", name="FK_HinhAnhSanPham_BienThe"
        ),
        nullable=True,
    )
    duong_dan_anh = Column(
        "DuongDanAnh", NVARCHAR(500, collation="Vietnamese_CI_AS"), nullable=False
    )
    loai_anh = Column(
        "LoaiAnh",
        VARCHAR(20, collation="Vietnamese_CI_AS"),
        nullable=False,
        server_default=text("('mat_truoc')"),
    )
    la_anh_chinh = Column(
        "LaAnhChinh", BIT, nullable=False, server_default=text("((0))")
    )
    ngay_tao = Column(
        "NgayTao", DATETIME2, nullable=False, server_default=text("(sysdatetime())")
    )

    san_pham = relationship("SanPham", back_populates="hinh_anh_san_pham")
    bien_the_san_pham = relationship(
        "BienTheSanPham", back_populates="hinh_anh_san_pham"
    )


class VungThietKe(Base):
    __tablename__ = "VungThietKe"
    __table_args__ = (
        CheckConstraint("GiaIn IS NULL OR GiaIn >= 0", name="CK_VungThietKe_GiaIn"),
        CheckConstraint("ViTri IN ('mat_truoc', 'mat_sau', 'nguc_trai', 'nguc_phai', 'tay_trai', 'tay_phai')", name="CK_VungThietKe_ViTri"),
        {"schema": "dbo"},
    )

    ma_vung_thiet_ke = Column(
        "MaVungThietKe", Integer, primary_key=True, autoincrement=True
    )
    ma_san_pham = Column(
        "MaSanPham",
        Integer,
        ForeignKey(
            "dbo.SanPham.MaSanPham",
            name="FK_VungThietKe_SanPham",
            ondelete="CASCADE",
        ),
        nullable=False,
    )
    vi_tri = Column(
        "ViTri", VARCHAR(30, collation="Vietnamese_CI_AS"), nullable=False
    )
    toa_do_x = Column(
        "ToaDoX", DECIMAL(10, 2), nullable=False, server_default=text("((0))")
    )
    toa_do_y = Column(
        "ToaDoY", DECIMAL(10, 2), nullable=False, server_default=text("((0))")
    )
    chieu_rong = Column("ChieuRong", DECIMAL(10, 2), nullable=False)
    chieu_cao = Column("ChieuCao", DECIMAL(10, 2), nullable=False)
    anh_phu = Column(
        "AnhPhu", NVARCHAR(500, collation="Vietnamese_CI_AS"), nullable=True
    )
    # NULL ở vùng cũ nghĩa là quản trị viên chưa thiết lập giá.
    gia_in = Column("GiaIn", DECIMAL(18, 2), nullable=True)
    ngay_tao = Column(
        "NgayTao", DATETIME2, nullable=False, server_default=text("(sysdatetime())")
    )

    san_pham = relationship("SanPham", back_populates="vung_thiet_ke")
