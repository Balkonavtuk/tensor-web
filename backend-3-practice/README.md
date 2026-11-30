# Backend 3. SQLAlchemy и SQLite — Pink Room

Продолжение второй практики: методы категорий и услуг сохранены, мастера хранятся в SQLite. Каждая папка самостоятельна. Требуется Python 3.10+.

## Запуск в PowerShell

Из папки `backend-3-practice`:

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn main:app --reload
```

При старте создаётся файл `salon.db` рядом с `database.py` и таблица `masters`. Начальные записи: Анна — Парикмахер, Мария — Визажист. Повторный запуск не дублирует записи и не перезаписывает изменения существующих мастеров. При необходимости можно указать другой SQLite-файл через переменную окружения `DATABASE_URL`.

Документация: http://127.0.0.1:8000/docs.

Если команда `python` недоступна, на этом компьютере замените первую команду на `& "$env:LOCALAPPDATA\Programs\Python\Python312\python.exe" -m venv .venv`. Остальные команды выполняются без изменений.

## Методы

| Метод | Адрес | Результат |
| --- | --- | --- |
| GET | `/masters` | Все мастера из базы |
| GET | `/masters?specialization=Парикмахер` | Фильтрация на стороне БД по точному значению специализации |
| GET | `/masters/1` | Мастер с указанным id |
| GET | `/masters/999` | 404, `{"detail":"Master not found"}` |
| GET | `/categories`, `/categories/1` | Категории из предыдущей практики |
| GET | `/services`, `/services/1` | Каталог из предыдущей практики |

Если специализация не найдена, ответ — пустой список с кодом 200. Поля мастера: `id`, `name`, `specialization`. Данные мастеров извлекаются через SQLAlchemy; список в `data.py` используется только для начального заполнения базы. Категории и услуги пока остаются в памяти, их перенос выполнен в четвёртой практике.

```powershell
Invoke-RestMethod http://127.0.0.1:8000/masters
Invoke-RestMethod 'http://127.0.0.1:8000/masters?specialization=Парикмахер'
Invoke-RestMethod http://127.0.0.1:8000/masters/1
```

## Проверка

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
.\.venv\Scripts\python.exe -m unittest -v
```

Тесты используют отдельную временную SQLite-базу, проверяют фильтрацию, 404, чтение новых строк из БД и повторное заполнение без дубликатов. Рабочая база не изменяется.

Структура: `models.py` — SQLAlchemy-модель, `database.py` — подключение и сессии, `schemas.py` — формат ответа, `main.py` — маршруты, `data.py` — начальные данные. Для учебной схемы таблица создаётся через `Base.metadata.create_all`; миграции Alembic условиями этой практики не требуются.

Для сдачи подойдёт ссылка на папку в репозитории или ZIP всей папки без `.venv`, `__pycache__` и локальной `salon.db`.
