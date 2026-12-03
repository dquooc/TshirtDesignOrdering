/* Khởi tạo schema cho database mới, xuất từ metadata SQL Server.
Bao gồm giá vùng in và mã vùng của thành phần. Không chứa dữ liệu mẫu.
Database đã có bảng dùng các migration 15_1 và 16_1. */
IF DB_ID(N'TshirtDesignOrdering') IS NULL
    EXEC(N'CREATE DATABASE [TshirtDesignOrdering] COLLATE SQL_Latin1_General_CP1_CI_AS');
GO
USE [TshirtDesignOrdering];
GO
SET XACT_ABORT ON;
IF EXISTS (SELECT 1 FROM sys.tables WHERE schema_id=SCHEMA_ID(N'dbo') AND name<>N'sysdiagrams')
    THROW 50010, N'Database đã có bảng. Hãy dùng script migration.', 1;
BEGIN TRY
BEGIN TRANSACTION;

CREATE TABLE dbo.[AnhTaiLen] (
    [MaAnhTaiLen] INT IDENTITY(1, 1) NOT NULL,
    [MaNguoiDung] INT NOT NULL,
    [TenTep] NVARCHAR(255) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
    [DuongDanTep] NVARCHAR(500) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
    [LoaiTep] VARCHAR(50) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
    [KichThuocTep] BIGINT NULL,
    [NgayTaiLen] DATETIME2(7) NOT NULL CONSTRAINT [DF__AnhTaiLen__NgayT__0D7A0286] DEFAULT (sysdatetime())
);

CREATE TABLE dbo.[BanThietKe] (
    [MaBanThietKe] INT IDENTITY(1, 1) NOT NULL,
    [MaNguoiDung] INT NOT NULL,
    [MaSanPham] INT NOT NULL,
    [TenBanThietKe] NVARCHAR(200) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
    [DuLieuMatTruoc] NVARCHAR(MAX) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
    [DuLieuMatSau] NVARCHAR(MAX) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
    [AnhXemTruoc] NVARCHAR(500) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
    [DaLuu] BIT NOT NULL CONSTRAINT [DF__BanThietK__DaLuu__05D8E0BE] DEFAULT ((1)),
    [DuLieuSanXuat] NVARCHAR(MAX) NULL,
    [NgayTao] DATETIME2(7) NOT NULL CONSTRAINT [DF__BanThietK__NgayT__06CD04F7] DEFAULT (sysdatetime()),
    [NgayCapNhat] DATETIME2(7) NOT NULL CONSTRAINT [DF__BanThietK__NgayC__07C12930] DEFAULT (sysdatetime())
);

CREATE TABLE dbo.[BienTheSanPham] (
    [MaBienThe] INT IDENTITY(1, 1) NOT NULL,
    [MaSanPham] INT NOT NULL,
    [MaMau] INT NOT NULL,
    [MaKichThuoc] INT NOT NULL,
    [MaSKU] VARCHAR(100) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
    [GiaBan] DECIMAL(18, 2) NOT NULL,
    [SoLuongTon] INT NOT NULL CONSTRAINT [DF__BienTheSa__SoLuo__6C190EBB] DEFAULT ((0)),
    [TrangThai] BIT NOT NULL CONSTRAINT [DF__BienTheSa__Trang__6E01572D] DEFAULT ((1)),
    [NgayTao] DATETIME2(7) NOT NULL CONSTRAINT [DF__BienTheSa__NgayT__6EF57B66] DEFAULT (sysdatetime()),
    [NgayCapNhat] DATETIME2(7) NOT NULL CONSTRAINT [DF__BienTheSa__NgayC__6FE99F9F] DEFAULT (sysdatetime())
);

CREATE TABLE dbo.[ChiTietBanThietKe] (
    [MaChiTiet] INT IDENTITY(1, 1) NOT NULL,
    [MaBanThietKe] INT NOT NULL,
    [MaAnhTaiLen] INT NULL,
    [LoaiThanhPhan] VARCHAR(20) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
    [NoiDung] NVARCHAR(MAX) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
    [MatThietKe] VARCHAR(20) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL CONSTRAINT [DF__ChiTietBa__MatTh__123EB7A3] DEFAULT ('mat_truoc'),
    [ToaDoX] DECIMAL(10, 2) NOT NULL CONSTRAINT [DF__ChiTietBa__ToaDo__14270015] DEFAULT ((0)),
    [ToaDoY] DECIMAL(10, 2) NOT NULL CONSTRAINT [DF__ChiTietBa__ToaDo__151B244E] DEFAULT ((0)),
    [ChieuRong] DECIMAL(10, 2) NULL,
    [ChieuCao] DECIMAL(10, 2) NULL,
    [GocXoay] DECIMAL(8, 2) NOT NULL CONSTRAINT [DF__ChiTietBa__GocXo__160F4887] DEFAULT ((0)),
    [MauSac] VARCHAR(20) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
    [PhongChu] NVARCHAR(100) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
    [CoChu] DECIMAL(8, 2) NULL,
    [ThuTuLop] INT NOT NULL CONSTRAINT [DF__ChiTietBa__ThuTu__17036CC0] DEFAULT ((0)),
    [NgayTao] DATETIME2(7) NOT NULL CONSTRAINT [DF__ChiTietBa__NgayT__17F790F9] DEFAULT (sysdatetime()),
    [MaVungThietKe] INT NULL
);

CREATE TABLE dbo.[ChiTietDonHang] (
    [MaChiTietDonHang] INT IDENTITY(1, 1) NOT NULL,
    [MaDonHang] INT NOT NULL,
    [MaBienThe] INT NOT NULL,
    [MaBanThietKe] INT NULL,
    [SoLuong] INT NOT NULL,
    [DonGia] DECIMAL(18, 2) NOT NULL,
    [ThanhTien] DECIMAL(18, 2) NOT NULL,
    [NgayTao] DATETIME2(7) NOT NULL CONSTRAINT [DF__ChiTietDo__NgayT__4D5F7D71] DEFAULT (sysdatetime())
);

