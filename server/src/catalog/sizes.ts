const LETTER_ORDER = ['PP', 'P', 'M', 'G', 'GG', 'XG', 'XGG'];

export function compareSizes(a: string, b: string): number {
  const rank = (size: string) => {
    const index = LETTER_ORDER.indexOf(size.toUpperCase());
    return index === -1 ? LETTER_ORDER.length : index;
  };
  return rank(a) - rank(b) || a.localeCompare(b, 'pt-BR', { numeric: true });
}
