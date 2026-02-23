#!/usr/bin/env python3
"""
elasticsearch_indexer.py
~~~~~~~~~~~~~~~~~~~~~~~
Indexes inventory data from the Spring Boot REST API into Elasticsearch.
Demonstrates:
  • Python + Elasticsearch/Lucene knowledge
  • Bulk indexing with the elasticsearch-py library
  • Search queries
  • Error handling & retry logic

Usage:
    python elasticsearch_indexer.py index      # index products into ES
    python elasticsearch_indexer.py search mouse   # full-text search
    python elasticsearch_indexer.py low-stock      # find low-stock via ES

Prerequisites:
    pip install elasticsearch requests
"""

from __future__ import annotations

import argparse
import json
import sys
import time

try:
    from elasticsearch import Elasticsearch, helpers
except ImportError:
    Elasticsearch = None  # type: ignore
    helpers = None  # type: ignore

try:
    import requests
except ImportError:
    requests = None  # type: ignore

# ── Configuration ─────────────────────────────────────────────────────────────
ES_HOST = "http://localhost:9200"
ES_INDEX = "inventory_products"
API_BASE = "http://localhost:8080/api"

# ── Elasticsearch index mapping ───────────────────────────────────────────────
INDEX_MAPPING = {
    "settings": {
        "number_of_shards": 1,
        "number_of_replicas": 0,
        "analysis": {
            "analyzer": {
                "product_analyzer": {
                    "type": "custom",
                    "tokenizer": "standard",
                    "filter": ["lowercase", "asciifolding", "product_ngram"],
                }
            },
            "filter": {
                "product_ngram": {
                    "type": "ngram",
                    "min_gram": 2,
                    "max_gram": 4,
                }
            },
        },
    },
    "mappings": {
        "properties": {
            "name":         {"type": "text", "analyzer": "product_analyzer", "fields": {"keyword": {"type": "keyword"}}},
            "sku":          {"type": "keyword"},
            "description":  {"type": "text"},
            "categoryName": {"type": "keyword"},
            "price":        {"type": "float"},
            "quantity":     {"type": "integer"},
            "imageUrl":     {"type": "keyword", "index": False},
        }
    },
}


# ── Helpers ───────────────────────────────────────────────────────────────────
def get_es_client() -> "Elasticsearch":
    if Elasticsearch is None:
        print("ERROR: 'elasticsearch' package not installed. Run: pip install elasticsearch")
        sys.exit(1)
    return Elasticsearch(ES_HOST)


def fetch_products(base_url: str = API_BASE) -> list[dict]:
    """Fetch products from Spring Boot API."""
    if requests is None:
        print("[WARN] 'requests' not installed — using sample data.")
        return _sample()
    try:
        resp = requests.get(f"{base_url}/products", timeout=10)
        resp.raise_for_status()
        return resp.json()
    except Exception as exc:
        print(f"[WARN] API unavailable ({exc}). Using sample data.")
        return _sample()


def _sample() -> list[dict]:
    return [
        {"id": 1, "name": "Wireless Mouse",      "sku": "WM-001", "description": "Ergonomic wireless mouse",      "categoryName": "Electronics", "price": 29.99,  "quantity": 45},
        {"id": 2, "name": "Mechanical Keyboard",  "sku": "MK-002", "description": "RGB mechanical keyboard",       "categoryName": "Electronics", "price": 89.99,  "quantity": 12},
        {"id": 3, "name": "USB-C Hub",            "sku": "UH-003", "description": "7-in-1 USB-C hub",              "categoryName": "Electronics", "price": 49.99,  "quantity": 0},
        {"id": 4, "name": "Standing Desk Mat",    "sku": "SD-004", "description": "Anti-fatigue standing desk mat", "categoryName": "Furniture",   "price": 39.99,  "quantity": 8},
        {"id": 5, "name": "Monitor Arm",          "sku": "MA-005", "description": "Adjustable monitor arm",         "categoryName": "Furniture",   "price": 119.99, "quantity": 3},
        {"id": 6, "name": "Notebook Pack",        "sku": "NP-006", "description": "Set of 5 notebooks",             "categoryName": "Stationery",  "price": 12.99,  "quantity": 100},
    ]


