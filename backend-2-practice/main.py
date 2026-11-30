"""Задание 2. HTTP API салона Pink Room. Данные хранятся в Python."""

from fastapi import FastAPI, HTTPException

from data import CATEGORIES, SERVICES

app = FastAPI(title="Pink Room — Backend 2", version="2.0.0")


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
