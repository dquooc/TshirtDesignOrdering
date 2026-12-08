"""API cho ban thiet ke cua khach hang."""

from fastapi import APIRouter, Depends, HTTPException, Response, status
from pydantic import ValidationError
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.phan_quyen import yeu_cau_vai_tro
from app.db.database import lay_phien_csdl
from app.models import AnhTaiLen, BanThietKe, ChiTietBanThietKe, NguoiDung, SanPham, VungThietKe
from app.schemas.thiet_ke import (
    CapNhatBanThietKe,
    SaoChepBanThietKe,
    CapNhatChiTietBanThietKe,
    ChiTietDayDuBanThietKe,
    TaoBanThietKe,
    TaoChiTietBanThietKe,
    ThongTinBanThietKe,
    ThongTinChiTietBanThietKe,
)

from app.services import thiet_ke as dich_vu_thiet_ke
from app.services.vung_in import kiem_tra_phan_giao


router = APIRouter(prefix="/thiet-ke", tags=["thiet-ke"])


@router.post(
    "/{ma_ban_thiet_ke}/sao-chep", response_model=ChiTietDayDuBanThietKe,
    status_code=status.HTTP_201_CREATED,
)
def sao_chep_ban_thiet_ke(
    ma_ban_thiet_ke: int,
    du_lieu: SaoChepBanThietKe,
    khach_hang: NguoiDung = Depends(yeu_cau_vai_tro("khach_hang")),
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ChiTietDayDuBanThietKe:
    """Sao chép cả bản đã đặt hàng thành bản mới có thể chỉnh sửa."""
    return dich_vu_thiet_ke.sao_chep_ban_thiet_ke(
        ma_ban_thiet_ke, du_lieu, khach_hang, phien_csdl
    )


def _kiem_tra_vung_cua_san_pham(
    phien_csdl: Session, ma_vung_thiet_ke: int, ma_san_pham: int, mat_thiet_ke: str,
) -> VungThietKe:
    """Giữ tham chiếu vùng hợp lệ đến khi lưu thành phần."""
    vung = phien_csdl.scalar(
        select(VungThietKe).where(
            VungThietKe.ma_vung_thiet_ke == ma_vung_thiet_ke,
            VungThietKe.ma_san_pham == ma_san_pham,
        ).with_hint(VungThietKe.__table__, "WITH (HOLDLOCK)", dialect_name="mssql")
    )
    if vung is None:
        raise HTTPException(status_code=422, detail="Vùng in không tồn tại hoặc không thuộc sản phẩm")
    if not dich_vu_thiet_ke.dung_goc_nhin(mat_thiet_ke, vung.vi_tri):
        raise HTTPException(status_code=422, detail="Vùng in không thuộc góc nhìn của thành phần")
    return vung


@router.get("/cua-toi", response_model=list[ThongTinBanThietKe])
def lay_danh_sach_ban_thiet_ke_cua_toi(
    khach_hang: NguoiDung = Depends(yeu_cau_vai_tro("khach_hang")),
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> list[BanThietKe]:
    """Lay cac ban thiet ke thuoc khach hang dang dang nhap."""
    cau_lenh = (
        select(BanThietKe)
        .where(BanThietKe.ma_nguoi_dung == khach_hang.ma_nguoi_dung)
        .order_by(BanThietKe.ngay_cap_nhat.desc(), BanThietKe.ma_ban_thiet_ke.desc())
    )
    try:
        return list(phien_csdl.scalars(cau_lenh).all())
    except SQLAlchemyError as loi:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể lấy danh sách bản thiết kế",
        ) from loi


@router.get("/{ma_ban_thiet_ke}", response_model=ChiTietDayDuBanThietKe)
def lay_chi_tiet_ban_thiet_ke(
    ma_ban_thiet_ke: int,
    khach_hang: NguoiDung = Depends(yeu_cau_vai_tro("khach_hang")),
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ChiTietDayDuBanThietKe:
    """Lay ban thiet ke va cac thanh phan cua khach hang dang dang nhap."""
    try:
        ban_thiet_ke = phien_csdl.scalar(
            select(BanThietKe).where(
                BanThietKe.ma_ban_thiet_ke == ma_ban_thiet_ke,
                BanThietKe.ma_nguoi_dung == khach_hang.ma_nguoi_dung,
            )
        )
        if ban_thiet_ke is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Không tìm thấy bản thiết kế",
            )

        cau_lenh = (
            select(ChiTietBanThietKe)
            .where(ChiTietBanThietKe.ma_ban_thiet_ke == ban_thiet_ke.ma_ban_thiet_ke)
            .order_by(ChiTietBanThietKe.thu_tu_lop.asc(), ChiTietBanThietKe.ma_chi_tiet.asc())
        )
        cac_chi_tiet = phien_csdl.scalars(cau_lenh).all()
        return ChiTietDayDuBanThietKe(
            ban_thiet_ke=ThongTinBanThietKe.model_validate(ban_thiet_ke),
            chi_tiet=[
                ThongTinChiTietBanThietKe.model_validate(chi_tiet)
                for chi_tiet in cac_chi_tiet
            ],
        )
    except SQLAlchemyError as loi:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể lấy chi tiết bản thiết kế",
        ) from loi


