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
  const description = `Analytics and trading data for markets created by ${decodedCreator} on Polymarket`;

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
        url: getURL('opengraph-image.jpeg'),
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
        url: 'https://polymarketanalytics.com/apple-touch-icon.png',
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
      images: [
        {
          url: getURL('opengraph-image.jpeg'),
          width: 1200,
          height: 600,
          alt: 'Polymarket Analytics Dashboard'
        }
      ]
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
      <Suspense>
        <CreatorPageClient params={params} />
      </Suspense>
    </div>
  );
}
