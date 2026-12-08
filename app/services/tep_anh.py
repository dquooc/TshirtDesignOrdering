"""Kiểm tra và chuẩn hóa tệp ảnh trước khi lưu."""
from io import BytesIO
from pathlib import Path
import warnings

from fastapi import HTTPException, UploadFile
from PIL import Image, ImageOps, UnidentifiedImageError

DUNG_LUONG_TOI_DA = 5 * 1024 * 1024


def chuan_hoa_tep_anh(tep: UploadFile, cho_webp: bool = False, giu_huong_goc: bool = False) -> tuple[bytes, str, int, int]:
    noi_dung = tep.file.read(DUNG_LUONG_TOI_DA + 1)
    if len(noi_dung) > DUNG_LUONG_TOI_DA:
        raise HTTPException(413, "Ảnh tối đa 5MB")
    cac_duoi = {".jpg": "JPEG", ".jpeg": "JPEG", ".png": "PNG"}
    if cho_webp:
        cac_duoi[".webp"] = "WEBP"
    dinh_dang = cac_duoi.get(Path(tep.filename or "").suffix.lower())
    if dinh_dang is None:
        raise HTTPException(422, "Chỉ hỗ trợ JPG, JPEG, PNG" + (" và WEBP" if cho_webp else ""))
    try:
        with warnings.catch_warnings():
            warnings.simplefilter("error", Image.DecompressionBombWarning)
            with Image.open(BytesIO(noi_dung)) as anh:
                if anh.format != dinh_dang or anh.width * anh.height > 25_000_000:
                    raise ValueError("Sai định dạng hoặc quá nhiều điểm ảnh")
                if cho_webp and getattr(anh, "n_frames", 1) != 1:
                    raise ValueError("Chỉ nhận ảnh tĩnh")
                anh.verify()
            with Image.open(BytesIO(noi_dung)) as anh:
                anh.load()
                if cho_webp and not giu_huong_goc:
                    anh = ImageOps.exif_transpose(anh)
                # Chỉ lưu điểm ảnh đã giải mã; bỏ metadata và nội dung đính kèm.
                anh_sach = anh.convert("RGB" if dinh_dang == "JPEG" else "RGBA")
                anh_sach.info.clear()
                rong, cao = anh_sach.size
                bo_dem = BytesIO()
                anh_sach.save(bo_dem, format=dinh_dang)
                noi_dung = bo_dem.getvalue()
    except (UnidentifiedImageError, OSError, ValueError, SyntaxError, EOFError, Image.DecompressionBombError, Image.DecompressionBombWarning) as loi:
        raise HTTPException(422, "Nội dung ảnh không hợp lệ, ảnh động hoặc vượt 25 triệu điểm ảnh") from loi
    if len(noi_dung) > DUNG_LUONG_TOI_DA:
        raise HTTPException(413, "Ảnh sau chuẩn hóa vượt 5MB")
    return noi_dung, dinh_dang, rong, cao
