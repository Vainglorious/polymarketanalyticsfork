/**
 * Formats a number with commas as thousands separators
 * @param value The number to format
 * @returns Formatted string with commas
 */
export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(value);
}

export interface Item {
  trader: string;
  trader_name: string;
  event_title: string;
  event_slug: string;
  current_shares: number;
  current_value: number;
  invested_usd: number;
  realized_gain_usd: number;
  unrealized_gain_usd: number;
  overall_gain_usd: number;
  question: string;
}

export interface TopHolder {
  question: string;
  event_title: string;
  total_shares: number;
  unique_traders: number;
  holders: Array<{
    trader: string;
    trader_id: string;
    shares: number;
    percentage: number;
  }>;
}
