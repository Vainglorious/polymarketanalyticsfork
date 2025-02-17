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
  const description = `Analytics and trading data for ${decodedTag} prediction markets on Polymarket`;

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
      url: getURL('opengraph-image.jpeg'),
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
      'script:ld+json': JSON.stringify(collectionSchema)
    }
  };
}

export default function TagPage({ params }: Props) {
  const decodedTag = decodeURIComponent(params.tag);

  return (
    <div>
      <h1 className="sr-only">{decodedTag} Markets | Polymarket Analytics</h1>
      <Suspense>
        <TagPageClient params={params} />
      </Suspense>
    </div>
  );
}
