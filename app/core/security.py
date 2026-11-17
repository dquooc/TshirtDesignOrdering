"""Hash mat khau va xu ly JWT access token."""

import os
from datetime import datetime, timedelta, timezone
from pathlib import Path

import jwt
from dotenv import load_dotenv
from pwdlib import PasswordHash
from pwdlib.exceptions import UnknownHashError


load_dotenv(Path(__file__).resolve().parents[2] / ".env")

JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY")
JWT_ALGORITHM = os.getenv("JWT_ALGORITHM", "HS256")
JWT_ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("JWT_ACCESS_TOKEN_EXPIRE_MINUTES", "60"))

if not JWT_SECRET_KEY:
    raise RuntimeError("Can cau hinh JWT_SECRET_KEY trong .env")
if JWT_ALGORITHM != "HS256":
    raise RuntimeError("JWT_ALGORITHM phai la HS256")
if JWT_ACCESS_TOKEN_EXPIRE_MINUTES <= 0:
    raise RuntimeError("JWT_ACCESS_TOKEN_EXPIRE_MINUTES phai lon hon 0")

password_hash = PasswordHash.recommended()


def bam_mat_khau(mat_khau: str) -> str:
    return password_hash.hash(mat_khau)


def kiem_tra_mat_khau(mat_khau: str, mat_khau_da_bam: str) -> bool:
    try:
        return password_hash.verify(mat_khau, mat_khau_da_bam)
    except UnknownHashError:
        return False


def tao_access_token(ma_nguoi_dung: int, vai_tro: str) -> str:
    het_han = datetime.now(timezone.utc) + timedelta(
        minutes=JWT_ACCESS_TOKEN_EXPIRE_MINUTES
    )
    du_lieu = {
        "ma_nguoi_dung": ma_nguoi_dung,
        "vai_tro": vai_tro,
        "exp": het_han,
    }
    return jwt.encode(du_lieu, JWT_SECRET_KEY, algorithm=JWT_ALGORITHM)


def giai_ma_token(token: str) -> dict:
    return jwt.decode(
        token,
        JWT_SECRET_KEY,
        algorithms=[JWT_ALGORITHM],
        options={"require": ["ma_nguoi_dung", "vai_tro", "exp"]},
    )
