// Hosted and folder builds use sibling files. The single-file gift supplies
// equivalent blob URLs at startup for a completely offline journey.
export function asset(path){
  return globalThis.__railwayArt?.[path] || path;
}
