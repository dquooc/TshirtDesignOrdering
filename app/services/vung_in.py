"""Kiểm tra phần giao và vùng cắt, không sửa hình học hoặc tự commit."""

import json
import math
from decimal import Decimal, InvalidOperation

from fastapi import HTTPException

from app.services.thiet_ke import dung_goc_nhin


def doc_vung_cat(ban_thiet_ke):
    cac_meta = []
    for chu in (ban_thiet_ke.du_lieu_mat_truoc, ban_thiet_ke.du_lieu_mat_sau):
        try:
            meta = json.loads(chu)
        except (TypeError, ValueError):
            meta = None
        cac_meta.append(meta if isinstance(meta, dict) else {})
    if not any(m.get("quy_tac_vung_in") == "phan_giao_v1" for m in cac_meta):
        return None
    for meta in cac_meta:
        if (meta.get("quy_tac_vung_in") != "phan_giao_v1"
                or meta.get("he_toa_do") != "pixel_anh_goc_v1"
                or meta.get("gioi_han_hien_thi") != "vung_in_v1"
                or not isinstance(meta.get("vung_cat"), dict)):
            raise HTTPException(422, "Metadata vùng cắt của bản thiết kế chưa hợp lệ")
    if cac_meta[0]["vung_cat"] != cac_meta[1]["vung_cat"]:
        raise HTTPException(422, "Hai phần metadata không cùng cấu hình vùng cắt")
    return cac_meta[0]["vung_cat"]


def cac_goc_thanh_phan(thanh_phan):
    try:
        x, y, rong, cao, goc = [float(getattr(thanh_phan, ten)) for ten in (
            "toa_do_x", "toa_do_y", "chieu_rong", "chieu_cao", "goc_xoay"
        )]
    except (TypeError, ValueError, OverflowError):
        return None
    if not all(math.isfinite(so) for so in (x, y, rong, cao, goc)) or rong <= 0 or cao <= 0:
        return None
    rad = math.radians(goc % 360)
    cos, sin = math.cos(rad), math.sin(rad)
    return [(x + a*cos - b*sin, y + a*sin + b*cos)
            for a, b in ((0, 0), (rong, 0), (rong, cao), (0, cao))]


def co_giao_vung(thanh_phan, vung):
    cac_diem = cac_goc_thanh_phan(thanh_phan)
    if cac_diem is None or not dung_goc_nhin(thanh_phan.mat_thiet_ke, vung.vi_tri):
        return False
    try:
        x, y, rong, cao = [float(getattr(vung, ten)) for ten in (
            "toa_do_x", "toa_do_y", "chieu_rong", "chieu_cao"
        )]
    except (TypeError, ValueError, OverflowError):
        return False
    if not all(math.isfinite(so) for so in (x, y, rong, cao)) or rong <= 0 or cao <= 0:
        return False
    cac_diem_vung = [(x, y), (x+rong, y), (x+rong, y+cao), (x, y+cao)]
    rad = math.radians(float(thanh_phan.goc_xoay) % 360)
    cos, sin = math.cos(rad), math.sin(rad)
    # Chiếu hai hình lên bốn trục. Chỉ chạm cạnh/điểm không có diện tích để in.
    for truc_x, truc_y in ((1, 0), (0, 1), (cos, sin), (-sin, cos)):
        chieu_anh = [a*truc_x + b*truc_y for a, b in cac_diem]
        chieu_vung = [a*truc_x + b*truc_y for a, b in cac_diem_vung]
        giao = min(max(chieu_anh), max(chieu_vung)) - max(min(chieu_anh), min(chieu_vung))
        if giao <= 0.000001:
            return False
    return True


def kiem_tra_phan_giao(ban_thiet_ke, thanh_phan, vung):
    cac_vung_cat = doc_vung_cat(ban_thiet_ke)
    # Không diễn giải lại dữ liệu sản xuất lịch sử chưa dùng quy tắc mới.
    if cac_vung_cat is None and ban_thiet_ke.du_lieu_san_xuat is not None:
        return
    if cac_vung_cat is not None:
        cat = cac_vung_cat.get(str(vung.ma_vung_thiet_ke))
        if not isinstance(cat, dict) or cat.get("vi_tri") != vung.vi_tri:
            raise HTTPException(422, "Thiếu vùng cắt đúng góc của thành phần thiết kế")
        try:
            dung_vung = all(Decimal(str(cat.get(ten))) == getattr(vung, ten) for ten in (
                "toa_do_x", "toa_do_y", "chieu_rong", "chieu_cao"
            ))
        except (InvalidOperation, TypeError, ValueError):
            dung_vung = False
        if not dung_vung:
            raise HTTPException(409, f"Vùng in #{vung.ma_vung_thiet_ke} của thiết kế #{ban_thiet_ke.ma_ban_thiet_ke} đã thay đổi hoặc vùng cắt không khớp. Tải lại và lưu thiết kế trước khi đặt áo")
    if cac_goc_thanh_phan(thanh_phan) is None:
        raise HTTPException(422, "Thành phần cần đủ tọa độ, kích thước dương và góc xoay hợp lệ để xác định phần in")
    if not co_giao_vung(thanh_phan, vung):
        raise HTTPException(422, f"Thành phần không có phần giao với vùng in #{vung.ma_vung_thiet_ke}. Hãy chỉnh lại vị trí hoặc kích thước")
    if cac_vung_cat is None:
        # API cũ vẫn dùng được cho hình nằm trọn vùng; in một phần cần metadata cắt.
        x, y = float(vung.toa_do_x), float(vung.toa_do_y)
        phai, duoi = x+float(vung.chieu_rong), y+float(vung.chieu_cao)
        if not all(x-0.001 <= a <= phai+0.001 and y-0.001 <= b <= duoi+0.001
                   for a, b in cac_goc_thanh_phan(thanh_phan)):
            raise HTTPException(422, "Cần mở và lưu thiết kế trong Studio để ghi vùng cắt trước khi in một phần")
