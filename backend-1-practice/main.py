"""Задание 1. Запись клиента в салон Pink Room. Python 3.10+."""

import re
from dataclasses import dataclass
from datetime import time as Time


@dataclass
class Master:
    master_id: int
    name: str
    specialization: str


@dataclass
class Service:
    service_id: int
    title: str


@dataclass
class Appoinment:
    # Написание Appoinment сохранено из условия задания.
    id: int
    client_name: str
    master_id: int
    service_id: int
    time: str


masters = [
    Master(1, "Анна", "Парикмахер"),
    Master(2, "Мария", "Визажист"),
]
services = [Service(1, "Женская стрижка"), Service(2, "Мужская стрижка")]
appointments: list[Appoinment] = []


def get_master(master_id: int) -> Master | None:
    return next((master for master in masters if master.master_id == master_id), None)


def get_service(service_id: int) -> Service | None:
    return next((service for service in services if service.service_id == service_id), None)


def create_appointment(
    client_name: str, master_id: int, service_id: int, time: str
) -> Appoinment | None:
    """Создать запись; при некорректных данных или занятом времени вернуть None."""
    if not isinstance(client_name, str) or not client_name.strip():
        return None
    if type(master_id) is not int or type(service_id) is not int:
        return None
    master = get_master(master_id)
    service = get_service(service_id)
    if master is None or service is None:
        return None
    if not isinstance(time, str) or not re.fullmatch(r"(?:[01][0-9]|2[0-3]):[0-5][0-9]", time):
        return None
    if not Time(8, 0) <= Time.fromisoformat(time) <= Time(20, 0):
        return None
    # Сохраняем описанное в условии правило: одно время нельзя занять дважды.
    if any(item.time == time for item in appointments):
        return None

    appointment = Appoinment(
        id=max((item.id for item in appointments), default=0) + 1,
        client_name=client_name.strip(),
        master_id=master.master_id,
        service_id=service.service_id,
        time=time,
    )
    appointments.append(appointment)
    return appointment


def main() -> None:
    appointments.clear()
    first_appointment = create_appointment("Иванова А.А.", 1, 1, "10:00")
    second_appointment = create_appointment("Петрова А.А.", 1, 1, "11:00")
    print("Список записей:")
    for appointment in appointments:
        print(appointment.client_name, appointment.time)

    # Отдельные сценарии начинают с пустого списка, как в ожидаемом результате.
    appointments.clear()
    no_correct_appointment = create_appointment("", 1, 1, "12:00")
    print("Количество записей после пустого имени:", len(appointments))
    appointments.clear()
    no_correct_appointment = create_appointment("Сидорова А.А.", 1, 1, "00:00")
    print("Количество записей после времени 00:00:", len(appointments))


if __name__ == "__main__":
    main()
