# CI-CD

## Запуск

Потрібен Node.js 22.13 або новіший і Docker Compose.

```bash
export POSTGRES_PASSWORD='change-this-local-password'
docker compose up --build
```

Відкрийте `http://localhost:8080`. PostgreSQL запускається окремим контейнером,
а дані зберігаються у Docker volume `pgdata`. Для production встановіть
надійний `POSTGRES_PASSWORD`.

Compose-параметри:

- `POSTGRES_DB` — назва бази, типово `focus`.
- `POSTGRES_USER` — користувач БД, типово `focus`.
- `POSTGRES_PASSWORD` — обов'язковий пароль.
- `APP_PORT` — порт застосунку на хості, типово `8080`.

У контейнері застосунку підключення налаштоване через `PGHOST=db`,
`PGPORT=5432`, `PGDATABASE`, `PGUSER` і `PGPASSWORD`. PostgreSQL доступний з
хоста на `localhost:5432`, але не відкритий на зовнішніх мережевих інтерфейсах.

## Production

```bash
npm run build
npm start
```

Для підключення до PostgreSQL задайте `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER`
і `PGPASSWORD`, або передайте `DATABASE_URL`.

## API

- `GET /api/tasks` — список завдань.
- `POST /api/tasks` — створення завдання з JSON-телом `{"title":"Назва"}`.
- `PATCH /api/tasks/:id` — зміна стану з JSON-телом `{"done":true}`.
