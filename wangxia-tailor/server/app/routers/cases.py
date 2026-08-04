from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.deps import get_db
from app.core.response import ok
from app.models import Case
from app.schemas import CaseOut

router = APIRouter(prefix="/cases", tags=["cases"])


@router.get("")
def list_cases(db: Session = Depends(get_db)):
    rows = db.scalars(select(Case).order_by(Case.sort, Case.id.desc())).all()
    return ok([CaseOut.model_validate(c).model_dump() for c in rows])


@router.get("/{cid}")
def get_case(cid: int, db: Session = Depends(get_db)):
    c = db.get(Case, cid)
    if c is None:
        raise HTTPException(status_code=404, detail="案例不存在")
    return ok(CaseOut.model_validate(c).model_dump())
