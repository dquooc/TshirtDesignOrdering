"""Giữ nội dung ảnh và cấu hình vùng ngay trong dữ liệu sản xuất của bản thiết kế."""

import base64
import binascii
import mimetypes
import re
from pathlib import Path
from urllib.parse import unquote, unquote_to_bytes, urlsplit
from xml.etree import ElementTree

from fastapi import HTTPException
from pydantic import ValidationError
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import AnhTaiLen, BanThietKe, ChiTietBanThietKe, VungThietKe
from app.schemas.san_xuat import AnhSanXuat, DuLieuSanXuat
from app.schemas.thiet_ke import ThongTinChiTietBanThietKe
from app.schemas.vung_thiet_ke import ThongTinVungThietKe
from app.services.thiet_ke import dung_goc_nhin
from app.services.vung_in import kiem_tra_phan_giao


def giu_noi_dung_anh(duong_dan: str | None) -> str | None:
    """Nhúng nội dung ảnh để sản xuất không phụ thuộc đường dẫn có thể thay đổi."""
    if not duong_dan:
        return None
    try:
        if duong_dan.startswith("data:"):
            tieu_de, noi_dung = duong_dan.split(",", 1)
            loai_anh = tieu_de[5:].split(";", 1)[0].lower()
            du_lieu = base64.b64decode(noi_dung, validate=True) if ";base64" in tieu_de else unquote_to_bytes(noi_dung)
        else:
            dia_chi = urlsplit(duong_dan)
            if dia_chi.scheme or dia_chi.netloc or dia_chi.query or dia_chi.fragment:
                raise ValueError("Ảnh phải là dữ liệu nhúng hoặc tệp cục bộ")
            goc = Path(__file__).resolve().parents[2]
            duong_dan_cuc_bo = unquote(dia_chi.path).lstrip("/").replace("\\", "/")
            if duong_dan_cuc_bo.startswith("static/"):
                duong_dan_cuc_bo = "app/" + duong_dan_cuc_bo
            tep = (goc / duong_dan_cuc_bo).resolve()
            if not any(tep.is_relative_to((goc / thu_muc).resolve()) for thu_muc in ("uploads", "app/static")):
                raise ValueError("Tệp nằm ngoài thư mục tài nguyên")
            loai_anh = mimetypes.guess_type(tep.name)[0] or ""
            du_lieu = tep.read_bytes()
        if not loai_anh.startswith("image/") or not du_lieu:
            raise ValueError("Tài nguyên không phải ảnh")
        if loai_anh == "image/svg+xml":
            van_ban = du_lieu.decode("utf-8-sig")
            if "<!DOCTYPE" in van_ban.upper() or "<!ENTITY" in van_ban.upper():
                raise ValueError("SVG có khai báo tài nguyên ngoài")
            if re.search(r"@import\b", van_ban, re.I):
                raise ValueError("SVG tải thêm kiểu hiển thị bên ngoài")
            goc_svg = ElementTree.fromstring(van_ban)
            for nut in goc_svg.iter():
                if nut.tag.rsplit("}", 1)[-1] in ("script", "foreignObject"):
                    raise ValueError("SVG có nội dung động")
                if any(ten.lower().startswith("on") for ten in nut.attrib):
                    raise ValueError("SVG có xử lý sự kiện")
                if any(ten.rsplit("}", 1)[-1] == "href" and not gia_tri.startswith("#") for ten, gia_tri in nut.attrib.items()):
                    raise ValueError("SVG tham chiếu tài nguyên khác")
            if any(not lien_ket.strip(" \"'").startswith("#") for lien_ket in re.findall(r"url\(([^)]*)\)", van_ban, re.I)):
                raise ValueError("SVG tham chiếu tài nguyên khác")
        return f"data:{loai_anh};base64," + base64.b64encode(du_lieu).decode("ascii")
    except (OSError, ValueError, binascii.Error, ElementTree.ParseError) as loi:
        raise HTTPException(status_code=409, detail="Không thể bảo toàn ảnh sản xuất. Cần ảnh nhúng hoặc tệp cục bộ hợp lệ") from loi


def doc_du_lieu_san_xuat(ban_thiet_ke: BanThietKe) -> DuLieuSanXuat:
    """Kiểm tra định dạng trước khi dùng dữ liệu đã giữ."""
    try:
        du_lieu = DuLieuSanXuat.model_validate_json(ban_thiet_ke.du_lieu_san_xuat)
        if (du_lieu.ma_ban_thiet_ke != ban_thiet_ke.ma_ban_thiet_ke
                or du_lieu.ma_san_pham != ban_thiet_ke.ma_san_pham):
            raise ValueError("Dữ liệu sản xuất sai bản thiết kế")
        return du_lieu
    except (ValidationError, ValueError) as loi:
        raise HTTPException(status_code=409, detail="Dữ liệu sản xuất đã lưu không hợp lệ") from loi