@router.post(
    "",
    response_model=ThongTinBanThietKe,
    status_code=status.HTTP_201_CREATED,
)
def tao_ban_thiet_ke(
    du_lieu: TaoBanThietKe,
    khach_hang: NguoiDung = Depends(yeu_cau_vai_tro("khach_hang")),
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinBanThietKe:
    """Tao ban thiet ke cua khach hang cho san pham dang hoat dong."""
    # Giu khoa doc san pham den khi luu xong ban thiet ke.
    cau_lenh_san_pham = (
        select(SanPham.ma_san_pham)
        .where(SanPham.ma_san_pham == du_lieu.ma_san_pham, SanPham.trang_thai == 1)
        .with_hint(SanPham.__table__, "WITH (HOLDLOCK)", dialect_name="mssql")
    )
    try:
        if phien_csdl.scalar(cau_lenh_san_pham) is None:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Sản phẩm không tồn tại hoặc đang ẩn",
            )

        ban_thiet_ke = BanThietKe(
            ma_nguoi_dung=khach_hang.ma_nguoi_dung,
            **du_lieu.model_dump(exclude_unset=True),
        )
        phien_csdl.add(ban_thiet_ke)
        phien_csdl.flush()
        phien_csdl.refresh(ban_thiet_ke)
        thong_tin = ThongTinBanThietKe.model_validate(ban_thiet_ke)
        phien_csdl.commit()
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể lưu bản thiết kế",
        ) from loi

    return thong_tin


