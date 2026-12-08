import os
import httpx
from datetime import datetime, timezone
from urllib.parse import urlparse
from concurrent.futures import ThreadPoolExecutor
from tavily import TavilyClient
from config.settings import settings


def normalize(title, url, description, provider):
    parsed = urlparse(url)

    if parsed.scheme not in ("http", "https"):
        return None

    if not parsed.hostname:
        return None

    return {
        "title": str(title)[:300],
        "url": url,
        "description": str(description)[:1500],
        "source": parsed.hostname,
        "provider": provider,
        "retrieved_at": datetime.now(
            timezone.utc
        ).isoformat(),
        "verified": False,
        "result_type": "external_search_result"
    }


def search_tavily(query):
    key = os.getenv("TAVILY_API_KEY")

    if not key:
        raise RuntimeError("Tavily key missing")

    client = TavilyClient(api_key=key)

    response = client.search(
        query=query,
        search_depth="advanced",
        max_results=10
    )

    return [
        normalize(
            item.get("title", ""),
            item.get("url", ""),
            item.get("content", ""),
            "Tavily"
        )
        for item in response.get("results", [])
    ]


def search_serper(query):
    key = os.getenv("SERPER_API_KEY")

    if not key:
        raise RuntimeError("Serper key missing")

    response = httpx.post(
        "https://google.serper.dev/search",
        headers={
            "X-API-KEY": key,
            "Content-Type": "application/json"
        },
        json={
            "q": query,
            "gl": "in",
            "hl": "en",
            "num": 10
        },
        timeout=20
    )

    response.raise_for_status()

    return [
        normalize(
            item.get("title", ""),
            item.get("link", ""),
            item.get("snippet", ""),
            "Serper"
        )
        for item in response.json().get("organic", [])
    ]


def search_external_properties(message):

    requirement = message[:500]

    queries = [
        requirement + " property listings India",
        requirement + " site:99acres.com",
        requirement + " site:magicbricks.com",
        requirement + " site:housing.com",
        requirement + " site:nobroker.in"
    ]

    results = []
    failed = []

    with ThreadPoolExecutor(max_workers=6) as pool:

        tasks = [
            (
                "Tavily",
                pool.submit(search_tavily, queries[0])
            )
        ]

        for query in queries:
            tasks.append((
                "Serper",
                pool.submit(search_serper, query)
            ))

        for provider, task in tasks:
            try:
                results.extend(task.result())
            except Exception as error:
                failed.append(provider)
                print(
                    "Search failed:",
                    provider,
                    type(error).__name__
                )

    unique = []
    seen = set()

    for item in results:

        if not item:
            continue

        key = item["url"].split("#")[0].rstrip("/")

        if key in seen:
            continue

        seen.add(key)
        unique.append(item)

    print("LIVE WEB RESULTS:", len(unique))

    return {
        "results": unique[:30],
        "failed_providers": list(set(failed))
    }
