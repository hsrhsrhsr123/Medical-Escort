"""Pydantic v2 Schema。与小程序 utils/types.ts、docs/api.md 保持一致。"""

import re
from datetime import date, datetime
from typing import Any, Literal, Optional

from pydantic import BaseModel, ConfigDict, Field, field_serializer, field_validator

PHONE_RE = re.compile(r"^1[3-9]\d{9}$")

Category = Literal["custom", "alter", "care"]


class ORMModel(BaseModel):
    model_config = ConfigDict(from_attributes=True)


# ---------------- 用户 ----------------

class LoginIn(BaseModel):
    code: str = Field(min_length=1, max_length=128)


class UserOut(ORMModel):
    id: int
    nickname: str
    avatar: str
    phone: str


class LoginOut(BaseModel):
    token: str
    user: UserOut


class ProfileIn(BaseModel):
    nickname: Optional[str] = Field(default=None, max_length=64)
    avatar: Optional[str] = Field(default=None, max_length=512)


# ---------------- 尺寸档案 ----------------

class MeasurementIn(BaseModel):
    label: str = Field(min_length=1, max_length=64)
    height: Optional[float] = Field(default=None, gt=0, lt=300)
    weight: Optional[float] = Field(default=None, gt=0, lt=500)
    shoulder: Optional[float] = Field(default=None, gt=0, lt=100)
    bust: Optional[float] = Field(default=None, gt=0, lt=300)
    waist: Optional[float] = Field(default=None, gt=0, lt=300)
    hip: Optional[float] = Field(default=None, gt=0, lt=300)
    sleeve: Optional[float] = Field(default=None, gt=0, lt=200)
    pant_length: Optional[float] = Field(default=None, gt=0, lt=200)
    remark: str = Field(default="", max_length=255)
    is_default: bool = False


class MeasurementOut(ORMModel):
    id: int
    label: str
    height: Optional[float]
    weight: Optional[float]
    shoulder: Optional[float]
    bust: Optional[float]
    waist: Optional[float]
    hip: Optional[float]
    sleeve: Optional[float]
    pant_length: Optional[float]
    remark: str
    is_default: bool


# ---------------- 收货地址 ----------------

class AddressIn(BaseModel):
    receiver: str = Field(min_length=1, max_length=64)
    phone: str
    province: str = Field(min_length=1, max_length=32)
    city: str = Field(min_length=1, max_length=32)
    district: str = Field(min_length=1, max_length=32)
    detail: str = Field(min_length=1, max_length=255)
    is_default: bool = False

    @field_validator("phone")
    @classmethod
    def check_phone(cls, v: str) -> str:
        if not PHONE_RE.match(v):
            raise ValueError("手机号格式不正确")
        return v


class AddressOut(ORMModel):
    id: int
    receiver: str
    phone: str
    province: str
    city: str
    district: str
    detail: str
    is_default: bool


# ---------------- 价目 / 案例 ----------------

class ServiceOut(ORMModel):
    id: int
    category: str
    name: str
    base_price: float
    price_note: str


class CaseOut(ORMModel):
    id: int
    title: str
    cover: str
    images: list
    description: str
    category: str


# ---------------- 订单 ----------------

class OrderCreateIn(BaseModel):
    category: Category
    images: list[str] = Field(default_factory=list, max_length=9)
    size_mode: Literal["profile", "manual", "appointment", "none"] = "none"
    measurement_id: Optional[int] = None
    manual: Optional[dict[str, float]] = None
    remark: str = Field(default="", max_length=200)
    expect_date: date
    pickup_type: Literal["store", "express"]
    address_id: Optional[int] = None


class StatusLogOut(ORMModel):
    from_status: Optional[str]
    to_status: str
    note: str
    created_at: datetime

    @field_serializer("created_at")
    def ser_dt(self, v: datetime) -> str:
        return v.strftime("%Y-%m-%d %H:%M:%S")


class OrderOut(ORMModel):
    id: int
    order_no: str
    category: str
    status: str
    images: list
    measurement_snapshot: Optional[dict]
    remark: str
    quote_price: Optional[float]
    pay_status: str
    expect_date: Optional[date]
    pickup_type: str
    address_snapshot: Optional[dict]
    created_at: datetime
    status_logs: list[StatusLogOut] = []

    @field_serializer("created_at")
    def ser_dt(self, v: datetime) -> str:
        return v.strftime("%Y-%m-%d %H:%M:%S")

    @field_serializer("expect_date")
    def ser_date(self, v: Optional[date]) -> Optional[str]:
        return v.isoformat() if v else None


# ---------------- 预约 ----------------

class AppointmentIn(BaseModel):
    date: date
    time_slot: str
    category: Category
    name: str = Field(min_length=1, max_length=64)
    phone: str

    @field_validator("phone")
    @classmethod
    def check_phone(cls, v: str) -> str:
        if not PHONE_RE.match(v):
            raise ValueError("手机号格式不正确")
        return v


class AppointmentOut(ORMModel):
    id: int
    date: date
    time_slot: str
    category: str
    name: str
    phone: str
    status: str
    created_at: datetime

    @field_serializer("created_at")
    def ser_dt(self, v: datetime) -> str:
        return v.strftime("%Y-%m-%d %H:%M:%S")

    @field_serializer("date")
    def ser_date(self, v: date) -> str:
        return v.isoformat()


class SlotOut(BaseModel):
    time_slot: str
    full: bool


# ---------------- 上传 ----------------

class PresignIn(BaseModel):
    filename: str = Field(min_length=1, max_length=255)


class PresignOut(BaseModel):
    upload_url: str
    file_url: str


# ---------------- 店主管理 ----------------

class AdminOrderPatch(BaseModel):
    status: Optional[str] = None
    quote_price: Optional[float] = Field(default=None, ge=0)
    note: str = Field(default="", max_length=255)


class AdminAppointmentPatch(BaseModel):
    status: Literal["booked", "done", "canceled"]


class AdminOrderOut(OrderOut):
    user_id: int


class AdminAppointmentOut(AppointmentOut):
    user_id: int
