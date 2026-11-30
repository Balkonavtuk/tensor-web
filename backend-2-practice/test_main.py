import unittest

from fastapi.testclient import TestClient

from main import app


class CategoryTests(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(app)

    def test_categories_match_assignment(self):
        response = self.client.get("/categories")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), [
            {"id": 1, "name": "Стрижки и укладки", "servicesCount": 5},
            {"id": 2, "name": "Маникюр и педикюр", "servicesCount": 5},
            {"id": 3, "name": "Брови и ресницы", "servicesCount": 4},
            {"id": 4, "name": "Спа-процедуры", "servicesCount": 4},
        ])

    def test_category_detail(self):
        response = self.client.get("/categories/1")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"id": 1, "name": "Стрижки и укладки", "servicesCount": 5})

    def test_missing_category(self):
        response = self.client.get("/categories/999")
        self.assertEqual(response.status_code, 404)
        self.assertEqual(response.json(), {"detail": "Category not found"})

    def test_counts_match_service_catalog(self):
        services = self.client.get("/services").json()
        for category in self.client.get("/categories").json():
            self.assertEqual(category["servicesCount"], sum(
                service["categoryId"] == category["id"] for service in services
            ))


if __name__ == "__main__":
    unittest.main()
