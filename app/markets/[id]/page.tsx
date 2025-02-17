import { Suspense } from 'react';
import Detail from '@/components/ui/Markets/Detail';
import { Metadata } from 'next';
import { getURL } from '@/utils/helpers';

type Props = {
  params: { id: string };
};

async function getEventTitle(eventId: string) {
  const res = await fetch(`${process.env.NEXT_PUBLIC_SITE_URL}/api/markets`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ eventId }),
    next: { revalidate: 3600 }
  });

  if (!res.ok) {
    return null;
  }

  const data = await res.json();
  return data.data[0]?.event_title || null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const eventTitle = await getEventTitle(params.id);
  const title = eventTitle
    ? `${eventTitle} | Polymarket Analytics`
    : 'Market Details | Polymarket Analytics';
  const description = `Detailed analytics and trading data for ${eventTitle || 'Polymarket prediction market'} ${params.id}`;
  const canonicalUrl = getURL(`markets/${params.id}`);

  const marketSchema = {
    '@context': 'https://schema.org',
    '@type': 'FinancialProduct',
    name: eventTitle || `Market ${params.id}`,
    description: description,
    url: canonicalUrl,
    provider: {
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
    category: 'Prediction Market',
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
      'script:ld+json': JSON.stringify(marketSchema)
    }
  };
}

export default async function MarketPage({ params }: Props) {
  const eventTitle = await getEventTitle(params.id);

  return (
    <div>
      <h1 className="sr-only">{eventTitle}</h1>
      <Suspense>
        <Detail eventId={params.id} />
      </Suspense>
    </div>
  );
}
