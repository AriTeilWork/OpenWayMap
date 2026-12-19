# OpenWayMap web

React, TypeScript, Vite and React Leaflet. The initial map opens in Vaasa, Finland
at `63.095, 21.616` and zoom level 13. Select **Vaasa, Finland** to reset the view.

## Local development

Use Node.js 22.12+ and npm. From this directory, install the locked dependencies
on a fresh checkout, then start Vite.

```powershell
npm ci
npm run dev
```

Open [the web app](http://localhost:5173). The map works when the backend is offline.
For both services, follow the [local startup instructions](../api-ai/README.md).
The default FastAPI URL is `http://127.0.0.1:8000`. To change it, copy `.env.example`
to `.env`, set `API_AI_URL` and restart Vite.

## Health checks

The header checks both services at startup, every 30 seconds and on refresh.
Each request has a five-second timeout. FastAPI checks the internal Spring Boot
Actuator endpoint. The browser only needs access to the following proxy paths.

| Browser request | FastAPI path | Service |
| --- | --- | --- |
| `GET /api/health` | `/health` | api-ai |
| `GET /api/health/ingestor-router` | `/health/ingestor-router` | ingestor-router |

A valid `UP` response displays **Online**. **Offline** indicates a reported
`DOWN` status or an unreachable API. The router displays **Unknown** if FastAPI
cannot provide its status.

## Build and preview

```powershell
npm run build
npm run preview
```

The build runs the TypeScript checks and writes static files to `dist/`.
Vite proxies the two paths during development and preview. When serving the
static files separately, configure the same two path mappings on the web server.

## Map data

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).
Keep the attribution visible and follow the [tile usage policy](https://operations.osmfoundation.org/policies/tiles/).
The map uses the public raster tile service for interactive viewing.
