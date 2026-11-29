export function HowOftenItCounts({ multiplier }: { multiplier: number }) {
  return multiplier > 1 ? (
    <span className="font-bold text-foreground">Zählt ×{multiplier}</span>
  ) : null
}