CREATE TABLE dbo.[ChiTietGioHang] (
    [MaChiTietGioHang] INT IDENTITY(1, 1) NOT NULL,
    [MaGioHang] INT NOT NULL,
    [MaBienThe] INT NOT NULL,
    [MaBanThietKe] INT NULL,
    [SoLuong] INT NOT NULL CONSTRAINT [DF__ChiTietGi__SoLuo__22751F6C] DEFAULT ((1)),
    [DonGia] DECIMAL(18, 2) NOT NULL,
    [NgayTao] DATETIME2(7) NOT NULL CONSTRAINT [DF__ChiTietGi__NgayT__25518C17] DEFAULT (sysdatetime())
);

CREATE TABLE dbo.[DiaChi] (
    [MaDiaChi] INT IDENTITY(1, 1) NOT NULL,
    [MaNguoiDung] INT NOT NULL,
    [TenNguoiNhan] NVARCHAR(150) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
    [SoDienThoai] VARCHAR(20) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
    [DiaChiChiTiet] NVARCHAR(255) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
    [PhuongXa] NVARCHAR(100) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
    [QuanHuyen] NVARCHAR(100) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
    [TinhThanh] NVARCHAR(100) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
    [LaDiaChiMacDinh] BIT NOT NULL CONSTRAINT [DF__DiaChi__LaDiaChi__5165187F] DEFAULT ((0)),
    [NgayTao] DATETIME2(7) NOT NULL CONSTRAINT [DF__DiaChi__NgayTao__52593CB8] DEFAULT (sysdatetime())
);

CREATE TABLE dbo.[DonHang] (
    [LyDoYeuCauHuy] NVARCHAR(500) NULL,
    [MaDonHang] INT IDENTITY(1, 1) NOT NULL,
    [MaNguoiDung] INT NOT NULL,
    [MaGiamGia] INT NULL,
    [MaDon] VARCHAR(50) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
    [TenNguoiNhan] NVARCHAR(150) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
    [SoDienThoaiNhan] VARCHAR(20) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
    [DiaChiGiaoHang] NVARCHAR(500) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
    [TienHang] DECIMAL(18, 2) NOT NULL CONSTRAINT [DF__DonHang__TienHan__3B40CD36] DEFAULT ((0)),
    [PhiVanChuyen] DECIMAL(18, 2) NOT NULL CONSTRAINT [DF__DonHang__PhiVanC__3D2915A8] DEFAULT ((0)),
    [TienGiam] DECIMAL(18, 2) NOT NULL CONSTRAINT [DF__DonHang__TienGia__3F115E1A] DEFAULT ((0)),
    [TongThanhToan] DECIMAL(18, 2) NOT NULL CONSTRAINT [DF__DonHang__TongTha__40F9A68C] DEFAULT ((0)),
    [TrangThai] VARCHAR(30) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL CONSTRAINT [DF__DonHang__TrangTh__42E1EEFE] DEFAULT ('cho_xac_nhan'),
    [GhiChu] NVARCHAR(1000) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
    [NgayDat] DATETIME2(7) NOT NULL CONSTRAINT [DF__DonHang__NgayDat__44CA3770] DEFAULT (sysdatetime()),
    [NgayCapNhat] DATETIME2(7) NOT NULL CONSTRAINT [DF__DonHang__NgayCap__45BE5BA9] DEFAULT (sysdatetime())
);

CREATE TABLE dbo.[GioHang] (
    [MaGioHang] INT IDENTITY(1, 1) NOT NULL,
    [MaNguoiDung] INT NOT NULL,
    [TrangThai] BIT NOT NULL CONSTRAINT [DF__GioHang__TrangTh__1CBC4616] DEFAULT ((1)),
    [NgayTao] DATETIME2(7) NOT NULL CONSTRAINT [DF__GioHang__NgayTao__1DB06A4F] DEFAULT (sysdatetime()),
    [NgayCapNhat] DATETIME2(7) NOT NULL CONSTRAINT [DF__GioHang__NgayCap__1EA48E88] DEFAULT (sysdatetime())
);

CREATE TABLE dbo.[HinhAnhSanPham] (
    [MaHinhAnh] INT IDENTITY(1, 1) NOT NULL,
    [MaSanPham] INT NOT NULL,
    [MaBienThe] INT NULL,
    [DuongDanAnh] NVARCHAR(500) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
    [LoaiAnh] VARCHAR(20) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL CONSTRAINT [DF__HinhAnhSa__LoaiA__75A278F5] DEFAULT ('mat_truoc'),
    [LaAnhChinh] BIT NOT NULL CONSTRAINT [DF__HinhAnhSa__LaAnh__778AC167] DEFAULT ((0)),
    [NgayTao] DATETIME2(7) NOT NULL CONSTRAINT [DF__HinhAnhSa__NgayT__787EE5A0] DEFAULT (sysdatetime())
);

CREATE TABLE dbo.[KichThuoc] (
    [MaKichThuoc] INT IDENTITY(1, 1) NOT NULL,
    [TenKichThuoc] VARCHAR(20) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
    [ChieuRongCm] DECIMAL(6, 2) NULL,
    [ChieuDaiCm] DECIMAL(6, 2) NULL,
    [CanNangGoiY] NVARCHAR(100) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
    [TrangThai] BIT NOT NULL CONSTRAINT [DF__KichThuoc__Trang__66603565] DEFAULT ((1))
);

CREATE TABLE dbo.[LichSuTrangThaiDonHang] (
    [MaLichSu] INT IDENTITY(1, 1) NOT NULL,
    [MaDonHang] INT NOT NULL,
    [TrangThaiCu] VARCHAR(30) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
    [TrangThaiMoi] VARCHAR(30) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
    [GhiChu] NVARCHAR(500) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
    [NguoiThayDoi] INT NULL,
    [ThoiGianThayDoi] DATETIME2(7) NOT NULL CONSTRAINT [DF__LichSuTra__ThoiG__634EBE90] DEFAULT (sysdatetime())
);

