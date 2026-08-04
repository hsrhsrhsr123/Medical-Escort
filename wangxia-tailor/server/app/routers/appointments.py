from datetime import date as date_type

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, get_db
from app.core.response import ok
from app.models import Appointment, User
from app.schemas import AppointmentIn, AppointmentOut, SlotOut

router = APIRouter(prefix="/appointments", tags=["appointments"])

# 营业时段:10:00-19:00,共 9 格;每格容量 1 组客人
SLOT_LIST = [
    "10:00-11:00", "11:00-12:00", "12:00-13:00", "13:00-14:00", "14:00-15:00",
    "15:00-16:00", "16:00-17:00", "17:00-18:00", "18:00-19:00",
]
SLOT_CAPACITY = 1


def booked_slots(db: Session, day: date_type) -> set[str]:
    rows = db.scalars(
        select(Appointment.time_slot).where(
            Appointment.date == day, Appointment.status == "booked"
        )
    ).all()
    counts: dict[str, int] = {}
    for s in rows:
        counts[s] = counts.get(s, 0) + 1
    return {s for s, n in counts.items() if n >= SLOT_CAPACITY}


@router.get("/slots")
def get_slots(date: date_type = Query(...), db: Session = Depends(get_db)):
    """返回指定日期 9 个时段及是否已满"""
    full = booked_slots(db, date)
    return ok([SlotOut(time_slot=s, full=s in full).model_dump() for s in SLOT_LIST])


@router.post("")
def create_appointment(
    body: AppointmentIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if body.time_slot not in SLOT_LIST:
        raise HTTPException(status_code=422, detail="时段无效")
    if body.date < date_type.today():
        raise HTTPException(status_code=422, detail="日期不能早于今天")
    if body.time_slot in booked_slots(db, body.date):
        raise HTTPException(status_code=409, detail="该时段已约满,请换一个时段")

    appt = Appointment(user_id=user.id, **body.model_dump())
    db.add(appt)
    db.commit()
    db.refresh(appt)
    return ok(AppointmentOut.model_validate(appt).model_dump())


@router.get("")
def list_appointments(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = db.scalars(
        select(Appointment)
        .where(Appointment.user_id == user.id)
        .order_by(Appointment.id.desc())
    ).all()
    return ok([AppointmentOut.model_validate(a).model_dump() for a in rows])


@router.post("/{aid}/cancel")
def cancel_appointment(
    aid: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    appt = db.get(Appointment, aid)
    if appt is None or appt.user_id != user.id:
        raise HTTPException(status_code=404, detail="预约不存在")
    if appt.status != "booked":
        raise HTTPException(status_code=409, detail="当前状态不可取消")
    appt.status = "canceled"
    db.commit()
    db.refresh(appt)
    return ok(AppointmentOut.model_validate(appt).model_dump())
