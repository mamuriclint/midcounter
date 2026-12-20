#!/usr/bin/env python3
"""Refresh the generated MLBB catalog and bundled hero artwork from MLBBDex.

The script is deterministic: it only rewrites hero-data.ts when MLBBDex
reports a changed roster, patch version, or patch status, and it only
rewrites an artwork file when the downloaded bytes actually changed.

Hero artwork is bundled into the repository (client/public/heroes/) so the
app never depends on remote MLBBDex image requests at runtime. Each sync
refreshes the local artwork: new heroes get their icon and portrait
downloaded, changed artwork is replaced, and artwork for heroes no longer
in the roster is removed.
"""
from __future__ import annotations

import concurrent.futures
import json
import pathlib
import sys
import urllib.error
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / "client/src/lib/hero-data.ts"
# Vite publicDir is client/public (see vite.config.ts), so files here are
# served at /heroes/<slug>-icon.webp and /heroes/<slug>-portrait.webp.
ARTWORK_DIR = ROOT / "client/public/heroes"
BASE = "https://mlbbdex.com/api/v1"
ARTWORK_BASE = "https://mlbbdex.com/visuels/heros"
USER_AGENT = "LaneRead patch sync"
# A real hero icon/portrait is several KB; anything tiny is an error page.
MIN_ARTWORK_BYTES = 1024


def get_json(path: str):
    request = urllib.request.Request(f"{BASE}/{path}", headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(request, timeout=60) as response:
        return json.load(response)


def quote(value: object) -> str:
    return json.dumps(str(value), ensure_ascii=False)


def array(values: list[object]) -> str:
    return "[" + ", ".join(quote(value) for value in values) + "]"


def is_webp(data: bytes) -> bool:
    return len(data) >= MIN_ARTWORK_BYTES and data[:4] == b"RIFF" and data[8:12] == b"WEBP"


def download_artwork(url: str) -> bytes:
    request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(request, timeout=60) as response:
        data = response.read()
    if not is_webp(data):
        raise ValueError(f"{url} did not return a valid WebP image ({len(data)} bytes)")
    return data


def sync_artwork(slug: str, kind: str, remote_names: tuple[str, ...]) -> str:
    """Ensure client/public/heroes/<slug>-<kind>.webp holds current artwork.

    Tries each remote name in order (a brand-new hero may have a portrait
    before MLBBDex publishes its icon). Returns the local URL path. On
    download failure, keeps the existing local file if there is one;
    raises if the hero would end up with no local artwork at all.
    """
    local_path = ARTWORK_DIR / f"{slug}-{kind}.webp"
    errors = []
    for remote_name in remote_names:
        url = f"{ARTWORK_BASE}/{slug}/{remote_name}.webp"
        try:
            data = download_artwork(url)
        except (urllib.error.URLError, ValueError, TimeoutError) as error:
            errors.append(f"{url}: {error}")
            continue
        if not local_path.exists() or local_path.read_bytes() != data:
            local_path.write_bytes(data)
        return f"/heroes/{local_path.name}"
    if local_path.exists() and is_webp(local_path.read_bytes()):
        print(f"warning: keeping existing {local_path.name} ({'; '.join(errors)})", file=sys.stderr)
        return f"/heroes/{local_path.name}"
    raise RuntimeError(f"no local artwork for {slug} {kind} and downloads failed: {'; '.join(errors)}")


def remove_stale_artwork(slugs: set[str]) -> None:
    if not ARTWORK_DIR.exists():
        return
    expected = {f"{slug}-{kind}.webp" for slug in slugs for kind in ("icon", "portrait")}
    for path in ARTWORK_DIR.glob("*.webp"):
        if path.name not in expected:
            path.unlink()
            print(f"removed stale artwork {path.name}")


def main() -> None:
    heroes = get_json("heroes")["data"]
    patches = get_json("patches")["data"]
    if not heroes or not patches:
        raise RuntimeError("MLBBDex returned an empty hero or patch list")

    current = patches[0]
    version = current["version"]
    patch = get_json(f"patches/{version}")["data"]
    status: dict[str, str] = {}
    for item in patch.get("newHeroes", []):
        epithet = item.get("epithet", "").lower().replace(" ", "-")
        if epithet:
            status[epithet] = "New"
    for item in patch.get("adjustments", []):
        kind = item.get("type", "adjust").lower()
        status[item["slug"]] = {"buff": "Buffed", "nerf": "Nerfed", "adjust": "Adjusted"}.get(kind, "Adjusted")

    ARTWORK_DIR.mkdir(parents=True, exist_ok=True)

    def fetch(hero) -> tuple[str, str, str]:
        slug = hero["slug"]
        icon = sync_artwork(slug, "icon", ("icone", "portrait"))
        portrait = sync_artwork(slug, "portrait", ("portrait", "icone"))
        return slug, icon, portrait

    artwork: dict[str, tuple[str, str]] = {}
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
        for slug, icon, portrait in pool.map(fetch, heroes):
            artwork[slug] = (icon, portrait)
    remove_stale_artwork({hero["slug"] for hero in heroes})

    lines = [
        f"// Generated from MLBBDex public API. Snapshot: current sync; current official-server patch: {version}.",
        "// Source attribution: https://mlbbdex.com/en/api-doc (data source: Mobile Legends Wiki, CC BY-SA).",
        "// Hero artwork is bundled locally under client/public/heroes/ and refreshed by scripts/sync-mlbb-data.py.",
        "export type CatalogHero = {",
        "  id: string; name: string; roles: string[]; lanes: string[]; specialties: string[]; release: string;",
        "  ratings: { offense: number; durability: number; abilityEffects: number; difficulty: number };",
        "  attackType: string; damageType: string; iconUrl: string | null; portraitUrl: string | null; patchVersion: string; patchStatus: \"New\" | \"Buffed\" | \"Nerfed\" | \"Adjusted\" | \"No change\";",
        "};",
        "",
        "export const catalogHeroes: CatalogHero[] = [",
    ]
    for hero in heroes:
        slug = hero["slug"]
        patch_status = status.get(slug, "New" if hero["name"].lower() == "dori" else "No change")
        ratings = hero.get("ratings") or {}
        icon, portrait = artwork[slug]
        lines.extend([
            "  {",
            f"    id: {quote(slug)}, name: {quote(hero['name'])}, roles: {array(hero.get('roles', []))}, lanes: {array(hero.get('lanes', []))},",
            f"    iconUrl: {quote(icon)}, portraitUrl: {quote(portrait)},",
            f"    specialties: {array(hero.get('specialties', []))}, release: {quote(hero.get('release', ''))},",
            f"    ratings: {{ offense: {ratings.get('offense', 5) or 5}, durability: {ratings.get('durability', 5) or 5}, abilityEffects: {ratings.get('abilityEffects', 5) or 5}, difficulty: {ratings.get('difficulty', 5) or 5} }},",
            f"    attackType: {quote(hero.get('attackType', ''))}, damageType: {quote(hero.get('damageType', ''))}, patchVersion: {quote(version)}, patchStatus: {quote(patch_status)},",
            "  },",
        ])
    lines.append("];\n")
    generated = "\n".join(lines)
    previous = OUT.read_text() if OUT.exists() else ""
    if generated == previous:
        print(f"MLBB catalog already current: {version} ({len(heroes)} heroes, artwork refreshed)")
        return
    OUT.write_text(generated)
    print(f"MLBB catalog updated: {version} ({len(heroes)} heroes, artwork bundled in client/public/heroes)")


if __name__ == "__main__":
    main()
