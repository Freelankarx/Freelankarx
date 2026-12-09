#!/usr/bin/env python3
"""Lightweight integrity checks for the Freelankarx static website."""
from __future__ import annotations

import json
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
PUBLIC_PAGES = [
    "index.html",
    "services/index.html",
    "services/web-development/index.html",
    "services/shopify-development/index.html",
    "services/ai-automation/index.html",
    "about/index.html",
    "portfolio/index.html",
    "case-studies/index.html",
    "case-studies/teetop-orb-academy/index.html",
    "blog/index.html",
    "blog/custom-websites-vs-templates/index.html",
    "blog/shopify-conversion-foundations/index.html",
    "blog/practical-business-automation/index.html",
    "resources/index.html",
    "contact/index.html",
    "process/index.html",
    "pricing/index.html",
    "faq/index.html",
]
JSON_FILES = ["ai-identity.json", "seo/schema.json"]
errors: list[str] = []


def fail(message: str) -> None:
    errors.append(message)
    print(f"FAIL: {message}")


def check_file(path: str) -> str:
    target = ROOT / path
    if not target.is_file():
        fail(f"Required file is missing: {path}")
        return ""
    return target.read_text(encoding="utf-8")


def target_for_url(url: str) -> Path:
    path = urlsplit(url).path.lstrip("/")
    if not path:
        path = "index.html"
    elif path.endswith("/"):
        path += "index.html"
    return ROOT / path


def main() -> int:
    # Machine-readable identity and Organization schema must be valid JSON.
    parsed_json: dict[str, object] = {}
    for filename in JSON_FILES:
        raw = check_file(filename)
        if raw:
            try:
                parsed_json[filename] = json.loads(raw)
            except json.JSONDecodeError as exc:
                fail(f"{filename} is not valid JSON: {exc}")
    identity = parsed_json.get("ai-identity.json")
    if isinstance(identity, dict):
        if identity.get("type") != "Organization":
            fail("ai-identity.json must describe Freelankarx as an Organization")
        if identity.get("team_model") is None:
            fail("ai-identity.json must include team_model")

    # Every redesigned public page must have metadata, one H1 and parseable JSON-LD.
    for filename in PUBLIC_PAGES:
        html = check_file(filename)
        if not html:
            continue
        h1_count = len(re.findall(r"<h1\b", html, re.IGNORECASE))
        if h1_count != 1:
            fail(f"{filename} must contain exactly one H1 (found {h1_count})")
        if not re.search(r"""<link\s+rel=["']canonical["']""", html, re.IGNORECASE):
            fail(f"{filename} is missing a canonical link")
        if not re.search(r"""<meta\s+name=["']description["']""", html, re.IGNORECASE):
            fail(f"{filename} is missing a meta description")

        jsonld_blocks = re.findall(
            r"""<script\s+type=["']application/ld\+json["']\s*>(.*?)</script>""",
            html,
            flags=re.IGNORECASE | re.DOTALL,
        )
        for block in jsonld_blocks:
            try:
                json.loads(block)
            except json.JSONDecodeError as exc:
                fail(f"{filename} contains invalid JSON-LD: {exc}")
        if not jsonld_blocks:
            fail(f"{filename} is missing JSON-LD structured data")

        # Check local page, stylesheet, image and script references.
        refs = re.findall(r"""(?:href|src)=["'](/[^"']*)["']""", html, re.IGNORECASE)
        for ref in refs:
            path = urlsplit(ref).path
            if not path or path == "/":
                target = ROOT / "index.html"
            elif path.endswith("/"):
                target = ROOT / path.lstrip("/") / "index.html"
            else:
                target = ROOT / path.lstrip("/")
            if not target.is_file():
                fail(f"{filename} links to missing local resource: {ref}")

    # Sitemap must be well-formed XML and every URL must map to a committed file.
    sitemap_raw = check_file("sitemap.xml")
    if sitemap_raw:
        try:
            sitemap = ET.fromstring(sitemap_raw)
            locs = [
                element.text.strip()
                for element in sitemap.findall(".//{http://www.sitemaps.org/schemas/sitemap/0.9}loc")
                if element.text
            ]
            if not locs:
                fail("sitemap.xml contains no URL entries")
            if len(locs) != len(set(locs)):
                fail("sitemap.xml contains duplicate URLs")
            for loc in locs:
                target = target_for_url(loc)
                if not target.is_file():
                    fail(f"Sitemap URL does not map to a file in the repository: {loc}")
        except ET.ParseError as exc:
            fail(f"sitemap.xml is not valid XML: {exc}")

    # Public AI discovery files must not be accidentally blocked.
    robots = check_file("robots.txt")
    oai_rules = robots.split("User-agent: OAI-SearchBot", 1)
    oai_section = oai_rules[1].split("User-agent:", 1)[0] if len(oai_rules) == 2 else ""
    if "Allow: /" not in oai_section:
        fail("robots.txt must explicitly allow OAI-SearchBot")
    if "Allow: /ai-identity.json" not in robots:
        fail("robots.txt must allow the public ai-identity.json file")

    if errors:
        print(f"\n{len(errors)} check(s) failed.")
        return 1
    print(f"All checks passed for {len(PUBLIC_PAGES)} redesigned pages and {len(JSON_FILES)} JSON files.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
