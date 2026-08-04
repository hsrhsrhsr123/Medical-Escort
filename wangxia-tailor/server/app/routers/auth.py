import httpx
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.deps import get_db
from app.core.response import ok
from app.core.security import create_token
from app.models import User
from app.schemas import LoginIn, LoginOut, UserOut

router = APIRouter(prefix="/auth", tags=["auth"])

MOCK_OPENID = "mock-openid-001"


def get_or_create_user(db: Session, openid: str) -> User:
    user = db.scalar(select(User).where(User.openid == openid))
    if user is None:
        user = User(openid=openid, nickname="微信用户", avatar="", phone="")
        db.add(user)
        db.commit()
        db.refresh(user)
    return user


@router.post("/wx-login")
def wx_login(body: LoginIn, db: Session = Depends(get_db)):
    """微信登录:code2session 换 openid,签发 JWT。

    AUTH_MOCK=true 时任意 code 直接返回测试用户 token(本地联调用)。
    """
    if settings.auth_mock:
        openid = MOCK_OPENID
    else:
        if not settings.wx_appid or not settings.wx_secret:
            raise HTTPException(status_code=500, detail="服务端未配置 WX_APPID/WX_SECRET")
        resp = httpx.get(
            "https://api.weixin.qq.com/sns/jscode2session",
            params={
                "appid": settings.wx_appid,
                "secret": settings.wx_secret,
                "js_code": body.code,
                "grant_type": "authorization_code",
            },
            timeout=10,
        )
        data = resp.json()
        openid = data.get("openid")
        if not openid:
            raise HTTPException(status_code=401, detail=f"微信登录失败: {data.get('errmsg', '未知错误')}")

    user = get_or_create_user(db, openid)
    token = create_token(user.id)
    return ok(LoginOut(token=token, user=UserOut.model_validate(user)).model_dump())
