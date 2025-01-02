import { Suspense } from 'react';
import Detail from '@/components/ui/Markets/Detail';

export default function MarketPage({ params }: { params: { id: string } }) {
  return (
    <div>
      <Suspense>
        <Detail eventId={params.id} />
      </Suspense>
    </div>
  );
}
