from datetime import datetime, timezone

from sqlalchemy import String
from sqlalchemy.orm import Mapped, mapped_column

from .db import Base


class Beneficiary(Base):
    __tablename__ = "beneficiaries"

    id: Mapped[str] = mapped_column(String, primary_key=True)
    code: Mapped[str] = mapped_column(String, unique=True, index=True)
    full_name: Mapped[str] = mapped_column(String)
    age: Mapped[int] = mapped_column()
    phone: Mapped[str] = mapped_column(String)
    gender: Mapped[str] = mapped_column(String)
    address: Mapped[str] = mapped_column(String)
    notes: Mapped[str] = mapped_column(String, default="")
    category: Mapped[str] = mapped_column(String, index=True)
    meal_type: Mapped[str] = mapped_column(String)
    frequency: Mapped[str] = mapped_column(String)
    duration: Mapped[str] = mapped_column(String)
    registered_by: Mapped[str] = mapped_column(String, index=True)
    status: Mapped[str] = mapped_column(String, default="pending", index=True)
    reason: Mapped[str | None] = mapped_column(String, nullable=True)
    reviewed_at: Mapped[datetime | None] = mapped_column()
    created_at: Mapped[datetime] = mapped_column(default=lambda: datetime.now(timezone.utc))

    def to_dict(self) -> dict:
        return {
            "id": self.id, "code": self.code, "fullName": self.full_name, "age": self.age,
            "phone": self.phone, "gender": self.gender, "address": self.address, "notes": self.notes,
            "category": self.category, "mealType": self.meal_type, "frequency": self.frequency,
            "duration": self.duration, "registeredBy": self.registered_by, "status": self.status,
            "reason": self.reason, "reviewedAt": self.reviewed_at.isoformat() if self.reviewed_at else None,
            "createdAt": self.created_at.isoformat(),
        }


class Partner(Base):
    __tablename__ = "partners"

    id: Mapped[str] = mapped_column(String, primary_key=True)
    name: Mapped[str] = mapped_column(String)
    type: Mapped[str] = mapped_column(String)
    contact: Mapped[str] = mapped_column(String)
    phone: Mapped[str] = mapped_column(String)
    address: Mapped[str] = mapped_column(String)
    status: Mapped[str] = mapped_column(String, default="pending")

    def to_dict(self) -> dict:
        return {"id": self.id, "name": self.name, "type": self.type, "contact": self.contact,
                "phone": self.phone, "address": self.address, "status": self.status}
