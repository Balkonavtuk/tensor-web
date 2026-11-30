"""Учебный каталог услуг Pink Room. В следующих практиках данные переедут в БД."""

CATEGORIES = [
    {"id": 1, "name": "Стрижки и укладки"},
    {"id": 2, "name": "Маникюр и педикюр"},
    {"id": 3, "name": "Брови и ресницы"},
    {"id": 4, "name": "Спа-процедуры"},
]

SERVICES = [
    {"id": 1, "categoryId": 1, "title": "Женская стрижка", "desc": "Стрижка и сушка волос", "duration": 60, "price": 2000.0},
    {"id": 2, "categoryId": 1, "title": "Мужская стрижка", "desc": "Стрижка и оформление", "duration": 30, "price": 1200.0},
    {"id": 3, "categoryId": 1, "title": "Укладка", "desc": "Укладка по форме стрижки", "duration": 45, "price": 1500.0},
    {"id": 4, "categoryId": 1, "title": "Окрашивание", "desc": "Окрашивание волос в один тон", "duration": 120, "price": 4500.0},
    {"id": 5, "categoryId": 1, "title": "Вечерняя причёска", "desc": "Причёска для особого случая", "duration": 90, "price": 3000.0},
    {"id": 6, "categoryId": 2, "title": "Классический маникюр", "desc": "Обработка ногтей и кутикулы", "duration": 45, "price": 1000.0},
    {"id": 7, "categoryId": 2, "title": "Аппаратный маникюр", "desc": "Бережный аппаратный уход", "duration": 60, "price": 1300.0},
    {"id": 8, "categoryId": 2, "title": "Маникюр с покрытием", "desc": "Маникюр и покрытие гель-лаком", "duration": 90, "price": 2000.0},
    {"id": 9, "categoryId": 2, "title": "Педикюр", "desc": "Комплексный уход за стопами", "duration": 60, "price": 1800.0},
    {"id": 10, "categoryId": 2, "title": "Педикюр с покрытием", "desc": "Педикюр и покрытие гель-лаком", "duration": 90, "price": 2500.0},
    {"id": 11, "categoryId": 3, "title": "Коррекция бровей", "desc": "Создание формы бровей", "duration": 30, "price": 600.0},
    {"id": 12, "categoryId": 3, "title": "Окрашивание бровей", "desc": "Подбор оттенка и окрашивание", "duration": 30, "price": 800.0},
    {"id": 13, "categoryId": 3, "title": "Ламинирование бровей", "desc": "Долговременная укладка бровей", "duration": 45, "price": 1500.0},
    {"id": 14, "categoryId": 3, "title": "Ламинирование ресниц", "desc": "Изгиб и уход за ресницами", "duration": 60, "price": 1800.0},
    {"id": 15, "categoryId": 4, "title": "Расслабляющий массаж", "desc": "Массаж для снятия напряжения", "duration": 60, "price": 2500.0},
    {"id": 16, "categoryId": 4, "title": "Массаж лица", "desc": "Тонизирующий массаж лица", "duration": 30, "price": 1200.0},
    {"id": 17, "categoryId": 4, "title": "Обертывание", "desc": "Увлажняющий уход за телом", "duration": 60, "price": 2200.0},
    {"id": 18, "categoryId": 4, "title": "Спа-программа", "desc": "Комплекс процедур для отдыха", "duration": 120, "price": 4000.0},
]

MASTERS = [
    {"id": 1, "name": "Анна", "specialization": "Парикмахер"},
    {"id": 2, "name": "Мария", "specialization": "Визажист"},
]
