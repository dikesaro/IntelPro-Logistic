export function riskScoreColor(score: number): string {
  if (score > 80) return "hsl(0, 84%, 55%)";
  if (score > 60) return "hsl(38, 92%, 48%)";
  if (score > 45) return "hsl(18, 100%, 55%)";
  return "hsl(142, 72%, 42%)";
}

export function congestionColor(density: number): string {
  if (density > 75) return "hsl(0, 84%, 55%)";
  if (density > 55) return "hsl(38, 92%, 48%)";
  return "hsl(142, 72%, 42%)";
}

export function riskLevelLabel(score: number): string {
  if (score >= 80) return "Critical";
  if (score >= 60) return "High";
  if (score >= 45) return "Medium";
  return "Low";
}
