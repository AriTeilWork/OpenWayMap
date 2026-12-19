# OpenWayMap
An open-source mobility API designed to integrate, normalize, and aggregate multiple public transport APIs into a unified interface, with AI integration capabilities to simplify journey planning, travel, and leisure activities across Finland.

## Run locally with Docker Compose

Start Docker with Linux containers. From the repository root, run

```sh
docker compose up --build --wait
```

Open [the map](http://127.0.0.1:5173) or [FastAPI Swagger UI](http://127.0.0.1:8000/docs).
The first build downloads the dependencies. Subsequent builds reuse Docker's cache.

| Service | Local access |
| --- | --- |
| `web` | [React map served by Nginx](http://127.0.0.1:5173) |
| `api-ai` | [FastAPI health](http://127.0.0.1:8000/health) |
| `ingestor-router` | [Spring Boot health through FastAPI](http://127.0.0.1:8000/health/ingestor-router) |
| `postgres` | PostgreSQL 17 on the Compose network, with a named data volume |
| `redis` | Redis 7.4 on the Compose network, with an in-memory cache |

Nginx forwards the two web health requests to FastAPI. FastAPI checks Spring Boot
through Actuator. Spring Boot waits for PostgreSQL and Redis and runs Flyway at startup.
Only the map and FastAPI publish ports, both on the loopback interface.

The defaults are for local development. To change the ports or database password,
copy [`.env.example`](.env.example) to `.env` in the repository root before the
first start. PostgreSQL uses the initial password when creating its data volume.
Changing the environment file later does not rotate the stored password.

```sh
docker compose ps
docker compose logs -f ingestor-router
docker compose down
```

Stopping with `docker compose down` preserves the PostgreSQL volume. The Redis cache
is cleared when Redis stops.

For development outside Docker, see the [API and router](api-ai/README.md)
and [web](web/README.md) instructions.