CREATE TABLE dbo.[LoaiAo] (
    [MaLoaiAo] INT IDENTITY(1, 1) NOT NULL,
    [TenLoaiAo] NVARCHAR(100) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
    [MoTa] NVARCHAR(1000) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
    [HinhAnh] NVARCHAR(500) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
    [TrangThai] BIT NOT NULL CONSTRAINT [DF__LoaiAo__TrangTha__571DF1D5] DEFAULT ((1)),
    [NgayTao] DATETIME2(7) NOT NULL CONSTRAINT [DF__LoaiAo__NgayTao__5812160E] DEFAULT (sysdatetime())
);

CREATE TABLE dbo.[MaGiamGia] (
    [MaGiamGia] INT IDENTITY(1, 1) NOT NULL,
    [Code] VARCHAR(50) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
    [TenMaGiamGia] NVARCHAR(200) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
    [LoaiGiamGia] VARCHAR(20) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
    [GiaTriGiam] DECIMAL(18, 2) NOT NULL,
    [GiaTriDonToiThieu] DECIMAL(18, 2) NOT NULL CONSTRAINT [DF__MaGiamGia__GiaTr__2DE6D218] DEFAULT ((0)),
    [GiamToiDa] DECIMAL(18, 2) NULL,
    [NgayBatDau] DATETIME2(7) NOT NULL,
    [NgayKetThuc] DATETIME2(7) NOT NULL,
    [GioiHanSuDung] INT NULL,
    [SoLanDaDung] INT NOT NULL CONSTRAINT [DF__MaGiamGia__SoLan__31B762FC] DEFAULT ((0)),
    [TrangThai] BIT NOT NULL CONSTRAINT [DF__MaGiamGia__Trang__339FAB6E] DEFAULT ((1)),
    [NgayTao] DATETIME2(7) NOT NULL CONSTRAINT [DF__MaGiamGia__NgayT__3493CFA7] DEFAULT (sysdatetime()),
    [NgayCapNhat] DATETIME2(7) NOT NULL CONSTRAINT [DF__MaGiamGia__NgayC__3587F3E0] DEFAULT (sysdatetime())
);

CREATE TABLE dbo.[MauSac] (
    [MaMau] INT IDENTITY(1, 1) NOT NULL,
    [TenMau] NVARCHAR(100) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
    [MaHex] VARCHAR(20) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
    [TrangThai] BIT NOT NULL CONSTRAINT [DF__MauSac__TrangTha__628FA481] DEFAULT ((1))
);

CREATE TABLE dbo.[NguoiDung] (
    [MaNguoiDung] INT IDENTITY(1, 1) NOT NULL,
    [HoTen] NVARCHAR(150) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
    [Email] VARCHAR(255) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
    [MatKhau] VARCHAR(255) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
    [SoDienThoai] VARCHAR(20) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
    [VaiTro] VARCHAR(20) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL CONSTRAINT [DF__NguoiDung__VaiTr__4AB81AF0] DEFAULT ('khach_hang'),
    [TrangThai] BIT NOT NULL CONSTRAINT [DF__NguoiDung__Trang__4CA06362] DEFAULT ((1)),
    [NgayTao] DATETIME2(7) NOT NULL CONSTRAINT [DF__NguoiDung__NgayT__4D94879B] DEFAULT (sysdatetime()),
    [NgayCapNhat] DATETIME2(7) NOT NULL CONSTRAINT [DF__NguoiDung__NgayC__4E88ABD4] DEFAULT (sysdatetime())
);

CREATE TABLE dbo.[SanPham] (
    [MaSanPham] INT IDENTITY(1, 1) NOT NULL,
    [MaLoaiAo] INT NOT NULL,
    [TenSanPham] NVARCHAR(200) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
    [MoTa] NVARCHAR(MAX) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
    [ChatLieu] NVARCHAR(150) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
    [GiaCoBan] DECIMAL(18, 2) NOT NULL,
    [TrangThai] BIT NOT NULL CONSTRAINT [DF__SanPham__TrangTh__5BE2A6F2] DEFAULT ((1)),
    [NgayTao] DATETIME2(7) NOT NULL CONSTRAINT [DF__SanPham__NgayTao__5CD6CB2B] DEFAULT (sysdatetime()),
    [NgayCapNhat] DATETIME2(7) NOT NULL CONSTRAINT [DF__SanPham__NgayCap__5DCAEF64] DEFAULT (sysdatetime())
);

CREATE TABLE dbo.[ThanhToan] (
    [MaThanhToan] INT IDENTITY(1, 1) NOT NULL,
    [MaDonHang] INT NOT NULL,
    [PhuongThuc] VARCHAR(30) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
    [SoTien] DECIMAL(18, 2) NOT NULL,
    [TrangThai] VARCHAR(20) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL CONSTRAINT [DF__ThanhToan__Trang__55009F39] DEFAULT ('cho_thanh_toan'),
    [MaGiaoDich] VARCHAR(255) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
    [ThoiGianThanhToan] DATETIME2(7) NULL,
    [NgayTao] DATETIME2(7) NOT NULL CONSTRAINT [DF__ThanhToan__NgayT__56E8E7AB] DEFAULT (sysdatetime())
);

