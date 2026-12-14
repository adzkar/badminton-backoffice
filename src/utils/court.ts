/** Orders courts by name, numbers by value ("Court 2" before "Court 10"). The API returns them by id. */
export function compareCourtName(a: { name: string }, b: { name: string }): number {
  return a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" });
}
