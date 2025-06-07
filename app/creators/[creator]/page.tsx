import { Metadata } from 'next';
import { Suspense } from 'react';
import { getURL } from '@/utils/helpers';
import CreatorPageClient from '../../../components/ui/Creators/CreatorPage';

type Props = {
  params: {
    creator: string;
  };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const decodedCreator = decodeURIComponent(params.creator);
  const canonicalUrl = getURL(`creators/${params.creator}`);
  const title = `${decodedCreator} | Polymarket Analytics`;
  const description = `View prediction markets created by ${decodedCreator} on Polymarket. Analyze price trends, performance metrics, and trading data to inform your decisions.`;

  const creatorSchema = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    name: title,
    description: description,
    url: canonicalUrl,
    mainEntity: {
      '@type': 'Person',
      name: decodedCreator,
      description: `Market creator on Polymarket`,
      url: canonicalUrl,
      memberOf: {
        '@type': 'Organization',
        name: 'Polymarket',
        url: 'https://polymarket.com'
      },
      image: {
        '@type': 'ImageObject',
        url: getURL('opengraph-image.jpeg?v=3'),
        width: 1200,
        height: 600
      }
    },
    isPartOf: {
      '@type': 'WebSite',
      name: 'Polymarket Analytics',
      url: 'https://polymarketanalytics.com'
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
      'script:ld+json': JSON.stringify(creatorSchema)
    }
  };
}

export default function CreatorPage({ params }: Props) {
  const decodedCreator = decodeURIComponent(params.creator);

  return (
    <div>
      <h1 className="sr-only">
        {decodedCreator} Markets | Polymarket Analytics
      </h1>
      <div className="sr-only">
        <p>
          Explore all prediction markets created by {decodedCreator} on
          Polymarket. This page provides detailed analytics on market
          performance, trading volumes, price history, and trader activity
          across all markets by this creator. Track historical trends, analyze
          market sentiment, and gain insights into this creator's prediction
          market portfolio. Use these comprehensive analytics to evaluate market
          quality and inform your trading decisions on Polymarket.
        </p>
      </div>
      <Suspense>
        <CreatorPageClient params={params} />
      </Suspense>
    </div>
  );
}
