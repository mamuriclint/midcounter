export type Hero = {
  id: string;
  name: string;
  role: string;
  tags: string[];
  color: string;
  initials: string;
  range: number;
  burst: number;
  control: number;
  mobility: number;
  sustain: number;
  waveclear: number;
  difficulty: "Easy" | "Medium" | "Hard";
  notes: string;
  counters: string[];
  pressure: string[];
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

export const heroes: Hero[] = [
  { id: "aurora", name: "Aurora", role: "Mage", tags: ["burst", "control"], color: "#8fd3ff", initials: "AU", range: 4, burst: 5, control: 5, mobility: 2, sustain: 2, waveclear: 4, difficulty: "Medium", notes: "Freeze zones and punish clustered dives.", counters: ["fanny", "ling", "joy", "hayabusa", "gusion"], pressure: ["novaria", "kagura"] },
  { id: "vexana", name: "Vexana", role: "Mage", tags: ["control", "teamfight"], color: "#c8a1ff", initials: "VE", range: 3, burst: 4, control: 5, mobility: 1, sustain: 3, waveclear: 5, difficulty: "Easy", notes: "Reliable zone control and a durable summon for front-to-back fights.", counters: ["atlas", "tigreal", "johnson", "akai"], pressure: ["kagura", "lancelot"] },
  { id: "yve", name: "Yve", role: "Mage", tags: ["poke", "zone"], color: "#9fbbff", initials: "YV", range: 5, burst: 3, control: 5, mobility: 2, sustain: 2, waveclear: 5, difficulty: "Hard", notes: "A giant control field makes short-range engages expensive.", counters: ["fanny", "ling", "joy", "claude", "estes"], pressure: ["lancelot", "hayabusa"] },
  { id: "pharsa", name: "Pharsa", role: "Mage", tags: ["poke", "roam"], color: "#f0b7ff", initials: "PH", range: 5, burst: 5, control: 3, mobility: 3, sustain: 1, waveclear: 5, difficulty: "Medium", notes: "Long-range artillery punishes immobile or grouped drafts.", counters: ["hanabi", "layla", "clint", "terizla", "gatotkaca"], pressure: ["fanny", "ling"] },
  { id: "valentina", name: "Valentina", role: "Mage", tags: ["burst", "flex"], color: "#d2a0b5", initials: "VA", range: 3, burst: 4, control: 4, mobility: 3, sustain: 3, waveclear: 4, difficulty: "Hard", notes: "Turns a defining enemy ultimate into your own win condition.", counters: ["atlas", "tigreal", "johnson", "mathilda", "angela"], pressure: ["xavier", "novaria"] },
  { id: "lunox", name: "Lunox", role: "Mage", tags: ["sustain", "burst"], color: "#f4c173", initials: "LU", range: 3, burst: 5, control: 2, mobility: 3, sustain: 5, waveclear: 3, difficulty: "Hard", notes: "Light/Dark stance gives her a strong answer to thick frontlines.", counters: ["fredrinn", "gloo", "hylos", "baxia"], pressure: ["kagura", "novaria"] },
  { id: "luo_yi", name: "Luo Yi", role: "Mage", tags: ["control", "macro"], color: "#ffb6a5", initials: "LY", range: 4, burst: 4, control: 5, mobility: 1, sustain: 2, waveclear: 4, difficulty: "Hard", notes: "Yin-yang reactions punish predictable grouping and slow rotations.", counters: ["angela", "estes", "rafaela", "diggie"], pressure: ["fanny", "ling"] },
  { id: "kagura", name: "Kagura", role: "Mage", tags: ["burst", "mobility"], color: "#ff9fc2", initials: "KA", range: 3, burst: 5, control: 4, mobility: 5, sustain: 2, waveclear: 4, difficulty: "Hard", notes: "A slippery cleanse and burst pattern makes lock-down drafts less reliable.", counters: ["selena", "chou", "saber", "franco"], pressure: ["vexana", "yve"] },
  { id: "xavier", name: "Xavier", role: "Mage", tags: ["poke", "burst"], color: "#9caeff", initials: "XA", range: 5, burst: 5, control: 4, mobility: 1, sustain: 1, waveclear: 5, difficulty: "Medium", notes: "Late-fight range and root control scale into slow compositions.", counters: ["minotaur", "tigreal", "atlas", "akai"], pressure: ["valentina", "kagura"] },
  { id: "novaria", name: "Novaria", role: "Mage", tags: ["poke", "vision"], color: "#b8d8ff", initials: "NO", range: 5, burst: 4, control: 2, mobility: 4, sustain: 1, waveclear: 4, difficulty: "Medium", notes: "Safe scouting and long poke expose squishy backlines.", counters: ["layla", "hanabi", "bruno", "miya"], pressure: ["kagura", "fanny"] },
  { id: "fanny", name: "Fanny", role: "Assassin", tags: ["dive", "mobility"], color: "#e5c18b", initials: "FA", range: 2, burst: 5, control: 1, mobility: 5, sustain: 2, waveclear: 2, difficulty: "Hard", notes: "High tempo dive threat that struggles into instant area control.", counters: [], pressure: ["vexana", "yve", "aurora"] },
  { id: "ling", name: "Ling", role: "Assassin", tags: ["dive", "mobility"], color: "#89d6b7", initials: "LI", range: 2, burst: 5, control: 1, mobility: 5, sustain: 2, waveclear: 3, difficulty: "Hard", notes: "Wall access is strong until the map is covered by reliable zones.", counters: [], pressure: ["vexana", "yve", "aurora"] },
  { id: "joy", name: "Joy", role: "Assassin", tags: ["dive", "mobility"], color: "#f2a2c7", initials: "JO", range: 2, burst: 5, control: 2, mobility: 5, sustain: 3, waveclear: 2, difficulty: "Hard", notes: "Repeated dashes need clean timing; layered control denies resets.", counters: [], pressure: ["vexana", "yve", "aurora"] },
  { id: "atlas", name: "Atlas", role: "Tank", tags: ["engage", "control"], color: "#93c6cd", initials: "AT", range: 1, burst: 3, control: 5, mobility: 3, sustain: 4, waveclear: 2, difficulty: "Medium", notes: "One big engage can decide the fight if the enemy cannot punish the setup.", counters: [], pressure: ["valentina", "vexana", "xavier"] },
  { id: "tigreal", name: "Tigreal", role: "Tank", tags: ["engage", "control"], color: "#d1b77d", initials: "TI", range: 1, burst: 2, control: 5, mobility: 2, sustain: 4, waveclear: 1, difficulty: "Easy", notes: "Telegraphed engage is vulnerable to range and stolen ultimates.", counters: [], pressure: ["valentina", "xavier"] },
  { id: "claude", name: "Claude", role: "Marksman", tags: ["mobility", "late"], color: "#f2a15c", initials: "CL", range: 4, burst: 4, control: 1, mobility: 4, sustain: 2, waveclear: 4, difficulty: "Hard", notes: "A slippery late-game carry that dislikes long-range zone denial.", counters: [], pressure: ["yve", "pharsa"] },
  { id: "estes", name: "Estes", role: "Support", tags: ["sustain", "teamfight"], color: "#f1d187", initials: "ES", range: 2, burst: 1, control: 1, mobility: 1, sustain: 5, waveclear: 1, difficulty: "Easy", notes: "Group healing rewards area damage and anti-clump pressure.", counters: [], pressure: ["pharsa", "luo_yi"] },
  { id: "fredrinn", name: "Fredrinn", role: "Fighter", tags: ["frontline", "sustain"], color: "#b6a18d", initials: "FR", range: 1, burst: 3, control: 3, mobility: 2, sustain: 5, waveclear: 2, difficulty: "Medium", notes: "A durable frontline check that rewards sustained true damage.", counters: [], pressure: ["lunox"] },
  { id: "hayabusa", name: "Hayabusa", role: "Assassin", tags: ["dive", "split"], color: "#8b96b6", initials: "HA", range: 2, burst: 5, control: 1, mobility: 5, sustain: 1, waveclear: 2, difficulty: "Hard", notes: "Side-lane pressure is less reliable against instant waveclear and root zones.", counters: [], pressure: ["aurora", "vexana"] },
  { id: "gusion", name: "Gusion", role: "Assassin", tags: ["burst", "dive"], color: "#9f83c4", initials: "GU", range: 2, burst: 5, control: 1, mobility: 4, sustain: 1, waveclear: 2, difficulty: "Hard", notes: "Burst windows are narrower when the mid lane controls space.", counters: [], pressure: ["aurora", "vexana"] },
  { id: "angela", name: "Angela", role: "Support", tags: ["support", "sustain"], color: "#ffc0d3", initials: "AN", range: 2, burst: 2, control: 3, mobility: 2, sustain: 4, waveclear: 1, difficulty: "Easy", notes: "Global attachment creates a high-value ultimate for Valentina.", counters: [], pressure: ["valentina", "luo_yi"] },
  { id: "layla", name: "Layla", role: "Marksman", tags: ["range", "late"], color: "#96d1ed", initials: "LA", range: 5, burst: 3, control: 1, mobility: 1, sustain: 1, waveclear: 3, difficulty: "Easy", notes: "Maximum range is threatening, but she is vulnerable to rotations.", counters: [], pressure: ["pharsa", "novaria"] },
  { id: "hanabi", name: "Hanabi", role: "Marksman", tags: ["teamfight", "late"], color: "#e6a7a0", initials: "HN", range: 4, burst: 3, control: 2, mobility: 2, sustain: 2, waveclear: 3, difficulty: "Easy", notes: "Bouncing damage is dangerous when grouped, but punishable at range.", counters: [], pressure: ["pharsa", "novaria"] },
];

export const midLaners = heroes.filter((hero) => ["Mage"].includes(hero.role));

function average(values: number[]) {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
}

export function analyzeCounters(enemyIds: string[]): Recommendation[] {
  const enemies = heroes.filter((hero) => enemyIds.includes(hero.id));
  return midLaners.map((hero) => {
    const explicitHits = enemies.filter((enemy) => hero.counters.includes(enemy.id)).length;
    const pressureHits = enemies.filter((enemy) => hero.pressure.includes(enemy.id)).length;
    const diveCount = enemies.filter((enemy) => enemy.tags.includes("dive")).length;
    const frontlineCount = enemies.filter((enemy) => enemy.tags.includes("frontline") || enemy.tags.includes("engage")).length;
    const pokeCount = enemies.filter((enemy) => enemy.tags.includes("poke") || enemy.tags.includes("range")).length;
    const matchup = Math.min(100, 42 + explicitHits * 12 + pressureHits * 5 + (diveCount && hero.control >= 4 ? 8 : 0));
    const teamfight = Math.min(100, 38 + hero.control * 8 + hero.waveclear * 4 + (frontlineCount && hero.tags.includes("teamfight") ? 10 : 0));
    const damage = Math.min(100, 35 + hero.burst * 9 + hero.range * 4 + (frontlineCount && hero.sustain >= 4 ? 8 : 0));
    const controlScore = Math.min(100, 30 + hero.control * 11 + (diveCount && hero.control >= 4 ? 12 : 0) + (pokeCount && hero.range >= 4 ? 6 : 0));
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
