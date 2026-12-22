"""MealsOnWheels API: one place for every read and write."""
import secrets
import uuid
from datetime import datetime, timezone
from typing import Literal

from fastapi import Depends, FastAPI, Header, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import select

from .db import Base, SessionLocal, engine
from .models import Beneficiary, Partner
from .seed import MEMBERS, reset, seed

Status = Literal["pending", "approved", "rejected"]
Category = Literal["elderly", "orphan", "unemployed", "homeless", "disabled", "sick", "other"]
MealType = Literal["cooked", "raw", "combination"]
Frequency = Literal["once_daily", "twice_daily", "thrice_daily", "weekly", "biweekly"]
Duration = Literal["1_week", "2_weeks", "1_month", "6_weeks", "2_months"]

app = FastAPI(title="MealsOnWheels API", version="2.0.0")
Base.metadata.create_all(bind=engine)
seed()

LETTERS = "ABCDEFGHJKMNPQRTUVWXYZ2346789"


def make_code() -> str:
    return "MOW-" + "".join(LETTERS[b % len(LETTERS)] for b in secrets.token_bytes(6))


def tidy_code(value: str) -> str:
    return "MOW-" + "".join(ch for ch in value.upper() if ch.isalnum()).removeprefix("MOW")


def current_member(x_member: str = Header(default="")) -> str:
    """Who is asking. The app picks a person to sign in as; a real deployment would check a password or token here."""
    return x_member or ""


def require_admin(member: str = Depends(current_member)) -> str:
    if member != "u1":
        raise HTTPException(status_code=403, detail="Only the admin can do that")
    return member


class DraftIn(BaseModel):
    fullName: str = Field(min_length=1, max_length=120)
    age: int = Field(ge=0, le=120)
    phone: str = Field(default="", max_length=40)
    gender: str = Field(default="", max_length=20)
    address: str = Field(min_length=1, max_length=240)
    notes: str = Field(default="", max_length=2000)
    category: Category
    mealType: MealType
    frequency: Frequency
    duration: Duration


class ReviewIn(BaseModel):
    status: Status
    reason: str | None = Field(default=None, max_length=1000)


@app.get("/api/health")
def health():
    return {"ok": True, "mode": "database"}


@app.get("/api/members")
def members():
    return MEMBERS


@app.get("/api/beneficiaries")
def list_beneficiaries(member: str = Depends(current_member)):
    with SessionLocal() as session:
        rows = session.execute(select(Beneficiary).order_by(Beneficiary.created_at.desc())).scalars().all()
        if member != "u1":
            rows = [r for r in rows if r.registered_by == member]
        return [r.to_dict() for r in rows]


@app.post("/api/beneficiaries", status_code=201)
def register(body: DraftIn, member: str = Depends(current_member)):
    if not member:
        raise HTTPException(status_code=401, detail="Sign in first")
    with SessionLocal() as session:
        code = make_code()
        while session.execute(select(Beneficiary).where(Beneficiary.code == code)).first():
            code = make_code()
        row = Beneficiary(id=str(uuid.uuid4()), code=code, full_name=body.fullName, age=body.age, phone=body.phone or "N/A",
                          gender=body.gender or "Not given", address=body.address, notes=body.notes, category=body.category,
                          meal_type=body.mealType, frequency=body.frequency, duration=body.duration, registered_by=member,
                          status="pending", reason=None)
        session.add(row)
        session.commit()
        return row.to_dict()


@app.get("/api/beneficiaries/{code}")
def lookup(code: str, member: str = Depends(current_member)):
    with SessionLocal() as session:
        row = session.execute(select(Beneficiary).where(Beneficiary.code == tidy_code(code))).scalar_one_or_none()
        if row is None:
            raise HTTPException(status_code=404, detail="No application has that code")
        return row.to_dict()


@app.post("/api/beneficiaries/{beneficiary_id}/review")
def review(beneficiary_id: str, body: ReviewIn, member: str = Depends(require_admin)):
    with SessionLocal() as session:
        row = session.get(Beneficiary, beneficiary_id)
        if row is None:
            raise HTTPException(status_code=404, detail="Application not found")
        if body.status == "rejected" and not (body.reason or "").strip():
            raise HTTPException(status_code=422, detail="A reason is needed")
        row.status = body.status
        row.reason = body.reason.strip() if body.status == "rejected" else None
        row.reviewed_at = None if body.status == "pending" else datetime.now(timezone.utc).replace(tzinfo=None)
        session.commit()
        return row.to_dict()


@app.get("/api/partners")
def list_partners(member: str = Depends(current_member)):
    with SessionLocal() as session:
        return [p.to_dict() for p in session.execute(select(Partner).order_by(Partner.id)).scalars().all()]


@app.post("/api/partners/{partner_id}/review")
def review_partner(partner_id: str, body: ReviewIn, member: str = Depends(require_admin)):
    with SessionLocal() as session:
        row = session.get(Partner, partner_id)
        if row is None:
            raise HTTPException(status_code=404, detail="Partner not found")
        row.status = body.status
        session.commit()
        return row.to_dict()


@app.post("/api/reset")
def reset_all(member: str = Depends(require_admin)):
    reset()
    return {"ok": True}
