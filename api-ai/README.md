# OpenWayMap · api-ai

FastAPI service for OpenWayMap. The initial version exposes two health checks.
The GraphQL, PostgreSQL and Redis clients are installed for later use.

## Local startup on Windows

Run these commands from `api-ai` in PowerShell with Python 3.12 and uv.

```powershell
uv sync --locked --python 3.12
uv run --locked uvicorn app.main:app --reload
```

Open [Swagger UI](http://127.0.0.1:8000/docs) or [OpenAPI JSON](http://127.0.0.1:8000/openapi.json).
The API starts independently of Spring Boot. To override the router URL or the
two-second HTTP timeout, copy `.env.example` to `.env` and restart FastAPI.

## Check both services

In a second PowerShell terminal, start from `api-ai` with JDK 21.
For a local check before PostgreSQL and Redis are configured, run the existing
Spring Boot application with these temporary options.

```powershell
Set-Location ..\ingestor-router
.\gradlew.bat bootJar
java -jar .\build\libs\ingestor-router-0.0.1-SNAPSHOT.jar `
  --server.address=127.0.0.1 `
  --spring.autoconfigure.exclude=org.springframework.boot.jdbc.autoconfigure.DataSourceAutoConfiguration `
  --management.health.redis.enabled=false
```

| Request | Expected response |
| --- | --- |
| [GET /health](http://127.0.0.1:8000/health) | `200 UP` when FastAPI is running |
| [GET /health/ingestor-router](http://127.0.0.1:8000/health/ingestor-router) | `200 UP` when Spring Boot returns a successful response with `status: UP` from `/actuator/health`. Otherwise `503 DOWN`. |

The local options skip the database and Redis checks for this run only.
Remove them once the Spring Boot data sources are configured.
