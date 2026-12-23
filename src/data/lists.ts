export function first<T>(items: readonly T[], what = 'item'): T {
  const [item] = items;
  if (item === undefined) {
    throw new Error(`Expected at least one ${what}`);
  }
  return item;
}
