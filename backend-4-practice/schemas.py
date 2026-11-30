from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field, StringConstraints

NonEmptyText = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=100)]


class MasterRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    specialization: str


class CategoryRead(BaseModel):
    id: int
    name: str
    servicesCount: int


class ServiceCreate(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    category_id: int = Field(alias="categoryId", gt=0, strict=True)
    title: NonEmptyText
    desc: NonEmptyText
    duration: int = Field(ge=30, le=180, strict=True, description="Продолжительность в минутах")
    price: float = Field(gt=0, allow_inf_nan=False, strict=True)


class ServiceRead(ServiceCreate):
    model_config = ConfigDict(from_attributes=True, populate_by_name=True)

    id: int
