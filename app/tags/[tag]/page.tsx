import { Metadata } from 'next';
import { getURL } from '@/utils/helpers';
import TagPageClient from '@/components/ui/Tags/TagPage';

type Props = {
  params: {
    tag: string;
  };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const decodedTag = decodeURIComponent(params.tag);
  return {
    title: `${decodedTag} | Polymarket Analytics`,
    description: `Analytics and trading data for ${decodedTag} prediction markets on Polymarket`,
    alternates: {
      canonical: getURL(`tags/${params.tag}`)
    }
  };
}

export default function TagPage({ params }: Props) {
  return <TagPageClient params={params} />;
}
