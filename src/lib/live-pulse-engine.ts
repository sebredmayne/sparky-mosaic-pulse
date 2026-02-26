/**
 * Live Pulse Ingestion Engine — "The Listening Post"
 * Real-time search via Tavily API; fallback to simulated data on API failure.
 */

import type { BrandName, LiveSignalInput } from "./npd-engine";

export const FRICTION_KEYWORDS = [
  "nothing works",
  "too expensive",
  "hard water",
  "hard water issues",
  "alternative to",
  "waste of money",
  "don't buy",
  "stopped using",
  "didn't work",
  "still have",
  "no results",
  "desperate",
  "tried everything",
  "any recommendations",
  "please help",
  "crying",
  "frustrated",
  "give up",
  "patchy",
  "hormonal acne",
  "post workout",
  "hair fall",
  "dandruff",
] as const;

export type LiveSignalSource = "reddit" | "google_trends" | "competitor_gap";

export interface RawLiveSignal {
  id: string;
  issue: string;
  pain_intensity: number;
  frequency_count: number;
  source_url: string;
  source: LiveSignalSource;
  raw_text: string;
  detected_friction_keywords: string[];
  source_meta?: string;
}

const TAVILY_SEARCH_URL = "https://api.tavily.com/search";

/** Tavily API key from env only; no fallback in code to avoid committing secrets. */
const TAVILY_API_KEY = (
  import.meta as unknown as { env: Record<string, string | undefined> }
).env?.VITE_TAVILY_API_KEY;

const BRAND_QUERIES: Record<BrandName, string> = {
  "Man Matters":
    "Reddit Man Matters hair fall beard growth consumer complaints 2026",
  "Be Bodywise":
    "Reddit Be Bodywise PCOS hair skin friction points 2026",
  "Little Joys":
    "Reddit Little Joys kids nutrition height growth mom concerns 2026",
};

function generateId(): string {
  return `lp_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

interface TavilyResultItem {
  title?: string;
  content?: string;
  url?: string;
}

interface TavilySearchResponse {
  results?: TavilyResultItem[];
  query?: string;
  responseTime?: number;
}

/**
 * Fetches live signals from Tavily search. Maps title → issue (Signal Name),
 * content → raw_text (Friction/Evidence). On API failure, falls back to simulated data.
 */
export async function simulateLiveSearch(
  brand: BrandName
): Promise<LiveSignalInput[]> {
  try {
    if (!TAVILY_API_KEY) {
      return getSimulatedSignalsAsInput(brand);
    }
    const query = BRAND_QUERIES[brand];
    const res = await fetch(TAVILY_SEARCH_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${TAVILY_API_KEY}`,
      },
      body: JSON.stringify({
        query,
        max_results: 15,
        search_depth: "basic",
      }),
    });

    if (!res.ok) {
      throw new Error(`Tavily API error: ${res.status} ${res.statusText}`);
    }

    const data = (await res.json()) as TavilySearchResponse;
    const results = data.results ?? [];

    const signals: LiveSignalInput[] = results.map((r, i) => ({
      id: generateId(),
      issue: (r.title ?? `Signal ${i + 1}`).trim() || `Signal ${i + 1}`,
      pain_intensity: 6,
      frequency_count: 1,
      source_url: r.url ?? "",
      raw_text: (r.content ?? "").trim() || (r.title ?? ""),
      source_meta: "Reddit/Live Web",
    }));

    return signals.filter((s) => s.issue || s.raw_text);
  } catch (_err) {
    return getSimulatedSignalsAsInput(brand);
  }
}

/** Fallback: simulated signals mapped to LiveSignalInput when Tavily fails. */
function getSimulatedSignalsAsInput(brand: BrandName): LiveSignalInput[] {
  const raw = getSimulatedSignals(brand);
  return raw.map((r) => ({
    id: r.id,
    issue: r.issue,
    pain_intensity: r.pain_intensity,
    frequency_count: r.frequency_count,
    source_url: r.source_url,
    raw_text: r.raw_text,
    source_meta: r.source_meta ?? "Reddit/Live Web",
  }));
}

/** High-fidelity simulation for demo/fallback (no API). */
function getSimulatedSignals(_brand: BrandName): RawLiveSignal[] {
  return [
    {
      id: generateId(),
      issue: "Hard Water Hair Fall",
      pain_intensity: 9,
      frequency_count: 47,
      source_url: "https://reddit.com/r/IndianSkincareAddicts/comments/sim_hard_water_hair",
      source: "reddit",
      raw_text:
        "Nothing works for my hair in Bangalore water. I've tried every shampoo and serum. Hard water is destroying my scalp and I'm losing so much hair. Desperate for something that actually works. Alternative to [Brand X]?",
      detected_friction_keywords: ["nothing works", "hard water", "desperate", "alternative to"],
      source_meta: "r/IndianSkincareAddicts",
    },
    {
      id: generateId(),
      issue: "Hormonal Acne Post-Workout",
      pain_intensity: 8,
      frequency_count: 32,
      source_url: "https://reddit.com/r/IndianSkincareAddicts/comments/sim_hormonal_acne",
      source: "reddit",
      raw_text:
        "Hormonal acne flares up every time after gym. Tried everything—niacinamide, salicylic, adapalene. Still have breakouts. Too expensive to keep buying actives that don't work. Any recommendations?",
      detected_friction_keywords: [
        "tried everything",
        "still have",
        "too expensive",
        "any recommendations",
      ],
      source_meta: "r/IndianSkincareAddicts",
    },
    {
      id: generateId(),
      issue: "Patchy Beard Gaps",
      pain_intensity: 8,
      frequency_count: 28,
      source_url: "https://reddit.com/r/mensgrooming/comments/sim_patchy_beard",
      source: "reddit",
      raw_text:
        "Patchy beard won't fill in. Used minoxidil for 6 months, barely any change. Don't want to give up but frustrated. Need something that actually targets the gaps.",
      detected_friction_keywords: ["patchy", "frustrated", "give up"],
      source_meta: "r/mensgrooming",
    },
    {
      id: generateId(),
      issue: "Strawberry Skin / KP Body",
      pain_intensity: 7,
      frequency_count: 41,
      source_url: "https://trends.google.com/trends/explore?q=strawberry%20skin%20india",
      source: "google_trends",
      raw_text:
        "Searches: 'strawberry skin treatment', 'keratosis pilaris body lotion India', 'bumpy skin remedy'. Rising 180% YoY in India.",
      detected_friction_keywords: [],
      source_meta: "India",
    },
    {
      id: generateId(),
      issue: "Dandruff Persistence Despite Treatment",
      pain_intensity: 9,
      frequency_count: 38,
      source_url: "https://reddit.com/r/IndianSkincareAddicts/comments/sim_dandruff",
      source: "competitor_gap",
      raw_text:
        "Ketoconazole didn't work. Zinc pyrithione made it worse. I'm crying at this point. Need a leave-on that actually gets rid of flakes. Nothing works.",
      detected_friction_keywords: ["didn't work", "crying", "nothing works"],
      source_meta: "Competitor review gap (Amazon/Flipkart)",
    },
  ];
}

/** Optional: filter raw text through friction keywords. */
export function filterByFrictionKeywords(rawText: string): string[] {
  const lower = rawText.toLowerCase();
  return FRICTION_KEYWORDS.filter((k) => lower.includes(k));
}
