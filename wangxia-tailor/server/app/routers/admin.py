"""店主管理接口(王霞用)。MVP 无界面,curl / 后续 H5 调用。

鉴权:Header `X-Admin-Token` 与环境变量 ADMIN_TOKEN 比对。
示例:
  curl -H "X-Admin-Token: dev-admin-token" "http://127.0.0.1:8000/api/admin/orders?status=pending"
  curl -X PATCH -H "X-Admin-Token: dev-admin-token" -H "Content-Type: application/json" \
       -d '{"quote_price": 2680, "note": "含两次试穿"}' \
       "http://127.0.0.1:8000/api/admin/orders/1"
"""

from datetime import date as date_type
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.core.deps import admin_required, get_db
from app.core.response import ok
from app.models import ORDER_STATUSES, Appointment, Order
from app.routers.orders import transition
from app.schemas import (
    AdminAppointmentOut, AdminAppointmentPatch, AdminOrderOut, AdminOrderPatch,
)

router = APIRouter(prefix="/admin", tags=["admin"], dependencies=[Depends(admin_required)])


@router.get("/orders")
def admin_list_orders(status: Optional[str] = None, db: Session = Depends(get_db)):
    stmt = select(Order).options(selectinload(Order.status_logs)).order_by(Order.id.desc())
    if status:
        stmt = stmt.where(Order.status.in_(status.split(",")))
    rows = db.scalars(stmt).all()
    return ok([AdminOrderOut.model_validate(o).model_dump() for o in rows])


@router.patch("/orders/{oid}")
def admin_patch_order(oid: int, body: AdminOrderPatch, db: Session = Depends(get_db)):
    """报价与推进状态。

    - 传 quote_price 且未传 status:自动 pending → quoted
    - 传 status:按状态机推进(pending→quoted→confirmed→processing→ready/shipped→done)
    """
    order = db.scalar(
        select(Order).options(selectinload(Order.status_logs)).where(Order.id == oid)
    )
    if order is None:
        raise HTTPException(status_code=404, detail="订单不存在")

    if body.quote_price is not None:
        order.quote_price = body.quote_price

    target = body.status
    if target is None and body.quote_price is not None and order.status == "pending":
        target = "quoted"

    if target is not None:
        if target not in ORDER_STATUSES:
            raise HTTPException(status_code=422, detail=f"未知状态 {target}")
        note = body.note or f"店主更新状态为 {target}"
        if body.quote_price is not None and target == "quoted":
            note = body.note or f"店主报价 ¥{body.quote_price}"
        transition(db, order, target, note)
    elif body.quote_price is not None:
        # 仅改价不改状态(如 quoted 阶段调整报价)
        pass

    db.commit()
    db.refresh(order)
    return ok(AdminOrderOut.model_validate(order).model_dump())


@router.get("/appointments")
def admin_list_appointments(date: Optional[date_type] = None, db: Session = Depends(get_db)):
    stmt = select(Appointment).order_by(Appointment.date, Appointment.time_slot)
    if date:
        stmt = stmt.where(Appointment.date == date)
    rows = db.scalars(stmt).all()
    return ok([AdminAppointmentOut.model_validate(a).model_dump() for a in rows])


@router.patch("/appointments/{aid}")
def admin_patch_appointment(
    aid: int, body: AdminAppointmentPatch, db: Session = Depends(get_db)
):
    appt = db.get(Appointment, aid)
    if appt is None:
        raise HTTPException(status_code=404, detail="预约不存在")
    appt.status = body.status
    db.commit()
    db.refresh(appt)
    return ok(AdminAppointmentOut.model_validate(appt).model_dump())
