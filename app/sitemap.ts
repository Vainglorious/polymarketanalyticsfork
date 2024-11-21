import { MetadataRoute } from 'next';

const EXTERNAL_DATA_URL = 'https://www.polymarketanalytics.com';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return [
    {
      url: EXTERNAL_DATA_URL,
      lastModified: new Date()
    },
    {
      url: `${EXTERNAL_DATA_URL}/markets`,
      lastModified: new Date()
    },
    {
      url: `${EXTERNAL_DATA_URL}/leaderboard`,
      lastModified: new Date()
    },
    {
      url: `${EXTERNAL_DATA_URL}/privacy`,
      lastModified: new Date()
    },
    {
      url: `${EXTERNAL_DATA_URL}/tools`,
      lastModified: new Date()
    }
  ];
}