CREATE TABLE dbo.[VanChuyen] (
    [MaVanChuyen] INT IDENTITY(1, 1) NOT NULL,
    [MaDonHang] INT NOT NULL,
    [DonViVanChuyen] NVARCHAR(150) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
    [MaVanDon] VARCHAR(100) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
    [TrangThai] VARCHAR(30) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL CONSTRAINT [DF__VanChuyen__Trang__5AB9788F] DEFAULT ('cho_lay_hang'),
    [PhiVanChuyen] DECIMAL(18, 2) NOT NULL CONSTRAINT [DF__VanChuyen__PhiVa__5CA1C101] DEFAULT ((0)),
    [NgayDuKienGiao] DATE NULL,
    [NgayGuiHang] DATETIME2(7) NULL,
    [NgayGiaoThanhCong] DATETIME2(7) NULL,
    [NgayTao] DATETIME2(7) NOT NULL CONSTRAINT [DF__VanChuyen__NgayT__5E8A0973] DEFAULT (sysdatetime()),
    [NgayCapNhat] DATETIME2(7) NOT NULL CONSTRAINT [DF__VanChuyen__NgayC__5F7E2DAC] DEFAULT (sysdatetime())
);

CREATE TABLE dbo.[VungThietKe] (
    [MaVungThietKe] INT IDENTITY(1, 1) NOT NULL,
    [MaSanPham] INT NOT NULL,
    [ViTri] VARCHAR(30) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
    [ToaDoX] DECIMAL(10, 2) NOT NULL CONSTRAINT [DF__VungThiet__ToaDo__7E37BEF6] DEFAULT ((0)),
    [ToaDoY] DECIMAL(10, 2) NOT NULL CONSTRAINT [DF__VungThiet__ToaDo__7F2BE32F] DEFAULT ((0)),
    [ChieuRong] DECIMAL(10, 2) NOT NULL,
    [ChieuCao] DECIMAL(10, 2) NOT NULL,
    [AnhPhu] NVARCHAR(500) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
    [NgayTao] DATETIME2(7) NOT NULL CONSTRAINT [DF__VungThiet__NgayT__02084FDA] DEFAULT (sysdatetime()),
    [GiaIn] DECIMAL(18, 2) NULL
);

ALTER TABLE dbo.[AnhTaiLen] ADD CONSTRAINT [PK__AnhTaiLe__A5C7C235F45889B1] PRIMARY KEY CLUSTERED ([MaAnhTaiLen] ASC);

CREATE NONCLUSTERED INDEX [IX_AnhTaiLen_MaNguoiDung] ON dbo.[AnhTaiLen] ([MaNguoiDung] ASC);

ALTER TABLE dbo.[AnhTaiLen] WITH CHECK ADD CONSTRAINT [CK_AnhTaiLen_KichThuoc] CHECK ([KichThuocTep] IS NULL OR [KichThuocTep]>=(0));

ALTER TABLE dbo.[BanThietKe] ADD CONSTRAINT [PK__BanThiet__5133B397891A2BD8] PRIMARY KEY CLUSTERED ([MaBanThietKe] ASC);

CREATE NONCLUSTERED INDEX [IX_BanThietKe_MaNguoiDung] ON dbo.[BanThietKe] ([MaNguoiDung] ASC);

CREATE NONCLUSTERED INDEX [IX_BanThietKe_MaSanPham] ON dbo.[BanThietKe] ([MaSanPham] ASC);

ALTER TABLE dbo.[BienTheSanPham] ADD CONSTRAINT [PK__BienTheS__3987CEF5CF2B6AF7] PRIMARY KEY CLUSTERED ([MaBienThe] ASC);

ALTER TABLE dbo.[BienTheSanPham] ADD CONSTRAINT [UQ_BienTheSanPham] UNIQUE NONCLUSTERED ([MaSanPham] ASC, [MaMau] ASC, [MaKichThuoc] ASC);

ALTER TABLE dbo.[BienTheSanPham] ADD CONSTRAINT [UQ__BienTheS__318FCC49E2CA700E] UNIQUE NONCLUSTERED ([MaSKU] ASC);

CREATE NONCLUSTERED INDEX [IX_BienTheSanPham_MaSanPham] ON dbo.[BienTheSanPham] ([MaSanPham] ASC);

CREATE NONCLUSTERED INDEX [IX_BienTheSanPham_MaMau] ON dbo.[BienTheSanPham] ([MaMau] ASC);

CREATE NONCLUSTERED INDEX [IX_BienTheSanPham_MaKichThuoc] ON dbo.[BienTheSanPham] ([MaKichThuoc] ASC);

ALTER TABLE dbo.[BienTheSanPham] WITH CHECK ADD CONSTRAINT [CK_BienTheSanPham_GiaBan] CHECK ([GiaBan]>=(0));

ALTER TABLE dbo.[BienTheSanPham] WITH CHECK ADD CONSTRAINT [CK_BienTheSanPham_SoLuongTon] CHECK ([SoLuongTon]>=(0));

ALTER TABLE dbo.[ChiTietBanThietKe] ADD CONSTRAINT [PK__ChiTietB__CDF0A11465F0C1CC] PRIMARY KEY CLUSTERED ([MaChiTiet] ASC);

CREATE NONCLUSTERED INDEX [IX_ChiTietBanThietKe_MaBanThietKe] ON dbo.[ChiTietBanThietKe] ([MaBanThietKe] ASC);

ALTER TABLE dbo.[ChiTietBanThietKe] WITH CHECK ADD CONSTRAINT [CK_ChiTietBanThietKe_Loai] CHECK ([LoaiThanhPhan]='bieu_tuong' OR [LoaiThanhPhan]='hinh_anh' OR [LoaiThanhPhan]='chu');

ALTER TABLE dbo.[ChiTietBanThietKe] WITH CHECK ADD CONSTRAINT [CK_ChiTietBanThietKe_Mat] CHECK ([MatThietKe]='mat_sau' OR [MatThietKe]='mat_truoc');

ALTER TABLE dbo.[ChiTietDonHang] ADD CONSTRAINT [PK__ChiTietD__4B0B45DD13FD8B20] PRIMARY KEY CLUSTERED ([MaChiTietDonHang] ASC);

CREATE NONCLUSTERED INDEX [IX_ChiTietDonHang_MaDonHang] ON dbo.[ChiTietDonHang] ([MaDonHang] ASC);

ALTER TABLE dbo.[ChiTietDonHang] WITH CHECK ADD CONSTRAINT [CK_ChiTietDonHang_SoLuong] CHECK ([SoLuong]>(0));

