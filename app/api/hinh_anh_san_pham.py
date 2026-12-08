"""API cho hinh anh san pham."""

from pathlib import Path
from uuid import UUID, NAMESPACE_URL, uuid4, uuid5

from fastapi import APIRouter, Depends, File, Form, HTTPException, Response, UploadFile, status
from sqlalchemy import select, update
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.phan_quyen import yeu_cau_vai_tro
from app.db.database import lay_phien_csdl
from app.models import BienTheSanPham, HinhAnhSanPham, SanPham, VungThietKe
from app.schemas.bien_the_san_pham import GIA_TRI_INT_TOI_DA
from app.schemas.hinh_anh_san_pham import (
    CapNhatHinhAnhSanPham,
    TaoHinhAnhSanPham,
    ThongTinHinhAnhSanPham,
    LoaiAnhSanPham,
)
from app.services.tep_anh import chuan_hoa_tep_anh
from app.services.xoa_nen_anh import sao_luu_anh_goc, xoa_nen_anh


router = APIRouter(prefix="/hinh-anh", tags=["hinh-anh"])
GOC_DU_AN = Path(__file__).resolve().parents[2]
THU_MUC_ANH = GOC_DU_AN / "app/static/hinh_anh/san_pham"


def _kiem_tra_bien_the_cua_san_pham(
    ma_bien_the: int, ma_san_pham: int, phien_csdl: Session
) -> None:
    cau_lenh = (
        select(BienTheSanPham.ma_bien_the)
        .where(
            BienTheSanPham.ma_bien_the == ma_bien_the,
            BienTheSanPham.ma_san_pham == ma_san_pham,
        )
        .with_hint(BienTheSanPham.__table__, "WITH (HOLDLOCK)", dialect_name="mssql")
    )
    if phien_csdl.scalar(cau_lenh) is None:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Biến thể không tồn tại hoặc không thuộc sản phẩm",
        )


def _khoa_san_pham(ma_san_pham: int, phien_csdl: Session) -> bool:
    # Cac thao tac dat anh chinh cung khoa san pham truoc khi sua anh.
    cau_lenh = (
        select(SanPham.ma_san_pham)
        .where(SanPham.ma_san_pham == ma_san_pham)
        .with_hint(SanPham.__table__, "WITH (UPDLOCK)", dialect_name="mssql")
    )
    return phien_csdl.scalar(cau_lenh) is not None


def _bo_co_anh_chinh(
    ma_san_pham: int, phien_csdl: Session, ma_anh_giu_lai: int | None = None
) -> None:
    cau_lenh = (
        update(HinhAnhSanPham)
        .where(
            HinhAnhSanPham.ma_san_pham == ma_san_pham,
            HinhAnhSanPham.la_anh_chinh == 1,
        )
        .values(la_anh_chinh=False)
        .execution_options(synchronize_session=False)
    )
    if ma_anh_giu_lai is not None:
        cau_lenh = cau_lenh.where(HinhAnhSanPham.ma_hinh_anh != ma_anh_giu_lai)
    phien_csdl.execute(cau_lenh)


def _lay_hinh_anh_de_cap_nhat(ma_hinh_anh: int, phien_csdl: Session) -> HinhAnhSanPham:
    cau_lenh = (
        select(HinhAnhSanPham)
        .where(HinhAnhSanPham.ma_hinh_anh == ma_hinh_anh)
        .with_hint(HinhAnhSanPham.__table__, "WITH (UPDLOCK)", dialect_name="mssql")
    )
    hinh_anh = None
    if -GIA_TRI_INT_TOI_DA - 1 <= ma_hinh_anh <= GIA_TRI_INT_TOI_DA:
        hinh_anh = phien_csdl.scalar(cau_lenh)
    if hinh_anh is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy hình ảnh sản phẩm"
        )
    return hinh_anh


