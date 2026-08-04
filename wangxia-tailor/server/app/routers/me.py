from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, get_db
from app.core.response import ok
from app.models import User
from app.schemas import ProfileIn, UserOut

router = APIRouter(tags=["me"])


@router.get("/me")
def get_me(user: User = Depends(get_current_user)):
    return ok(UserOut.model_validate(user).model_dump())


@router.patch("/me")
def update_me(
    body: ProfileIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if body.nickname is not None:
        user.nickname = body.nickname.strip()
    if body.avatar is not None:
        user.avatar = body.avatar
    db.commit()
    db.refresh(user)
    return ok(UserOut.model_validate(user).model_dump())
