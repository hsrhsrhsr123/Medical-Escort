from typing import Optional

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.deps import get_db
from app.core.response import ok
from app.models import Service
from app.schemas import ServiceOut

router = APIRouter(prefix="/services", tags=["services"])


@router.get("")
def list_services(category: Optional[str] = None, db: Session = Depends(get_db)):
    stmt = select(Service).where(Service.active.is_(True)).order_by(Service.sort, Service.id)
    if category:
        stmt = stmt.where(Service.category == category)
    rows = db.scalars(stmt).all()
    return ok([ServiceOut.model_validate(s).model_dump() for s in rows])
