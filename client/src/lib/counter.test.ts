import { describe, expect, it } from "vitest";
import { analyzeCounters, heroes, midLaners } from "./counter";

describe("MLBB mid-lane counter scoring", () => {
  it("returns ranked mid-lane recommendations for a two-hero enemy draft", () => {
    const results = analyzeCounters(["fanny", "atlas"]);

    expect(results).toHaveLength(midLaners.length);
    expect(results[0].role).toBe("Mage");
    expect(results[0].score).toBeGreaterThanOrEqual(results[1].score);
    expect(results[0].reasons.length).toBe(3);
  });

  it("rewards direct matchup advantages", () => {
    const result = analyzeCounters(["fanny", "ling"]);
    const aurora = result.find((hero) => hero.id === "aurora");
    const lunox = result.find((hero) => hero.id === "lunox");

    expect(aurora).toBeDefined();
    expect(lunox).toBeDefined();
    expect(aurora!.matchup).toBeGreaterThan(lunox!.matchup);
  });

  it("keeps the curated database internally consistent", () => {
    expect(midLaners.length).toBeGreaterThan(0);
    expect(midLaners.every((hero) => hero.lanes.includes("Mid"))).toBe(true);
    expect(heroes.every((hero) => hero.id && hero.name && hero.initials)).toBe(true);
  });
});
