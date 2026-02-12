import { Suspense, cache } from 'react';
import Detail from '@/components/ui/Markets/Detail';
import { Metadata } from 'next';
import { getURL } from '@/utils/helpers';

type Props = {
  params: Promise<{ id: string }>;
};

const getEventDetails = cache(async (eventId: string) => {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_SITE_URL}/api/markets-name`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ eventId }),
      next: { revalidate: 60 * 60 * 24 * 3 } // 72 hours
    }
  );

  if (!res.ok) {
    return { title: null, description: null };
  }

  const data = await res.json();
  const eventData = data.data[0] || {};
  return {
    title: eventData.title || null,
    description: eventData.description || null
  };
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const { title: eventTitle, description: eventDescription } =
    await getEventDetails(id);
  const title = eventTitle
    ? `${eventTitle} | Polymarket Analytics`
    : 'Market Details | Polymarket Analytics';
  const description = eventTitle
    ? `Analytics for the "${eventTitle}" prediction market on Polymarket. Get insights to inform your trading decisions.`
    : `Analytics, performance metrics, and trading data for Polymarket prediction markets. View price history and market sentiment.`;
  const canonicalUrl = getURL(`markets/${id}`);

  const marketSchema = {
    '@context': 'https://schema.org',
    '@type': 'FinancialProduct',
    name: eventTitle || `Market ${id}`,
    description: description,
    url: canonicalUrl,
    provider: {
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
      'script:ld+json': JSON.stringify(marketSchema)
    }
  };
}

export default async function MarketPage({ params }: Props) {
  const { id } = await params;
  const { title: eventTitle, description: eventDescription } =
    await getEventDetails(id);

  return (
    <div>
      <h1 className="sr-only">{eventTitle}</h1>
      <div className="sr-only">
        {eventDescription ? (
          <>
            <p>{eventDescription}</p>
          </>
        ) : (
          <p>
            Detailed analytics and trading data for{' '}
            {eventTitle || `Market ${id}`} on Polymarket. This page
            provides comprehensive insights into market performance, price
            history, trading volume, and trader positions. Track historical
            price movements, identify top winners and losers, view largest
            position holders, and analyze market sentiment. Get valuable data to
            inform your trading decisions on this Polymarket prediction market.
          </p>
        )}
      </div>
      <Suspense>
        <Detail
          eventId={id}
          eventTitle={eventTitle}
          eventDescription={eventDescription}
        />
      </Suspense>
    </div>
  );
}
