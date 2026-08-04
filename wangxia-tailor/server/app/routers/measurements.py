from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, get_db
from app.core.response import ok
from app.models import Measurement, User
from app.schemas import MeasurementIn, MeasurementOut

router = APIRouter(prefix="/measurements", tags=["measurements"])


def _get_own(db: Session, user: User, mid: int) -> Measurement:
    m = db.get(Measurement, mid)
    if m is None or m.user_id != user.id:
        raise HTTPException(status_code=404, detail="尺寸档案不存在")
    return m


def _clear_default(db: Session, user: User) -> None:
    db.execute(
        update(Measurement).where(Measurement.user_id == user.id).values(is_default=False)
    )


@router.get("")
def list_measurements(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = db.scalars(
        select(Measurement)
        .where(Measurement.user_id == user.id)
        .order_by(Measurement.is_default.desc(), Measurement.id.desc())
    ).all()
    return ok([MeasurementOut.model_validate(m).model_dump() for m in rows])


@router.post("")
def create_measurement(
    body: MeasurementIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if body.is_default:
        _clear_default(db, user)
    m = Measurement(user_id=user.id, **body.model_dump())
    db.add(m)
    db.commit()
    db.refresh(m)
    return ok(MeasurementOut.model_validate(m).model_dump())


@router.put("/{mid}")
def update_measurement(
    mid: int,
    body: MeasurementIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    m = _get_own(db, user, mid)
    if body.is_default:
        _clear_default(db, user)
    for k, v in body.model_dump().items():
        setattr(m, k, v)
    db.commit()
    db.refresh(m)
    return ok(MeasurementOut.model_validate(m).model_dump())


@router.delete("/{mid}")
def delete_measurement(
    mid: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    m = _get_own(db, user, mid)
    db.delete(m)
    db.commit()
    return ok(None)
