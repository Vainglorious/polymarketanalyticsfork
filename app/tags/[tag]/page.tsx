import { Metadata } from 'next';
import { Suspense } from 'react';
import { getURL } from '@/utils/helpers';
import TagPageClient from '@/components/ui/Tags/TagPage';

type Props = {
  params: {
    tag: string;
  };
};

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
        url: 'https://polymarketanalytics.com/apple-touch-icon.png',
        width: 180,
        height: 180
      }
    },
    image: {
      '@type': 'ImageObject',
      url: getURL('opengraph-image.jpeg?v=2'),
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
          url: getURL('opengraph-image.jpeg?v=2'),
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
      images: [getURL('opengraph-image.jpeg?v=2')]
    },
    other: {
      'script:ld+json': JSON.stringify(collectionSchema)
    }
  };
}

export default function TagPage({ params }: Props) {
  const decodedTag = decodeURIComponent(params.tag);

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
        <TagPageClient params={params} />
      </Suspense>
    </div>
  );
}
