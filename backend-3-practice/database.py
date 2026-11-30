"""Подключение к SQLite и начальное заполнение таблицы masters."""

import os
from pathlib import Path

from sqlalchemy import create_engine
from sqlalchemy.engine import Engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

BASE_DIR = Path(__file__).resolve().parent
DATABASE_URL = os.getenv("DATABASE_URL", f"sqlite:///{(BASE_DIR / 'salon.db').as_posix()}")


class Base(DeclarativeBase):
    pass


def make_engine(database_url: str) -> Engine:
    return create_engine(database_url, connect_args={"check_same_thread": False})


engine = make_engine(DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)


def get_session():
    with SessionLocal() as session:
        yield session


def initialize_database(bind: Engine = engine) -> None:
    from data import MASTERS
    from models import Master

    Base.metadata.create_all(bind)
    with Session(bind) as session:
        for values in MASTERS:
            if session.get(Master, values["id"]) is None:
                session.add(Master(**values))
        session.commit()
