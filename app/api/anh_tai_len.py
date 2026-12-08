"""Ảnh riêng của khách hàng, dùng lại bảng AnhTaiLen."""
from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, Depends, File, HTTPException, Response, UploadFile
from sqlalchemy import or_, select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.phan_quyen import yeu_cau_vai_tro
from app.db.database import lay_phien_csdl
from app.models import AnhTaiLen, BanThietKe, ChiTietBanThietKe, NguoiDung
from app.schemas.anh_tai_len import ThongTinAnhTaiLen
from app.services.thiet_ke import khoa_khach_hang
from app.services.tep_anh import chuan_hoa_tep_anh

router = APIRouter(prefix="/anh-tai-len", tags=["anh-tai-len"])
GOC_DU_AN = Path(__file__).resolve().parents[2]
THU_MUC_ANH = GOC_DU_AN / "uploads" / "khach_hang"


def _lay_anh(phien_csdl: Session, ma_anh: int, khach_hang: NguoiDung) -> AnhTaiLen:
    anh = phien_csdl.scalar(select(AnhTaiLen).where(
        AnhTaiLen.ma_anh_tai_len == ma_anh,
        AnhTaiLen.ma_nguoi_dung == khach_hang.ma_nguoi_dung,
    ))
    if anh is None:
        raise HTTPException(404, "Không tìm thấy ảnh")
    return anh


@router.post("", response_model=ThongTinAnhTaiLen, status_code=201)
def tai_anh_len(
    tep: UploadFile = File(...),
    khach_hang: NguoiDung = Depends(yeu_cau_vai_tro("khach_hang")),
    phien_csdl: Session = Depends(lay_phien_csdl),
):
    duong_dan = None
    da_tao_tep = False
    try:
        noi_dung, dinh_dang, _, _ = chuan_hoa_tep_anh(tep)
        THU_MUC_ANH.mkdir(parents=True, exist_ok=True)
        ten_tep = uuid4().hex + (".png" if dinh_dang == "PNG" else ".jpg")
        duong_dan = THU_MUC_ANH / ten_tep
        with duong_dan.open("xb") as dich:
            da_tao_tep = True
            dich.write(noi_dung)
        anh = AnhTaiLen(ma_nguoi_dung=khach_hang.ma_nguoi_dung, ten_tep=ten_tep,
            duong_dan_tep="uploads/khach_hang/" + ten_tep,
            loai_tep="image/png" if dinh_dang == "PNG" else "image/jpeg", kich_thuoc_tep=len(noi_dung))
        phien_csdl.add(anh)
        phien_csdl.flush()
        phien_csdl.refresh(anh)
        ket_qua = ThongTinAnhTaiLen.model_validate(anh)
        phien_csdl.commit()
        return ket_qua
    except Exception as loi:
        phien_csdl.rollback()
        if da_tao_tep:
            duong_dan.unlink(missing_ok=True)
        if isinstance(loi, HTTPException):
            raise
        raise HTTPException(503, "Không thể lưu ảnh") from loi
    finally:
        tep.file.close()


@router.get("", response_model=list[ThongTinAnhTaiLen])
def lay_anh_cua_toi(
    khach_hang: NguoiDung = Depends(yeu_cau_vai_tro("khach_hang")),
    phien_csdl: Session = Depends(lay_phien_csdl),
):
    return list(phien_csdl.scalars(select(AnhTaiLen).where(
        AnhTaiLen.ma_nguoi_dung == khach_hang.ma_nguoi_dung,
    ).order_by(AnhTaiLen.ma_anh_tai_len.desc())).all())


@router.get("/{ma_anh}/tep")
def doc_tep_anh(
    ma_anh: int,
    khach_hang: NguoiDung = Depends(yeu_cau_vai_tro("khach_hang")),
    phien_csdl: Session = Depends(lay_phien_csdl),
):
    anh = _lay_anh(phien_csdl, ma_anh, khach_hang)
    duong_dan = (GOC_DU_AN / anh.duong_dan_tep).resolve()
    if not duong_dan.is_relative_to(THU_MUC_ANH.resolve()) or not duong_dan.is_file():
        raise HTTPException(404, "Không tìm thấy tệp ảnh được quản lý")
    return Response(duong_dan.read_bytes(), media_type=anh.loai_tep,
                    headers={"Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff"})


@router.delete("/{ma_anh}", status_code=204, response_class=Response)
def xoa_anh(
    ma_anh: int,
    khach_hang: NguoiDung = Depends(yeu_cau_vai_tro("khach_hang")),
    phien_csdl: Session = Depends(lay_phien_csdl),
):
    try:
        khoa_khach_hang(phien_csdl, khach_hang.ma_nguoi_dung)
        anh = _lay_anh(phien_csdl, ma_anh, khach_hang)
        dang_dung = phien_csdl.scalar(select(ChiTietBanThietKe.ma_chi_tiet).where(
            ChiTietBanThietKe.ma_anh_tai_len == ma_anh).limit(1))
        # Kiểm tra cả dữ liệu chuỗi và ảnh xem trước của các bản thiết kế cũ.
        tham_chieu = phien_csdl.scalar(select(BanThietKe.ma_ban_thiet_ke).where(or_(
            *[cot.contains(anh.ten_tep, autoescape=True) for cot in (
                BanThietKe.du_lieu_mat_truoc, BanThietKe.du_lieu_mat_sau,
                BanThietKe.anh_xem_truoc, BanThietKe.du_lieu_san_xuat)]
        )).limit(1))
        if dang_dung is not None or tham_chieu is not None:
            raise HTTPException(409, "Ảnh đang được bản thiết kế sử dụng, không thể xóa")
        phien_csdl.delete(anh)
        phien_csdl.commit()
        # Giữ tệp vật lý để không phá tham chiếu chuỗi cũ ngoài khóa ngoại.
        # Dọn tệp rời là thao tác bảo trì riêng, không thực hiện trong request.
        return Response(status_code=204)
    except HTTPException:
        phien_csdl.rollback()
        raise
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(503, "Không thể xóa ảnh") from loi
