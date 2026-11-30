"""SQLite: мастера, категории и услуги салона Pink Room."""

import os
from pathlib import Path

from sqlalchemy import create_engine, event
from sqlalchemy.engine import Engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

BASE_DIR = Path(__file__).resolve().parent
DATABASE_URL = os.getenv("DATABASE_URL", f"sqlite:///{(BASE_DIR / 'salon.db').as_posix()}")


class Base(DeclarativeBase):
    pass


def make_engine(database_url: str) -> Engine:
    result = create_engine(database_url, connect_args={"check_same_thread": False})

    @event.listens_for(result, "connect")
    def enable_foreign_keys(connection, connection_record):
        cursor = connection.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()

    return result


engine = make_engine(DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)


def get_session():
    with SessionLocal() as session:
        yield session


def initialize_database(bind: Engine = engine) -> None:
    from data import CATEGORIES, MASTERS, SERVICES
    from models import Category, Master, Service

    Base.metadata.create_all(bind)
    with Session(bind) as session:
        for values in MASTERS:
            if session.get(Master, values["id"]) is None:
                session.add(Master(**values))
        for values in CATEGORIES:
            if session.get(Category, values["id"]) is None:
                session.add(Category(**values))
        session.flush()
        for values in SERVICES:
            if session.get(Service, values["id"]) is None:
                service_values = dict(values)
                service_values["category_id"] = service_values.pop("categoryId")
                session.add(Service(**service_values))
        session.commit()
