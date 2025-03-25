import { MetadataRoute } from 'next';
import { getURL } from '@/utils/helpers';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Base URLs that are always included
  const routes = [
    {
      url: getURL(),
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1
    },
    {
      url: getURL('markets'),
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9
    },
    {
      url: getURL('polymarket+kalshi-markets'),
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9
    },
    {
      url: getURL('tags'),
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9
    },
    {
      url: getURL('creators'),
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9
    },
    {
      url: getURL('traders'),
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9
    },
    {
      url: getURL('terminal'),
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9
    },
    {
      url: getURL('privacy'),
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.3
    },
    {
      url: getURL('tools'),
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8
    }
  ] as MetadataRoute.Sitemap;

  return routes;
}
