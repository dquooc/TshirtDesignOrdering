/*
Task 13.2 - Bo sung snapshot thiet ke cho tung dong don hang.

Chi chay thu cong trong SSMS sau khi da duyet script.
Khong chay chung voi mot transaction dang mo.
Khong UPDATE du lieu cu, khong sua PK/FK hay cac cot hien co.

Quy uoc cho backend sau nay:
- Ao thuong moi: DuLieuThietKeDatHang = NULL.
- Ao thiet ke moi: JSON doc lap, co phien ban dinh dang.
- Dong cu: giu NULL; khong suy ra NULL luon co nghia la ao thuong.
- ISJSON chi kiem tra cu phap JSON, khong kiem tra noi dung, phien ban,
  quyen so huu, tinh day du cua thanh phan hoac tai nguyen anh/font.
  Backend phai validation noi dung truoc khi ghi.
*/

USE [TshirtDesignOrdering];
GO

SET NOCOUNT ON;

-- RAISERROR khong tu rollback transaction dang mo cua nguoi chay.
IF @@TRANCOUNT <> 0
BEGIN
    RAISERROR(N'Hay ket thuc transaction dang mo truoc khi chay script.', 16, 1);
    RETURN;
END;

SET XACT_ABORT ON;

BEGIN TRY
    IF DB_NAME() <> N'TshirtDesignOrdering'
        THROW 50002, N'Script chi duoc chay trong database TshirtDesignOrdering.', 1;

    IF OBJECT_ID(N'dbo.ChiTietDonHang', N'U') IS NULL
        THROW 50003, N'Khong tim thay bang dbo.ChiTietDonHang.', 1;

    BEGIN TRANSACTION;

    -- Neu cot da co, chi chap nhan dung kieu va tinh chat da duyet.
    IF EXISTS (
        SELECT 1
        FROM sys.columns
        WHERE object_id = OBJECT_ID(N'dbo.ChiTietDonHang', N'U')
          AND name = N'DuLieuThietKeDatHang'
    )
    BEGIN
        IF NOT EXISTS (
            SELECT 1
            FROM sys.columns
            WHERE object_id = OBJECT_ID(N'dbo.ChiTietDonHang', N'U')
              AND name = N'DuLieuThietKeDatHang'
              AND system_type_id = TYPE_ID(N'nvarchar')
              AND user_type_id = TYPE_ID(N'nvarchar')
              AND max_length = -1
              AND is_nullable = 1
              AND is_computed = 0
              AND default_object_id = 0
        )
            THROW 50004, N'Cot snapshot da co nhung khac NVARCHAR(MAX) NULL khong DEFAULT. Can kiem tra thu cong.', 1;
    END
    ELSE
    BEGIN
        ALTER TABLE [dbo].[ChiTietDonHang]
            ADD [DuLieuThietKeDatHang] NVARCHAR(MAX) NULL;
    END;

    DECLARE @ma_rang_buoc INT = OBJECT_ID(
        N'dbo.CK_ChiTietDonHang_DuLieuThietKeDatHang', N'C'
    );

    IF @ma_rang_buoc IS NULL
    BEGIN
        -- Bien dich rieng sau khi ADD de nhan ra cot moi trong cung lan chay.
        -- WITH CHECK kiem tra cac dong hien co. JSON sai se gay rollback,
        -- khong tu sua du lieu va khong tao constraint bang WITH NOCHECK.
        EXEC sys.sp_executesql N'
            ALTER TABLE [dbo].[ChiTietDonHang] WITH CHECK
            ADD CONSTRAINT [CK_ChiTietDonHang_DuLieuThietKeDatHang]
            CHECK (
                [DuLieuThietKeDatHang] IS NULL
                OR ISJSON([DuLieuThietKeDatHang]) = 1
            );';
    END
    ELSE
    BEGIN
        DECLARE @dinh_nghia NVARCHAR(MAX);

        SELECT @dinh_nghia = definition
        FROM sys.check_constraints
        WHERE object_id = @ma_rang_buoc
          AND parent_object_id = OBJECT_ID(N'dbo.ChiTietDonHang', N'U')
          AND is_disabled = 0
          AND is_not_trusted = 0
          AND is_not_for_replication = 0;

        -- Chap nhan khac biet dinh dang do SQL Server them ngoac/khoang trang.
        -- Dinh nghia khac can duoc xem lai; script khong DROP hay sua no.
        SET @dinh_nghia = LOWER(@dinh_nghia);
        SET @dinh_nghia = REPLACE(REPLACE(@dinh_nghia, N'[', N''), N']', N'');
        SET @dinh_nghia = REPLACE(REPLACE(@dinh_nghia, N'(', N''), N')', N'');
        SET @dinh_nghia = REPLACE(@dinh_nghia, N' ', N'');
        SET @dinh_nghia = REPLACE(@dinh_nghia, NCHAR(9), N'');
        SET @dinh_nghia = REPLACE(@dinh_nghia, NCHAR(10), N'');
        SET @dinh_nghia = REPLACE(@dinh_nghia, NCHAR(13), N'');

        IF @dinh_nghia IS NULL
           OR @dinh_nghia <> N'dulieuthietkedathangisnullorisjsondulieuthietkedathang=1'
            THROW 50005, N'CHECK snapshot da co nhung khac dinh nghia hoac chua duoc bat/xac thuc. Can kiem tra thu cong.', 1;
    END;

    COMMIT TRANSACTION;

    PRINT N'Da bao dam cot snapshot va CHECK hop le. Khong gan snapshot cho du lieu cu.';
END TRY
BEGIN CATCH
    IF XACT_STATE() <> 0
        ROLLBACK TRANSACTION;
    THROW;
END CATCH;

/*
Kiem tra thu cong sau khi chay thanh cong (chi SELECT):

SELECT c.name, TYPE_NAME(c.user_type_id) AS KieuDuLieu,
       c.max_length, c.is_nullable, c.default_object_id
FROM sys.columns AS c
WHERE c.object_id = OBJECT_ID(N'dbo.ChiTietDonHang', N'U')
  AND c.name = N'DuLieuThietKeDatHang';
-- Mong doi: nvarchar, max_length = -1, is_nullable = 1, default_object_id = 0.

SELECT name, definition, is_disabled, is_not_trusted
FROM sys.check_constraints
WHERE parent_object_id = OBJECT_ID(N'dbo.ChiTietDonHang', N'U')
  AND name = N'CK_ChiTietDonHang_DuLieuThietKeDatHang';
-- Mong doi: is_disabled = 0, is_not_trusted = 0.

SELECT COUNT_BIG(*) AS TongSoDong,
       COUNT_BIG(DuLieuThietKeDatHang) AS SoDongCoSnapshot
FROM dbo.ChiTietDonHang;
-- Neu cot vua duoc them va chua co tac vu ghi khac, SoDongCoSnapshot = 0.
*/