@router.delete(
    "/{ma_ban_thiet_ke}", status_code=status.HTTP_204_NO_CONTENT, response_class=Response,
)
def xoa_ban_thiet_ke(
    ma_ban_thiet_ke: int,
    khach_hang: NguoiDung = Depends(yeu_cau_vai_tro("khach_hang")),
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> Response:
    """Xóa bản chưa sử dụng của chính khách hàng đang đăng nhập."""
    dich_vu_thiet_ke.xoa_ban_thiet_ke(ma_ban_thiet_ke, khach_hang, phien_csdl)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.patch("/{ma_ban_thiet_ke}", response_model=ThongTinBanThietKe)
def cap_nhat_ban_thiet_ke(
    ma_ban_thiet_ke: int,
    du_lieu: CapNhatBanThietKe,
    khach_hang: NguoiDung = Depends(yeu_cau_vai_tro("khach_hang")),
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinBanThietKe:
    """Cap nhat thong tin ban thiet ke thuoc khach hang hien tai."""
    try:
        dich_vu_thiet_ke.khoa_khach_hang(phien_csdl, khach_hang.ma_nguoi_dung)
        ban_thiet_ke = phien_csdl.scalar(
            select(BanThietKe).where(
                BanThietKe.ma_ban_thiet_ke == ma_ban_thiet_ke,
                BanThietKe.ma_nguoi_dung == khach_hang.ma_nguoi_dung,
            ).with_hint(BanThietKe.__table__, "WITH (UPDLOCK, HOLDLOCK)", dialect_name="mssql")
        )
        if ban_thiet_ke is None:
            raise HTTPException(status_code=404, detail="Không tìm thấy bản thiết kế")

        dich_vu_thiet_ke.kiem_tra_duoc_sua(phien_csdl, ban_thiet_ke)

        du_lieu_cap_nhat = du_lieu.model_dump(exclude_unset=True)
        if not du_lieu_cap_nhat:
            raise HTTPException(status_code=422, detail="Cần gửi ít nhất một trường cập nhật")

        # Hai truong du lieu mat ao la chuoi, chua dong bo voi ChiTietBanThietKe.
        for ten_truong, gia_tri in du_lieu_cap_nhat.items():
            setattr(ban_thiet_ke, ten_truong, gia_tri)
        ban_thiet_ke.ngay_cap_nhat = func.sysdatetime()
        phien_csdl.commit()
        phien_csdl.refresh(ban_thiet_ke)
        return ThongTinBanThietKe.model_validate(ban_thiet_ke)
    except HTTPException:
        phien_csdl.rollback()
        raise
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể cập nhật bản thiết kế",
        ) from loi


@router.delete(
    "/chi-tiet/{ma_chi_tiet}",
    status_code=status.HTTP_204_NO_CONTENT,
    response_class=Response,
)
def xoa_chi_tiet_ban_thiet_ke(
    ma_chi_tiet: int,
    khach_hang: NguoiDung = Depends(yeu_cau_vai_tro("khach_hang")),
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> Response:
    """Xoa mot thanh phan thuoc ban thiet ke cua khach hang hien tai."""
    try:
        dich_vu_thiet_ke.khoa_khach_hang(phien_csdl, khach_hang.ma_nguoi_dung)
        ket_qua = phien_csdl.execute(
            select(ChiTietBanThietKe, BanThietKe)
            .join(BanThietKe, ChiTietBanThietKe.ma_ban_thiet_ke == BanThietKe.ma_ban_thiet_ke)
            .where(
                ChiTietBanThietKe.ma_chi_tiet == ma_chi_tiet,
                BanThietKe.ma_nguoi_dung == khach_hang.ma_nguoi_dung,
            )
            .with_hint(BanThietKe.__table__, "WITH (UPDLOCK, HOLDLOCK)", dialect_name="mssql")
        ).first()
        if ket_qua is None:
            raise HTTPException(status_code=404, detail="Không tìm thấy thành phần thiết kế")
        chi_tiet, ban_thiet_ke = ket_qua
        dich_vu_thiet_ke.kiem_tra_duoc_sua(phien_csdl, ban_thiet_ke)

        phien_csdl.delete(chi_tiet)
        ban_thiet_ke.ngay_cap_nhat = func.sysdatetime()
        phien_csdl.commit()
    except HTTPException:
        phien_csdl.rollback()
        raise
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        if isinstance(loi, IntegrityError) and "(547)" in str(loi.orig):
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Không thể xóa thành phần thiết kế do ràng buộc dữ liệu",
            ) from loi
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể xóa thành phần thiết kế",
        ) from loi

    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.patch("/chi-tiet/{ma_chi_tiet}", response_model=ThongTinChiTietBanThietKe)
