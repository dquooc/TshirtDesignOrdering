import os
from pathlib import Path
from urllib.parse import quote_plus

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker


# Lấy đường dẫn tuyệt đối tới file .env nằm ở thư mục gốc của dự án.
ENV_FILE = Path(__file__).resolve().parents[2] / ".env"

# Đọc các biến môi trường từ file .env.
load_dotenv(ENV_FILE)


# Lấy thông tin kết nối SQL Server từ biến môi trường.
# Giá trị phía sau là giá trị mặc định nếu biến tương ứng không tồn tại.
DB_SERVER = os.getenv("DB_SERVER", r".\SQLEXPRESS")
DB_NAME = os.getenv("DB_NAME", "TshirtDesignOrdering")
DB_DRIVER = os.getenv("DB_DRIVER", "ODBC Driver 18 for SQL Server")


# Tạo chuỗi kết nối ODBC:
# - Trusted_Connection=yes: sử dụng tài khoản Windows hiện tại.
# - TrustServerCertificate=yes: chấp nhận chứng chỉ của SQL Server cục bộ.
ODBC_CONNECTION_STRING = (
    f"DRIVER={{{DB_DRIVER}}};"
    f"SERVER={DB_SERVER};"
    f"DATABASE={DB_NAME};"
    "Trusted_Connection=yes;"
    "TrustServerCertificate=yes;"
)

# Mã hóa chuỗi ODBC để truyền an toàn vào URL của SQLAlchemy.
DATABASE_URL = (
    "mssql+pyodbc:///?odbc_connect="
    f"{quote_plus(ODBC_CONNECTION_STRING)}"
)

# Engine quản lý kết nối giữa SQLAlchemy và SQL Server.
# pool_pre_ping=True kiểm tra kết nối trước khi tái sử dụng từ connection pool.
engine = create_engine(DATABASE_URL, pool_pre_ping=True)

# Nhà máy tạo phiên làm việc với cơ sở dữ liệu.
# Mỗi request API sẽ sử dụng một phiên riêng.
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
)

# Lớp cơ sở để các SQLAlchemy Model trong app/models kế thừa.
# Dòng này chỉ tạo Base trong Python, không tự tạo bảng trong SQL Server.
Base = declarative_base()


def lay_phien_csdl():
    """Cung cấp một phiên CSDL và đóng phiên sau khi xử lý request."""
    # Mở phiên làm việc mới cho request hiện tại.
    phien_csdl = SessionLocal()
    try:
        # FastAPI nhận phiên này thông qua Depends(lay_phien_csdl).
        yield phien_csdl
    finally:
        # Luôn đóng phiên, kể cả khi quá trình xử lý request xảy ra lỗi.
        phien_csdl.close()


# Giữ tên get_db để các phần code cũ vẫn có thể sử dụng nếu cần.
get_db = lay_phien_csdl