ALTER TABLE dbo.[ChiTietDonHang] WITH CHECK ADD CONSTRAINT [CK_ChiTietDonHang_DonGia] CHECK ([DonGia]>=(0));

ALTER TABLE dbo.[ChiTietDonHang] WITH CHECK ADD CONSTRAINT [CK_ChiTietDonHang_ThanhTien] CHECK ([ThanhTien]>=(0));

ALTER TABLE dbo.[ChiTietGioHang] ADD CONSTRAINT [PK__ChiTietG__BBF4749864E7E9D9] PRIMARY KEY CLUSTERED ([MaChiTietGioHang] ASC);

CREATE NONCLUSTERED INDEX [IX_ChiTietGioHang_MaGioHang] ON dbo.[ChiTietGioHang] ([MaGioHang] ASC);

ALTER TABLE dbo.[ChiTietGioHang] WITH CHECK ADD CONSTRAINT [CK_ChiTietGioHang_SoLuong] CHECK ([SoLuong]>(0));

ALTER TABLE dbo.[ChiTietGioHang] WITH CHECK ADD CONSTRAINT [CK_ChiTietGioHang_DonGia] CHECK ([DonGia]>=(0));

ALTER TABLE dbo.[DiaChi] ADD CONSTRAINT [PK__DiaChi__EB61213E11428DE2] PRIMARY KEY CLUSTERED ([MaDiaChi] ASC);

CREATE NONCLUSTERED INDEX [IX_DiaChi_MaNguoiDung] ON dbo.[DiaChi] ([MaNguoiDung] ASC);

ALTER TABLE dbo.[DonHang] ADD CONSTRAINT [PK__DonHang__129584ADDF642032] PRIMARY KEY CLUSTERED ([MaDonHang] ASC);

ALTER TABLE dbo.[DonHang] ADD CONSTRAINT [UQ__DonHang__3D89F569EE7A1D76] UNIQUE NONCLUSTERED ([MaDon] ASC);

CREATE NONCLUSTERED INDEX [IX_DonHang_MaNguoiDung] ON dbo.[DonHang] ([MaNguoiDung] ASC);

CREATE NONCLUSTERED INDEX [IX_DonHang_MaGiamGia] ON dbo.[DonHang] ([MaGiamGia] ASC);

CREATE NONCLUSTERED INDEX [IX_DonHang_TrangThai] ON dbo.[DonHang] ([TrangThai] ASC);

ALTER TABLE dbo.[DonHang] WITH CHECK ADD CONSTRAINT [CK_DonHang_TienHang] CHECK ([TienHang]>=(0));

ALTER TABLE dbo.[DonHang] WITH CHECK ADD CONSTRAINT [CK_DonHang_PhiVC] CHECK ([PhiVanChuyen]>=(0));

ALTER TABLE dbo.[DonHang] WITH CHECK ADD CONSTRAINT [CK_DonHang_TienGiam] CHECK ([TienGiam]>=(0));

ALTER TABLE dbo.[DonHang] WITH CHECK ADD CONSTRAINT [CK_DonHang_TongTien] CHECK ([TongThanhToan]>=(0));

ALTER TABLE dbo.[DonHang] WITH CHECK ADD CONSTRAINT [CK_DonHang_TrangThai] CHECK ([TrangThai]='da_huy' OR [TrangThai]='da_giao' OR [TrangThai]='dang_giao' OR [TrangThai]='dang_in' OR [TrangThai]='dang_xu_ly' OR [TrangThai]='da_xac_nhan' OR [TrangThai]='cho_xac_nhan');

ALTER TABLE dbo.[GioHang] ADD CONSTRAINT [PK__GioHang__F5001DA3AF015902] PRIMARY KEY CLUSTERED ([MaGioHang] ASC);

CREATE NONCLUSTERED INDEX [IX_GioHang_MaNguoiDung] ON dbo.[GioHang] ([MaNguoiDung] ASC);

ALTER TABLE dbo.[HinhAnhSanPham] ADD CONSTRAINT [PK__HinhAnhS__A9C37A9B387DAFE1] PRIMARY KEY CLUSTERED ([MaHinhAnh] ASC);

CREATE NONCLUSTERED INDEX [IX_HinhAnhSanPham_MaSanPham] ON dbo.[HinhAnhSanPham] ([MaSanPham] ASC);

ALTER TABLE dbo.[HinhAnhSanPham] WITH CHECK ADD CONSTRAINT [CK_HinhAnhSanPham_LoaiAnh] CHECK ([LoaiAnh]='khac' OR [LoaiAnh]='chi_tiet' OR [LoaiAnh]='ben_hong' OR [LoaiAnh]='mat_sau' OR [LoaiAnh]='mat_truoc');

ALTER TABLE dbo.[KichThuoc] ADD CONSTRAINT [PK__KichThuo__22BFD66476DEE876] PRIMARY KEY CLUSTERED ([MaKichThuoc] ASC);

ALTER TABLE dbo.[KichThuoc] ADD CONSTRAINT [UQ__KichThuo__9D0743DAAE6528AA] UNIQUE NONCLUSTERED ([TenKichThuoc] ASC);

ALTER TABLE dbo.[LichSuTrangThaiDonHang] ADD CONSTRAINT [PK__LichSuTr__C443222AF1B4BEE6] PRIMARY KEY CLUSTERED ([MaLichSu] ASC);

CREATE NONCLUSTERED INDEX [IX_LichSu_MaDonHang] ON dbo.[LichSuTrangThaiDonHang] ([MaDonHang] ASC);

ALTER TABLE dbo.[LichSuTrangThaiDonHang] WITH CHECK ADD CONSTRAINT [CK_LichSu_TrangThaiCu] CHECK ([TrangThaiCu] IS NULL OR ([TrangThaiCu]='da_huy' OR [TrangThaiCu]='da_giao' OR [TrangThaiCu]='dang_giao' OR [TrangThaiCu]='dang_in' OR [TrangThaiCu]='dang_xu_ly' OR [TrangThaiCu]='da_xac_nhan' OR [TrangThaiCu]='cho_xac_nhan'));

