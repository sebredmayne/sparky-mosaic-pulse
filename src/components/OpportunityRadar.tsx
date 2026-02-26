import { motion } from "framer-motion";
import { ProductBrief, BrandName } from "@/lib/npd-engine";
import { Card, CardContent } from "@/components/ui/card";

interface OpportunityRadarProps {
  briefs: ProductBrief[];
  brand: BrandName;
}

const RADAR_SIZE = 420;
const PADDING = 48;

function toRadarXY(brief: ProductBrief): { x: number; y: number } {
  const friction = Math.min(brief.signalStrength / 5, 10);
  const competition =
    brief.evidence.competitionDensity === "High"
      ? 0.9
      : brief.evidence.competitionDensity === "Medium"
        ? 0.5
        : 0.2;
  const x = PADDING + (friction / 10) * (RADAR_SIZE - 2 * PADDING);
  const y = RADAR_SIZE - PADDING - (1 - competition) * (RADAR_SIZE - 2 * PADDING);
  return { x, y };
}

export default function OpportunityRadar({ briefs, brand }: OpportunityRadarProps) {
  const points = briefs.map((b) => ({ brief: b, ...toRadarXY(b) }));

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display text-base font-bold text-foreground">Opportunity Radar</h3>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
              Blue Ocean
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              Optimization
            </span>
          </div>
        </div>
        <p className="text-xs text-muted-foreground mb-4">
          Friction (volume) vs Competition — high-value Blue Ocean bubbles glow.
        </p>
        <div
          className="relative rounded-lg border border-border bg-muted/30"
          style={{ width: RADAR_SIZE, height: RADAR_SIZE }}
        >
          {/* Axis labels */}
          <span className="absolute left-2 bottom-1/2 -rotate-90 -translate-y-1/2 text-[10px] text-muted-foreground">
            Low Competition ← → High
          </span>
          <span className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[10px] text-muted-foreground">
            Friction (signal strength)
          </span>

          {points.map(({ brief, x, y }, i) => {
            const isBlueOcean = brief.opportunityType === "Blue Ocean";
            return (
              <motion.div
                key={brief.dynamicName + i}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: i * 0.06, type: "spring", stiffness: 200 }}
                className="absolute flex flex-col items-center justify-center"
                style={{
                  left: x - 14,
                  top: y - 14,
                  width: 28,
                  height: 28,
                }}
                title={`${brief.dynamicName} — ${brief.opportunityScore}/10`}
              >
                <div
                  className={`w-full h-full rounded-full flex items-center justify-center text-[10px] font-bold ${
                    isBlueOcean
                      ? "bg-emerald-500 text-white shadow-[0_0_12px_rgba(16,185,129,0.9)]"
                      : "bg-amber-500/90 text-amber-950"
                  }`}
                >
                  {brief.opportunityScore.toFixed(1)}
                </div>
              </motion.div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
