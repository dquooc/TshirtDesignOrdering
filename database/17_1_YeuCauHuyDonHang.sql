-- Đã được người dùng chấp thuận ngày 04/12/2026. Không sửa dữ liệu cũ.
SET XACT_ABORT ON;
BEGIN TRY
    BEGIN TRANSACTION;
    IF DB_NAME() <> N'TshirtDesignOrdering'
        THROW 50001, N'Sai database đích.', 1;
    IF OBJECT_ID(N'dbo.DonHang', N'U') IS NULL
        THROW 50002, N'Không tìm thấy bảng DonHang.', 1;
    IF COL_LENGTH(N'dbo.DonHang', N'LyDoYeuCauHuy') IS NULL
        ALTER TABLE dbo.DonHang ADD LyDoYeuCauHuy NVARCHAR(500) NULL;
    IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'dbo.DonHang')
        AND name=N'LyDoYeuCauHuy' AND TYPE_NAME(user_type_id)=N'nvarchar'
        AND max_length=1000 AND is_nullable=1 AND is_computed=0)
        THROW 50003, N'Cột yêu cầu hủy không đúng kiểu.', 1;
    COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    IF XACT_STATE() <> 0 ROLLBACK TRANSACTION;
    THROW;
END CATCH;
