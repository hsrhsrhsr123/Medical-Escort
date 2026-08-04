"""SQLAlchemy 2.0 模型。字段含义见 docs/db.md。

写法保持 MySQL 8 / SQLite 兼容:
- JSON 字段用 sqlalchemy.JSON(MySQL 原生 JSON,SQLite 落 TEXT)
- 金额用 Numeric(10, 2)
- 时间统一存 UTC naive datetime
"""

from datetime import datetime
from typing import Optional

from sqlalchemy import (
    JSON, Boolean, Date, DateTime, ForeignKey, Integer, Numeric, String, Text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.db import Base

# 枚举取值(不用 DB 原生 Enum,便于 MySQL/SQLite 兼容与后续扩展)
CATEGORIES = ("custom", "alter", "care")
ORDER_STATUSES = (
    "pending", "quoted", "confirmed", "processing", "ready", "shipped", "done", "canceled",
)
PAY_STATUSES = ("unpaid", "offline_paid")
PICKUP_TYPES = ("store", "express")
APPT_STATUSES = ("booked", "done", "canceled")

# 订单状态机:当前状态 → 允许迁移到的状态(每次变更写 order_status_logs)
ORDER_TRANSITIONS: dict[str, tuple[str, ...]] = {
    "pending": ("quoted", "canceled"),
    "quoted": ("confirmed", "canceled"),
    "confirmed": ("processing",),
    "processing": ("ready", "shipped"),
    "ready": ("done",),
    "shipped": ("done",),
    "done": (),
    "canceled": (),
}


def utcnow() -> datetime:
    return datetime.utcnow()


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    openid: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    nickname: Mapped[str] = mapped_column(String(64), default="")
    avatar: Mapped[str] = mapped_column(String(512), default="")
    phone: Mapped[str] = mapped_column(String(20), default="")
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow)


class Measurement(Base):
    __tablename__ = "measurements"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    label: Mapped[str] = mapped_column(String(64))  # 如 "本人-西装"
    height: Mapped[Optional[float]] = mapped_column(Numeric(5, 1), nullable=True)
    weight: Mapped[Optional[float]] = mapped_column(Numeric(5, 1), nullable=True)
    shoulder: Mapped[Optional[float]] = mapped_column(Numeric(5, 1), nullable=True)
    bust: Mapped[Optional[float]] = mapped_column(Numeric(5, 1), nullable=True)
    waist: Mapped[Optional[float]] = mapped_column(Numeric(5, 1), nullable=True)
    hip: Mapped[Optional[float]] = mapped_column(Numeric(5, 1), nullable=True)
    sleeve: Mapped[Optional[float]] = mapped_column(Numeric(5, 1), nullable=True)
    pant_length: Mapped[Optional[float]] = mapped_column(Numeric(5, 1), nullable=True)
    remark: Mapped[str] = mapped_column(String(255), default="")
    is_default: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow)


class Address(Base):
    __tablename__ = "addresses"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    receiver: Mapped[str] = mapped_column(String(64))
    phone: Mapped[str] = mapped_column(String(20))
    province: Mapped[str] = mapped_column(String(32))
    city: Mapped[str] = mapped_column(String(32))
    district: Mapped[str] = mapped_column(String(32))
    detail: Mapped[str] = mapped_column(String(255))
    is_default: Mapped[bool] = mapped_column(Boolean, default=False)


class Service(Base):
    __tablename__ = "services"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    category: Mapped[str] = mapped_column(String(16), index=True)  # custom/alter/care
    name: Mapped[str] = mapped_column(String(64))
    base_price: Mapped[float] = mapped_column(Numeric(10, 2))
    price_note: Mapped[str] = mapped_column(String(255), default="")
    sort: Mapped[int] = mapped_column(Integer, default=0)
    active: Mapped[bool] = mapped_column(Boolean, default=True)


class Case(Base):
    __tablename__ = "cases"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    title: Mapped[str] = mapped_column(String(128))
    cover: Mapped[str] = mapped_column(String(512), default="")
    images: Mapped[list] = mapped_column(JSON, default=list)
    description: Mapped[str] = mapped_column(Text, default="")
    category: Mapped[str] = mapped_column(String(16), index=True)
    sort: Mapped[int] = mapped_column(Integer, default=0)


class Order(Base):
    __tablename__ = "orders"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    order_no: Mapped[str] = mapped_column(String(20), unique=True, index=True)  # WX+yyMMdd+4位随机
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    category: Mapped[str] = mapped_column(String(16))
    status: Mapped[str] = mapped_column(String(16), default="pending", index=True)
    images: Mapped[list] = mapped_column(JSON, default=list)
    measurement_snapshot: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    remark: Mapped[str] = mapped_column(String(255), default="")
    quote_price: Mapped[Optional[float]] = mapped_column(Numeric(10, 2), nullable=True)
    pay_status: Mapped[str] = mapped_column(String(16), default="unpaid")  # 预留,不接支付
    expect_date: Mapped[Optional[datetime]] = mapped_column(Date, nullable=True)
    pickup_type: Mapped[str] = mapped_column(String(16), default="store")
    address_snapshot: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow, onupdate=utcnow)

    status_logs: Mapped[list["OrderStatusLog"]] = relationship(
        back_populates="order", order_by="OrderStatusLog.id", cascade="all, delete-orphan",
    )


class OrderStatusLog(Base):
    __tablename__ = "order_status_logs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    order_id: Mapped[int] = mapped_column(ForeignKey("orders.id"), index=True)
    from_status: Mapped[Optional[str]] = mapped_column(String(16), nullable=True)
    to_status: Mapped[str] = mapped_column(String(16))
    note: Mapped[str] = mapped_column(String(255), default="")
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow)

    order: Mapped[Order] = relationship(back_populates="status_logs")


class Appointment(Base):
    __tablename__ = "appointments"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    date: Mapped[datetime] = mapped_column(Date, index=True)
    time_slot: Mapped[str] = mapped_column(String(16))  # 如 "10:00-11:00"
    category: Mapped[str] = mapped_column(String(16))
    name: Mapped[str] = mapped_column(String(64))
    phone: Mapped[str] = mapped_column(String(20))
    status: Mapped[str] = mapped_column(String(16), default="booked", index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow)
