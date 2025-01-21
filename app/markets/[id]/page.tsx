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
  const canonicalUrl = getURL(`markets/${params.id}`);

  return {
    title,
    description: `Detailed analytics and trading data for ${eventTitle || 'Polymarket prediction market'} ${params.id}`,
    alternates: {
      canonical: canonicalUrl
    },
    openGraph: {
      title,
      description: `Detailed analytics and trading data for ${eventTitle || 'Polymarket prediction market'} ${params.id}`,
      url: canonicalUrl,
      images: [
        {
          url: getURL('opengraph-image.jpeg'),
          width: 1200,
          height: 600,
          alt: 'Polymarket Analytics Dashboard'
        }
      ]
    }
  };
}

export default function MarketPage({ params }: Props) {
  return (
    <div>
      <Suspense>
        <Detail eventId={params.id} />
      </Suspense>
    </div>
  );
}
