from datetime import datetime

from .models import Beneficiary, Partner

MEMBERS = [{"id": "u1", "name": "Grace Bello", "role": "admin"},
           {"id": "u2", "name": "Mary Okafor", "role": "member"},
           {"id": "u3", "name": "John Adeyemi", "role": "member"}]


def _dt(value: str | None) -> datetime | None:
    return datetime.fromisoformat(value) if value else None


def _row(row: dict) -> dict:
    """The seed is written for humans, the model for the database."""
    keys = {"fullName": "full_name", "mealType": "meal_type", "registeredBy": "registered_by"}
    out = {keys.get(key, key): value for key, value in row.items() if key not in ("id", "code", "createdAt", "reviewedAt")}
    out["created_at"] = _dt(row["createdAt"])
    out["reviewed_at"] = _dt(row["reviewedAt"])
    return out


# Everyone here is made up.
SEED_BENEFICIARIES = [
    {"id": "b1", "code": "MOW-7K4P2X", "fullName": "Emeka Obi", "age": 67, "phone": "N/A", "gender": "Male",
     "address": "Lagos Island", "notes": "Lives alone with no family nearby. Finds stairs hard.",
     "category": "elderly", "mealType": "cooked", "frequency": "once_daily", "duration": "2_months",
     "registeredBy": "u2", "status": "approved", "reason": None,
     "reviewedAt": "2026-12-03T10:00:00", "createdAt": "2026-12-01T08:30:00"},
    {"id": "b2", "code": "MOW-Q9R3TM", "fullName": "Chidinma Eze", "age": 28, "phone": "N/A", "gender": "Female",
     "address": "Apapa", "notes": "Lost her job last month. Has two children to feed.",
     "category": "unemployed", "mealType": "raw", "frequency": "weekly", "duration": "1_month",
     "registeredBy": "u2", "status": "pending", "reason": None, "reviewedAt": None, "createdAt": "2026-12-14T09:15:00"},
    {"id": "b3", "code": "MOW-H6W8NC", "fullName": "Olawale Fashola", "age": 8, "phone": "N/A", "gender": "Male",
     "address": "Yaba", "notes": "Referred by the children's home where he lives.",
     "category": "orphan", "mealType": "combination", "frequency": "twice_daily", "duration": "2_months",
     "registeredBy": "u3", "status": "pending", "reason": None, "reviewedAt": None, "createdAt": "2026-12-16T11:00:00"},
    {"id": "b4", "code": "MOW-D2V5YA", "fullName": "Funmilayo Adebisi", "age": 72, "phone": "N/A", "gender": "Female",
     "address": "Surulere", "notes": "Recovering from surgery and can't cook for now.",
     "category": "sick", "mealType": "cooked", "frequency": "once_daily", "duration": "1_month",
     "registeredBy": "u3", "status": "rejected",
     "reason": "A family member can help for now. Register again if that changes.",
     "reviewedAt": "2026-12-10T14:00:00", "createdAt": "2026-12-08T13:00:00"},
]

SEED_PARTNERS = [
    {"id": "p1", "name": "Mama Titi Kitchen", "type": "vendor", "contact": "Titilayo Adeyemi",
     "phone": "N/A", "address": "Ikeja", "status": "approved"},
    {"id": "p2", "name": "Greenleaf Foods", "type": "grocery", "contact": "Biodun Okonkwo",
     "phone": "N/A", "address": "Allen Avenue, Ikeja", "status": "pending"},
]


def seed() -> None:
    from sqlalchemy import select
    from .db import SessionLocal

    with SessionLocal() as session:
        if session.execute(select(Beneficiary)).first() is not None:
            return
        for row in SEED_BENEFICIARIES:
            session.add(Beneficiary(**_row(row), id=row["id"], code=row["code"]))
        for row in SEED_PARTNERS:
            session.add(Partner(**row))
        session.commit()


def reset() -> None:
    """Put the sample data back."""
    from sqlalchemy import delete
    from .db import SessionLocal

    with SessionLocal() as session:
        session.execute(delete(Beneficiary))
        session.execute(delete(Partner))
        session.commit()
        for row in SEED_BENEFICIARIES:
            session.add(Beneficiary(**_row(row), id=row["id"], code=row["code"]))
        for row in SEED_PARTNERS:
            session.add(Partner(**row))
        session.commit()