ALTER TABLE dbo.[LichSuTrangThaiDonHang] WITH CHECK ADD CONSTRAINT [CK_LichSu_TrangThaiMoi] CHECK ([TrangThaiMoi]='da_huy' OR [TrangThaiMoi]='da_giao' OR [TrangThaiMoi]='dang_giao' OR [TrangThaiMoi]='dang_in' OR [TrangThaiMoi]='dang_xu_ly' OR [TrangThaiMoi]='da_xac_nhan' OR [TrangThaiMoi]='cho_xac_nhan');

ALTER TABLE dbo.[LoaiAo] ADD CONSTRAINT [PK__LoaiAo__1227D1AC1B3A4FA2] PRIMARY KEY CLUSTERED ([MaLoaiAo] ASC);

ALTER TABLE dbo.[LoaiAo] ADD CONSTRAINT [UQ__LoaiAo__F4356AD0CFBA85E8] UNIQUE NONCLUSTERED ([TenLoaiAo] ASC);

ALTER TABLE dbo.[MaGiamGia] ADD CONSTRAINT [PK__MaGiamGi__EF9458E4C9CFA7F1] PRIMARY KEY CLUSTERED ([MaGiamGia] ASC);

ALTER TABLE dbo.[MaGiamGia] ADD CONSTRAINT [UQ__MaGiamGi__A25C5AA70E267D81] UNIQUE NONCLUSTERED ([Code] ASC);

ALTER TABLE dbo.[MaGiamGia] WITH CHECK ADD CONSTRAINT [CK_MaGiamGia_Loai] CHECK ([LoaiGiamGia]='so_tien' OR [LoaiGiamGia]='phan_tram');

ALTER TABLE dbo.[MaGiamGia] WITH CHECK ADD CONSTRAINT [CK_MaGiamGia_GiaTri] CHECK ([GiaTriGiam]>(0));

ALTER TABLE dbo.[MaGiamGia] WITH CHECK ADD CONSTRAINT [CK_MaGiamGia_DonToiThieu] CHECK ([GiaTriDonToiThieu]>=(0));

ALTER TABLE dbo.[MaGiamGia] WITH CHECK ADD CONSTRAINT [CK_MaGiamGia_GiamToiDa] CHECK ([GiamToiDa] IS NULL OR [GiamToiDa]>=(0));

ALTER TABLE dbo.[MaGiamGia] WITH CHECK ADD CONSTRAINT [CK_MaGiamGia_GioiHan] CHECK ([GioiHanSuDung] IS NULL OR [GioiHanSuDung]>(0));

ALTER TABLE dbo.[MaGiamGia] WITH CHECK ADD CONSTRAINT [CK_MaGiamGia_DaDung] CHECK ([SoLanDaDung]>=(0));

ALTER TABLE dbo.[MaGiamGia] WITH CHECK ADD CONSTRAINT [CK_MaGiamGia_Ngay] CHECK ([NgayKetThuc]>[NgayBatDau]);

ALTER TABLE dbo.[MaGiamGia] WITH CHECK ADD CONSTRAINT [CK_MaGiamGia_PhanTram] CHECK ([LoaiGiamGia]<>'phan_tram' OR [GiaTriGiam]>(0) AND [GiaTriGiam]<=(100));

ALTER TABLE dbo.[MauSac] ADD CONSTRAINT [PK__MauSac__3A5BBB7D6459BDCB] PRIMARY KEY CLUSTERED ([MaMau] ASC);

ALTER TABLE dbo.[MauSac] ADD CONSTRAINT [UQ__MauSac__332F6A9142D5CED3] UNIQUE NONCLUSTERED ([TenMau] ASC);

ALTER TABLE dbo.[NguoiDung] ADD CONSTRAINT [PK__NguoiDun__C539D762D3831C2F] PRIMARY KEY CLUSTERED ([MaNguoiDung] ASC);

ALTER TABLE dbo.[NguoiDung] ADD CONSTRAINT [UQ__NguoiDun__A9D10534C4AE3D87] UNIQUE NONCLUSTERED ([Email] ASC);

ALTER TABLE dbo.[NguoiDung] WITH CHECK ADD CONSTRAINT [CK_NguoiDung_VaiTro] CHECK ([VaiTro]='quan_tri' OR [VaiTro]='nhan_vien' OR [VaiTro]='khach_hang');

ALTER TABLE dbo.[SanPham] ADD CONSTRAINT [PK__SanPham__FAC7442D468A24BB] PRIMARY KEY CLUSTERED ([MaSanPham] ASC);

CREATE NONCLUSTERED INDEX [IX_SanPham_MaLoaiAo] ON dbo.[SanPham] ([MaLoaiAo] ASC);

ALTER TABLE dbo.[SanPham] WITH CHECK ADD CONSTRAINT [CK_SanPham_GiaCoBan] CHECK ([GiaCoBan]>=(0));

ALTER TABLE dbo.[ThanhToan] ADD CONSTRAINT [PK__ThanhToa__D4B25844EB9B7EB9] PRIMARY KEY CLUSTERED ([MaThanhToan] ASC);

CREATE NONCLUSTERED INDEX [IX_ThanhToan_MaDonHang] ON dbo.[ThanhToan] ([MaDonHang] ASC);

ALTER TABLE dbo.[ThanhToan] WITH CHECK ADD CONSTRAINT [CK_ThanhToan_PhuongThuc] CHECK ([PhuongThuc]='momo' OR [PhuongThuc]='vnpay' OR [PhuongThuc]='chuyen_khoan' OR [PhuongThuc]='cod');

ALTER TABLE dbo.[ThanhToan] WITH CHECK ADD CONSTRAINT [CK_ThanhToan_SoTien] CHECK ([SoTien]>=(0));

