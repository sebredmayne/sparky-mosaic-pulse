/**
 * Live Pulse Ingestion Engine — "The Listening Post"
 * Simulates search across Reddit, Google Trends, Competitor Review Gaps.
 * Filters by Friction Keywords and outputs structured signals.
 */

import type { BrandName } from "./npd-engine";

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
  pain_intensity: number; // 1-10
  frequency_count: number;
  source_url: string;
  source: LiveSignalSource;
  raw_text: string;
  detected_friction_keywords: string[];
  /** For Reddit: subreddit; for trends: region */
  source_meta?: string;
}

const SUBREDDITS = ["r/IndianSkincareAddicts", "r/IndianSkincareAddicts", "r/mensgrooming"] as const;
const TREND_REGIONS = ["India", "Delhi NCR", "Bangalore"] as const;

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateId(): string {
  return `lp_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

/** High-fidelity Live Simulation: 5 realistic high-friction signals for demo (no API keys). */
export function simulateLiveSearch(_brand: BrandName): Promise<RawLiveSignal[]> {
  const signals: RawLiveSignal[] = [
    {
      id: generateId(),
      issue: "Hard Water Hair Fall",
      pain_intensity: 9,
      frequency_count: 47,
      source_url: "https://reddit.com/r/IndianSkincareAddicts/comments/sim_hard_water_hair",
      source: "reddit",
      raw_text: "Nothing works for my hair in Bangalore water. I've tried every shampoo and serum. Hard water is destroying my scalp and I'm losing so much hair. Desperate for something that actually works. Alternative to [Brand X]?",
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
      raw_text: "Hormonal acne flares up every time after gym. Tried everything—niacinamide, salicylic, adapalene. Still have breakouts. Too expensive to keep buying actives that don't work. Any recommendations?",
      detected_friction_keywords: ["tried everything", "still have", "too expensive", "any recommendations"],
      source_meta: "r/IndianSkincareAddicts",
    },
    {
      id: generateId(),
      issue: "Patchy Beard Gaps",
      pain_intensity: 8,
      frequency_count: 28,
      source_url: "https://reddit.com/r/mensgrooming/comments/sim_patchy_beard",
      source: "reddit",
      raw_text: "Patchy beard won't fill in. Used minoxidil for 6 months, barely any change. Don't want to give up but frustrated. Need something that actually targets the gaps.",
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
      raw_text: "Searches: 'strawberry skin treatment', 'keratosis pilaris body lotion India', 'bumpy skin remedy'. Rising 180% YoY in India.",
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
      raw_text: "Ketoconazole didn't work. Zinc pyrithione made it worse. I'm crying at this point. Need a leave-on that actually gets rid of flakes. Nothing works.",
      detected_friction_keywords: ["didn't work", "crying", "nothing works"],
      source_meta: "Competitor review gap (Amazon/Flipkart)",
    },
  ];

  return new Promise((resolve) => {
    setTimeout(() => resolve(signals), 1200 + Math.random() * 800);
  });
}

/** Optional: filter raw text through friction keywords (for real API integration later). */
export function filterByFrictionKeywords(rawText: string): string[] {
  const lower = rawText.toLowerCase();
  return FRICTION_KEYWORDS.filter((k) => lower.includes(k));
}
