/* Bổ sung giá vùng in và tham chiếu vùng cho thành phần thiết kế.
   Giữ NULL cho dữ liệu cũ chưa được xác định. Không gán giá hoặc vùng tự động.
   Không tác động bảng đơn hàng. Có thể chạy lại sau khi đã áp dụng. */
USE [TshirtDesignOrdering];
GO
SET NOCOUNT ON;
SET XACT_ABORT ON;
IF @@TRANCOUNT <> 0
    THROW 50001, N'Hãy kết thúc transaction đang mở trước khi chạy migration.', 1;

BEGIN TRY
    BEGIN TRANSACTION;
    IF OBJECT_ID(N'dbo.VungThietKe', N'U') IS NULL
       OR OBJECT_ID(N'dbo.ChiTietBanThietKe', N'U') IS NULL
        THROW 50002, N'Thiếu bảng vùng thiết kế hoặc chi tiết bản thiết kế.', 1;

    IF COL_LENGTH(N'dbo.VungThietKe', N'GiaIn') IS NULL
        ALTER TABLE dbo.VungThietKe ADD GiaIn DECIMAL(18, 2) NULL;
    IF NOT EXISTS (
        SELECT 1 FROM sys.columns
        WHERE object_id = OBJECT_ID(N'dbo.VungThietKe') AND name = N'GiaIn'
          AND TYPE_NAME(user_type_id) = N'decimal' AND precision = 18 AND scale = 2
          AND is_nullable = 1 AND is_computed = 0 AND default_object_id = 0
    )
        THROW 50003, N'GiaIn đã có nhưng khác DECIMAL(18,2) NULL không DEFAULT.', 1;

    IF COL_LENGTH(N'dbo.ChiTietBanThietKe', N'MaVungThietKe') IS NULL
        ALTER TABLE dbo.ChiTietBanThietKe ADD MaVungThietKe INT NULL;
    IF NOT EXISTS (
        SELECT 1 FROM sys.columns
        WHERE object_id = OBJECT_ID(N'dbo.ChiTietBanThietKe') AND name = N'MaVungThietKe'
          AND TYPE_NAME(user_type_id) = N'int' AND is_nullable = 1
          AND is_computed = 0 AND default_object_id = 0
    )
        THROW 50004, N'MaVungThietKe đã có nhưng khác INT NULL không DEFAULT.', 1;

    -- Biên dịch riêng để SQL Server nhận ra cột vừa được thêm.
    IF OBJECT_ID(N'dbo.CK_VungThietKe_GiaIn', N'C') IS NULL
        EXEC sys.sp_executesql N'
            ALTER TABLE dbo.VungThietKe WITH CHECK
            ADD CONSTRAINT CK_VungThietKe_GiaIn CHECK (GiaIn IS NULL OR GiaIn >= 0);';
    DECLARE @dinh_nghia NVARCHAR(MAX);
    SELECT @dinh_nghia = definition FROM sys.check_constraints
    WHERE object_id = OBJECT_ID(N'dbo.CK_VungThietKe_GiaIn')
      AND parent_object_id = OBJECT_ID(N'dbo.VungThietKe')
      AND is_disabled = 0 AND is_not_trusted = 0;
    SET @dinh_nghia = LOWER(@dinh_nghia);
    SET @dinh_nghia = REPLACE(REPLACE(@dinh_nghia, N'[', N''), N']', N'');
    SET @dinh_nghia = REPLACE(REPLACE(@dinh_nghia, N'(', N''), N')', N'');
    SET @dinh_nghia = REPLACE(REPLACE(@dinh_nghia, N' ', N''), NCHAR(9), N'');
    SET @dinh_nghia = REPLACE(REPLACE(@dinh_nghia, NCHAR(10), N''), NCHAR(13), N'');
    IF @dinh_nghia IS NULL OR @dinh_nghia <> N'giainisnullorgiain>=0'
        THROW 50005, N'CHECK giá in khác định nghĩa hoặc chưa được xác thực.', 1;

    -- NO ACTION giữ tham chiếu lịch sử khi vùng đang được dùng.
    IF OBJECT_ID(N'dbo.FK_ChiTietBanThietKe_VungThietKe', N'F') IS NULL
        EXEC sys.sp_executesql N'
            ALTER TABLE dbo.ChiTietBanThietKe WITH CHECK
            ADD CONSTRAINT FK_ChiTietBanThietKe_VungThietKe
            FOREIGN KEY (MaVungThietKe) REFERENCES dbo.VungThietKe(MaVungThietKe);';
    IF NOT EXISTS (
        SELECT 1 FROM sys.foreign_keys AS f
        JOIN sys.foreign_key_columns AS c ON c.constraint_object_id = f.object_id
        WHERE f.object_id = OBJECT_ID(N'dbo.FK_ChiTietBanThietKe_VungThietKe')
          AND f.parent_object_id = OBJECT_ID(N'dbo.ChiTietBanThietKe')
          AND f.referenced_object_id = OBJECT_ID(N'dbo.VungThietKe')
          AND COL_NAME(c.parent_object_id, c.parent_column_id) = N'MaVungThietKe'
          AND COL_NAME(c.referenced_object_id, c.referenced_column_id) = N'MaVungThietKe'
          AND f.is_disabled = 0 AND f.is_not_trusted = 0
          AND f.delete_referential_action = 0 AND f.update_referential_action = 0
          AND (SELECT COUNT(*) FROM sys.foreign_key_columns
               WHERE constraint_object_id = f.object_id) = 1
    )
        THROW 50006, N'Khóa ngoại vùng thiết kế khác định nghĩa hoặc chưa được xác thực.', 1;

    COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    IF XACT_STATE() <> 0 ROLLBACK TRANSACTION;
    THROW;
END CATCH;
