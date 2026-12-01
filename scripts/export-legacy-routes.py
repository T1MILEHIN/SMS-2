"""Export the legacy Django route registry for the React/Node parity audit."""
from __future__ import annotations

import csv
import os
import sys
from pathlib import Path

SOURCE_ROOT = Path("/home/ubuntu/work/project")
TARGET = Path("/home/ubuntu/school_portal_react_node")
sys.path.insert(0, str(SOURCE_ROOT))
os.environ.pop("DATABASE_URL", None)
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "project.settings")

import django  # noqa: E402

django.setup()

from django.urls import URLResolver, get_resolver  # noqa: E402


def role_scope(name: str, path: str) -> str:
    combined = f"{name} {path}".lower()
    if "parent" in combined:
        return "parent,admin"
    if "teacher" in combined:
        return "teacher,admin"
    if "student" in combined:
        return "student,teacher,admin"
    if "admin" in combined or name.startswith("settings:"):
        return "super_admin,admin"
    if "auth" in combined or "login" in combined or "logout" in combined:
        return "public,authenticated"
    return "authenticated school role"


def purpose(name: str) -> str:
    return name.replace("_", " ").replace("-", " ").strip().title() or "Legacy Django route"


def walk(patterns, prefix: str = "", namespaces: list[str] | None = None):
    namespaces = namespaces or []
    for pattern in patterns:
        current = f"{prefix}{pattern.pattern}"
        if isinstance(pattern, URLResolver):
            next_namespaces = namespaces + ([pattern.namespace] if pattern.namespace else [])
            yield from walk(pattern.url_patterns, current, next_namespaces)
        elif pattern.name:
            qualified = ":".join(namespaces + [pattern.name]) if namespaces else pattern.name
            yield {
                "name": qualified,
                "path": "/" + current.lstrip("/"),
                "purpose": purpose(pattern.name),
                "role_scope": role_scope(qualified, current),
            }


routes = sorted(walk(get_resolver().url_patterns), key=lambda item: (item["name"], item["path"]))
csv_path = TARGET / "legacy_route_inventory.csv"
with csv_path.open("w", newline="", encoding="utf-8") as handle:
    writer = csv.DictWriter(handle, fieldnames=["name", "path", "purpose", "role_scope"])
    writer.writeheader()
    writer.writerows(routes)

md_path = TARGET / "LEGACY_ROUTE_INVENTORY.md"
rows = "\n".join(
    f"| `{route['name']}` | `{route['path']}` | {route['purpose']} | {route['role_scope']} |"
    for route in routes
)
md_path.write_text(
    "# Legacy Django Route Inventory\n\n"
    f"This generated registry contains **{len(routes)} named routes** from the source Django project. "
    "It is used to preserve role intent and verify React migration coverage.\n\n"
    "| Named route | Django path | Purpose | Intended role scope |\n"
    "|---|---|---|---|\n"
    f"{rows}\n",
    encoding="utf-8",
)
print(f"Exported {len(routes)} named Django routes.")
