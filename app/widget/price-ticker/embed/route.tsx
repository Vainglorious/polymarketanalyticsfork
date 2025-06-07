import { NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const theme = searchParams.get('theme') || 'light';
  const showIcon = searchParams.get('showIcon') !== 'false';

  // Fetch prices from the API
  const origin = request.nextUrl.origin;
  const response = await fetch(`${origin}/api/home-prices?limit=10`);
  const data = await response.json();
  const prices = data.data || [];

  // Helper function to format numbers with commas
  const formatNumber = (num: number, decimals: number = 1): string => {
    return num.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
  };

  // Professional ticker styling
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    * { box-sizing: border-box; }
    body { 
      margin: 0; 
      padding: 0; 
      overflow: hidden;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }
    .ticker-container { 
      height: 64px; 
      background: ${theme === 'dark' ? '#111827' : 'white'}; 
      border-top: 1px solid ${theme === 'dark' ? '#374151' : '#e5e7eb'};
      border-bottom: 1px solid ${theme === 'dark' ? '#374151' : '#e5e7eb'};
      position: relative;
      overflow: hidden;
    }
    .branding {
      position: absolute;
      left: 0;
      top: 0;
      bottom: 0;
      background: ${theme === 'dark' ? '#111827' : 'white'};
      border-right: 1px solid ${theme === 'dark' ? '#374151' : '#e5e7eb'};
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 0 16px;
      padding-right: 24px;
      z-index: 10;
      text-decoration: none;
    }
    .branding:hover { opacity: 0.8; }
    .branding-text {
      font-size: 12px;
      color: ${theme === 'dark' ? '#9ca3af' : '#6b7280'};
    }
    .branding-logo {
      height: 40px;
      ${theme === 'dark' ? 'filter: brightness(0) invert(1);' : ''}
    }
    .fade-right {
      position: absolute;
      right: -1px;
      top: 0;
      bottom: 0;
      width: 32px;
      background: linear-gradient(to right, transparent, ${theme === 'dark' ? '#111827' : 'white'});
      z-index: 9;
      pointer-events: none;
    }
    .prices-wrapper {
      display: flex;
      align-items: center;
      height: 100%;
      padding-left: 180px;
    }
    .prices {
      display: flex;
      animation: scroll 40s linear infinite;
    }
    @keyframes scroll {
      0% { transform: translateX(0); }
      100% { transform: translateX(-50%); }
    }
    .price-item {
      display: flex;
      align-items: center;
      padding: 0 24px;
      height: 64px;
      white-space: nowrap;
      min-width: max-content;
    }
    ${
      showIcon
        ? `
    .icon {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      margin-right: 12px;
      object-fit: cover;
    }`
        : ''
    }
    .content {
      display: flex;
      flex-direction: column;
      justify-content: center;
    }
    .title {
      font-size: 14px;
      font-weight: 500;
      color: ${theme === 'dark' ? 'white' : '#111827'};
      margin-bottom: 2px;
    }
    .details {
      font-size: 12px;
      color: ${theme === 'dark' ? '#9ca3af' : '#6b7280'};
      display: flex;
      gap: 12px;
      align-items: center;
    }
    .positive { color: ${theme === 'dark' ? '#10b981' : '#059669'}; }
    .negative { color: ${theme === 'dark' ? '#ef4444' : '#dc2626'}; }
  </style>
</head>
<body>
  <div class="ticker-container">
    <a href="https://polymarketanalytics.com" target="_blank" rel="noopener noreferrer" class="branding">
      <!-- <span class="branding-text">Powered by</span> -->
      <img src="${origin}/polymarketanalytics.svg" alt="Polymarket Analytics" class="branding-logo">
    </a>
    <div class="fade-right"></div>
    <div class="prices-wrapper">
      <div class="prices">
        ${prices
          .map(
            (p: any) => `
        <div class="price-item">
          ${showIcon && p.event_icon ? `<img src="${p.event_icon}" alt="" class="icon">` : ''}
          <div class="content">
            <div class="title">${p.event_title.length > 50 ? p.event_title.substring(0, 50) + '...' : p.event_title}</div>
            <div class="details">
              <span>${p.event_title === p.market_title ? p.outcome_1_title : p.market_title}: ${formatNumber(p.outcome_1_price * 100)}¢</span>
              <span class="${p.one_day_price_change_pct > 0 ? 'positive' : p.one_day_price_change_pct < 0 ? 'negative' : ''}">
                ${p.one_day_price_change_pct > 0 ? '+' : ''}${formatNumber(p.one_day_price_change_pct * 100)}%
              </span>
            </div>
          </div>
        </div>
        `
          )
          .join('')}
        ${prices
          .map(
            (p: any) => `
        <div class="price-item">
          ${showIcon && p.event_icon ? `<img src="${p.event_icon}" alt="" class="icon">` : ''}
          <div class="content">
            <div class="title">${p.event_title.length > 50 ? p.event_title.substring(0, 50) + '...' : p.event_title}</div>
            <div class="details">
              <span>${p.event_title === p.market_title ? p.outcome_1_title : p.market_title}: ${formatNumber(p.outcome_1_price * 100)}¢</span>
              <span class="${p.one_day_price_change_pct > 0 ? 'positive' : p.one_day_price_change_pct < 0 ? 'negative' : ''}">
                ${p.one_day_price_change_pct > 0 ? '+' : ''}${formatNumber(p.one_day_price_change_pct * 100)}%
              </span>
            </div>
          </div>
        </div>
        `
          )
          .join('')}
      </div>
    </div>
  </div>
</body>
</html>`;

  return new Response(html, {
    headers: { 'Content-Type': 'text/html; charset=utf-8' }
  });
}
