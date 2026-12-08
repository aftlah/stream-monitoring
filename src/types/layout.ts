/** Upper bound of simultaneous players (each one is an iframe). */
export const AUTO_MAX_STREAMS = 12;

/** Grid columns grow with the number of items on screen (layout is automatic). */
export function getLayoutGridClasses(count: number) {
  if (count <= 1) return "grid-cols-1";
  if (count <= 4) return "grid-cols-1 sm:grid-cols-2";
  if (count <= 9) return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";
  return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";
}
