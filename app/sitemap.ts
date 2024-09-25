import { MetadataRoute } from 'next';

const EXTERNAL_DATA_URL = 'https://www.polymarketanalytics.com';

async function fetchTraders() {
  // Implement this function to fetch all trader IDs from your database
  // For now, we'll return dummy data
  return ['trader1', 'trader2', 'trader3'];
}

async function fetchMarkets() {
  // Implement this function to fetch all market IDs from your database
  // For now, we'll return dummy data
  return ['market1', 'market2', 'market3'];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const traders = await fetchTraders();
  const markets = await fetchMarkets();

  const traderUrls = traders.map((traderId) => ({
    url: `${EXTERNAL_DATA_URL}/trader/${traderId}`,
    lastModified: new Date()
  }));

  const marketUrls = markets.map((marketId) => ({
    url: `${EXTERNAL_DATA_URL}/markets/${marketId}`,
    lastModified: new Date()
  }));

  return [
    {
      url: EXTERNAL_DATA_URL,
      lastModified: new Date()
    },
    {
      url: `${EXTERNAL_DATA_URL}/markets`,
      lastModified: new Date()
    },
    ...traderUrls,
    ...marketUrls
  ];
}
