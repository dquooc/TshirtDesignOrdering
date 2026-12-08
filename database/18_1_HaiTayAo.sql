-- Task 3.5. Chỉ mở rộng hai CHECK, không cập nhật dữ liệu hoặc cấu trúc cột.
-- Cần báo cáo và được xác nhận trước khi chạy trên database chính.
SET XACT_ABORT ON;
BEGIN TRY
    BEGIN TRANSACTION;
    IF DB_NAME() <> N'TshirtDesignOrdering'
        THROW 50001, N'Sai database đích.', 1;
    IF OBJECT_ID(N'dbo.ChiTietBanThietKe', N'U') IS NULL
        OR OBJECT_ID(N'dbo.HinhAnhSanPham', N'U') IS NULL
        THROW 50002, N'Thiếu bảng thiết kế hoặc hình ảnh sản phẩm.', 1;
    IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'dbo.ChiTietBanThietKe')
        AND name=N'MatThietKe' AND TYPE_NAME(user_type_id)=N'varchar' AND max_length=20 AND is_nullable=0)
        OR NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'dbo.HinhAnhSanPham')
        AND name=N'LoaiAnh' AND TYPE_NAME(user_type_id)=N'varchar' AND max_length=20 AND is_nullable=0)
        THROW 50003, N'Kiểu cột góc nhìn khác cấu trúc dự kiến, cần đối chiếu trước.', 1;

    IF EXISTS (SELECT 1 FROM sys.check_constraints WHERE parent_object_id=OBJECT_ID(N'dbo.ChiTietBanThietKe') AND name=N'CK_ChiTietBanThietKe_Mat')
        ALTER TABLE dbo.ChiTietBanThietKe DROP CONSTRAINT CK_ChiTietBanThietKe_Mat;
    ALTER TABLE dbo.ChiTietBanThietKe WITH CHECK ADD CONSTRAINT CK_ChiTietBanThietKe_Mat
        CHECK (MatThietKe IN ('mat_truoc', 'mat_sau', 'tay_trai', 'tay_phai'));
    ALTER TABLE dbo.ChiTietBanThietKe CHECK CONSTRAINT CK_ChiTietBanThietKe_Mat;

    IF EXISTS (SELECT 1 FROM sys.check_constraints WHERE parent_object_id=OBJECT_ID(N'dbo.HinhAnhSanPham') AND name=N'CK_HinhAnhSanPham_LoaiAnh')
        ALTER TABLE dbo.HinhAnhSanPham DROP CONSTRAINT CK_HinhAnhSanPham_LoaiAnh;
    ALTER TABLE dbo.HinhAnhSanPham WITH CHECK ADD CONSTRAINT CK_HinhAnhSanPham_LoaiAnh
        CHECK (LoaiAnh IN ('mat_truoc', 'mat_sau', 'tay_trai', 'tay_phai', 'ben_hong', 'chi_tiet', 'khac'));
    ALTER TABLE dbo.HinhAnhSanPham CHECK CONSTRAINT CK_HinhAnhSanPham_LoaiAnh;
    COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    IF XACT_STATE() <> 0 ROLLBACK TRANSACTION;
    THROW;
END CATCH;
