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

  return {
    title,
    description: `Detailed trading history and performance analytics for Polymarket trader ${traderName}`,
    alternates: {
      canonical: getURL(`traders/${params.id}`)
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
