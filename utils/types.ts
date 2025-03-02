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