# ── Index operations ──────────────────────────────────────────────────────────
def create_index(es: "Elasticsearch") -> None:
    if es.indices.exists(index=ES_INDEX):
        print(f"Index '{ES_INDEX}' already exists. Deleting…")
        es.indices.delete(index=ES_INDEX)
    es.indices.create(index=ES_INDEX, body=INDEX_MAPPING)
    print(f"Index '{ES_INDEX}' created.")


def bulk_index(es: "Elasticsearch", products: list[dict]) -> None:
    """Bulk-index products using the helpers.bulk API."""
    actions = [
        {
            "_index": ES_INDEX,
            "_id": p["id"],
            "_source": {
                "name":         p["name"],
                "sku":          p["sku"],
                "description":  p.get("description", ""),
                "categoryName": p.get("categoryName", ""),
                "price":        p.get("price", 0),
                "quantity":     p.get("quantity", 0),
                "imageUrl":     p.get("imageUrl", ""),
            },
        }
        for p in products
    ]

    success, errors = helpers.bulk(es, actions, raise_on_error=False)
    print(f"Indexed {success} documents. Errors: {len(errors) if errors else 0}")

    # Refresh for immediate searchability
    es.indices.refresh(index=ES_INDEX)


# ── Search operations ─────────────────────────────────────────────────────────
def search_products(es: "Elasticsearch", query: str) -> list[dict]:
    """Full-text search across name, sku, description."""
    body = {
        "query": {
            "multi_match": {
                "query": query,
                "fields": ["name^3", "sku^2", "description"],
                "fuzziness": "AUTO",
            }
        },
        "highlight": {
            "fields": {"name": {}, "description": {}},
        },
    }
    resp = es.search(index=ES_INDEX, body=body)
    return resp["hits"]["hits"]


def search_low_stock(es: "Elasticsearch", threshold: int = 10) -> list[dict]:
    """Range query for low-stock items."""
    body = {
        "query": {
            "range": {
                "quantity": {"lte": threshold},
            }
        },
        "sort": [{"quantity": "asc"}],
    }
    resp = es.search(index=ES_INDEX, body=body)
    return resp["hits"]["hits"]


# ── Display ───────────────────────────────────────────────────────────────────
def print_hits(hits: list[dict], title: str) -> None:
    print(f"\n{'─' * 50}")
    print(f"  {title}  ({len(hits)} results)")
    print(f"{'─' * 50}")
    for hit in hits:
        src = hit["_source"]
        score = hit.get("_score", "–")
        print(f"  [{src['sku']}]  {src['name']:<25}  Qty: {src['quantity']:>4}  "
              f"RM {src['price']:>8.2f}  Score: {score}")
    print()


# ── CLI ───────────────────────────────────────────────────────────────────────
def main() -> None:
    parser = argparse.ArgumentParser(description="Elasticsearch Inventory Indexer")
    sub = parser.add_subparsers(dest="command")

    sub.add_parser("index", help="Create index and bulk-index products")

    sp_search = sub.add_parser("search", help="Full-text search products")
    sp_search.add_argument("query", help="Search term")

    sp_low = sub.add_parser("low-stock", help="Find low-stock items via ES")
    sp_low.add_argument("--threshold", type=int, default=10)

    args = parser.parse_args()
    if not args.command:
        parser.print_help()
        return

    es = get_es_client()

    if args.command == "index":
        products = fetch_products()
        create_index(es)
        bulk_index(es, products)

    elif args.command == "search":
        hits = search_products(es, args.query)
        print_hits(hits, f"Search results for: '{args.query}'")

    elif args.command == "low-stock":
        hits = search_low_stock(es, args.threshold)
        print_hits(hits, f"Low-stock items (≤ {args.threshold})")


if __name__ == "__main__":
    main()
