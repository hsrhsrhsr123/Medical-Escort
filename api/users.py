"""
用户管理API
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
import requests
from database import get_db
from models import User
from config import settings
from loguru import logger

router = APIRouter()


class UserCreate(BaseModel):
    """用户创建模型"""
    name: str
    phone: str
    id_card: Optional[str] = None
    age: Optional[int] = None
    gender: Optional[str] = None
    address: Optional[str] = None
    emergency_contact_name: Optional[str] = None
    emergency_contact_phone: Optional[str] = None
    medical_history: Optional[str] = None
    allergies: Optional[str] = None
    chronic_diseases: Optional[str] = None


class UserUpdate(BaseModel):
    """用户更新模型"""
    name: Optional[str] = None
    phone: Optional[str] = None
    age: Optional[int] = None
    gender: Optional[str] = None
    address: Optional[str] = None
    emergency_contact_name: Optional[str] = None
    emergency_contact_phone: Optional[str] = None
    medical_history: Optional[str] = None
    allergies: Optional[str] = None
    chronic_diseases: Optional[str] = None


class UserResponse(BaseModel):
    """用户响应模型"""
    id: int
    name: str
    phone: str
    age: Optional[int]
    gender: Optional[str]

    class Config:
        from_attributes = True


class WxLoginRequest(BaseModel):
    """微信登录请求"""
    code: str                       # wx.login 返回的临时登录凭证
    mock_id: Optional[str] = None   # 开发模式下用于标识设备的稳定 ID
    name: Optional[str] = None      # 可选，首次登录时携带的昵称


def _resolve_openid(req: WxLoginRequest) -> str:
    """用 code 换取微信 openid；未配置 AppID/Secret 时使用本地模拟值"""
    if settings.wx_mock_login:
        # 开发模式：使用前端传来的稳定设备 ID，保证同一设备多次登录是同一用户
        seed = req.mock_id or req.code
        logger.warning("微信登录处于模拟模式（未配置 WX_APPID/WX_SECRET）")
        return f"mock_{seed}"

    url = "https://api.weixin.qq.com/sns/jscode2session"
    params = {
        "appid": settings.wx_appid,
        "secret": settings.wx_secret,
        "js_code": req.code,
        "grant_type": "authorization_code",
    }
    try:
        resp = requests.get(url, params=params, timeout=5)
        data = resp.json()
    except Exception as e:
        logger.error(f"调用微信登录接口失败: {e}")
        raise HTTPException(status_code=502, detail="微信登录服务暂时不可用")

    if data.get("errcode"):
        logger.error(f"微信登录失败: {data}")
        raise HTTPException(status_code=400, detail=f"微信登录失败: {data.get('errmsg')}")

    openid = data.get("openid")
    if not openid:
        raise HTTPException(status_code=400, detail="未能获取微信 openid")
    return openid


def _user_to_dict(user: User) -> dict:
    """统一的用户返回结构"""
    return {
        "id": user.id,
        "name": user.name,
        "phone": user.phone,
        "age": user.age,
        "gender": user.gender,
        "allergies": user.allergies,
        "chronic_diseases": user.chronic_diseases,
        "emergency_contact_name": user.emergency_contact_name,
        "emergency_contact_phone": user.emergency_contact_phone,
        "guardian_id": user.guardian_id,
        "relation": user.relation,
        "is_new": False,
    }


class PatientCreate(BaseModel):
    """被陪诊人（老人）创建模型"""
    name: str
    relation: Optional[str] = None  # 与家属的关系
    phone: Optional[str] = None
    age: Optional[int] = None
    gender: Optional[str] = None
    chronic_diseases: Optional[str] = None
    allergies: Optional[str] = None
    emergency_contact_name: Optional[str] = None
    emergency_contact_phone: Optional[str] = None


@router.post("/wx-login")
async def wx_login(req: WxLoginRequest, db: Session = Depends(get_db)):
    """微信小程序登录：用 code 换取 openid，并自动注册/登录用户"""
    openid = _resolve_openid(req)

    user = db.query(User).filter(User.openid == openid).first()
    is_new = False
    if not user:
        user = User(openid=openid, name=(req.name or "微信用户"))
        db.add(user)
        db.commit()
        db.refresh(user)
        is_new = True
        logger.info(f"微信新用户注册: openid={openid[:12]}... id={user.id}")
    else:
        logger.info(f"微信用户登录: id={user.id}")

    result = _user_to_dict(user)
    result["is_new"] = is_new
    return result


@router.get("/{guardian_id}/patients")
async def list_patients(guardian_id: int, db: Session = Depends(get_db)):
    """获取某家属账号下管理的所有被陪诊人（老人）"""
    guardian = db.query(User).filter(User.id == guardian_id).first()
    if not guardian:
        raise HTTPException(status_code=404, detail="账号不存在")

    patients = db.query(User).filter(User.guardian_id == guardian_id)\
        .order_by(User.created_at.asc()).all()
    return {
        "success": True,
        "count": len(patients),
        "patients": [_user_to_dict(p) for p in patients]
    }


@router.post("/{guardian_id}/patients")
async def add_patient(guardian_id: int, patient: PatientCreate, db: Session = Depends(get_db)):
    """为家属账号添加一位被陪诊人（老人）"""
    guardian = db.query(User).filter(User.id == guardian_id).first()
    if not guardian:
        raise HTTPException(status_code=404, detail="账号不存在")

    db_patient = User(guardian_id=guardian_id, **patient.dict())
    db.add(db_patient)
    db.commit()
    db.refresh(db_patient)

    logger.info(f"家属{guardian_id} 添加被陪诊人: {patient.name} (ID: {db_patient.id})")
    return _user_to_dict(db_patient)


@router.delete("/patients/{patient_id}")
async def delete_patient(patient_id: int, db: Session = Depends(get_db)):
    """删除一位被陪诊人（仅限挂在家属账号下的被陪诊人）"""
    patient = db.query(User).filter(User.id == patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="被陪诊人不存在")
    if patient.guardian_id is None:
        raise HTTPException(status_code=400, detail="该账号不是被陪诊人，无法删除")

    db.delete(patient)
    db.commit()
    logger.info(f"删除被陪诊人: ID={patient_id}")
    return {"success": True, "message": "已删除"}


@router.post("/", response_model=UserResponse)
async def create_user(user: UserCreate, db: Session = Depends(get_db)):
    """创建新用户"""
    # 检查手机号是否已存在
    existing_user = db.query(User).filter(User.phone == user.phone).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="该手机号已注册")
    
    # 创建用户
    db_user = User(**user.dict())
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    
    logger.info(f"创建用户: {user.name} ({user.phone})")
    
    return db_user


@router.get("/{user_id}", response_model=UserResponse)
async def get_user(user_id: int, db: Session = Depends(get_db)):
    """获取用户信息"""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="用户不存在")
    return user


@router.get("/phone/{phone}")
async def get_user_by_phone(phone: str, db: Session = Depends(get_db)):
    """通过手机号获取用户"""
    user = db.query(User).filter(User.phone == phone).first()
    if not user:
        raise HTTPException(status_code=404, detail="用户不存在")
    
    return {
        "id": user.id,
        "name": user.name,
        "phone": user.phone,
        "age": user.age,
        "gender": user.gender,
        "medical_history": user.medical_history,
        "allergies": user.allergies,
        "chronic_diseases": user.chronic_diseases,
        "emergency_contact": {
            "name": user.emergency_contact_name,
            "phone": user.emergency_contact_phone
        }
    }


@router.put("/{user_id}")
async def update_user(user_id: int, user_update: UserUpdate, db: Session = Depends(get_db)):
    """更新用户信息"""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="用户不存在")
    
    # 更新字段
    for key, value in user_update.dict(exclude_unset=True).items():
        setattr(user, key, value)
    
    db.commit()
    db.refresh(user)
    
    logger.info(f"更新用户信息: {user.name} (ID: {user_id})")
    
    return {"success": True, "message": "用户信息已更新"}


@router.delete("/{user_id}")
async def delete_user(user_id: int, db: Session = Depends(get_db)):
    """删除用户"""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="用户不存在")
    
    db.delete(user)
    db.commit()
    
    logger.info(f"删除用户: {user.name} (ID: {user_id})")
    
    return {"success": True, "message": "用户已删除"}


@router.get("/{user_id}/health-profile")
async def get_health_profile(user_id: int, db: Session = Depends(get_db)):
    """获取用户健康档案"""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="用户不存在")
    
    return {
        "user_id": user.id,
        "name": user.name,
        "age": user.age,
        "gender": user.gender,
        "medical_history": user.medical_history,
        "allergies": user.allergies,
        "chronic_diseases": user.chronic_diseases,
        "recent_appointments": len(user.appointments),
        "recent_records": len(user.medical_records)
    }






