import { Metadata } from 'next';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { Suspense } from 'react';
import Link from 'next/link';
import { getURL } from '@/utils/helpers';
import { CalendarIcon } from 'lucide-react';

interface ListItem {
  '@type': string;
  position: number;
  item: {
    '@type': string;
    headline: string;
    description: string;
    author: {
      '@type': string;
      name: string;
    };
    datePublished: string;
  };
}

interface ResearchPageSchema {
  '@context': string;
  '@type': string;
  name: string;
  description: string;
  url: string;
  mainEntity: {
    '@type': string;
    itemListElement: ListItem[];
  };
}

const researchPageSchema: ResearchPageSchema = {
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  name: 'Polymarket Research & Insights | Polymarket Analytics',
  description:
    'Polymarket research, analysis, news, and insights from traders, researchers, and builders in the community.',
  url: 'https://polymarketanalytics.com/research',
  mainEntity: {
    '@type': 'ItemList',
    itemListElement: []
  }
};

export const metadata: Metadata = {
  title: 'Polymarket Research & Insights | Polymarket Analytics',
  description:
    'Polymarket research, analysis, news, and insights from traders, researchers, and builders in the community.',
  keywords:
    'Polymarket research, Polymarket analysis, Polymarket strategies, Polymarket insights, Polymarket news, Polymarket traders, Polymarket markets',
  openGraph: {
    type: 'website',
    url: getURL('research'),
    title: 'Polymarket Research & Insights | Polymarket Analytics',
    description:
      'Polymarket research, analysis, news, and insights from traders, researchers, and builders in the community.',
    images: [
      {
        url: getURL('opengraph-image.jpeg'),
        width: 1200,
        height: 600,
        alt: 'Polymarket Analytics Research'
      }
    ]
  },
  alternates: {
    canonical: getURL('research')
  }
};

interface Post {
  slug: string;
  title: string;
  subtitle: string;
  date: string;
  author: string;
  authorType: string;
  authorLink?: string;
  authorImage?: string;
  tag: string;
}

async function getPosts(): Promise<Post[]> {
  const postsDirectory = path.join(process.cwd(), 'app/research/posts');
  const files = fs.readdirSync(postsDirectory);

  const posts = files.map((filename) => {
    const filePath = path.join(postsDirectory, filename);
    const fileContents = fs.readFileSync(filePath, 'utf8');
    const { data } = matter(fileContents);

    return {
      slug: filename.replace(/\.mdx$/, ''),
      ...data
    } as Post;
  });

  // Filter posts to only include those with dates <= today
  const today = new Date();
  today.setHours(0, 0, 0, 0); // Set to start of day for accurate comparison

  const filteredPosts = posts.filter((post) => {
    const postDate = new Date(post.date);
    postDate.setHours(0, 0, 0, 0); // Ensure consistent time comparison
    return postDate <= today; // Only show posts with dates on or before today
  });

  return filteredPosts.sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
}

export default async function ResearchPage() {
  const posts = await getPosts();

  // Dynamically populate schema with posts
  const schema = { ...researchPageSchema };
  schema.mainEntity.itemListElement = posts.map((post, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    item: {
      '@type': 'Article',
      headline: post.title,
      description: post.subtitle,
      author: {
        '@type': 'Person',
        name: post.author
      },
      datePublished: post.date
    }
  }));

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <main className="min-h-screen w-full overflow-x-hidden">
        <div className="w-full pt-8 pb-4 px-4 sm:px-6 lg:px-8 bg-[#1652f0]">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-4">
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-2 sm:mb-3 text-white">
                Polymarket Research
              </h1>
              <p className="text-lg text-white/80 mb-2">
                Analysis, news, and insights from traders, researchers, and
                builders in the prediction markets community.
              </p>
            </div>
          </div>
        </div>
        <div className="bg-gray-100">
          <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
            <Suspense
              fallback={
                <div className="animate-pulse h-96 bg-gray-200 rounded-lg"></div>
              }
            >
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {posts.map((post) => (
                  <div key={post.slug} className="h-full">
                    <Card className="hover:shadow-lg transition-shadow h-full flex flex-col border border-gray-200 overflow-hidden">
                      <Link
                        href={`/research/${post.slug}`}
                        className="block flex-grow"
                      >
                        <CardHeader className="pb-2 relative">
                          <div className="flex justify-between items-start mb-2">
                            {post.tag && (
                              <span className="inline-flex px-2.5 py-0.5 text-xs font-medium rounded-full bg-blue-100 text-blue-700 max-w-full">
                                {post.tag}
                              </span>
                            )}
                            <div className="flex items-center text-xs text-gray-500">
                              <CalendarIcon className="h-3 w-3 mr-1" />
                              <span>
                                {new Date(post.date).toLocaleDateString(
                                  'en-US',
                                  {
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric',
                                    timeZone: 'UTC'
                                  }
                                )}
                              </span>
                            </div>
                          </div>
                          <CardTitle className="leading-tight hover:text-blue-600 transition-colors text-3xl">
                            {post.title}
                          </CardTitle>
                          {post.subtitle && (
                            <p className="text-sm text-gray-600 py-2">
                              {post.subtitle}
                            </p>
                          )}
                        </CardHeader>
                      </Link>
                      <div className="px-6 pb-4">
                        <div className="text-sm flex items-center">
                          <div className="flex items-center">
                            {post.authorImage ? (
                              <img
                                src={post.authorImage}
                                alt={post.author}
                                className="w-6 h-6 rounded-full mr-2 object-cover"
                              />
                            ) : (
                              <div className="w-6 h-6 bg-gray-100 text-gray-600 rounded-full flex items-center justify-center text-xs font-medium mr-2">
                                {post.author.charAt(0)}
                              </div>
                            )}
                            {post.authorLink ? (
                              <a
                                href={post.authorLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-medium text-gray-800 hover:text-blue-600 transition-colors"
                              >
                                {post.author}
                              </a>
                            ) : (
                              <span className="font-medium text-gray-800">
                                {post.author}
                              </span>
                            )}
                            {post.authorType && (
                              <span className="ml-2 text-xs text-gray-500 italic">
                                {post.authorType}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </Card>
                  </div>
                ))}
              </div>
            </Suspense>
            {posts.length === 0 && (
              <div className="text-center py-12">
                <h3 className="text-xl font-medium text-gray-700 mb-2">
                  Coming Soon!
                </h3>
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
