import { Suspense } from 'react';
import Detail from '@/components/ui/Traders/Detail';

export default function TraderPage({ params }: { params: { id: string } }) {
  return (
    <div>
      <Suspense>
        <Detail traderId={params.id} />
      </Suspense>
    </div>
  );
}
