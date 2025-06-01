import { Metadata } from 'next';
import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { MDXRemote } from 'next-mdx-remote/rsc';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { getURL } from '@/utils/helpers';

interface Post {
  content: string;
  title: string;
  subtitle: string;
  date: string;
  author: string;
  authorType: string;
  authorLink?: string;
  authorImage?: string;
  tag: string;
}

interface Props {
  params: {
    slug: string;
  };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost(params.slug);
  if (!post) {
    return {
      title: 'Post Not Found | Polymarket Analytics',
      description: 'The requested research article could not be found.'
    };
  }

  return {
    title: `${post.title} | Polymarket Research`,
    description:
      post.subtitle || `${post.title} - ${post.tag} - Polymarket Research`,
    keywords: `${post.tag}, Polymarket research, Polymarket analysis, ${post.title.toLowerCase()}, ${post.author}, Polymarket strategy`,
    openGraph: {
      type: 'article',
      url: getURL(`research/${params.slug}`),
      siteName: 'Polymarket Analytics',
      title: post.title,
      description: post.subtitle || `${post.title} - Polymarket Research`,
      publishedTime: post.date,
      authors: [post.author],
      tags: [post.tag, 'Polymarket', 'Polymarket Research'],
      images: [
        {
          url: getURL('opengraph-image.jpeg?v=2'),
          width: 1200,
          height: 600,
          alt: post.title
        }
      ]
    },
    twitter: {
      card: 'summary_large_image',
      site: '@poly_data',
      creator: '@Primo_Data',
      title: post.title,
      description: post.subtitle || `${post.title} - Polymarket Research`,
      images: [getURL('opengraph-image.jpeg?v=2')]
    },
    alternates: {
      canonical: getURL(`research/${params.slug}`)
    }
  };
}

async function getPost(slug: string): Promise<Post | null> {
  try {
    const filePath = path.join(
      process.cwd(),
      'app/research/posts',
      `${slug}.mdx`
    );
    const fileContents = fs.readFileSync(filePath, 'utf8');
    const { content, data } = matter(fileContents);
    return { content, ...data } as Post;
  } catch (error) {
    return null;
  }
}

export default async function PostPage({ params }: Props) {
  const post = await getPost(params.slug);

  if (!post) {
    notFound();
  }

  // Create article schema
  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.subtitle || `${post.title} - Polymarket Research`,
    author: {
      '@type': 'Person',
      name: post.author,
      jobTitle: post.authorType || 'Polymarket Researcher'
    },
    publisher: {
      '@type': 'Organization',
      name: 'Polymarket Analytics',
      logo: {
        '@type': 'ImageObject',
        url: 'https://polymarketanalytics.com/apple-touch-icon.png'
      }
    },
    datePublished: post.date,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `https://polymarketanalytics.com/research/${params.slug}`
    },
    keywords: [
      post.tag,
      'Polymarket',
      'Polymarket Research',
      'Polymarket strategies'
    ],
    articleSection: post.tag,
    about: {
      '@type': 'Thing',
      name: 'Polymarket',
      description: 'Decentralized prediction market platform'
    }
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <main className="min-h-screen w-full overflow-x-hidden">
        <div className="w-full pt-12 pb-8 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-[#1652f0] to-[#0e3aa1]">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-6">
              <span className="inline-flex px-3 py-1 bg-blue-200 text-blue-800 rounded-full text-sm font-medium mb-4 max-w-full">
                {post.tag}
              </span>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3 sm:mb-4 text-white">
                {post.title}
              </h1>
              <h2 className="text-xl sm:text-2xl font-medium mb-6 text-white/90">
                {post.subtitle}
              </h2>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-6 text-white/90">
                <p className="flex items-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5 mr-2"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                  <time dateTime={post.date}>
                    {new Date(post.date).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      timeZone: 'UTC'
                    })}
                  </time>
                </p>
                <div className="flex items-center">
                  {post.authorImage ? (
                    <img
                      src={post.authorImage}
                      alt={post.author}
                      className="w-8 h-8 rounded-full mr-3 border-2 border-white/30 object-cover"
                    />
                  ) : (
                    <div className="w-7 h-7 bg-white/20 text-white rounded-full flex items-center justify-center text-xs font-bold mr-2">
                      {post.author.charAt(0)}
                    </div>
                  )}
                  <div className="flex items-center">
                    <span className="font-medium">
                      {post.authorLink ? (
                        <a
                          href={post.authorLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-white hover:text-blue-200 transition-colors"
                        >
                          {post.author}
                        </a>
                      ) : (
                        post.author
                      )}
                    </span>
                    {post.authorType && (
                      <span className="ml-2 text-sm text-white/80 italic">
                        {post.authorType}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-gray-50">
          <div className="max-w-4xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
            <Suspense
              fallback={
                <div className="animate-pulse h-96 bg-gray-200 rounded-lg"></div>
              }
            >
              <article className="prose prose-md prose-blue max-w-none text-gray-800 bg-white rounded-xl shadow-sm px-8 sm:px-10 pb-8 sm:pb-10 pt-4 sm:pt-6 [&>h1:first-child]:hidden [&_p]:leading-normal [&_p]:my-2.5 [&_ul]:my-2.5 [&_ol]:my-2.5 [&_li]:my-0.5 [&_h2]:mt-6 [&_h2]:mb-2 [&_h3]:mt-4 [&_h3]:mb-1.5 prose-headings:leading-snug prose-li:leading-normal">
                <MDXRemote source={post.content} />
              </article>
            </Suspense>
          </div>
        </div>
      </main>
    </>
  );
}
