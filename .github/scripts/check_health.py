"""Check the running OpenWayMap stack from outside Docker."""

import json
import os
from urllib.request import urlopen


def get(url: str) -> bytes:
    with urlopen(url, timeout=10) as response:
        print(f"GET {url} -> {response.status}", flush=True)
        if response.status != 200 or response.url != url:
            raise SystemExit(f"Expected HTTP 200 without redirects at {url}")
        return response.read()


def check_service(url: str, service: str) -> None:
    data = json.loads(get(url))
    if not isinstance(data, dict) or data.get("service") != service or data.get("status") != "UP":
        raise SystemExit(f"Expected {service} to report UP at {url}")
    print(f"{service} is UP")


def main() -> None:
    web = f"http://127.0.0.1:{os.getenv('OWM_WEB_PORT', '5173')}"
    api = f"http://127.0.0.1:{os.getenv('OWM_API_PORT', '8000')}"
    if b"<title>OpenWayMap</title>" not in get(f"{web}/"):
        raise SystemExit("Nginx did not serve the OpenWayMap page")

    for base in (api, f"{web}/api"):
        check_service(f"{base}/health", "api-ai")
        check_service(f"{base}/health/ingestor-router", "ingestor-router")


if __name__ == "__main__":
    main()
