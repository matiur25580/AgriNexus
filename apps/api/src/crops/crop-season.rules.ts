export const CROP_SEASON_TRANSITIONS: Readonly<Record<string, readonly string[]>> = Object.freeze({
  planned: ["active", "cancelled"],
  active: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
});

export function canTransitionCropSeason(from: string, to: string): boolean {
  return (CROP_SEASON_TRANSITIONS[from] ?? []).includes(to);
}
