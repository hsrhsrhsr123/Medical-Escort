import uuid

from fastapi import APIRouter, Depends

from app.core.deps import get_current_user
from app.core.response import ok
from app.models import User
from app.schemas import PresignIn, PresignOut

router = APIRouter(prefix="/upload", tags=["upload"])


@router.post("/presign")
def presign(body: PresignIn, user: User = Depends(get_current_user)):
    """腾讯云 COS 预签名接口桩。MVP 返回 mock URL。

    正式实现要点:
    1. pip install cos-python-sdk-v5,用 COS_SECRET_ID/KEY 初始化 CosS3Client
    2. key 规范:orders/{user_id}/{uuid}.{ext},避免用户可控文件名
    3. client.get_presigned_url(Method='PUT', Bucket=COS_BUCKET, Key=key, Expired=600)
       返回给前端,前端 wx.request PUT 二进制直传(或用 wx.uploadFile + POST policy)
    4. file_url 用 CDN 域名拼接;桶设为私有读时,读也走带签名的 URL
    5. 桶需配置 CORS 允许小程序域名,mp 后台把 COS 域名加入 uploadFile 合法域名
    """
    ext = body.filename.rsplit(".", 1)[-1].lower() if "." in body.filename else "jpg"
    key = f"orders/{user.id}/{uuid.uuid4().hex}.{ext}"
    return ok(PresignOut(
        upload_url=f"https://mock-cos.example.com/upload/{key}",
        file_url=f"https://mock-cos.example.com/files/{key}",
    ).model_dump())
