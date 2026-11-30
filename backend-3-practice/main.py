"""Задание 3. Мастера Pink Room в SQLite через SQLAlchemy."""

from contextlib import asynccontextmanager
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from data import CATEGORIES, SERVICES
from database import get_session, initialize_database
from models import Master
from schemas import MasterRead


@asynccontextmanager
async def lifespan(app: FastAPI):
    initialize_database()
    yield


app = FastAPI(title="Pink Room — Backend 3", version="3.0.0", lifespan=lifespan)
DatabaseSession = Annotated[Session, Depends(get_session)]


@app.get("/masters", response_model=list[MasterRead])
def get_masters(session: DatabaseSession, specialization: str | None = None):
    query = select(Master).order_by(Master.id)
    if specialization is not None:
        query = query.where(Master.specialization == specialization)
    return session.scalars(query).all()


@app.get("/masters/{master_id}", response_model=MasterRead)
def get_master(master_id: int, session: DatabaseSession):
    master = session.get(Master, master_id)
    if master is None:
        raise HTTPException(status_code=404, detail="Master not found")
    return master


def category_response(category: dict) -> dict:
    return {
        **category,
        "servicesCount": sum(service["categoryId"] == category["id"] for service in SERVICES),
    }


@app.get("/categories")
def get_categories() -> list[dict]:
    return [category_response(category) for category in CATEGORIES]


@app.get("/categories/{category_id}")
def get_category(category_id: int) -> dict:
    category = next((item for item in CATEGORIES if item["id"] == category_id), None)
    if category is None:
        raise HTTPException(status_code=404, detail="Category not found")
    return category_response(category)


@app.get("/services")
def get_services() -> list[dict]:
    return SERVICES


@app.get("/services/{service_id}")
def get_service(service_id: int) -> dict:
    service = next((item for item in SERVICES if item["id"] == service_id), None)
    if service is None:
        raise HTTPException(status_code=404, detail="Service not found")
    return service