ALTER TABLE dbo.[ThanhToan] WITH CHECK ADD CONSTRAINT [CK_ThanhToan_TrangThai] CHECK ([TrangThai]='hoan_tien' OR [TrangThai]='that_bai' OR [TrangThai]='da_thanh_toan' OR [TrangThai]='cho_thanh_toan');

ALTER TABLE dbo.[VanChuyen] ADD CONSTRAINT [PK__VanChuye__4B22972DE8AB2CAB] PRIMARY KEY CLUSTERED ([MaVanChuyen] ASC);

CREATE NONCLUSTERED INDEX [IX_VanChuyen_MaDonHang] ON dbo.[VanChuyen] ([MaDonHang] ASC);

ALTER TABLE dbo.[VanChuyen] WITH CHECK ADD CONSTRAINT [CK_VanChuyen_TrangThai] CHECK ([TrangThai]='hoan_hang' OR [TrangThai]='that_bai' OR [TrangThai]='da_giao' OR [TrangThai]='dang_giao' OR [TrangThai]='san_sang' OR [TrangThai]='cho_lay_hang');

ALTER TABLE dbo.[VanChuyen] WITH CHECK ADD CONSTRAINT [CK_VanChuyen_Phi] CHECK ([PhiVanChuyen]>=(0));

ALTER TABLE dbo.[VungThietKe] ADD CONSTRAINT [PK__VungThie__C1D9AF3D2724BB97] PRIMARY KEY CLUSTERED ([MaVungThietKe] ASC);

CREATE NONCLUSTERED INDEX [IX_VungThietKe_MaSanPham] ON dbo.[VungThietKe] ([MaSanPham] ASC);

ALTER TABLE dbo.[VungThietKe] WITH CHECK ADD CONSTRAINT [CK_VungThietKe_ChieuRong] CHECK ([ChieuRong]>(0));

ALTER TABLE dbo.[VungThietKe] WITH CHECK ADD CONSTRAINT [CK_VungThietKe_ChieuCao] CHECK ([ChieuCao]>(0));

ALTER TABLE dbo.[VungThietKe] WITH CHECK ADD CONSTRAINT [CK_VungThietKe_ViTri] CHECK ([ViTri]='tay_phai' OR [ViTri]='tay_trai' OR [ViTri]='nguc_phai' OR [ViTri]='nguc_trai' OR [ViTri]='mat_sau' OR [ViTri]='mat_truoc');

ALTER TABLE dbo.[AnhTaiLen] WITH CHECK ADD CONSTRAINT [FK_AnhTaiLen_NguoiDung] FOREIGN KEY ([MaNguoiDung]) REFERENCES dbo.[NguoiDung] ([MaNguoiDung]) ON DELETE CASCADE ON UPDATE NO ACTION;

ALTER TABLE dbo.[BanThietKe] WITH CHECK ADD CONSTRAINT [FK_BanThietKe_NguoiDung] FOREIGN KEY ([MaNguoiDung]) REFERENCES dbo.[NguoiDung] ([MaNguoiDung]) ON DELETE NO ACTION ON UPDATE NO ACTION;

ALTER TABLE dbo.[BanThietKe] WITH CHECK ADD CONSTRAINT [FK_BanThietKe_SanPham] FOREIGN KEY ([MaSanPham]) REFERENCES dbo.[SanPham] ([MaSanPham]) ON DELETE NO ACTION ON UPDATE NO ACTION;

ALTER TABLE dbo.[BienTheSanPham] WITH CHECK ADD CONSTRAINT [FK_BienTheSanPham_SanPham] FOREIGN KEY ([MaSanPham]) REFERENCES dbo.[SanPham] ([MaSanPham]) ON DELETE NO ACTION ON UPDATE NO ACTION;

ALTER TABLE dbo.[BienTheSanPham] WITH CHECK ADD CONSTRAINT [FK_BienTheSanPham_MauSac] FOREIGN KEY ([MaMau]) REFERENCES dbo.[MauSac] ([MaMau]) ON DELETE NO ACTION ON UPDATE NO ACTION;

ALTER TABLE dbo.[BienTheSanPham] WITH CHECK ADD CONSTRAINT [FK_BienTheSanPham_KichThuoc] FOREIGN KEY ([MaKichThuoc]) REFERENCES dbo.[KichThuoc] ([MaKichThuoc]) ON DELETE NO ACTION ON UPDATE NO ACTION;

ALTER TABLE dbo.[ChiTietBanThietKe] WITH CHECK ADD CONSTRAINT [FK_ChiTietBanThietKe_BanThietKe] FOREIGN KEY ([MaBanThietKe]) REFERENCES dbo.[BanThietKe] ([MaBanThietKe]) ON DELETE CASCADE ON UPDATE NO ACTION;

ALTER TABLE dbo.[ChiTietBanThietKe] WITH CHECK ADD CONSTRAINT [FK_ChiTietBanThietKe_AnhTaiLen] FOREIGN KEY ([MaAnhTaiLen]) REFERENCES dbo.[AnhTaiLen] ([MaAnhTaiLen]) ON DELETE NO ACTION ON UPDATE NO ACTION;

ALTER TABLE dbo.[ChiTietDonHang] WITH CHECK ADD CONSTRAINT [FK_ChiTietDonHang_DonHang] FOREIGN KEY ([MaDonHang]) REFERENCES dbo.[DonHang] ([MaDonHang]) ON DELETE CASCADE ON UPDATE NO ACTION;

ALTER TABLE dbo.[ChiTietDonHang] WITH CHECK ADD CONSTRAINT [FK_ChiTietDonHang_BienThe] FOREIGN KEY ([MaBienThe]) REFERENCES dbo.[BienTheSanPham] ([MaBienThe]) ON DELETE NO ACTION ON UPDATE NO ACTION;

