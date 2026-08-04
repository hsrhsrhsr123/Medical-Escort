from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.core.db import Base, engine
from app.core.response import ok
from app.routers import (
    addresses, admin, appointments, auth, cases, me, measurements, orders, services, upload,
)

app = FastAPI(
    title="王霞制衣 API",
    description="服装定制 / 改衣修补 / 服装护理 小程序后端。统一返回 {code, msg, data}。",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# 开发便捷:启动时建表(生产建议改用迁移工具如 Alembic)
Base.metadata.create_all(bind=engine)

for r in (auth, me, measurements, addresses, services, cases, orders, appointments, upload, admin):
    app.include_router(r.router, prefix="/api")


@app.exception_handler(HTTPException)
async def http_exc_handler(request: Request, exc: HTTPException):
    return JSONResponse(
        status_code=exc.status_code,
        content={"code": exc.status_code, "msg": str(exc.detail), "data": None},
    )


@app.exception_handler(RequestValidationError)
async def validation_exc_handler(request: Request, exc: RequestValidationError):
    first = exc.errors()[0] if exc.errors() else {}
    msg = first.get("msg", "参数错误")
    loc = ".".join(str(x) for x in first.get("loc", []) if x != "body")
    return JSONResponse(
        status_code=422,
        content={"code": 422, "msg": f"{loc}: {msg}" if loc else msg, "data": None},
    )


@app.get("/")
def health():
    return ok({"service": "wangxia-tailor", "docs": "/docs"})
