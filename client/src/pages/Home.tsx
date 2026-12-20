import { useMemo, useState } from "react";
import { ChevronDown, ChevronRight, Moon, RotateCcw, Search, SlidersHorizontal, Sparkles, Sun, X } from "lucide-react";
import { analyzeCounters, heroes, CURRENT_PATCH, type Hero, type Recommendation } from "@/lib/counter";
import { useTheme } from "@/contexts/ThemeContext";

function HeroTile({ hero, small = false }: { hero: Hero; small?: boolean }) {
  return (
    <div className={`${small ? "h-9 w-9 text-[10px]" : "h-12 w-12 text-sm"} hero-tile shrink-0`}>
      {(hero.iconUrl ?? hero.portraitUrl) && <img src={hero.iconUrl ?? hero.portraitUrl ?? undefined} alt={`${hero.name} icon`} onError={(event) => { event.currentTarget.style.display = "none"; }} />}
      <span>{hero.initials}</span>
    </div>
  );
}

function ScoreBar({ label, value, tone = "lime" }: { label: string; value: number; tone?: "lime" | "ink" | "coral" }) {
  const barClass = tone === "coral" ? "bg-[#ef826d]" : tone === "ink" ? "bg-[#263348]" : "bg-[#c7f36b]";
  return (
    <div className="score-row">
      <div className="flex items-center justify-between gap-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#667181]"><span>{label}</span><span className="font-mono text-[#192433]">{value}</span></div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#e4e8e1]"><div className={`h-full rounded-full ${barClass} transition-all duration-500`} style={{ width: `${value}%` }} /></div>
    </div>
  );
}

