# Backend 2. От Python к Web API — Pink Room

Вторая практика того же салона из фронтенда. Категории и услуги пока хранятся в `data.py`. Папка самостоятельная, соседние решения для запуска не нужны. Требуется Python 3.10+.

## Запуск в PowerShell

Из папки `backend-2-practice`:

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn main:app --reload
```

Сервер: http://127.0.0.1:8000. Интерактивная документация и выполнение запросов: http://127.0.0.1:8000/docs. Активация окружения не требуется.

Если команда `python` недоступна, на этом компьютере замените первую команду на `& "$env:LOCALAPPDATA\Programs\Python\Python312\python.exe" -m venv .venv`. Остальные команды выполняются без изменений.

## Методы

| Метод | Адрес | Результат |
| --- | --- | --- |
| GET | `/categories` | Четыре категории с `id`, `name`, `servicesCount` |
| GET | `/categories/1` | Одна категория |
| GET | `/categories/999` | 404, `{"detail":"Category not found"}` |
| GET | `/services` | Каталог услуг |
| GET | `/services/1` | Одна услуга; для отсутствующей — 404 |

Количество услуг вычисляется из каталога: 5, 5, 4, 4, как в примере задания. Некорректный тип идентификатора, например `/categories/abc`, возвращает 422.

```powershell
Invoke-RestMethod http://127.0.0.1:8000/categories
Invoke-RestMethod http://127.0.0.1:8000/categories/1
```

## Проверка

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
.\.venv\Scripts\python.exe -m unittest -v
```

Фронтенд четвёртой практики пока использует собственный имитационный API `/api/booking/today` и `/api/slots`. Это отдельные маршруты календаря; подключение фронтенда к новому API ещё не входит в задание. Эта практика создаёт каталог того же салона.

Для сдачи используйте ссылку на эту папку в репозитории. Вариант одного `.py` здесь не используется: каталог вынесен в отдельный модуль.
