from fastapi import FastAPI, Request
from fastapi.encoders import jsonable_encoder
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from app.api.anh_tai_len import router as router_anh_tai_len
from app.api.thong_ke import router as router_thong_ke
from app.api.admin import router as router_quan_tri
from app.api.auth import router as auth_router
from app.api.bien_the_san_pham import router as router_bien_the
from app.api.don_hang import router as router_don_hang
from app.api.gio_hang import router as router_gio_hang
from app.api.health import router as health_router
from app.api.hinh_anh_san_pham import router as router_hinh_anh
from app.api.kich_thuoc import router as router_kich_thuoc
from app.api.kiem_tra_model import router as kiem_tra_model_router
from app.api.loai_ao import router as router_loai_ao
from app.api.mau_sac import router as router_mau_sac
from app.api.san_pham import router as router_san_pham
from app.api.thiet_ke import router as router_thiet_ke
from app.api.vung_thiet_ke import router as router_vung_thiet_ke


app = FastAPI(
    title="T-shirt Design Ordering API",
    swagger_ui_parameters={"persistAuthorization": True},
)


@app.exception_handler(RequestValidationError)
async def xu_ly_loi_du_lieu(
    yeu_cau: Request, loi: RequestValidationError,
) -> JSONResponse:
    """Tra loi 422 ma khong gui lai mat khau hoac body cua request."""
    cac_loi = [
        {ten: chi_tiet[ten] for ten in ("type", "loc", "msg") if ten in chi_tiet}
        for chi_tiet in loi.errors()
    ]
    return JSONResponse(
        status_code=422,
        content={"detail": jsonable_encoder(cac_loi)},
    )


app.include_router(health_router)
app.include_router(kiem_tra_model_router)
app.include_router(auth_router)
app.include_router(router_quan_tri)
app.include_router(router_loai_ao)
app.include_router(router_mau_sac)
app.include_router(router_kich_thuoc)
app.include_router(router_san_pham)
app.include_router(router_bien_the)
app.include_router(router_hinh_anh)
app.include_router(router_vung_thiet_ke)
app.include_router(router_thiet_ke)
app.include_router(router_gio_hang)
app.include_router(router_don_hang)

app.include_router(router_anh_tai_len)

app.include_router(router_thong_ke)
