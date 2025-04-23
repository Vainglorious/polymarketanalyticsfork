import { Suspense } from 'react';
import Detail from '@/components/ui/Traders/Detail';
import { Metadata } from 'next';
import { getURL } from '@/utils/helpers';
import { TraderData } from '@/utils/types'; // Correct import path

type Props = {
  params: { id: string };
};

// Fetch full trader details
async function getTraderDetails(traderId: string): Promise<TraderData | null> {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_SITE_URL}/api/traders-dashboard`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ trader_id: traderId }),
      // Revalidate data periodically, adjust as needed
      // next: { revalidate: 300 } // Revalidate every 5 minutes
      cache: 'no-store' // Fetch fresh data on every request
    }
  );

  if (!res.ok) {
    console.error(
      `Failed to fetch trader details for ${traderId}: ${res.status}`
    );
    return null;
  }

  try {
    const data = await res.json();
    if (data && data.data && data.data.length > 0) {
      // Add fallback for trader_name if null or empty
      const traderDetails = data.data[0];
      if (!traderDetails.trader_name) {
        traderDetails.trader_name = traderId; // Use traderId as fallback name
      }
      return traderDetails as TraderData;
    }
    console.warn(`No trader data found for ${traderId}`);
    return null;
  } catch (error) {
    console.error(`Error parsing trader details for ${traderId}:`, error);
    return null;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const traderDetails = await getTraderDetails(params.id);
  const traderName = traderDetails?.trader_name || params.id; // Use fetched name or fallback to ID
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

// Fetch data in the Server Component
export default async function TraderPage({ params }: Props) {
  const traderDetails = await getTraderDetails(params.id);

  // Handle case where trader data couldn't be fetched
  if (!traderDetails) {
    return (
      <div className="text-center py-10">
        Could not load trader data. Please try again later.
      </div>
    );
  }

  return (
    <div>
      <Suspense fallback={<div className="p-4">Loading details...</div>}>
        {/* Pass fetched data to the client component */}
        <Detail traderId={params.id} initialTraderData={traderDetails} />
      </Suspense>
    </div>
  );
}
