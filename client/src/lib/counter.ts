import { catalogHeroes } from "./hero-data";
import { heroes as curatedHeroes, type Hero as CuratedHero } from "./curated-seed";

export type Hero = CuratedHero & {
  roles: string[];
  lanes: string[];
  release: string;
  iconUrl: string | null;
  portraitUrl: string | null;
  patchVersion: string;
  patchStatus: "New" | "Buffed" | "Nerfed" | "Adjusted" | "No change";
};

export type Recommendation = Hero & {
  score: number;
  matchup: number;
  teamfight: number;
  damage: number;
  controlScore: number;
  execution: number;
  reasons: string[];
};

export const CURRENT_PATCH = "2.2.38";

const palette = ["#9fd4ff", "#c6a1ff", "#f2b7a5", "#a9d6bd", "#f4c173", "#ffc1d3", "#b9c4ff", "#d7a7cf", "#a9e1dc", "#d9c18c", "#b8d8ff", "#c4b4f1"];
const curatedById = new Map(curatedHeroes.map((hero) => [hero.id, hero]));

function difficultyFromRating(value: number): Hero["difficulty"] {
  return value <= 3 ? "Easy" : value <= 6 ? "Medium" : "Hard";
}

function fromCatalog(catalog: (typeof catalogHeroes)[number], index: number): Hero {
  const seed = curatedById.get(catalog.id);
  const ranged = catalog.attackType.toLowerCase() === "ranged";
  const role = catalog.roles.join(" / ") || "Hero";
  return {
    id: catalog.id,
    name: catalog.name,
    role: seed?.role ?? role,
    tags: seed?.tags ?? catalog.specialties.map((tag) => tag.toLowerCase()),
    color: seed?.color ?? palette[index % palette.length],
    initials: seed?.initials ?? catalog.name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase(),
    range: seed?.range ?? (ranged ? 4 : 2),
    burst: seed?.burst ?? Math.max(1, catalog.ratings.offense),
    control: seed?.control ?? Math.max(1, catalog.ratings.abilityEffects),
    mobility: seed?.mobility ?? (catalog.specialties.some((tag) => /chase|mobility|blink/i.test(tag)) ? 5 : 3),
    sustain: seed?.sustain ?? Math.max(1, catalog.ratings.durability),
    waveclear: seed?.waveclear ?? Math.max(1, Math.round((catalog.ratings.offense + catalog.ratings.abilityEffects) / 2)),
    difficulty: seed?.difficulty ?? difficultyFromRating(catalog.ratings.difficulty),
    notes: seed?.notes ?? `${catalog.specialties.join(" and ")} profile with ${catalog.damageType.toLowerCase()} damage.`,
    counters: seed?.counters ?? [],
    pressure: seed?.pressure ?? [],
    roles: catalog.roles,
    lanes: catalog.lanes,
    release: catalog.release,
    iconUrl: catalog.iconUrl,
    portraitUrl: catalog.portraitUrl,
    patchVersion: catalog.patchVersion,
    patchStatus: catalog.patchStatus,
  };
}

export const heroes: Hero[] = catalogHeroes.map(fromCatalog);
export const midLaners = heroes.filter((hero) => hero.lanes.includes("Mid"));

export function analyzeCounters(enemyIds: string[]): Recommendation[] {
  const enemies = heroes.filter((hero) => enemyIds.includes(hero.id));
  return midLaners.map((hero) => {
    const explicitHits = enemies.filter((enemy) => hero.counters.includes(enemy.id)).length;
    const pressureHits = enemies.filter((enemy) => hero.pressure.includes(enemy.id)).length;
    const diveCount = enemies.filter((enemy) => enemy.tags.some((tag) => /dive|chase|mobility/i.test(tag))).length;
    const frontlineCount = enemies.filter((enemy) => enemy.tags.some((tag) => /frontline|engage|guard|initiator/i.test(tag))).length;
    const pokeCount = enemies.filter((enemy) => enemy.tags.some((tag) => /poke|range/i.test(tag))).length;
    const matchup = Math.min(100, 42 + explicitHits * 12 + pressureHits * 5 + (diveCount && hero.control >= 4 ? 8 : 0));
    const teamfight = Math.min(100, 38 + hero.control * 8 + hero.waveclear * 4 + (frontlineCount && hero.tags.includes("teamfight") ? 10 : 0));
    const damage = Math.min(100, 35 + hero.burst * 9 + hero.range * 4 + (frontlineCount && hero.sustain >= 4 ? 8 : 0));
    const controlScore = Math.min(100, 30 + hero.control * 7 + (diveCount && hero.control >= 4 ? 12 : 0) + (pokeCount && hero.range >= 4 ? 6 : 0));
    const execution = hero.difficulty === "Easy" ? 92 : hero.difficulty === "Medium" ? 78 : 62;
    const score = Math.round(matchup * 0.34 + teamfight * 0.22 + damage * 0.18 + controlScore * 0.16 + execution * 0.10);
    const reasons = [
      explicitHits ? `${explicitHits} direct matchup advantage${explicitHits > 1 ? "s" : ""}` : "stable blind-pick profile",
      diveCount && hero.control >= 4 ? "denies dive paths with layered control" : hero.range >= 4 ? "can pressure from outside most engage ranges" : "has a reliable mid-range trade pattern",
      frontlineCount && hero.sustain >= 4 ? "keeps damage relevant into frontline health pools" : hero.waveclear >= 4 ? "clears waves quickly to unlock rotations" : "offers useful follow-up in skirmishes",
    ];
    return { ...hero, score, matchup, teamfight, damage, controlScore, execution, reasons };
  }).sort((a, b) => b.score - a.score);
}
