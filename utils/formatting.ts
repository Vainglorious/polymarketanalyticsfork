/**
 * Formats a number with commas as thousands separators
 * @param value The number to format
 * @returns Formatted string with commas
 */
export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(value);
}
