import { Metadata } from 'next';
import { Suspense } from 'react';
import { getURL } from '@/utils/helpers';
import TagPageClient from '@/components/ui/Tags/TagPage';
import { MarketStats } from '@/utils/types';

type Props = {
  params: {
    tag: string;
  };
};

async function getTagMarketStats(tag: string): Promise<MarketStats[]> {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_SITE_URL}/api/markets-dashboard`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ tag }),
        next: { revalidate: 60 }
      }
    );

    if (!res.ok) {
      console.error(
        `Error fetching market stats for tag ${tag}: ${res.status}`
      );
      return [];
    }
    const data = await res.json();
    return data.data || [];
  } catch (error) {
    console.error(`Exception fetching market stats for tag ${tag}:`, error);
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const decodedTag = decodeURIComponent(params.tag);
  const canonicalUrl = getURL(`tags/${params.tag}`);
  const title = `${decodedTag} | Polymarket Analytics`;
  const description = `View prediction markets tagged with ${decodedTag} on Polymarket. Analyze price trends, performance metrics, and trading data to inform your decisions.`;

  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: title,
    description: description,
    url: canonicalUrl,
    isPartOf: {
      '@type': 'WebSite',
      name: 'Polymarket Analytics',
      url: 'https://polymarketanalytics.com'
    },
    about: {
      '@type': 'Thing',
      name: decodedTag,
      description: `Collection of prediction markets related to ${decodedTag}`
    },
    publisher: {
      '@type': 'Organization',
      name: 'Polymarket Analytics',
      url: 'https://polymarketanalytics.com',
      logo: {
        '@type': 'ImageObject',
        url: 'https://polymarketanalytics.com/apple-touch-icon-v2.png',
        width: 180,
        height: 180
      }
    },
    image: {
      '@type': 'ImageObject',
      url: getURL('opengraph-image.jpeg?v=3'),
      width: 1200,
      height: 600
    }
  };

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      type: 'website',
      siteName: 'Polymarket Analytics',
      images: [
        {
          url: getURL('opengraph-image.jpeg?v=3'),
          width: 1200,
          height: 600,
          alt: 'Polymarket Analytics Dashboard'
        }
      ]
    },
    twitter: {
      card: 'summary_large_image',
      site: '@poly_data',
      creator: '@Primo_Data',
      title,
      description,
      images: [getURL('opengraph-image.jpeg?v=3')]
    },
    other: {
      'script:ld+json': JSON.stringify(collectionSchema)
    }
  };
}

export default async function TagPage({ params }: Props) {
  const decodedTag = decodeURIComponent(params.tag);
  const initialMarketStats = await getTagMarketStats(decodedTag);

  return (
    <div>
      <h1 className="sr-only">{decodedTag} Markets | Polymarket Analytics</h1>
      <div className="sr-only">
        <p>
          Browse all prediction markets related to {decodedTag} on Polymarket.
          This page aggregates comprehensive analytics for markets in this
          category, including price trends, trading volumes, and market
          performance metrics. Compare different markets within this theme,
          analyze historical data, and identify trading opportunities. Get
          valuable insights to inform your trading decisions on these themed
          Polymarket prediction markets.
        </p>
      </div>
      <Suspense
      // fallback={<div className="text-center py-10">Loading tag data...</div>}
      >
        <TagPageClient
          params={params}
          initialMarketStats={initialMarketStats}
        />
      </Suspense>
    </div>
  );
}