def cap_nhat_chi_tiet_ban_thiet_ke(
    ma_chi_tiet: int,
    du_lieu: CapNhatChiTietBanThietKe,
    khach_hang: NguoiDung = Depends(yeu_cau_vai_tro("khach_hang")),
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinChiTietBanThietKe:
    """Cap nhat thanh phan thuoc ban thiet ke cua khach hang hien tai."""
    try:
        dich_vu_thiet_ke.khoa_khach_hang(phien_csdl, khach_hang.ma_nguoi_dung)
        ket_qua = phien_csdl.execute(
            select(ChiTietBanThietKe, BanThietKe)
            .join(BanThietKe, ChiTietBanThietKe.ma_ban_thiet_ke == BanThietKe.ma_ban_thiet_ke)
            .where(
                ChiTietBanThietKe.ma_chi_tiet == ma_chi_tiet,
                BanThietKe.ma_nguoi_dung == khach_hang.ma_nguoi_dung,
            )
            .with_hint(BanThietKe.__table__, "WITH (UPDLOCK, HOLDLOCK)", dialect_name="mssql")
        ).first()
        if ket_qua is None:
            raise HTTPException(status_code=404, detail="Không tìm thấy thành phần thiết kế")
        chi_tiet, ban_thiet_ke = ket_qua
        dich_vu_thiet_ke.kiem_tra_duoc_sua(phien_csdl, ban_thiet_ke)

        du_lieu_cap_nhat = du_lieu.model_dump(exclude_unset=True)
        if not du_lieu_cap_nhat:
            raise HTTPException(status_code=422, detail="Cần gửi ít nhất một trường cập nhật")

        # Kiem tra du lieu cu ket hop du lieu moi truoc khi sua doi ORM.
        du_lieu_sau_cap_nhat = {
            ten_truong: getattr(chi_tiet, ten_truong)
            for ten_truong in TaoChiTietBanThietKe.model_fields
        }
        du_lieu_sau_cap_nhat.update(du_lieu_cap_nhat)
        try:
            thanh_phan = TaoChiTietBanThietKe.model_validate(du_lieu_sau_cap_nhat)
        except ValidationError as loi:
            raise HTTPException(
                status_code=422, detail="Dữ liệu thành phần sau cập nhật không hợp lệ"
            ) from loi

        vung = _kiem_tra_vung_cua_san_pham(
            phien_csdl, thanh_phan.ma_vung_thiet_ke, ban_thiet_ke.ma_san_pham, thanh_phan.mat_thiet_ke
        )

        if thanh_phan.loai_thanh_phan in ("chu", "bieu_tuong"):
            if thanh_phan.noi_dung is None or not thanh_phan.noi_dung.strip():
                raise HTTPException(
                    status_code=422, detail="Nội dung chữ hoặc biểu tượng không được rỗng"
                )
        if thanh_phan.loai_thanh_phan == "hinh_anh" and thanh_phan.ma_anh_tai_len is None:
            raise HTTPException(status_code=422, detail="Thành phần hình ảnh phải có mã ảnh tải lên")

        if thanh_phan.ma_anh_tai_len is not None:
            ma_anh_hop_le = phien_csdl.scalar(
                select(AnhTaiLen.ma_anh_tai_len).where(
                    AnhTaiLen.ma_anh_tai_len == thanh_phan.ma_anh_tai_len,
                    AnhTaiLen.ma_nguoi_dung == khach_hang.ma_nguoi_dung,
                )
            )
            if ma_anh_hop_le is None:
                raise HTTPException(
                    status_code=422, detail="Ảnh không tồn tại hoặc không thuộc tài khoản của bạn"
                )

        for kich_thuoc in (thanh_phan.chieu_rong, thanh_phan.chieu_cao):
            if kich_thuoc is not None and kich_thuoc <= 0:
                raise HTTPException(status_code=422, detail="Chiều rộng và chiều cao phải lớn hơn 0")

        kiem_tra_phan_giao(ban_thiet_ke, thanh_phan, vung)
        for ten_truong, gia_tri in du_lieu_cap_nhat.items():
            setattr(chi_tiet, ten_truong, gia_tri)
        ban_thiet_ke.ngay_cap_nhat = func.sysdatetime()
        phien_csdl.commit()
        phien_csdl.refresh(chi_tiet)
        return ThongTinChiTietBanThietKe.model_validate(chi_tiet)
    except HTTPException:
        phien_csdl.rollback()
        raise
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể cập nhật thành phần thiết kế",
        ) from loi


