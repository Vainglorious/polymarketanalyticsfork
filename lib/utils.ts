import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Formats a number with commas as thousands separators
 * @param value The number to format
 * @returns Formatted string with commas
 */
export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(value);
}

export interface Item {
  trader_id: string;
  trader: string;
  trader_name: string;
  event_title: string;
  event_slug?: string;
  event_id: string;
  question: string;
  current_shares: number;
  current_value: number;
  invested_usd: number;
  realized_gain_usd: number;
  unrealized_gain_usd: number;
  overall_gain_usd: number;
  rank?: number;
  tags?: string;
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

export interface TraderPnlItem {
  trader: string;
  trader_name: string;
  overall_gain: number;
  rank: number;
  total_positions: number;
  active_positions: number;
  total_current_value: number;
  isFavorite?: boolean;
}

export interface ExtendedTraderPnlItem extends TraderPnlItem {
  rank: number;
}

export interface PnLDataPoint {
  dt: string;
  daily_pnl_usd: number;
}

export interface MarketDetailProps {
  eventId: string;
}

export interface MarketStats {
  event_id: string;
  slug: string;
  title: string;
  startdate: string;
  enddate: string;
  icon: string;
  closed: boolean;
  volume: number;
  tags: string[];
  creator_name: string;
  isFavorite?: boolean;
}
