from sqlalchemy import Column, DECIMAL, Date, ForeignKey, Integer, UniqueConstraint, text
from sqlalchemy.dialects.mssql import BIT, DATETIME2, NVARCHAR, VARCHAR
from sqlalchemy.orm import relationship

from app.db.database import Base


class MaGiamGia(Base):
    __tablename__ = "MaGiamGia"
    __table_args__ = (
        UniqueConstraint("Code", name="UQ__MaGiamGi__A25C5AA7EF36B306"),
        {"schema": "dbo"},
    )

    ma_giam_gia = Column("MaGiamGia", Integer, primary_key=True, autoincrement=True)
    code = Column(
        "Code", VARCHAR(50, collation="Vietnamese_CI_AS"), nullable=False
    )
    ten_ma_giam_gia = Column(
        "TenMaGiamGia",
        NVARCHAR(200, collation="Vietnamese_CI_AS"),
        nullable=False,
    )
    loai_giam_gia = Column(
        "LoaiGiamGia", VARCHAR(20, collation="Vietnamese_CI_AS"), nullable=False
    )
    gia_tri_giam = Column("GiaTriGiam", DECIMAL(18, 2), nullable=False)
    gia_tri_don_toi_thieu = Column(
        "GiaTriDonToiThieu",
        DECIMAL(18, 2),
        nullable=False,
        server_default=text("((0))"),
    )
    giam_toi_da = Column("GiamToiDa", DECIMAL(18, 2), nullable=True)
    ngay_bat_dau = Column("NgayBatDau", DATETIME2, nullable=False)
    ngay_ket_thuc = Column("NgayKetThuc", DATETIME2, nullable=False)
    gioi_han_su_dung = Column("GioiHanSuDung", Integer, nullable=True)
    so_lan_da_dung = Column(
        "SoLanDaDung", Integer, nullable=False, server_default=text("((0))")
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

    don_hang = relationship("DonHang", back_populates="ma_giam_gia_ap_dung")


class DonHang(Base):
    ly_do_yeu_cau_huy = Column("LyDoYeuCauHuy", NVARCHAR(500), nullable=True)

    __tablename__ = "DonHang"
    __table_args__ = (
        UniqueConstraint("MaDon", name="UQ__DonHang__3D89F56956DD3B44"),
        {"schema": "dbo"},
    )

    ma_don_hang = Column("MaDonHang", Integer, primary_key=True, autoincrement=True)
    ma_nguoi_dung = Column(
        "MaNguoiDung",
        Integer,
        ForeignKey("dbo.NguoiDung.MaNguoiDung", name="FK_DonHang_NguoiDung"),
        nullable=False,
    )
    ma_giam_gia = Column(
        "MaGiamGia",
        Integer,
        ForeignKey("dbo.MaGiamGia.MaGiamGia", name="FK_DonHang_MaGiamGia"),
        nullable=True,
    )
    ma_don = Column(
        "MaDon", VARCHAR(50, collation="Vietnamese_CI_AS"), nullable=False
    )
    ten_nguoi_nhan = Column(
        "TenNguoiNhan", NVARCHAR(150, collation="Vietnamese_CI_AS"), nullable=False
    )
    so_dien_thoai_nhan = Column(
        "SoDienThoaiNhan",
        VARCHAR(20, collation="Vietnamese_CI_AS"),
        nullable=False,
    )
    dia_chi_giao_hang = Column(
        "DiaChiGiaoHang",
        NVARCHAR(500, collation="Vietnamese_CI_AS"),
        nullable=False,
    )
    tien_hang = Column(
        "TienHang", DECIMAL(18, 2), nullable=False, server_default=text("((0))")
    )
    phi_van_chuyen = Column(
        "PhiVanChuyen",
        DECIMAL(18, 2),
        nullable=False,
        server_default=text("((0))"),
    )
    tien_giam = Column(
        "TienGiam", DECIMAL(18, 2), nullable=False, server_default=text("((0))")
    )
    tong_thanh_toan = Column(
        "TongThanhToan",
        DECIMAL(18, 2),
        nullable=False,
        server_default=text("((0))"),
    )
    trang_thai = Column(
        "TrangThai",
        VARCHAR(30, collation="Vietnamese_CI_AS"),
        nullable=False,
        server_default=text("('cho_xac_nhan')"),
    )
    ghi_chu = Column(
        "GhiChu", NVARCHAR(1000, collation="Vietnamese_CI_AS"), nullable=True
    )
    ngay_dat = Column(
        "NgayDat", DATETIME2, nullable=False, server_default=text("(sysdatetime())")
    )
    ngay_cap_nhat = Column(
        "NgayCapNhat",
        DATETIME2,
        nullable=False,
        server_default=text("(sysdatetime())"),
    )

    nguoi_dung = relationship("NguoiDung", back_populates="don_hang")
    ma_giam_gia_ap_dung = relationship("MaGiamGia", back_populates="don_hang")
    chi_tiet_don_hang = relationship("ChiTietDonHang", back_populates="don_hang")
    lich_su_trang_thai = relationship(
        "LichSuTrangThaiDonHang", back_populates="don_hang"
    )
    thanh_toan = relationship("ThanhToan", back_populates="don_hang")
    van_chuyen = relationship("VanChuyen", back_populates="don_hang")


class ChiTietDonHang(Base):
    __tablename__ = "ChiTietDonHang"
    __table_args__ = {"schema": "dbo"}

    ma_chi_tiet_don_hang = Column(
        "MaChiTietDonHang", Integer, primary_key=True, autoincrement=True
    )
    ma_don_hang = Column(
        "MaDonHang",
        Integer,
        ForeignKey(
            "dbo.DonHang.MaDonHang",
            name="FK_ChiTietDonHang_DonHang",
            ondelete="CASCADE",
        ),
        nullable=False,
    )
    ma_bien_the = Column(
        "MaBienThe",
        Integer,
        ForeignKey(
            "dbo.BienTheSanPham.MaBienThe", name="FK_ChiTietDonHang_BienThe"
        ),
        nullable=False,
    )
    ma_ban_thiet_ke = Column(
        "MaBanThietKe",
        Integer,
        ForeignKey(
            "dbo.BanThietKe.MaBanThietKe", name="FK_ChiTietDonHang_BanThietKe"
        ),
        nullable=True,
    )
    so_luong = Column("SoLuong", Integer, nullable=False)
    don_gia = Column("DonGia", DECIMAL(18, 2), nullable=False)
    thanh_tien = Column("ThanhTien", DECIMAL(18, 2), nullable=False)
    ngay_tao = Column(
        "NgayTao", DATETIME2, nullable=False, server_default=text("(sysdatetime())")
    )

    don_hang = relationship("DonHang", back_populates="chi_tiet_don_hang")
    bien_the_san_pham = relationship(
        "BienTheSanPham", back_populates="chi_tiet_don_hang"
    )
    ban_thiet_ke = relationship("BanThietKe", back_populates="chi_tiet_don_hang")


class LichSuTrangThaiDonHang(Base):
    __tablename__ = "LichSuTrangThaiDonHang"
    __table_args__ = {"schema": "dbo"}

    ma_lich_su = Column("MaLichSu", Integer, primary_key=True, autoincrement=True)
    ma_don_hang = Column(
        "MaDonHang",
        Integer,
        ForeignKey(
            "dbo.DonHang.MaDonHang",
            name="FK_LichSu_DonHang",
            ondelete="CASCADE",
        ),
        nullable=False,
    )
    trang_thai_cu = Column(
        "TrangThaiCu", VARCHAR(30, collation="Vietnamese_CI_AS"), nullable=True
    )
    trang_thai_moi = Column(
        "TrangThaiMoi", VARCHAR(30, collation="Vietnamese_CI_AS"), nullable=False
    )
    ghi_chu = Column(
        "GhiChu", NVARCHAR(500, collation="Vietnamese_CI_AS"), nullable=True
    )
    ma_nguoi_thay_doi = Column(
        "NguoiThayDoi",
        Integer,
        ForeignKey("dbo.NguoiDung.MaNguoiDung", name="FK_LichSu_NguoiDung"),
        nullable=True,
    )
    thoi_gian_thay_doi = Column(
        "ThoiGianThayDoi",
        DATETIME2,
        nullable=False,
        server_default=text("(sysdatetime())"),
    )

    don_hang = relationship("DonHang", back_populates="lich_su_trang_thai")
    nguoi_thay_doi = relationship(
        "NguoiDung", back_populates="lich_su_thay_doi_trang_thai"
    )


class ThanhToan(Base):
    __tablename__ = "ThanhToan"
    __table_args__ = {"schema": "dbo"}

    ma_thanh_toan = Column(
        "MaThanhToan", Integer, primary_key=True, autoincrement=True
    )
    ma_don_hang = Column(
        "MaDonHang",
        Integer,
        ForeignKey(
            "dbo.DonHang.MaDonHang",
            name="FK_ThanhToan_DonHang",
            ondelete="CASCADE",
        ),
        nullable=False,
    )
    phuong_thuc = Column(
        "PhuongThuc", VARCHAR(30, collation="Vietnamese_CI_AS"), nullable=False
    )
    so_tien = Column("SoTien", DECIMAL(18, 2), nullable=False)
    trang_thai = Column(
        "TrangThai",
        VARCHAR(20, collation="Vietnamese_CI_AS"),
        nullable=False,
        server_default=text("('cho_thanh_toan')"),
    )
    ma_giao_dich = Column(
        "MaGiaoDich", VARCHAR(255, collation="Vietnamese_CI_AS"), nullable=True
    )
    thoi_gian_thanh_toan = Column("ThoiGianThanhToan", DATETIME2, nullable=True)
    ngay_tao = Column(
        "NgayTao", DATETIME2, nullable=False, server_default=text("(sysdatetime())")
    )

    don_hang = relationship("DonHang", back_populates="thanh_toan")


class VanChuyen(Base):
    __tablename__ = "VanChuyen"
    __table_args__ = {"schema": "dbo"}

    ma_van_chuyen = Column(
        "MaVanChuyen", Integer, primary_key=True, autoincrement=True
    )
    ma_don_hang = Column(
        "MaDonHang",
        Integer,
        ForeignKey(
            "dbo.DonHang.MaDonHang",
            name="FK_VanChuyen_DonHang",
            ondelete="CASCADE",
        ),
        nullable=False,
    )
    don_vi_van_chuyen = Column(
        "DonViVanChuyen",
        NVARCHAR(150, collation="Vietnamese_CI_AS"),
        nullable=True,
    )
    ma_van_don = Column(
        "MaVanDon", VARCHAR(100, collation="Vietnamese_CI_AS"), nullable=True
    )
    trang_thai = Column(
        "TrangThai",
        VARCHAR(30, collation="Vietnamese_CI_AS"),
        nullable=False,
        server_default=text("('cho_lay_hang')"),
    )
    phi_van_chuyen = Column(
        "PhiVanChuyen",
        DECIMAL(18, 2),
        nullable=False,
        server_default=text("((0))"),
    )
    ngay_du_kien_giao = Column("NgayDuKienGiao", Date, nullable=True)
    ngay_gui_hang = Column("NgayGuiHang", DATETIME2, nullable=True)
    ngay_giao_thanh_cong = Column("NgayGiaoThanhCong", DATETIME2, nullable=True)
    ngay_tao = Column(
        "NgayTao", DATETIME2, nullable=False, server_default=text("(sysdatetime())")
    )
    ngay_cap_nhat = Column(
        "NgayCapNhat",
        DATETIME2,
        nullable=False,
        server_default=text("(sysdatetime())"),
    )

    don_hang = relationship("DonHang", back_populates="van_chuyen")
