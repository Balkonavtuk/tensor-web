import tempfile
import unittest
from pathlib import Path

from fastapi.testclient import TestClient
from sqlalchemy import select
from sqlalchemy.orm import Session

from database import get_session, initialize_database, make_engine
from main import app
from models import Master


class MasterTests(unittest.TestCase):
    def setUp(self):
        self.directory = tempfile.TemporaryDirectory()
        self.engine = make_engine(f"sqlite:///{Path(self.directory.name).as_posix()}/test.db")
        initialize_database(self.engine)

        def test_session():
            with Session(self.engine) as session:
                yield session

        app.dependency_overrides[get_session] = test_session
        # Схема создана выше в отдельном файле: рабочая salon.db не затрагивается.
        self.client = TestClient(app)

    def tearDown(self):
        self.client.close()
        app.dependency_overrides.clear()
        self.engine.dispose()
        self.directory.cleanup()

    def test_list_masters(self):
        response = self.client.get("/masters")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), [
            {"id": 1, "name": "Анна", "specialization": "Парикмахер"},
            {"id": 2, "name": "Мария", "specialization": "Визажист"},
        ])

    def test_specialization_filter(self):
        response = self.client.get("/masters", params={"specialization": "Парикмахер"})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), [{"id": 1, "name": "Анна", "specialization": "Парикмахер"}])
        self.assertEqual(self.client.get("/masters", params={"specialization": "Нет такой"}).json(), [])

    def test_master_detail_and_missing_master(self):
        self.assertEqual(self.client.get("/masters/1").json(), {
            "id": 1, "name": "Анна", "specialization": "Парикмахер"
        })
        missing = self.client.get("/masters/999")
        self.assertEqual(missing.status_code, 404)
        self.assertEqual(missing.json(), {"detail": "Master not found"})

    def test_endpoint_reads_changes_from_database(self):
        with Session(self.engine) as session:
            session.add(Master(id=3, name="Ольга", specialization="Парикмахер"))
            session.commit()
        response = self.client.get("/masters", params={"specialization": "Парикмахер"})
        self.assertEqual([item["name"] for item in response.json()], ["Анна", "Ольга"])

    def test_initialization_does_not_duplicate_or_overwrite_masters(self):
        with Session(self.engine) as session:
            session.get(Master, 1).name = "Анна Иванова"
            session.commit()
        initialize_database(self.engine)
        with Session(self.engine) as session:
            self.assertEqual(len(session.scalars(select(Master)).all()), 2)
            self.assertEqual(session.get(Master, 1).name, "Анна Иванова")

    def test_categories_are_preserved(self):
        response = self.client.get("/categories/1")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["servicesCount"], 5)


if __name__ == "__main__":
    unittest.main()
