import os
import tempfile
from pathlib import Path

os.environ["DATABASE_URL"] = f"sqlite:///{tempfile.mkdtemp()}/test.db"

from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402

client = TestClient(app)


def register(**over):
    body = {"fullName": "Test Person", "age": 40, "phone": "", "gender": "", "address": "Ikeja", "notes": "",
            "category": "unemployed", "mealType": "raw", "frequency": "weekly", "duration": "1_month"}
    body.update(over)
    return client.post("/api/beneficiaries", json=body, headers={"X-Member": "u2"})


def test_health_and_seeds():
    assert client.get("/api/health").json()["ok"] is True
    assert len(client.get("/api/beneficiaries", headers={"X-Member": "u1"}).json()) == 4


def test_member_sees_only_their_own():
    mine = client.get("/api/beneficiaries", headers={"X-Member": "u2"}).json()
    assert all(b["registeredBy"] == "u2" for b in mine)


def test_admin_sees_everyone():
    assert len(client.get("/api/beneficiaries", headers={"X-Member": "u1"}).json()) == 4


def test_register_requires_a_member():
    body = {"fullName": "Test Person", "age": 40, "phone": "", "gender": "", "address": "Ikeja", "notes": "",
            "category": "unemployed", "mealType": "raw", "frequency": "weekly", "duration": "1_month"}
    assert client.post("/api/beneficiaries", json=body).status_code == 401


def test_register_validates():
    assert register(age=130).status_code == 422
    assert register(category="other", mealType="raw", frequency="weekly", duration="1_month").status_code == 201


def test_rejection_needs_a_reason():
    created = register().json()
    assert client.post(f"/api/beneficiaries/{created['id']}/review", json={"status": "rejected", "reason": "  "}, headers={"X-Member": "u1"}).status_code == 422
    ok = client.post(f"/api/beneficiaries/{created['id']}/review", json={"status": "rejected", "reason": "Outside the area"}, headers={"X-Member": "u1"})
    assert ok.status_code == 200 and ok.json()["reason"] == "Outside the area"


def test_members_cannot_review():
    created = register().json()
    assert client.post(f"/api/beneficiaries/{created['id']}/review", json={"status": "approved"}, headers={"X-Member": "u2"}).status_code == 403


def test_lookup_is_loose_and_unknown_is_404():
    assert client.get("/api/beneficiaries/mow-7k4p2x", headers={"X-Member": "u1"}).json()["code"] == "MOW-7K4P2X"
    assert client.get("/api/beneficiaries/MOW-NOPE", headers={"X-Member": "u1"}).status_code == 404


def test_reset_restores_samples():
    register(fullName="Temp")
    assert client.post("/api/reset", headers={"X-Member": "u1"}).status_code == 200
    assert len(client.get("/api/beneficiaries", headers={"X-Member": "u1"}).json()) == 4