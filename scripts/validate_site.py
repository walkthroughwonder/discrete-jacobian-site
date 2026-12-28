#!/usr/bin/env python3
"""Dependency-free structural checks for the static research site."""

from __future__ import annotations

import re
import subprocess
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
HTML_PATH = ROOT / "research" / "index.html"
CSS_PATH = ROOT / "research" / "dj-assets" / "styles.css"
SCRIPT_PATH = ROOT / "research" / "dj-assets" / "script.js"
TRANSLATIONS_PATH = ROOT / "research" / "dj-assets" / "translations.js"
LOCALES = ("en", "fr", "es")


def require(condition: bool, message: str) -> None:
    if not condition:
        raise AssertionError(message)


def translation_keys(source: str) -> dict[str, set[str]]:
    starts = {locale: source.index(f"    {locale}: {{") for locale in LOCALES}
    keys: dict[str, set[str]] = {}
    for index, locale in enumerate(LOCALES):
        end = starts[LOCALES[index + 1]] if index + 1 < len(LOCALES) else len(source)
        group = None
        leaves: set[str] = set()
        for line in source[starts[locale] : end].splitlines():
            match = re.match(r"      ([A-Za-z0-9_]+): \{$", line)
            if match:
                group = match.group(1)
                continue
            match = re.match(r"        ([A-Za-z0-9_]+):", line)
            if match and group:
                leaves.add(f"{group}.{match.group(1)}")
        keys[locale] = leaves
    return keys


def main() -> int:
    for path in (HTML_PATH, CSS_PATH, SCRIPT_PATH, TRANSLATIONS_PATH):
        require(path.is_file(), f"missing required file: {path.relative_to(ROOT)}")

    html = HTML_PATH.read_text(encoding="utf-8")
    css = CSS_PATH.read_text(encoding="utf-8")
    script = SCRIPT_PATH.read_text(encoding="utf-8")
    translations = TRANSLATIONS_PATH.read_text(encoding="utf-8")

    ids = re.findall(r'\bid="([^"]+)"', html)
    duplicates = sorted({value for value in ids if ids.count(value) > 1})
    require(not duplicates, f"duplicate HTML ids: {duplicates}")

    catalogs = translation_keys(translations)
    reference_keys = set(
        re.findall(r'data-i18n(?:-html|-aria)?="([^"]+)"', html)
    )
    reference_keys.update(
        re.findall(r'["\']([a-z][A-Za-z0-9_]*\.[A-Za-z0-9_]+)["\']', script)
    )
    baseline = catalogs["en"]
    for locale, keys in catalogs.items():
        require(keys == baseline, f"translation key mismatch for {locale}")
        missing = sorted(reference_keys - keys)
        require(not missing, f"missing {locale} translations: {missing}")

    asset_urls = re.findall(
        r'(?:href|src)="(/research/(?:dj-assets/)?[^"?#]+)(?:\?[^"#]*)?"', html
    )
    for url in asset_urls:
        local = ROOT / url.lstrip("/")
        require(local.exists(), f"missing local asset for {url}")

    versioned_assets = re.findall(
        r'(?:styles\.css|translations\.js|script\.js)\?v=([A-Za-z0-9_-]+)', html
    )
    require(len(versioned_assets) == 3, "all three page assets must be cache-versioned")
    require(len(set(versioned_assets)) == 1, "page asset cache versions must match")

    for required in (
        'id="converse"',
        'data-ai-rule="53"',
        'data-history-mode="chain"',
        'data-boundary-mode="ambient"',
    ):
        require(required in html, f"missing explainer control: {required}")
    require(".noise, .scroll-progress { display: none; }" in css, "phone texture/motion guard missing")
    require("@media (prefers-reduced-motion: reduce)" in css, "reduced-motion guard missing")

    jsc = Path("/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc")
    if jsc.is_file():
        expression = (
            "new Function(readFile('research/dj-assets/translations.js'));"
            "new Function(readFile('research/dj-assets/script.js'));"
        )
        subprocess.run([str(jsc), "-e", expression], cwd=ROOT, check=True)

    print(
        "site validation passed: "
        f"{len(ids)} unique ids, {len(reference_keys)} referenced i18n keys, "
        f"{len(baseline)} catalog leaves per locale, cache version {versioned_assets[0]}"
    )
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except AssertionError as error:
        print(f"site validation failed: {error}", file=sys.stderr)
        raise SystemExit(1)
