"""Задание 4. Создание услуг с валидацией Pydantic и сохранением в SQLite."""

from contextlib import asynccontextmanager
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from database import get_session, initialize_database
from models import Category, Master, Service
from schemas import CategoryRead, MasterRead, ServiceCreate, ServiceRead


@asynccontextmanager
async def lifespan(app: FastAPI):
    initialize_database()
    yield


app = FastAPI(title="Pink Room — Backend 4", version="4.0.0", lifespan=lifespan)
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


@app.get("/categories", response_model=list[CategoryRead])
def get_categories(session: DatabaseSession):
    query = (
        select(Category.id, Category.name, func.count(Service.id).label("servicesCount"))
        .outerjoin(Service, Service.category_id == Category.id)
        .group_by(Category.id, Category.name)
        .order_by(Category.id)
    )
    return [dict(row._mapping) for row in session.execute(query)]


@app.get("/categories/{category_id}", response_model=CategoryRead)
def get_category(category_id: int, session: DatabaseSession):
    category = session.get(Category, category_id)
    if category is None:
        raise HTTPException(status_code=404, detail="Category not found")
    count = session.scalar(select(func.count(Service.id)).where(Service.category_id == category_id))
    return {"id": category.id, "name": category.name, "servicesCount": count}


@app.get("/services", response_model=list[ServiceRead])
def get_services(session: DatabaseSession):
    return session.scalars(select(Service).order_by(Service.id)).all()


@app.get("/services/{service_id}", response_model=ServiceRead)
def get_service(service_id: int, session: DatabaseSession):
    service = session.get(Service, service_id)
    if service is None:
        raise HTTPException(status_code=404, detail="Service not found")
    return service


@app.post("/services", response_model=ServiceRead, status_code=status.HTTP_201_CREATED)
def create_service(payload: ServiceCreate, session: DatabaseSession):
    if session.get(Category, payload.category_id) is None:
        raise HTTPException(status_code=404, detail="Category not found")
    service = Service(**payload.model_dump())
    session.add(service)
    session.commit()
    session.refresh(service)
    return service
