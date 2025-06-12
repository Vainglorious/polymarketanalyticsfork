export interface PriceData {
  event_id: string;
  token_id: string;
  slug: string;
  market: string;
  sub_market: string;
  outcome: string;
  latest_price: number;
  pct_change_24h: number;
  enddate: string;
  icon: string;
  event_icon?: string;
  isFavorite: boolean;
  status: boolean;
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
  creator_image: string | null;
  creator_url: string | null;
  total_open_interest: number;
  isFavorite?: boolean;
}

export interface SavedMarketView {
  id: number;
  userId: string;
  name: string;
  filters: {
    sorting: { id: string; desc: boolean }[];
    searchQuery?: string;
    searchTags: string[];
    selectedStatuses: string[];
    selectedCategories: string[];
    selectedCreators: string[];
    pageSize?: number;
  };
  createdAt: string | Date | null;
  isFavorite?: boolean;
}

export interface SavedTraderView {
  id: number;
  userId: string;
  name: string;
  filters: {
    sorting: { id: string; desc: boolean }[];
    searchQuery: string[];
    pnlRange: [number, number];
    activePositionsRange: [number, number];
    totalWinsRange: [number, number];
    totalLossesRange: [number, number];
    winRateRange: [number, number];
    currentValueRange: [number, number];
    totalPositionsRange: [number, number];
  };
  createdAt: string | Date | null;
}

export interface SavedCombinedMarketView {
  id: number;
  userId: string;
  name: string;
  filters: {
    sorting: { id: string; desc: boolean }[];
    searchTags: string[];
    selectedStatuses: string[];
    selectedSources: string[];
    pageSize?: number;
  };
  createdAt: string | Date | null;
}

export interface SavedPortfolioView {
  id: number;
  userId: string; // maps to user_id in the database
  name: string; // maps to view_name in the database
  traderIds: string[];
  walletAddresses: string[];
  createdAt: string | Date | null;
  updatedAt: string | Date | null;
}

export interface FavoriteParams {
  marketId?: string;
  priceId?: string;
  traderId?: string;
  tagName?: string;
  creatorId?: string;
  isFavorite: boolean;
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
  trader_tags?: string;
  market_icon?: string;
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
  win_amount: number;
  loss_amount: number;
  win_rate: number;
  isFavorite?: boolean;
  trader_tags?: string;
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
  eventTitle: string | null;
  eventDescription: string | null;
}

export interface TagStats {
  tag: string;
  market_count: number;
  total_volume: number;
  isFavorite?: boolean;
}

export interface CreatorData {
  creator_name: string;
  creator_url: string | null;
  creator_image: string | null;
  market_count: number;
  active_market_count: number;
  total_volume: number;
  open_interest: number;
  isFavorite?: boolean;
}

export interface LoadingStates {
  marketDetails: boolean;
  positions: boolean;
  topHolders: boolean;
  prices: boolean;
  currentPrices: boolean;
  markets: boolean;
}

export interface MarketSummaryData {
  name: string;
  status: string;
  active: string;
  price: number;
  icon_url: string;
  volume: number;
  open_interest: number;
  token_id?: string;
}

export interface BarChartData {
  event_title?: string;
  trader?: string;
  trader_name?: string;
  value: number;
  trader_id?: string;
  event_id?: string;
  icon_url?: string;
}

export interface BarChartCardProps {
  // ... existing code ...
}

export interface TraderData {
  trader: string;
  trader_id?: string; // Can be same as trader
  trader_name: string;
  rank: number;
  total_positions: number;
  active_positions: number;
  total_current_value: number;
  overall_gain: number;
  win_amount?: number;
  loss_amount?: number;
  win_rate?: number;
  // Add other potential fields from the API if known
  [key: string]: any; // Allow other properties
}

export interface Transfer {
  [key: string]: any;
}

export interface PerformerData {
  winners: Array<{ trader: string; value: number; trader_id: string }>;
  losers: Array<{ trader: string; value: number; trader_id: string }>;
}

export interface NewsArticle {
  id: string;
  title: string;
  url: string;
  publishedDate: string;
  author: string;
  text: string;
  image?: string;
  favicon?: string;
}

export interface ResearchPost {
  // ... existing code ...
}
