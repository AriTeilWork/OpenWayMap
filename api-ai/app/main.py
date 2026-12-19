from contextlib import asynccontextmanager
from typing import Literal

import httpx
from fastapi import FastAPI, Request, Response, status
from pydantic import AnyHttpUrl, BaseModel, Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    ingestor_router_url: AnyHttpUrl = AnyHttpUrl("http://127.0.0.1:8080")
    ingestor_router_timeout_seconds: float = Field(default=2, gt=0, le=30)


class Health(BaseModel):
    service: str
    status: Literal["UP", "DOWN"]


@asynccontextmanager
async def lifespan(app: FastAPI):
    settings = Settings()
    async with httpx.AsyncClient(
        base_url=str(settings.ingestor_router_url),
        timeout=settings.ingestor_router_timeout_seconds,
        trust_env=False,
    ) as client:
        app.state.router_client = client
        yield


app = FastAPI(title="OpenWayMap API", version="0.1.0", lifespan=lifespan)


@app.get("/health", tags=["Health"])
async def health() -> Health:
    """Check api-ai independently of downstream services."""
    return Health(service="api-ai", status="UP")


@app.get(
    "/health/ingestor-router",
    tags=["Health"],
    responses={503: {"model": Health, "description": "Spring Boot is unavailable or unhealthy"}},
)
async def router_health(request: Request, response: Response) -> Health:
    """Check the Spring Boot Actuator health endpoint."""
    client: httpx.AsyncClient = request.app.state.router_client
    try:
        result = await client.get("/actuator/health")
        result.raise_for_status()
        body = result.json()
        if isinstance(body, dict) and body.get("status") == "UP":
            return Health(service="ingestor-router", status="UP")
    except (httpx.HTTPError, ValueError):
        pass

    response.status_code = status.HTTP_503_SERVICE_UNAVAILABLE
    return Health(service="ingestor-router", status="DOWN")
