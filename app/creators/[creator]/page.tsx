import { Metadata } from 'next';
import { getURL } from '@/utils/helpers';
import CreatorPageClient from '../../../components/ui/Creators/CreatorPage';

type Props = {
  params: {
    creator: string;
  };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const decodedCreator = decodeURIComponent(params.creator);
  return {
    title: `${decodedCreator} | Polymarket Analytics`,
    description: `Analytics and trading data for markets created by ${decodedCreator} on Polymarket`,
    alternates: {
      canonical: getURL(`creators/${params.creator}`)
    }
  };
}

export default function CreatorPage({ params }: Props) {
  return <CreatorPageClient params={params} />;
}