function RecommendationCard({ item, rank }: { item: Recommendation; rank: number }) {
  const [expanded, setExpanded] = useState(rank === 1);
  return (
    <article className={`recommendation-card ${rank === 1 ? "recommendation-card--top" : ""}`}>
      <div className="flex items-start gap-3">
        <div className="rank-box">0{rank}</div>
        <HeroTile hero={item} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-xl font-black tracking-[-0.04em] text-[#182231]">{item.name}</h3>
            {rank === 1 && <span className="best-badge"><Sparkles size={11} /> BEST ANSWER</span>}
          </div>
          <p className="mt-0.5 text-sm text-[#697382]">{item.role} · {item.tags.join(" / ")}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2"><span className="patch-chip">PATCH {item.patchVersion}</span>{item.patchStatus !== "No change" && <span className={`patch-status patch-status--${item.patchStatus.toLowerCase()}`}>{item.patchStatus} this patch</span>}</div>
        </div>
        <div className="text-right">
          <div className="font-mono text-2xl font-bold leading-none text-[#182231]">{item.score}</div>
          <div className="mt-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#87908a]">score</div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {item.reasons.map((reason) => <span key={reason} className="reason-pill">{reason}</span>)}
      </div>

      <button className="details-toggle" onClick={() => setExpanded(!expanded)} aria-expanded={expanded}>
        <span>{expanded ? "Hide scoring details" : "See scoring details"}</span><ChevronDown size={16} className={expanded ? "rotate-180 transition-transform" : "transition-transform"} />
      </button>
      {expanded && <div className="score-grid">
        <ScoreBar label="Matchup" value={item.matchup} />
        <ScoreBar label="Team fight" value={item.teamfight} tone="ink" />
        <ScoreBar label="Damage" value={item.damage} />
        <ScoreBar label="Control" value={item.controlScore} tone="coral" />
        <ScoreBar label="Execution" value={item.execution} tone="ink" />
      </div>}
    </article>
  );
}

export default function Home() {
  const { theme, toggleTheme } = useTheme();
  const [selectedIds, setSelectedIds] = useState<string[]>(["fanny", "atlas"]);
  const [query, setQuery] = useState("");
  const [analyzedIds, setAnalyzedIds] = useState<string[]>(["fanny", "atlas"]);
  const [showAll, setShowAll] = useState(false);

  const selected = useMemo(() => heroes.filter((hero) => selectedIds.includes(hero.id)), [selectedIds]);
  const filteredHeroes = useMemo(() => heroes.filter((hero) => `${hero.name} ${hero.role} ${hero.tags.join(" ")}`.toLowerCase().includes(query.toLowerCase()) && !selectedIds.includes(hero.id)), [query, selectedIds]);
  const recommendations = useMemo(() => analyzeCounters(analyzedIds), [analyzedIds]);
  const visibleRecommendations = showAll ? recommendations : recommendations.slice(0, 4);

  function toggleHero(hero: Hero) {
    if (selectedIds.includes(hero.id)) return;
    if (selectedIds.length >= 5) return;
    setSelectedIds([...selectedIds, hero.id]);
  }
  function removeHero(id: string) { setSelectedIds(selectedIds.filter((selectedId) => selectedId !== id)); }
  function analyze() { if (selectedIds.length >= 2) setAnalyzedIds([...selectedIds]); }
  function reset() { setSelectedIds([]); setAnalyzedIds([]); setQuery(""); }

  return (
    <div className="lane-app min-h-screen">
      <header className="site-header">
        <div className="mx-auto flex max-w-[1240px] items-center justify-between px-5 py-5 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="brand-mark"><span>LR</span></div>
            <div><div className="brand-wordmark">LANE<span>READ</span></div><div className="brand-sub">MLBB DRAFT SCOUT</div></div>
          </div>
          <div className="flex items-center gap-3"><div className="hidden items-center gap-5 text-xs font-bold uppercase tracking-[0.16em] text-[#84908b] sm:flex"><span>Mid lane</span><span className="h-1 w-1 rounded-full bg-[#0a0a0a] dark:bg-[#f4f4f5]" /><span>Patch {CURRENT_PATCH}</span></div><button className="theme-toggle" onClick={toggleTheme} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}>{theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}</button></div>
        </div>
      </header>

      <main className="mx-auto max-w-[1240px] px-5 pb-16 lg:px-8">
        <section className="hero-section">
          <div className="eyebrow"><span className="eyebrow-line" /> DRAFT PHASE / MID LANE</div>
          <div className="mt-4 max-w-3xl"><h1>Read the enemy draft.<br /><span>Answer with the right mid pick.</span></h1><p className="hero-copy">Select the opposing heroes you can see, then get a ranked shortlist of mid-laners that solve the most problems.</p></div>
        </section>

        <section className="draft-panel">
          <div className="draft-panel-header"><div><div className="panel-kicker">01 / ENEMY LINEUP</div><h2>Who are you playing into?</h2></div><div className="selection-count"><span className="font-mono">{selectedIds.length}</span><span>/ 5 selected</span></div></div>
          <div className="selected-row">
            {selected.length === 0 && <div className="empty-selection">Pick at least two enemy heroes to unlock a recommendation.</div>}
            {selected.map((hero) => <div key={hero.id} className="selected-chip"><HeroTile hero={hero} small /><div className="min-w-0"><div className="truncate text-sm font-bold text-[#182231]">{hero.name}</div><div className="text-[10px] uppercase tracking-[0.12em] text-[#87908a]">{hero.role} · {hero.patchVersion}</div></div><button aria-label={`Remove ${hero.name}`} onClick={() => removeHero(hero.id)} className="remove-button"><X size={14} /></button></div>)}
            {selected.length > 0 && <button onClick={reset} className="reset-button"><RotateCcw size={14} /> Reset</button>}
          </div>
          <div className="picker-wrap"><div className="search-box"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={`Search all ${heroes.length} heroes by name, role, or lane...`} aria-label="Search heroes" /><span className="font-mono text-[10px] text-[#a1aaa5]">{filteredHeroes.length} FOUND</span></div><div className="hero-results">{filteredHeroes.map((hero) => <button key={hero.id} className={`hero-option ${selectedIds.length >= 5 ? "hero-option--disabled" : ""}`} onClick={() => toggleHero(hero)} disabled={selectedIds.length >= 5}><HeroTile hero={hero} small /><span className="min-w-0 text-left"><span className="block truncate text-sm font-bold text-[#273243]">{hero.name}</span><span className="block truncate text-[10px] uppercase tracking-[0.12em] text-[#8c9690]">{hero.role} · {hero.lanes.join(" / ")}</span></span><span className="ml-auto text-right"><span className="block font-mono text-[9px] text-[#9aa49d]">{hero.patchVersion}</span><ChevronRight size={15} className="ml-auto text-[#a7b0aa]" /></span></button>)}{filteredHeroes.length === 0 && <div className="py-6 text-center text-sm text-[#7d877f]">No hero matches that search.</div>}</div></div>
          <div className="draft-actions"><div className="hidden text-xs text-[#87908a] sm:block"><SlidersHorizontal size={14} className="mr-1 inline" /> Curated matchup model · 5 weighted signals</div><button className="analyze-button" disabled={selectedIds.length < 2} onClick={analyze}>Analyze counters <ChevronRight size={17} /></button></div>
        </section>

        <section className="results-section">
          <div className="results-heading"><div><div className="panel-kicker">02 / YOUR SHORTLIST</div><h2>Best answers <span className="muted-heading">for this draft</span></h2></div>{analyzedIds.length > 0 && <div className="analyzed-note"><span className="pulse-dot" /> Analyzed just now</div>}</div>
          {analyzedIds.length < 2 ? <div className="results-empty"><div className="empty-number">02</div><div><h3>Your answer is waiting.</h3><p>Select two or more enemy heroes above, then run the analysis.</p></div></div> : <><div className="against-line">Against <span>{heroes.filter((hero) => analyzedIds.includes(hero.id)).map((hero) => hero.name).join(" · ")}</span></div><div className="recommendation-list">{visibleRecommendations.map((item, index) => <RecommendationCard key={item.id} item={item} rank={index + 1} />)}</div><button className="show-more" onClick={() => setShowAll(!showAll)}>{showAll ? "Show fewer picks" : `Show all ${recommendations.length} mid-lane picks`} <ChevronDown size={15} className={showAll ? "rotate-180" : ""} /></button></>}
        </section>

        <footer className="app-footer"><span>LANEREAD / {heroes.length} HEROES / SYNCED 20 DEC 2026</span><span>DATA: MLBBDex · PATCH {CURRENT_PATCH} · Scores are directional.</span></footer>
      </main>
    </div>
  );
}
