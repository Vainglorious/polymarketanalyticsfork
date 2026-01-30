import { Suspense, cache } from 'react';
import Detail from '@/components/ui/Traders/Detail';
import { Metadata } from 'next';
import { getURL } from '@/utils/helpers';
import { AdPopup } from '@/components/ui/Ads/AdPopup';

type Props = {
  params: { id: string };
};

// Fetch trader name for metadata
const getTraderName = cache(async (traderId: string) => {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_SITE_URL}/api/polymarket-username?address=${traderId}`,
    {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      },
      next: { revalidate: 3600 } // Revalidate every hour
    }
  );

  if (!res.ok) {
    console.error(`Failed to fetch trader name for ${traderId}: ${res.status}`);
    // Fallback to traderId if fetch fails
    return traderId;
  }

  try {
    const data = await res.json();
    // Use name if available, otherwise fallback to traderId
    return data?.name || traderId;
  } catch (error) {
    console.error(`Error parsing trader name for ${traderId}:`, error);
    // Fallback to traderId on error
    return traderId;
  }
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const traderName = await getTraderName(params.id); // Fetch only name
  const title = `${traderName} | Polymarket Analytics`;
  const description = `Detailed trading history and performance analytics for Polymarket trader ${traderName}`;
  const canonicalUrl = getURL(`traders/${params.id}`);

  const traderSchema = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: traderName, // Use fetched/fallback name
    description: description,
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
      'script:ld+json': JSON.stringify(traderSchema)
    }
  };
}

// Fetch data in the Server Component
export default async function TraderPage({ params }: Props) {
  // Fetch trader name here
  const traderName = await getTraderName(params.id);

  return (
    <div>
      <AdPopup />
      <Suspense fallback={<div className="p-4">Loading details...</div>}>
        {/* Pass traderId and traderName to the client component */}
        <Detail traderId={params.id} traderName={traderName} />
      </Suspense>
    </div>
  );
}
