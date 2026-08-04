from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, get_db
from app.core.response import ok
from app.models import Address, User
from app.schemas import AddressIn, AddressOut

router = APIRouter(prefix="/addresses", tags=["addresses"])


def _get_own(db: Session, user: User, aid: int) -> Address:
    a = db.get(Address, aid)
    if a is None or a.user_id != user.id:
        raise HTTPException(status_code=404, detail="地址不存在")
    return a


def _clear_default(db: Session, user: User) -> None:
    db.execute(update(Address).where(Address.user_id == user.id).values(is_default=False))


@router.get("")
def list_addresses(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = db.scalars(
        select(Address)
        .where(Address.user_id == user.id)
        .order_by(Address.is_default.desc(), Address.id.desc())
    ).all()
    return ok([AddressOut.model_validate(a).model_dump() for a in rows])


@router.post("")
def create_address(
    body: AddressIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if body.is_default:
        _clear_default(db, user)
    a = Address(user_id=user.id, **body.model_dump())
    db.add(a)
    db.commit()
    db.refresh(a)
    return ok(AddressOut.model_validate(a).model_dump())


@router.put("/{aid}")
def update_address(
    aid: int,
    body: AddressIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    a = _get_own(db, user, aid)
    if body.is_default:
        _clear_default(db, user)
    for k, v in body.model_dump().items():
        setattr(a, k, v)
    db.commit()
    db.refresh(a)
    return ok(AddressOut.model_validate(a).model_dump())


@router.delete("/{aid}")
def delete_address(
    aid: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    a = _get_own(db, user, aid)
    db.delete(a)
    db.commit()
    return ok(None)
