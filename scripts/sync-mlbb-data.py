#!/usr/bin/env python3
"""Refresh the generated MLBB catalog from MLBBDex's public API.

The script is intentionally deterministic: it only rewrites hero-data.ts when
MLBBDex reports a changed roster, patch version, patch status, or artwork URL.
"""
from __future__ import annotations

import json
import pathlib
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / "client/src/lib/hero-data.ts"
BASE = "https://mlbbdex.com/api/v1"
PALETTE = ["#9fd4ff", "#c6a1ff", "#f2b7a5", "#a9d6bd", "#f4c173", "#ffc1d3", "#b9c4ff", "#d7a7cf", "#a9e1dc", "#d9c18c", "#b8d8ff", "#c4b4f1"]

def get_json(path: str):
    request = urllib.request.Request(f"{BASE}/{path}", headers={"User-Agent": "LaneRead patch sync"})
    with urllib.request.urlopen(request, timeout=60) as response:
        return json.load(response)

def quote(value: object) -> str:
    return json.dumps(str(value), ensure_ascii=False)

def array(values: list[object]) -> str:
    return "[" + ", ".join(quote(value) for value in values) + "]"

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

    lines = [
        f"// Generated from MLBBDex public API. Snapshot: current sync; current official-server patch: {version}.",
        "// Source attribution: https://mlbbdex.com/en/api-doc (data source: Mobile Legends Wiki, CC BY-SA).",
        "export type CatalogHero = {",
        "  id: string; name: string; roles: string[]; lanes: string[]; specialties: string[]; release: string;",
        "  ratings: { offense: number; durability: number; abilityEffects: number; difficulty: number };",
        "  attackType: string; damageType: string; iconUrl: string | null; portraitUrl: string | null; patchVersion: string; patchStatus: \"New\" | \"Buffed\" | \"Nerfed\" | \"Adjusted\" | \"No change\";",
        "};",
        "",
        "export const catalogHeroes: CatalogHero[] = [",
    ]
    for index, hero in enumerate(heroes):
        slug = hero["slug"]
        patch_status = status.get(slug, "New" if hero["name"].lower() == "dori" else "No change")
        ratings = hero.get("ratings") or {}
        icon = f"https://mlbbdex.com/visuels/heros/{slug}/icone.webp"
        portrait = f"https://mlbbdex.com/visuels/heros/{slug}/portrait.webp"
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
        print(f"MLBB catalog already current: {version} ({len(heroes)} heroes)")
        return
    OUT.write_text(generated)
    print(f"MLBB catalog updated: {version} ({len(heroes)} heroes)")

if __name__ == "__main__":
    main()
