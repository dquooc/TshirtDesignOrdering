"""Tách nền áo bằng mặt nạ, giữ nguyên điểm ảnh và hệ tọa độ gốc."""
import hashlib
import os
import logging
from io import BytesIO
from pathlib import Path
from threading import Lock

from fastapi import HTTPException
from PIL import Image, ImageChops

from app.services.tep_anh import DUNG_LUONG_TOI_DA

GOC_DU_AN = Path(__file__).resolve().parents[2]
THU_MUC_GOC = GOC_DU_AN / "du_lieu_noi_bo/anh_san_pham_goc"
THU_MUC_MO_HINH = GOC_DU_AN / ".cache/rembg"
KHOA_XOA_NEN = Lock()
phien_xoa_nen = None
nhat_ky = logging.getLogger(__name__)


def sao_luu_anh_goc(noi_dung: bytes, duoi: str) -> Path:
    if duoi not in (".png", ".jpg", ".jpeg", ".webp"):
        raise ValueError("Đuôi ảnh sao lưu không hợp lệ")
    THU_MUC_GOC.mkdir(parents=True, exist_ok=True)
    tep = THU_MUC_GOC / (hashlib.sha256(noi_dung).hexdigest() + duoi)
    try:
        with tep.open("xb") as dich:
            dich.write(noi_dung)
    except FileExistsError:
        if tep.read_bytes() != noi_dung:
            raise HTTPException(409, "Bản sao lưu đã tồn tại với nội dung khác; không ghi đè")
    return tep


def nen_trong_suot_hop_le(anh: Image.Image) -> bool:
    alpha = anh.getchannel("A")
    bieu_do = alpha.histogram()
    dien_tich = anh.width * anh.height
    if sum(bieu_do[:11]) < dien_tich * 0.01 or sum(bieu_do[240:]) < dien_tich * 0.01:
        return False
    so_vien = so_trong = 0
    for x in range(anh.width):
        for y in (0, anh.height - 1):
            so_vien += 1
            if alpha.getpixel((x, y)) <= 10:
                so_trong += 1
    for y in range(anh.height):
        for x in (0, anh.width - 1):
            so_vien += 1
            if alpha.getpixel((x, y)) <= 10:
                so_trong += 1
    khung_ao = alpha.point(lambda muc: 255 if muc > 10 else 0).getbbox()
    if khung_ao is None:
        return False
    rong = khung_ao[2] - khung_ao[0]
    cao = khung_ao[3] - khung_ao[1]
    # Viền trong suốt bao quanh một hình chữ nhật đặc vẫn chưa phải nền áo đã tách.
    return so_trong >= so_vien * 0.95 and sum(bieu_do[11:]) < rong * cao * 0.98


def xoa_nen_anh(noi_dung: bytes) -> bytes:
    global phien_xoa_nen
    with Image.open(BytesIO(noi_dung)) as nguon:
        anh = nguon.convert("RGBA")
    if not nen_trong_suot_hop_le(anh):
        try:
            # Chạy cục bộ; chỉ dùng mask của AI, không dùng ảnh RGB do AI tạo lại.
            os.environ["REMBG_HOME"] = str(THU_MUC_MO_HINH)
            os.environ["U2NET_HOME"] = str(THU_MUC_MO_HINH)
            from rembg import new_session, remove
            with KHOA_XOA_NEN:
                if phien_xoa_nen is None:
                    phien_xoa_nen = new_session("isnet-general-use", providers=["CPUExecutionProvider"])
                mat_na = remove(anh.convert("RGB"), session=phien_xoa_nen, only_mask=True)
        except ImportError as loi:
            raise HTTPException(503, "Chưa cài bộ xóa nền. Cài requirements.txt và khởi động lại Backend") from loi
        except Exception as loi:
            nhat_ky.exception("Bộ xử lý nền ảnh sản phẩm không chạy được")
            raise HTTPException(503, "Không xử lý được nền ảnh. Kiểm tra mô hình isnet-general-use trong .cache/rembg và kết nối tải mô hình; ảnh gốc được giữ") from loi
        if mat_na.size != anh.size:
            raise HTTPException(422, "Bộ xóa nền trả mặt nạ sai kích thước; ảnh gốc được giữ, không tự co hoặc dời áo")
        mat_na = mat_na.convert("L")
        # Bỏ nhiễu nền rất mờ, giữ mép mềm và alpha cũ của ảnh đầu vào.
        mat_na = mat_na.point(lambda muc: 0 if muc < 16 else 255 if muc > 239 else muc)
        anh.putalpha(ImageChops.multiply(anh.getchannel("A"), mat_na))
        if not nen_trong_suot_hop_le(anh):
            raise HTTPException(422, "Không nhận diện được nền áo phù hợp. Hãy dùng ảnh rõ toàn bộ áo, có khoảng trống xung quanh; ảnh gốc được giữ")
    bo_dem = BytesIO()
    anh.save(bo_dem, format="PNG")
    ket_qua = bo_dem.getvalue()
    if len(ket_qua) > DUNG_LUONG_TOI_DA:
        raise HTTPException(413, "PNG sau xóa nền vượt 5MB; ảnh gốc được giữ")
    return ket_qua
