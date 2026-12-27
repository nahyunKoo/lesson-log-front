export function findMostCommon<T extends string | number>(values: T[]): T | undefined {
  const counts = new Map<T, number>()
  values.filter(Boolean).forEach((value) => counts.set(value, (counts.get(value) ?? 0) + 1))
  return [...counts].sort(([, a], [, b]) => b - a)[0]?.[0]
}
