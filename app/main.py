from fastapi import FastAPI, Request
from fastapi.encoders import jsonable_encoder
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from app.api.admin import router as router_quan_tri
from app.api.auth import router as auth_router
from app.api.health import router as health_router
from app.api.kiem_tra_model import router as kiem_tra_model_router


app = FastAPI(title="T-shirt Design Ordering API")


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