def bao_toan_ban_thiet_ke(phien_csdl: Session, ban_thiet_ke: BanThietKe) -> None:
    """Ghi một lần, commit cùng đơn hàng. Bản đã giữ dùng lại đúng dữ liệu đó."""
    if ban_thiet_ke.du_lieu_san_xuat is not None:
        doc_du_lieu_san_xuat(ban_thiet_ke)
        return
    cac_dong = phien_csdl.execute(
        select(ChiTietBanThietKe, VungThietKe, AnhTaiLen)
        .outerjoin(VungThietKe, ChiTietBanThietKe.ma_vung_thiet_ke == VungThietKe.ma_vung_thiet_ke)
        .outerjoin(AnhTaiLen, ChiTietBanThietKe.ma_anh_tai_len == AnhTaiLen.ma_anh_tai_len)
        .where(ChiTietBanThietKe.ma_ban_thiet_ke == ban_thiet_ke.ma_ban_thiet_ke)
        .order_by(ChiTietBanThietKe.ma_chi_tiet.asc())
        .with_hint(ChiTietBanThietKe.__table__, "WITH (HOLDLOCK)", dialect_name="mssql")
        .with_hint(VungThietKe.__table__, "WITH (HOLDLOCK)", dialect_name="mssql")
        .with_hint(AnhTaiLen.__table__, "WITH (HOLDLOCK)", dialect_name="mssql")
    ).all()
    cac_vung = {}
    cac_anh = {}
    cac_chi_tiet = []
    for thanh_phan, vung, anh in cac_dong:
        if vung is None or vung.ma_san_pham != ban_thiet_ke.ma_san_pham:
            raise HTTPException(status_code=409, detail="Thiết kế có vùng in chưa hợp lệ để sản xuất")
        if not dung_goc_nhin(thanh_phan.mat_thiet_ke, vung.vi_tri):
            raise HTTPException(status_code=409, detail="Vùng in không khớp góc nhìn để sản xuất")
        kiem_tra_phan_giao(ban_thiet_ke, thanh_phan, vung)
        if vung.ma_vung_thiet_ke not in cac_vung:
            thong_tin_vung = ThongTinVungThietKe.model_validate(vung)
            thong_tin_vung.anh_phu = giu_noi_dung_anh(vung.anh_phu)
            cac_vung[vung.ma_vung_thiet_ke] = thong_tin_vung
        if thanh_phan.loai_thanh_phan == "hinh_anh" and anh is None:
            raise HTTPException(status_code=409, detail="Thiết kế thiếu ảnh sản xuất")
        if thanh_phan.ma_anh_tai_len is not None:
            if anh is None or anh.ma_nguoi_dung != ban_thiet_ke.ma_nguoi_dung:
                raise HTTPException(status_code=409, detail="Ảnh không thuộc chủ bản thiết kế")
            if anh.ma_anh_tai_len not in cac_anh:
                noi_dung = giu_noi_dung_anh(anh.duong_dan_tep)
                if noi_dung is None:
                    raise HTTPException(status_code=409, detail="Ảnh sản xuất không có nội dung")
                cac_anh[anh.ma_anh_tai_len] = AnhSanXuat(
                    ma_anh_tai_len=anh.ma_anh_tai_len, ten_tep=anh.ten_tep, noi_dung_anh=noi_dung,
                )
        cac_chi_tiet.append(ThongTinChiTietBanThietKe.model_validate(thanh_phan))
    if not cac_dong and (ban_thiet_ke.du_lieu_mat_truoc or ban_thiet_ke.du_lieu_mat_sau):
        raise HTTPException(status_code=409, detail="Thiết kế chưa có thành phần xác định vùng in")
    du_lieu = DuLieuSanXuat(
        ma_ban_thiet_ke=ban_thiet_ke.ma_ban_thiet_ke, ma_san_pham=ban_thiet_ke.ma_san_pham,
        ten_ban_thiet_ke=ban_thiet_ke.ten_ban_thiet_ke,
        du_lieu_mat_truoc=ban_thiet_ke.du_lieu_mat_truoc,
        du_lieu_mat_sau=ban_thiet_ke.du_lieu_mat_sau,
        anh_xem_truoc=giu_noi_dung_anh(ban_thiet_ke.anh_xem_truoc),
        chi_tiet=cac_chi_tiet, vung_in=list(cac_vung.values()), anh_tai_len=list(cac_anh.values()),
    )
    ban_thiet_ke.du_lieu_san_xuat = du_lieu.model_dump_json()