ALTER TABLE dbo.[ChiTietDonHang] WITH CHECK ADD CONSTRAINT [FK_ChiTietDonHang_BanThietKe] FOREIGN KEY ([MaBanThietKe]) REFERENCES dbo.[BanThietKe] ([MaBanThietKe]) ON DELETE NO ACTION ON UPDATE NO ACTION;

ALTER TABLE dbo.[ChiTietGioHang] WITH CHECK ADD CONSTRAINT [FK_ChiTietGioHang_GioHang] FOREIGN KEY ([MaGioHang]) REFERENCES dbo.[GioHang] ([MaGioHang]) ON DELETE CASCADE ON UPDATE NO ACTION;

ALTER TABLE dbo.[ChiTietGioHang] WITH CHECK ADD CONSTRAINT [FK_ChiTietGioHang_BienThe] FOREIGN KEY ([MaBienThe]) REFERENCES dbo.[BienTheSanPham] ([MaBienThe]) ON DELETE NO ACTION ON UPDATE NO ACTION;

ALTER TABLE dbo.[ChiTietGioHang] WITH CHECK ADD CONSTRAINT [FK_ChiTietGioHang_BanThietKe] FOREIGN KEY ([MaBanThietKe]) REFERENCES dbo.[BanThietKe] ([MaBanThietKe]) ON DELETE NO ACTION ON UPDATE NO ACTION;

ALTER TABLE dbo.[DiaChi] WITH CHECK ADD CONSTRAINT [FK_DiaChi_NguoiDung] FOREIGN KEY ([MaNguoiDung]) REFERENCES dbo.[NguoiDung] ([MaNguoiDung]) ON DELETE CASCADE ON UPDATE NO ACTION;

ALTER TABLE dbo.[DonHang] WITH CHECK ADD CONSTRAINT [FK_DonHang_NguoiDung] FOREIGN KEY ([MaNguoiDung]) REFERENCES dbo.[NguoiDung] ([MaNguoiDung]) ON DELETE NO ACTION ON UPDATE NO ACTION;

ALTER TABLE dbo.[DonHang] WITH CHECK ADD CONSTRAINT [FK_DonHang_MaGiamGia] FOREIGN KEY ([MaGiamGia]) REFERENCES dbo.[MaGiamGia] ([MaGiamGia]) ON DELETE NO ACTION ON UPDATE NO ACTION;

ALTER TABLE dbo.[GioHang] WITH CHECK ADD CONSTRAINT [FK_GioHang_NguoiDung] FOREIGN KEY ([MaNguoiDung]) REFERENCES dbo.[NguoiDung] ([MaNguoiDung]) ON DELETE NO ACTION ON UPDATE NO ACTION;

ALTER TABLE dbo.[HinhAnhSanPham] WITH CHECK ADD CONSTRAINT [FK_HinhAnhSanPham_SanPham] FOREIGN KEY ([MaSanPham]) REFERENCES dbo.[SanPham] ([MaSanPham]) ON DELETE CASCADE ON UPDATE NO ACTION;

ALTER TABLE dbo.[HinhAnhSanPham] WITH CHECK ADD CONSTRAINT [FK_HinhAnhSanPham_BienThe] FOREIGN KEY ([MaBienThe]) REFERENCES dbo.[BienTheSanPham] ([MaBienThe]) ON DELETE NO ACTION ON UPDATE NO ACTION;

ALTER TABLE dbo.[LichSuTrangThaiDonHang] WITH CHECK ADD CONSTRAINT [FK_LichSu_DonHang] FOREIGN KEY ([MaDonHang]) REFERENCES dbo.[DonHang] ([MaDonHang]) ON DELETE CASCADE ON UPDATE NO ACTION;

ALTER TABLE dbo.[LichSuTrangThaiDonHang] WITH CHECK ADD CONSTRAINT [FK_LichSu_NguoiDung] FOREIGN KEY ([NguoiThayDoi]) REFERENCES dbo.[NguoiDung] ([MaNguoiDung]) ON DELETE NO ACTION ON UPDATE NO ACTION;

ALTER TABLE dbo.[SanPham] WITH CHECK ADD CONSTRAINT [FK_SanPham_LoaiAo] FOREIGN KEY ([MaLoaiAo]) REFERENCES dbo.[LoaiAo] ([MaLoaiAo]) ON DELETE NO ACTION ON UPDATE NO ACTION;

ALTER TABLE dbo.[ThanhToan] WITH CHECK ADD CONSTRAINT [FK_ThanhToan_DonHang] FOREIGN KEY ([MaDonHang]) REFERENCES dbo.[DonHang] ([MaDonHang]) ON DELETE CASCADE ON UPDATE NO ACTION;

ALTER TABLE dbo.[VanChuyen] WITH CHECK ADD CONSTRAINT [FK_VanChuyen_DonHang] FOREIGN KEY ([MaDonHang]) REFERENCES dbo.[DonHang] ([MaDonHang]) ON DELETE CASCADE ON UPDATE NO ACTION;

ALTER TABLE dbo.[VungThietKe] WITH CHECK ADD CONSTRAINT [FK_VungThietKe_SanPham] FOREIGN KEY ([MaSanPham]) REFERENCES dbo.[SanPham] ([MaSanPham]) ON DELETE CASCADE ON UPDATE NO ACTION;

ALTER TABLE dbo.VungThietKe WITH CHECK ADD CONSTRAINT CK_VungThietKe_GiaIn
    CHECK (GiaIn IS NULL OR GiaIn >= 0);
ALTER TABLE dbo.BanThietKe WITH CHECK ADD CONSTRAINT CK_BanThietKe_DuLieuSanXuat
    CHECK (DuLieuSanXuat IS NULL OR ISJSON(DuLieuSanXuat) = 1);
ALTER TABLE dbo.ChiTietBanThietKe WITH CHECK ADD CONSTRAINT FK_ChiTietBanThietKe_VungThietKe
    FOREIGN KEY (MaVungThietKe) REFERENCES dbo.VungThietKe(MaVungThietKe);
COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
    THROW;
END CATCH;
