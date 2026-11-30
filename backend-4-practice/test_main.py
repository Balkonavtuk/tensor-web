import tempfile
import unittest
from pathlib import Path

from fastapi.testclient import TestClient
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from database import get_session, initialize_database, make_engine
from main import app
from models import Category, Service

VALID_SERVICE = {
    "categoryId": 3,
    "title": "Наращивание ресниц",
    "desc": "Огромные ресницы уже через 30 минут",
    "duration": 30,
    "price": 1500.00,
}


class ServiceTests(unittest.TestCase):
    def setUp(self):
        self.directory = tempfile.TemporaryDirectory()
        self.database_url = f"sqlite:///{Path(self.directory.name).as_posix()}/test.db"
        self.engine = make_engine(self.database_url)
        initialize_database(self.engine)

        def test_session():
            with Session(self.engine) as session:
                yield session

        app.dependency_overrides[get_session] = test_session
        # Инициализируем временную БД явно, не запускаем lifespan рабочей salon.db.
        self.client = TestClient(app)

    def tearDown(self):
        self.client.close()
        app.dependency_overrides.clear()
        self.engine.dispose()
        self.directory.cleanup()

    def service_count(self):
        with Session(self.engine) as session:
            return session.scalar(select(func.count(Service.id)))

    def test_valid_service_returns_201_and_is_saved(self):
        response = self.client.post("/services", json=VALID_SERVICE)
        self.assertEqual(response.status_code, 201)
        result = response.json()
        self.assertEqual({key: result[key] for key in VALID_SERVICE}, VALID_SERVICE)
        self.assertIsInstance(result["id"], int)
        self.assertNotIn("category_id", result)
        with Session(self.engine) as session:
            saved = session.get(Service, result["id"])
            self.assertEqual(saved.title, VALID_SERVICE["title"])
            self.assertEqual(saved.category_id, 3)
        self.assertEqual(self.client.get(f"/services/{result['id']}").json(), result)
        self.assertIn(result, self.client.get("/services").json())

    def test_assignment_invalid_examples_return_422_without_inserts(self):
        initial_count = self.service_count()
        for changes in [
            {"price": "бесплатно"},
            {"desc": "", "duration": 0, "price": -1500.00},
        ]:
            response = self.client.post("/services", json={**VALID_SERVICE, **changes})
            self.assertEqual(response.status_code, 422)
            self.assertEqual(self.service_count(), initial_count)

    def test_each_constraint_is_validated_independently(self):
        invalid_values = {
            "categoryId": [None, 0, -1, "3", 3.5, True],
            "title": [None, "", "   ", "а" * 101, 123],
            "desc": [None, "", "\t\n ", "а" * 101, 123],
            "duration": [None, 0, 29, 181, 30.5, "30", True],
            "price": [None, 0, -1, "бесплатно", "1500", True],
        }
        initial_count = self.service_count()
        for field, values in invalid_values.items():
            for value in values:
                with self.subTest(field=field, value=value):
                    response = self.client.post("/services", json={**VALID_SERVICE, field: value})
                    self.assertEqual(response.status_code, 422)
                    self.assertEqual(self.service_count(), initial_count)

    def test_all_fields_are_required(self):
        for field in VALID_SERVICE:
            with self.subTest(missing=field):
                payload = dict(VALID_SERVICE)
                del payload[field]
                self.assertEqual(self.client.post("/services", json=payload).status_code, 422)
        self.assertEqual(self.service_count(), 18)

    def test_boundary_values_are_accepted(self):
        for duration in [30, 180]:
            response = self.client.post("/services", json={
                **VALID_SERVICE, "duration": duration, "title": "а" * 100,
                "desc": "б" * 100, "price": 0.01,
            })
            self.assertEqual(response.status_code, 201)

    def test_whitespace_is_trimmed(self):
        response = self.client.post("/services", json={
            **VALID_SERVICE, "title": "  Услуга  ", "desc": "  Описание  "
        })
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json()["title"], "Услуга")
        self.assertEqual(response.json()["desc"], "Описание")

    def test_unknown_category_returns_404_without_insert(self):
        response = self.client.post("/services", json={**VALID_SERVICE, "categoryId": 999})
        self.assertEqual(response.status_code, 404)
        self.assertEqual(response.json(), {"detail": "Category not found"})
        self.assertEqual(self.service_count(), 18)

    def test_category_counts_change_after_insert(self):
        self.assertEqual(self.client.get("/categories/3").json()["servicesCount"], 4)
        self.assertEqual(self.client.post("/services", json=VALID_SERVICE).status_code, 201)
        self.assertEqual(self.client.get("/categories/3").json()["servicesCount"], 5)
        categories = self.client.get("/categories").json()
        self.assertEqual([item["servicesCount"] for item in categories], [5, 5, 5, 4])

    def test_empty_category_is_included_with_zero_count(self):
        with Session(self.engine) as session:
            session.add(Category(id=5, name="Новая категория"))
            session.commit()
        self.assertIn({"id": 5, "name": "Новая категория", "servicesCount": 0},
                      self.client.get("/categories").json())

    def test_saved_service_survives_reopening_and_initialization(self):
        result = self.client.post("/services", json=VALID_SERVICE).json()
        self.engine.dispose()
        reopened = make_engine(self.database_url)
        try:
            initialize_database(reopened)
            with Session(reopened) as session:
                self.assertEqual(session.get(Service, result["id"]).title, VALID_SERVICE["title"])
                self.assertEqual(session.scalar(select(func.count(Service.id))), 19)
        finally:
            reopened.dispose()

    def test_database_enforces_category_foreign_key(self):
        with Session(self.engine) as session:
            session.add(Service(category_id=999, title="Услуга", desc="Описание", duration=30, price=1))
            with self.assertRaises(IntegrityError):
                session.commit()
            session.rollback()

    def test_previous_endpoints_are_preserved(self):
        response = self.client.get("/masters", params={"specialization": "Парикмахер"})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), [{"id": 1, "name": "Анна", "specialization": "Парикмахер"}])
        self.assertEqual(self.client.get("/masters/1").status_code, 200)
        for path in ["/masters/999", "/categories/999", "/services/999"]:
            self.assertEqual(self.client.get(path).status_code, 404)


if __name__ == "__main__":
    unittest.main()
