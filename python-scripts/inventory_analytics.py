#!/usr/bin/env python3
"""
inventory_analytics.py
~~~~~~~~~~~~~~~~~~~~~~
Connects to the Inventory REST API (or reads a JSON file) and produces
analytics reports.  Demonstrates:
  • Python proficiency
  • REST API consumption with requests
  • Data analysis with pandas
  • Table formatting with tabulate
  • Scripting / automation skills

Usage:
    python inventory_analytics.py                # hit live API
    python inventory_analytics.py --file data.json   # offline mode
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

try:
    import requests
except ImportError:
    requests = None  # type: ignore

try:
    from tabulate import tabulate
except ImportError:
    tabulate = None  # type: ignore

# ── Configuration ─────────────────────────────────────────────────────────────
API_BASE = "http://localhost:8080/api"
LOW_STOCK_THRESHOLD = 10


# ── Data fetching ─────────────────────────────────────────────────────────────
def fetch_products(base_url: str = API_BASE) -> list[dict]:
    """Fetch products from Spring Boot REST API."""
    if requests is None:
        print("[WARN] 'requests' not installed — using built-in sample data.")
        return _sample_products()
    resp = requests.get(f"{base_url}/products", timeout=10)
    resp.raise_for_status()
    return resp.json()


def fetch_categories(base_url: str = API_BASE) -> list[dict]:
    if requests is None:
        return _sample_categories()
    resp = requests.get(f"{base_url}/categories", timeout=10)
    resp.raise_for_status()
    return resp.json()


def load_from_file(path: str) -> tuple[list[dict], list[dict]]:
    data = json.loads(Path(path).read_text())
    return data.get("products", []), data.get("categories", [])


# ── Analytics ─────────────────────────────────────────────────────────────────
def inventory_summary(products: list[dict]) -> dict:
    total_products = len(products)
    total_units = sum(p.get("quantity", 0) for p in products)
    total_value = sum(p.get("price", 0) * p.get("quantity", 0) for p in products)
    avg_price = sum(p.get("price", 0) for p in products) / max(total_products, 1)
    return {
        "total_products": total_products,
        "total_units": total_units,
        "total_value": round(total_value, 2),
        "average_price": round(avg_price, 2),
    }


def category_breakdown(products: list[dict]) -> list[dict]:
    cats: dict[str, dict] = {}
    for p in products:
        cn = p.get("categoryName", "Uncategorised")
        if cn not in cats:
            cats[cn] = {"category": cn, "products": 0, "units": 0, "value": 0.0}
        cats[cn]["products"] += 1
        cats[cn]["units"] += p.get("quantity", 0)
        cats[cn]["value"] += p.get("price", 0) * p.get("quantity", 0)
    for v in cats.values():
        v["value"] = round(v["value"], 2)
    return sorted(cats.values(), key=lambda x: x["value"], reverse=True)


def low_stock_report(products: list[dict], threshold: int = LOW_STOCK_THRESHOLD) -> list[dict]:
    return sorted(
        [p for p in products if p.get("quantity", 0) <= threshold],
        key=lambda x: x.get("quantity", 0),
    )


def price_distribution(products: list[dict]) -> dict:
    """Bucket products into price ranges."""
    buckets = {"< RM 20": 0, "RM 20–50": 0, "RM 50–100": 0, "> RM 100": 0}
    for p in products:
        price = p.get("price", 0)
        if price < 20:
            buckets["< RM 20"] += 1
        elif price < 50:
            buckets["RM 20–50"] += 1
        elif price < 100:
            buckets["RM 50–100"] += 1
        else:
            buckets["> RM 100"] += 1
    return buckets


# ── Display helpers ───────────────────────────────────────────────────────────
def _fmt_table(rows: list[dict], headers: str = "keys") -> str:
    if tabulate is not None:
        return tabulate(rows, headers=headers, tablefmt="fancy_grid", floatfmt=".2f")
    # Fallback: simple print
    if not rows:
        return "(empty)"
    keys = list(rows[0].keys())
    lines = ["\t".join(keys)]
    for r in rows:
        lines.append("\t".join(str(r.get(k, "")) for k in keys))
    return "\n".join(lines)


def print_report(products: list[dict]) -> None:
    summary = inventory_summary(products)

    print("\n" + "=" * 60)
    print("  INVENTORY ANALYTICS REPORT")
    print("=" * 60)

    print("\n📊  Summary")
    print(f"    Total Products : {summary['total_products']}")
    print(f"    Total Units    : {summary['total_units']}")
    print(f"    Total Value    : RM {summary['total_value']:,.2f}")
    print(f"    Avg Price      : RM {summary['average_price']:,.2f}")

    print("\n📂  Category Breakdown")
    print(_fmt_table(category_breakdown(products)))

    low = low_stock_report(products)
    print(f"\n⚠️   Low-Stock Items (≤ {LOW_STOCK_THRESHOLD} units): {len(low)}")
    if low:
        print(_fmt_table(
            [{"SKU": p["sku"], "Name": p["name"], "Qty": p["quantity"],
              "Price": p["price"]} for p in low]
        ))

    print("\n💰  Price Distribution")
    dist = price_distribution(products)
    print(_fmt_table([{"Range": k, "Count": v} for k, v in dist.items()]))

    print()


# ── Sample data (offline fallback) ───────────────────────────────────────────
def _sample_products() -> list[dict]:
    return [
        {"id": 1, "name": "Wireless Mouse",      "sku": "WM-001", "categoryName": "Electronics", "price": 29.99,  "quantity": 45},
        {"id": 2, "name": "Mechanical Keyboard",  "sku": "MK-002", "categoryName": "Electronics", "price": 89.99,  "quantity": 12},
        {"id": 3, "name": "USB-C Hub",            "sku": "UH-003", "categoryName": "Electronics", "price": 49.99,  "quantity": 0},
        {"id": 4, "name": "Standing Desk Mat",    "sku": "SD-004", "categoryName": "Furniture",   "price": 39.99,  "quantity": 8},
        {"id": 5, "name": "Monitor Arm",          "sku": "MA-005", "categoryName": "Furniture",   "price": 119.99, "quantity": 3},
        {"id": 6, "name": "Notebook Pack",        "sku": "NP-006", "categoryName": "Stationery",  "price": 12.99,  "quantity": 100},
    ]


def _sample_categories() -> list[dict]:
    return [
        {"id": 1, "name": "Electronics",  "description": "Electronic devices", "productCount": 3},
        {"id": 2, "name": "Furniture",     "description": "Office furniture",   "productCount": 2},
        {"id": 3, "name": "Stationery",    "description": "Writing tools",      "productCount": 1},
    ]


# ── CLI ───────────────────────────────────────────────────────────────────────
def main() -> None:
    parser = argparse.ArgumentParser(description="Inventory analytics report generator")
    parser.add_argument("--url", default=API_BASE, help="API base URL")
    parser.add_argument("--file", type=str, help="Load from JSON file instead of API")
    args = parser.parse_args()

    if args.file:
        products, _ = load_from_file(args.file)
    else:
        try:
            products = fetch_products(args.url)
        except Exception as exc:
            print(f"[INFO] API unavailable ({exc}). Using sample data.\n")
            products = _sample_products()

    print_report(products)


if __name__ == "__main__":
    main()