@router.post(
    "/tai-len",
    response_model=ThongTinHinhAnhSanPham,
    status_code=201,
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def tai_anh_san_pham(
    tep: UploadFile = File(...),
    ma_san_pham: int = Form(..., gt=0, le=GIA_TRI_INT_TOI_DA),
    loai_anh: LoaiAnhSanPham = Form("mat_truoc"),
    ma_bien_the: int | None = Form(None, gt=0, le=GIA_TRI_INT_TOI_DA),
    la_anh_chinh: bool = Form(False),
    ma_luot_tai: UUID | None = Form(None),
    tu_dong_xoa_nen: bool | None = Form(None),
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinHinhAnhSanPham:
    duong_dan = None
    da_tao_tep = False
    da_goi_commit = False
    try:
        xoa_nen = tu_dong_xoa_nen if tu_dong_xoa_nen is not None else not la_anh_chinh
        noi_dung, dinh_dang, rong, cao = chuan_hoa_tep_anh(tep, cho_webp=True, giu_huong_goc=xoa_nen)
        if xoa_nen:
            # Sao lưu bản tải lên trước xử lý; không ghi đè tệp gốc hoặc ảnh đang dùng.
            tep.file.seek(0)
            sao_luu_anh_goc(tep.file.read(), Path(tep.filename).suffix.lower())
            noi_dung = xoa_nen_anh(noi_dung)
            dinh_dang = "PNG"
        if not _khoa_san_pham(ma_san_pham, phien_csdl):
            raise HTTPException(422, "Sản phẩm không tồn tại")
        if ma_bien_the is not None:
            _kiem_tra_bien_the_cua_san_pham(ma_bien_the, ma_san_pham, phien_csdl)
        # Cùng mã lượt tải có thể gửi lại khi mất phản hồi, không tạo ảnh trùng.
        ma_tep = uuid5(NAMESPACE_URL, f"tdo/san-pham/{ma_san_pham}/{ma_luot_tai}") if ma_luot_tai else uuid4()
        duoi = {"JPEG": ".jpg", "PNG": ".png", "WEBP": ".webp"}[dinh_dang]
        ten_tep = ma_tep.hex + duoi
        duong_dan_luu = "app/static/hinh_anh/san_pham/" + ten_tep
        duong_dan = THU_MUC_ANH / ten_tep
        anh_cu = phien_csdl.scalar(select(HinhAnhSanPham).where(
            HinhAnhSanPham.ma_san_pham == ma_san_pham,
            HinhAnhSanPham.duong_dan_anh == duong_dan_luu,
        ))
        if anh_cu is not None:
            if (anh_cu.loai_anh != loai_anh or anh_cu.ma_bien_the != ma_bien_the
                    or not duong_dan.is_file() or duong_dan.read_bytes() != noi_dung):
                raise HTTPException(409, "Mã lượt tải đã dùng cho nội dung khác. Hãy đối chiếu danh sách ảnh.")
            ket_qua = ThongTinHinhAnhSanPham.model_validate(anh_cu)
            phien_csdl.commit()
            return ket_qua
        # Không tự co vùng đã cấu hình khi ảnh mới có kích thước nhỏ hơn.
        cac_vung = phien_csdl.scalars(select(VungThietKe).where(
            VungThietKe.ma_san_pham == ma_san_pham,
        ).with_hint(VungThietKe.__table__, "WITH (HOLDLOCK)", dialect_name="mssql")).all()
        for vung in cac_vung:
            goc = "mat_truoc" if vung.vi_tri in ("nguc_trai", "nguc_phai") else vung.vi_tri
            if goc == loai_anh and (vung.toa_do_x < 0 or vung.toa_do_y < 0
                    or vung.chieu_rong <= 0 or vung.chieu_cao <= 0
                    or vung.toa_do_x + vung.chieu_rong > rong or vung.toa_do_y + vung.chieu_cao > cao):
                raise HTTPException(422, "Ảnh nhỏ hơn vùng in hiện tại; hãy chọn ảnh đúng hệ tọa độ.")
        THU_MUC_ANH.mkdir(parents=True, exist_ok=True)
        if duong_dan.is_file():
            # Khôi phục lượt tải bị ngắt sau khi ghi tệp nhưng chưa lưu được bản ghi.
            if duong_dan.read_bytes() != noi_dung:
                raise HTTPException(409, "Tên tệp đã tồn tại với nội dung khác; không ghi đè ảnh")
        else:
            with duong_dan.open("xb") as dich:
                da_tao_tep = True
                dich.write(noi_dung)
        if la_anh_chinh:
            _bo_co_anh_chinh(ma_san_pham, phien_csdl)
        anh = HinhAnhSanPham(ma_san_pham=ma_san_pham, ma_bien_the=ma_bien_the,
            duong_dan_anh=duong_dan_luu, loai_anh=loai_anh, la_anh_chinh=la_anh_chinh)
        phien_csdl.add(anh)
        phien_csdl.flush()
        phien_csdl.refresh(anh)
        ket_qua = ThongTinHinhAnhSanPham.model_validate(anh)
        da_goi_commit = True
        phien_csdl.commit()
        return ket_qua
    except Exception as loi:
        phien_csdl.rollback()
        # Nếu mất kết nối đúng lúc commit, giữ tệp để không làm hỏng bản ghi có thể đã lưu.
        if da_tao_tep and not da_goi_commit:
            duong_dan.unlink(missing_ok=True)
        if isinstance(loi, HTTPException):
            raise
        raise HTTPException(503, "Không thể lưu ảnh sản phẩm; hãy đối chiếu danh sách trước khi thử lại") from loi
    finally:
        tep.file.close()


@router.post(
    "",
    response_model=ThongTinHinhAnhSanPham,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def tao_hinh_anh_san_pham(
    du_lieu: TaoHinhAnhSanPham,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinHinhAnhSanPham:
    """Luu duong dan anh va cap nhat anh chinh neu duoc yeu cau."""
    try:
        if not _khoa_san_pham(du_lieu.ma_san_pham, phien_csdl):
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Sản phẩm không tồn tại",
            )

        if du_lieu.ma_bien_the is not None:
            _kiem_tra_bien_the_cua_san_pham(
                du_lieu.ma_bien_the, du_lieu.ma_san_pham, phien_csdl
            )

        if du_lieu.la_anh_chinh:
            _bo_co_anh_chinh(du_lieu.ma_san_pham, phien_csdl)

        hinh_anh = HinhAnhSanPham(
            ma_san_pham=du_lieu.ma_san_pham,
            ma_bien_the=du_lieu.ma_bien_the,
            duong_dan_anh=du_lieu.duong_dan_anh,
            loai_anh=du_lieu.loai_anh,
            la_anh_chinh=du_lieu.la_anh_chinh,
        )
        phien_csdl.add(hinh_anh)
        phien_csdl.flush()
        phien_csdl.refresh(hinh_anh)
        thong_tin = ThongTinHinhAnhSanPham.model_validate(hinh_anh)
        phien_csdl.commit()
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể lưu hình ảnh sản phẩm",
        ) from loi

    return thong_tin


@router.patch(
    "/{ma_hinh_anh}",
    response_model=ThongTinHinhAnhSanPham,
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def cap_nhat_hinh_anh_san_pham(
    ma_hinh_anh: int,
    du_lieu: CapNhatHinhAnhSanPham,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinHinhAnhSanPham:
    """Cap nhat duong dan, loai anh hoac bien the gan voi anh."""
    du_lieu_cap_nhat = du_lieu.model_dump(exclude_unset=True)
    if not du_lieu_cap_nhat:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Hãy gửi ít nhất một trường để cập nhật hình ảnh",
        )

    try:
        hinh_anh = _lay_hinh_anh_de_cap_nhat(ma_hinh_anh, phien_csdl)
        if du_lieu.ma_bien_the is not None:
            _kiem_tra_bien_the_cua_san_pham(
                du_lieu.ma_bien_the, hinh_anh.ma_san_pham, phien_csdl
            )

        for ten_truong, gia_tri in du_lieu_cap_nhat.items():
            setattr(hinh_anh, ten_truong, gia_tri)
        phien_csdl.flush()
        phien_csdl.refresh(hinh_anh)
        thong_tin = ThongTinHinhAnhSanPham.model_validate(hinh_anh)
        phien_csdl.commit()
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể cập nhật hình ảnh sản phẩm",
        ) from loi

    return thong_tin


@router.patch(
    "/{ma_hinh_anh}/anh-chinh",
    response_model=ThongTinHinhAnhSanPham,
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def dat_anh_chinh(
    ma_hinh_anh: int,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinHinhAnhSanPham:
    """Dat anh chinh cho san pham chua anh duoc chon."""
    try:
        ma_san_pham = None
        if -GIA_TRI_INT_TOI_DA - 1 <= ma_hinh_anh <= GIA_TRI_INT_TOI_DA:
            ma_san_pham = phien_csdl.scalar(
                select(HinhAnhSanPham.ma_san_pham).where(
                    HinhAnhSanPham.ma_hinh_anh == ma_hinh_anh
                )
            )
        if ma_san_pham is None or not _khoa_san_pham(ma_san_pham, phien_csdl):
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy hình ảnh sản phẩm"
            )

        cau_lenh = (
            select(HinhAnhSanPham)
            .where(
                HinhAnhSanPham.ma_hinh_anh == ma_hinh_anh,
                HinhAnhSanPham.ma_san_pham == ma_san_pham,
            )
            .with_hint(HinhAnhSanPham.__table__, "WITH (UPDLOCK)", dialect_name="mssql")
        )
        hinh_anh = phien_csdl.scalar(cau_lenh)
        if hinh_anh is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy hình ảnh sản phẩm"
            )

        _bo_co_anh_chinh(ma_san_pham, phien_csdl, ma_anh_giu_lai=ma_hinh_anh)
        hinh_anh.la_anh_chinh = True
        phien_csdl.flush()
        phien_csdl.refresh(hinh_anh)
        thong_tin = ThongTinHinhAnhSanPham.model_validate(hinh_anh)
        phien_csdl.commit()
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể đặt ảnh chính cho sản phẩm",
        ) from loi

    return thong_tin


@router.delete(
    "/{ma_hinh_anh}",
    status_code=status.HTTP_204_NO_CONTENT,
    response_class=Response,
    dependencies=[Depends(yeu_cau_vai_tro("quan_tri"))],
)
def xoa_hinh_anh_san_pham(
    ma_hinh_anh: int,
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> Response:
    """Xoa ban ghi hinh anh theo ma."""
    try:
        hinh_anh = _lay_hinh_anh_de_cap_nhat(ma_hinh_anh, phien_csdl)
        phien_csdl.delete(hinh_anh)
        phien_csdl.commit()
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể xóa hình ảnh sản phẩm",
        ) from loi

    return Response(status_code=status.HTTP_204_NO_CONTENT)
