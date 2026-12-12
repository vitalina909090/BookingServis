export function formatEuro(value: number): string {
  return Number.isInteger(value) ? `€${value}` : `€${value.toFixed(2)}`;
}

export function formatTime(value: string | null | undefined): string | null {
  return value ? value.slice(0, 5) : null;
}

export function plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}
