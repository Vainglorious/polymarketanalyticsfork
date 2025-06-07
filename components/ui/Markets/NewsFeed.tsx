'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Loader2, ExternalLink, ChevronLeft, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';
import { NewsArticle } from '@/utils/types';

interface NewsFeedProps {
  eventSlug: string;
  eventTitle: string;
}

export function NewsFeed({ eventSlug, eventTitle }: NewsFeedProps) {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [isLoading, setIsLoading] = useState(
    !!eventSlug && eventSlug.trim() !== ''
  );
  const [error, setError] = useState<string | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchNews = async () => {
      if (!eventSlug || eventSlug.trim() === '') {
        setIsLoading(false);
        setArticles([]);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch('/api/market-news', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ eventSlug })
        });

        if (!response.ok) {
          if (response.status === 404) {
            setArticles([]);
            return;
          }
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        // Sort articles by published date, most recent first
        const sortedArticles = (data.data || []).sort(
          (a: NewsArticle, b: NewsArticle) => {
            const dateA = new Date(a.publishedDate).getTime();
            const dateB = new Date(b.publishedDate).getTime();
            return dateB - dateA; // Most recent first
          }
        );
        setArticles(sortedArticles);
      } catch (err) {
        console.error('Error fetching news:', err);
        setError(err instanceof Error ? err.message : 'Failed to fetch news');
      } finally {
        setIsLoading(false);
      }
    };

    fetchNews();
  }, [eventSlug]);

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'MMM d, yyyy');
    } catch {
      return dateString;
    }
  };

  const scrollLeft = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: -256, behavior: 'smooth' });
    }
  };

  const scrollRight = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: 256, behavior: 'smooth' });
    }
  };

  if (isLoading) {
    return (
      <div>
        <h3 className="text-md text-white mb-4 flex items-center gap-2">
          Related News
          <span className="ml-2 text-xs text-white/60">
            • Powered by{' '}
            <a
              href="https://adj.news/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/70 hover:text-white transition-colors font-medium"
            >
              Adjacent News
            </a>
          </span>
          <Loader2 className="h-4 w-4 animate-spin text-white ml-2" />
          <span className="text-xs text-white/60 italic">
            Loading articles...
          </span>
        </h3>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <h3 className="text-md text-white mb-4 flex items-center gap-2">
          Related News
          <span className="ml-2 text-xs text-white/60">
            • Powered by{' '}
            <a
              href="https://adj.news/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/70 hover:text-white transition-colors font-medium"
            >
              Adjacent News
            </a>
          </span>
          <span className="text-xs text-white/60 italic ml-2">
            Unable to load news
          </span>
        </h3>
      </div>
    );
  }

  if (articles.length === 0) {
    return (
      <div>
        <h3 className="text-md text-white mb-4 flex items-center gap-2">
          Related News
          <span className="ml-2 text-xs text-white/60">
            • Powered by{' '}
            <a
              href="https://adj.news/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/70 hover:text-white transition-colors font-medium"
            >
              Adjacent News
            </a>
          </span>
          <span className="text-xs text-white/60 italic ml-2">
            No articles found
          </span>
        </h3>
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-md text-white mb-4">
        Related News
        <span className="ml-2 text-xs text-white/60">
          • Powered by{' '}
          <a
            href="https://adj.news/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-white/70 hover:text-white transition-colors font-medium"
          >
            Adjacent News
          </a>
        </span>
      </h3>

      {/* Container with scroll buttons */}
      <div className="relative">
        {/* Left scroll button */}
        <button
          onClick={scrollLeft}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full transition-colors"
          aria-label="Scroll left"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        {/* Right scroll button */}
        <button
          onClick={scrollRight}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full transition-colors"
          aria-label="Scroll right"
        >
          <ChevronRight className="h-4 w-4" />
        </button>

        {/* Horizontal scrollable container */}
        <div className="overflow-x-auto px-8" ref={scrollContainerRef}>
          <div className="flex gap-3 pb-2">
            {articles.map((article) => {
              return (
                <article
                  key={article.id}
                  className="flex-shrink-0 w-64 bg-white/10 rounded-lg p-3 border border-white/20 hover:bg-white/20 transition-colors"
                >
                  {/* Article Content */}
                  <div className="flex flex-col">
                    {/* Title and Link with inline image */}
                    <h4 className="text-xs font-medium text-white mb-1 leading-tight">
                      <a
                        href={article.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-white/90 transition-colors group inline-flex items-start gap-2"
                      >
                        {/* Small inline favicon */}
                        {article.favicon && (
                          <img
                            src={article.favicon}
                            alt=""
                            className="h-4 w-4 rounded flex-shrink-0 mt-0.5 object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display =
                                'none';
                            }}
                          />
                        )}
                        <span className="flex-1">{article.title}</span>
                        <ExternalLink className="h-2.5 w-2.5 mt-0.5 flex-shrink-0 opacity-60 group-hover:opacity-100 text-white/60" />
                      </a>
                    </h4>

                    {/* Meta Information - Simplified */}
                    <div className="flex items-center gap-2 text-xs text-white/60">
                      {article.publishedDate && (
                        <span>{formatDate(article.publishedDate)}</span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