@router.post(
    "/{ma_ban_thiet_ke}/chi-tiet",
    response_model=ThongTinChiTietBanThietKe,
    status_code=status.HTTP_201_CREATED,
)
def tao_chi_tiet_ban_thiet_ke(
    ma_ban_thiet_ke: int,
    du_lieu: TaoChiTietBanThietKe,
    khach_hang: NguoiDung = Depends(yeu_cau_vai_tro("khach_hang")),
    phien_csdl: Session = Depends(lay_phien_csdl),
) -> ThongTinChiTietBanThietKe:
    """Them thanh phan vao ban thiet ke thuoc khach hang dang dang nhap."""
    try:
        dich_vu_thiet_ke.khoa_khach_hang(phien_csdl, khach_hang.ma_nguoi_dung)
        ban_thiet_ke = phien_csdl.scalar(
            select(BanThietKe).where(
                BanThietKe.ma_ban_thiet_ke == ma_ban_thiet_ke,
                BanThietKe.ma_nguoi_dung == khach_hang.ma_nguoi_dung,
            ).with_hint(BanThietKe.__table__, "WITH (UPDLOCK, HOLDLOCK)", dialect_name="mssql")
        )
        if ban_thiet_ke is None:
            raise HTTPException(status_code=404, detail="Không tìm thấy bản thiết kế")

        dich_vu_thiet_ke.kiem_tra_duoc_sua(phien_csdl, ban_thiet_ke)

        if du_lieu.loai_thanh_phan in ("chu", "bieu_tuong"):
            if du_lieu.noi_dung is None or not du_lieu.noi_dung.strip():
                raise HTTPException(
                    status_code=422, detail="Nội dung chữ hoặc biểu tượng không được rỗng"
                )
        if du_lieu.loai_thanh_phan == "hinh_anh" and du_lieu.ma_anh_tai_len is None:
            raise HTTPException(status_code=422, detail="Thành phần hình ảnh phải có mã ảnh tải lên")

        if du_lieu.ma_anh_tai_len is not None:
            ma_anh_hop_le = phien_csdl.scalar(
                select(AnhTaiLen.ma_anh_tai_len).where(
                    AnhTaiLen.ma_anh_tai_len == du_lieu.ma_anh_tai_len,
                    AnhTaiLen.ma_nguoi_dung == khach_hang.ma_nguoi_dung,
                )
            )
            if ma_anh_hop_le is None:
                raise HTTPException(
                    status_code=422, detail="Ảnh không tồn tại hoặc không thuộc tài khoản của bạn"
                )

        for kich_thuoc in (du_lieu.chieu_rong, du_lieu.chieu_cao):
            if kich_thuoc is not None and kich_thuoc <= 0:
                raise HTTPException(status_code=422, detail="Chiều rộng và chiều cao phải lớn hơn 0")

        vung = _kiem_tra_vung_cua_san_pham(
            phien_csdl, du_lieu.ma_vung_thiet_ke, ban_thiet_ke.ma_san_pham, du_lieu.mat_thiet_ke
        )
        kiem_tra_phan_giao(ban_thiet_ke, du_lieu, vung)

        chi_tiet = ChiTietBanThietKe(
            ma_ban_thiet_ke=ban_thiet_ke.ma_ban_thiet_ke,
            **du_lieu.model_dump(exclude_unset=True),
        )
        phien_csdl.add(chi_tiet)
        ban_thiet_ke.ngay_cap_nhat = func.sysdatetime()
        phien_csdl.flush()
        phien_csdl.refresh(chi_tiet)
        thong_tin = ThongTinChiTietBanThietKe.model_validate(chi_tiet)
        phien_csdl.commit()
    except HTTPException:
        phien_csdl.rollback()
        raise
    except SQLAlchemyError as loi:
        phien_csdl.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Không thể lưu thành phần thiết kế",
        ) from loi

    return thong_tin
