import random
from datetime import date, datetime
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.core.deps import get_current_user, get_db
from app.core.response import ok
from app.models import (
    ORDER_TRANSITIONS, Address, Measurement, Order, OrderStatusLog, User,
)
from app.schemas import MeasurementOut, AddressOut, OrderCreateIn, OrderOut

router = APIRouter(prefix="/orders", tags=["orders"])


def gen_order_no(db: Session) -> str:
    """订单号规则:WX + yyMMdd + 4 位随机数,冲突时重试"""
    for _ in range(20):
        no = "WX" + datetime.now().strftime("%y%m%d") + f"{random.randint(0, 9999):04d}"
        if db.scalar(select(Order.id).where(Order.order_no == no)) is None:
            return no
    raise HTTPException(status_code=500, detail="订单号生成失败,请重试")


def transition(db: Session, order: Order, to_status: str, note: str) -> None:
    """按状态机迁移并写一条 order_status_logs"""
    allowed = ORDER_TRANSITIONS.get(order.status, ())
    if to_status not in allowed:
        raise HTTPException(
            status_code=409,
            detail=f"状态不可从 {order.status} 变更为 {to_status}",
        )
    db.add(OrderStatusLog(
        order_id=order.id, from_status=order.status, to_status=to_status, note=note,
    ))
    order.status = to_status


def _get_own(db: Session, user: User, oid: int) -> Order:
    order = db.scalar(
        select(Order).options(selectinload(Order.status_logs)).where(Order.id == oid)
    )
    if order is None or order.user_id != user.id:
        raise HTTPException(status_code=404, detail="订单不存在")
    return order


@router.post("")
def create_order(
    body: OrderCreateIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    # 改衣/护理必须至少 1 张照片
    if body.category in ("alter", "care") and len(body.images) < 1:
        raise HTTPException(status_code=422, detail="改衣/护理请至少上传 1 张衣物照片")
    if body.expect_date < date.today():
        raise HTTPException(status_code=422, detail="期望完成时间不能早于今天")

    # 尺寸快照(JSON 冗余存储,后续店主改价/AI 分析都不依赖档案变动)
    snapshot: Optional[dict] = None
    if body.category in ("custom", "alter"):
        if body.size_mode == "profile":
            if not body.measurement_id:
                raise HTTPException(status_code=422, detail="请选择尺寸档案")
            m = db.get(Measurement, body.measurement_id)
            if m is None or m.user_id != user.id:
                raise HTTPException(status_code=404, detail="尺寸档案不存在")
            snapshot = MeasurementOut.model_validate(m).model_dump()
        elif body.size_mode == "manual":
            if not body.manual:
                raise HTTPException(status_code=422, detail="请填写尺寸")
            snapshot = {k: v for k, v in body.manual.items() if v is not None}
        elif body.size_mode == "appointment":
            snapshot = {"mode": "appointment"}

    # 寄回需地址快照
    addr_snapshot: Optional[dict] = None
    if body.pickup_type == "express":
        if not body.address_id:
            raise HTTPException(status_code=422, detail="寄回方式请选择收货地址")
        a = db.get(Address, body.address_id)
        if a is None or a.user_id != user.id:
            raise HTTPException(status_code=404, detail="收货地址不存在")
        addr_snapshot = AddressOut.model_validate(a).model_dump()

    order = Order(
        order_no=gen_order_no(db),
        user_id=user.id,
        category=body.category,
        status="pending",
        images=body.images,
        measurement_snapshot=snapshot,
        remark=body.remark,
        expect_date=body.expect_date,
        pickup_type=body.pickup_type,
        address_snapshot=addr_snapshot,
    )
    db.add(order)
    db.flush()
    db.add(OrderStatusLog(order_id=order.id, from_status=None, to_status="pending", note="订单创建"))
    db.commit()
    db.refresh(order)
    return ok(OrderOut.model_validate(order).model_dump())


@router.get("")
def list_orders(
    status: Optional[str] = None,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """status 支持逗号分隔多值,如 status=pending,quoted"""
    stmt = (
        select(Order)
        .options(selectinload(Order.status_logs))
        .where(Order.user_id == user.id)
        .order_by(Order.id.desc())
    )
    if status:
        stmt = stmt.where(Order.status.in_(status.split(",")))
    rows = db.scalars(stmt).all()
    return ok([OrderOut.model_validate(o).model_dump() for o in rows])


@router.get("/{oid}")
def get_order(oid: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    order = _get_own(db, user, oid)
    return ok(OrderOut.model_validate(order).model_dump())


@router.post("/{oid}/confirm")
def confirm_order(oid: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """用户确认报价:quoted → confirmed"""
    order = _get_own(db, user, oid)
    transition(db, order, "confirmed", "用户确认报价")
    db.commit()
    db.refresh(order)
    return ok(OrderOut.model_validate(order).model_dump())


@router.post("/{oid}/cancel")
def cancel_order(oid: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """pending/quoted 可取消"""
    order = _get_own(db, user, oid)
    if order.status not in ("pending", "quoted"):
        raise HTTPException(status_code=409, detail="当前状态不可取消")
    transition(db, order, "canceled", "用户取消订单")
    db.commit()
    db.refresh(order)
    return ok(OrderOut.model_validate(order).model_dump())
