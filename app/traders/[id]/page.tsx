import { Suspense } from 'react';
import Detail from '@/components/ui/Traders/Detail';
import { Metadata } from 'next';
import { getURL } from '@/utils/helpers';

type Props = {
  params: { id: string };
};

async function getTraderName(traderId: string) {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_SITE_URL}/api/traders-dashboard`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ trader_id: traderId }),
      next: { revalidate: 3600 }
    }
  );

  if (!res.ok) {
    return null;
  }

  const data = await res.json();
  const traderData = data.data[0];
  return traderData?.trader_name || traderId;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const traderName = await getTraderName(params.id);
  const title = `${traderName} | Polymarket Analytics`;
  const description = `Detailed trading history and performance analytics for Polymarket trader ${traderName}`;
  const canonicalUrl = getURL(`traders/${params.id}`);

  const traderSchema = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: traderName,
    description: description,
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
    },
    mainEntityOfPage: {
      '@type': 'ProfilePage',
      '@id': canonicalUrl,
      isPartOf: {
        '@type': 'WebSite',
        name: 'Polymarket Analytics',
        url: 'https://polymarketanalytics.com'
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
      'script:ld+json': JSON.stringify(traderSchema)
    }
  };
}

export default function TraderPage({ params }: Props) {
  return (
    <div>
      <Suspense>
        <Detail traderId={params.id} />
      </Suspense>
    </div>
  );
}
