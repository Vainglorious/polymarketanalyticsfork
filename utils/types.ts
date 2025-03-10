export interface PriceData {
    event_id: string;
    slug: string;
    market: string;
    sub_market: string;
    outcome: string;
    latest_price: number;
    pct_change_1h: number;
    pct_change_24h: number;
    enddate: string;
    tags: string[];
    icon: string;
    isFavorite: boolean;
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
  }

  export interface SavedView {
    id: number;
    name: string;
    filters: {
      searchQuery: string;
      selectedStatuses: string[];
      selectedCategories: string[];
      sorting: { id: string; desc: boolean }[];
      pageSize: number;
    };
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
  
  export interface TagStats {
    tag: string;
    market_count: number;
    total_volume: number;
    isFavorite?: boolean;
  }
  
  export interface CreatorData {
    creator_name: string;
    market_count: number;
    total_volume: number;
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