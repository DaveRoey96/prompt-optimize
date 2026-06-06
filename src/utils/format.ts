/**
 * Format a score as a colored bar chart for terminal output.
 */
export function scoreBar(label: string, value: number, width = 20): string {
  const filled = Math.round(value * width);
  const empty = width - filled;
  const bar = '█'.repeat(filled) + '░'.repeat(empty);
  const pct = `${(value * 100).toFixed(0)}%`.padStart(4);
  return `${label.padEnd(12)} ${bar} ${pct}`;
}

/**
 * Truncate a string to a max length with ellipsis.
 */
export function truncate(str: string, maxLen: number): string {
  if (str.length <= maxLen) return str;
  return str.slice(0, maxLen - 3) + '...';
}

/**
 * Wrap text to a given column width.
 */
export function wordWrap(text: string, width = 80): string {
  return text
    .split('\n')
    .map(line => {
      if (line.length <= width) return line;
      const words = line.split(' ');
      const result: string[] = [];
      let current = '';
      for (const word of words) {
        if (current.length + word.length + 1 > width) {
          result.push(current);
          current = word;
        } else {
          current = current ? `${current} ${word}` : word;
        }
      }
      if (current) result.push(current);
      return result.join('\n');
    })
    .join('\n');
}
