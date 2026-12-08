-- Chuẩn bị dữ liệu ba áo nền, KHÔNG tự chạy trên database chính.
-- Đối chiếu sau reset 06/12/2026: có bản ghi tên "123", chưa có ba tên áo nền.
-- Giữ nguyên mọi bản ghi khác; không đổi tên hoặc tự coi "123" là áo nền cổ tròn.
-- Điền giá cơ bản thực tế cho áo còn thiếu trước khi thực thi.
-- Giá bán theo màu/cỡ vẫn lấy từ GiaBan của biến thể, không lấy giá này.
-- Áo mới mặc định ngừng kinh doanh, quản trị chủ động mở theo quy trình hiện có.
-- API thêm biến thể yêu cầu áo đang kinh doanh: mở áo rồi thêm biến thể/ảnh/vùng in thực tế.
-- Chưa có biến thể thì chưa thể thêm áo vào giỏ; không sinh tồn kho hoặc vùng in giả.
SET XACT_ABORT ON;

DECLARE @GiaCoTron DECIMAL(18, 2) = NULL;
DECLARE @GiaPolo DECIMAL(18, 2) = NULL;
DECLARE @GiaOversize DECIMAL(18, 2) = NULL;

DECLARE @CacAo TABLE (
    TenSanPham NVARCHAR(200), TenLoaiAo NVARCHAR(100), GiaCoBan DECIMAL(18, 2)
);
INSERT INTO @CacAo (TenSanPham, TenLoaiAo, GiaCoBan) VALUES
    (N'Áo thun cổ tròn', N'Áo thun cổ tròn', @GiaCoTron),
    (N'Áo Polo', N'Áo polo', @GiaPolo),
    (N'Áo Oversize', N'Áo oversize', @GiaOversize);

BEGIN TRY
    BEGIN TRANSACTION;
    IF DB_NAME() <> N'TshirtDesignOrdering'
        THROW 50001, N'Sai database đích. Dừng để đối chiếu trước khi bổ sung dữ liệu.', 1;
    IF OBJECT_ID(N'dbo.SanPham', N'U') IS NULL OR OBJECT_ID(N'dbo.LoaiAo', N'U') IS NULL
        THROW 50002, N'Thiếu bảng sản phẩm hoặc loại áo.', 1;

    -- Khóa ngắn trong giao dịch để lần chạy khác không thêm trùng giữa kiểm tra và INSERT.
    DECLARE @SoDong INT;
    SELECT @SoDong = COUNT(*) FROM dbo.LoaiAo WITH (TABLOCKX, HOLDLOCK);
    SELECT @SoDong = COUNT(*) FROM dbo.SanPham WITH (TABLOCKX, HOLDLOCK);

    IF EXISTS (
        SELECT 1 FROM @CacAo a
        WHERE (SELECT COUNT(*) FROM dbo.LoaiAo l
            WHERE LTRIM(RTRIM(l.TenLoaiAo)) COLLATE Latin1_General_100_CI_AI = a.TenLoaiAo COLLATE Latin1_General_100_CI_AI) <> 1
    )
        THROW 50003, N'Loại áo đang thiếu hoặc trùng tên. Cần đối chiếu trong quản trị, không tự gán mã loại.', 1;

    IF EXISTS (
        SELECT 1 FROM @CacAo a
        WHERE (SELECT COUNT(*) FROM dbo.SanPham s
            WHERE LTRIM(RTRIM(s.TenSanPham)) COLLATE Latin1_General_100_CI_AI = a.TenSanPham COLLATE Latin1_General_100_CI_AI) > 1
    )
        THROW 50004, N'Đã có nhiều sản phẩm cùng tên áo nền. Dừng, không tạo thêm hoặc ghi đè.', 1;

    IF EXISTS (
        SELECT 1 FROM @CacAo a
        JOIN dbo.SanPham s ON LTRIM(RTRIM(s.TenSanPham)) COLLATE Latin1_General_100_CI_AI = a.TenSanPham COLLATE Latin1_General_100_CI_AI
        JOIN dbo.LoaiAo l ON LTRIM(RTRIM(l.TenLoaiAo)) COLLATE Latin1_General_100_CI_AI = a.TenLoaiAo COLLATE Latin1_General_100_CI_AI
        WHERE s.MaLoaiAo <> l.MaLoaiAo
    )
        THROW 50005, N'Sản phẩm áo nền đang thuộc sai loại áo. Không tự sửa dữ liệu đã có.', 1;

    -- Chỉ yêu cầu giá cho áo chưa tồn tại; lần chạy lại không thay giá/trạng thái áo cũ.
    IF EXISTS (
        SELECT 1 FROM @CacAo a
        WHERE NOT EXISTS (SELECT 1 FROM dbo.SanPham s
            WHERE LTRIM(RTRIM(s.TenSanPham)) COLLATE Latin1_General_100_CI_AI = a.TenSanPham COLLATE Latin1_General_100_CI_AI)
        AND (a.GiaCoBan IS NULL OR a.GiaCoBan < 0)
    )
        THROW 50006, N'Điền giá cơ bản thực tế, không âm cho áo còn thiếu ở đầu script. Chưa có dữ liệu nào được thêm.', 1;

    INSERT INTO dbo.SanPham (MaLoaiAo, TenSanPham, GiaCoBan, TrangThai)
    SELECT l.MaLoaiAo, a.TenSanPham, a.GiaCoBan, 0
    FROM @CacAo a
    JOIN dbo.LoaiAo l ON LTRIM(RTRIM(l.TenLoaiAo)) COLLATE Latin1_General_100_CI_AI = a.TenLoaiAo COLLATE Latin1_General_100_CI_AI
    WHERE NOT EXISTS (SELECT 1 FROM dbo.SanPham s
        WHERE LTRIM(RTRIM(s.TenSanPham)) COLLATE Latin1_General_100_CI_AI = a.TenSanPham COLLATE Latin1_General_100_CI_AI);

    SELECT s.MaSanPham, s.TenSanPham, s.MaLoaiAo, s.GiaCoBan, s.TrangThai
    FROM dbo.SanPham s JOIN @CacAo a
        ON LTRIM(RTRIM(s.TenSanPham)) COLLATE Latin1_General_100_CI_AI = a.TenSanPham COLLATE Latin1_General_100_CI_AI;
    COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
    THROW;
END CATCH;
