/* Đề xuất bảo toàn dữ liệu sản xuất trên bảng BanThietKe hiện có.
   Chỉ áp dụng sau khi người dùng xác nhận thay đổi schema.
   Không gán dữ liệu sản xuất cho các bản thiết kế/đơn hàng cũ. */
USE [TshirtDesignOrdering];
GO
SET NOCOUNT ON;
SET XACT_ABORT ON;
IF @@TRANCOUNT <> 0
    THROW 50001, N'Hãy kết thúc transaction đang mở trước khi chạy migration.', 1;
BEGIN TRY
    BEGIN TRANSACTION;
    IF OBJECT_ID(N'dbo.BanThietKe', N'U') IS NULL
        THROW 50002, N'Không tìm thấy bảng BanThietKe.', 1;
    IF COL_LENGTH(N'dbo.BanThietKe', N'DuLieuSanXuat') IS NULL
        ALTER TABLE dbo.BanThietKe ADD DuLieuSanXuat NVARCHAR(MAX) NULL;
    IF NOT EXISTS (
        SELECT 1 FROM sys.columns
        WHERE object_id = OBJECT_ID(N'dbo.BanThietKe') AND name = N'DuLieuSanXuat'
          AND TYPE_NAME(user_type_id) = N'nvarchar' AND max_length = -1
          AND is_nullable = 1 AND is_computed = 0 AND default_object_id = 0
    )
        THROW 50003, N'DuLieuSanXuat khác NVARCHAR(MAX) NULL không DEFAULT.', 1;
    IF OBJECT_ID(N'dbo.CK_BanThietKe_DuLieuSanXuat', N'C') IS NULL
        EXEC sys.sp_executesql N'
            ALTER TABLE dbo.BanThietKe WITH CHECK
            ADD CONSTRAINT CK_BanThietKe_DuLieuSanXuat
            CHECK (DuLieuSanXuat IS NULL OR ISJSON(DuLieuSanXuat) = 1);';
    DECLARE @dinh_nghia NVARCHAR(MAX);
    SELECT @dinh_nghia = definition FROM sys.check_constraints
    WHERE object_id = OBJECT_ID(N'dbo.CK_BanThietKe_DuLieuSanXuat')
      AND parent_object_id = OBJECT_ID(N'dbo.BanThietKe')
      AND is_disabled = 0 AND is_not_trusted = 0;
    SET @dinh_nghia = LOWER(@dinh_nghia);
    SET @dinh_nghia = REPLACE(REPLACE(@dinh_nghia, N'[', N''), N']', N'');
    SET @dinh_nghia = REPLACE(REPLACE(@dinh_nghia, N'(', N''), N')', N'');
    SET @dinh_nghia = REPLACE(REPLACE(@dinh_nghia, N' ', N''), NCHAR(9), N'');
    SET @dinh_nghia = REPLACE(REPLACE(@dinh_nghia, NCHAR(10), N''), NCHAR(13), N'');
    IF @dinh_nghia IS NULL OR @dinh_nghia <> N'dulieusanxuatisnullorisjsondulieusanxuat=1'
        THROW 50004, N'CHECK dữ liệu sản xuất khác định nghĩa hoặc chưa được xác thực.', 1;
    COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    IF XACT_STATE() <> 0 ROLLBACK TRANSACTION;
    THROW;
END CATCH;
