'use client';

import { useState } from 'react';
import Link from 'next/link';

interface Creator {
  creator_name: string;
  market_count?: number;
}

// Client component for pagination
export function CreatorsListClient({
  creators,
  title
}: {
  creators: Creator[];
  title: string;
}) {
  const [page, setPage] = useState(0);
  const pageSize = 50;
  const pageCount = Math.ceil(creators.length / pageSize);

  const paginatedCreators = creators.slice(
    page * pageSize,
    (page + 1) * pageSize
  );

  // Add a hidden section with all creator links for crawlers
  // This ensures all links are in the HTML even if JavaScript doesn't run
  return (
    <div className="mb-12">
      <h2 className="text-2xl font-bold mb-4 text-gray-700">
        {title} ({creators.length})
      </h2>

      {/* Hidden links for crawlers - all creators in one list */}
      <div className="hidden">
        {creators.map((creator) => (
          <Link
            key={`crawler-${creator.creator_name}`}
            href={`/creators/${encodeURIComponent(creator.creator_name)}`}
          >
            {creator.creator_name}{' '}
            {creator.market_count && `(${creator.market_count})`}
          </Link>
        ))}
      </div>

      {pageCount > 1 && (
        <div className="flex items-center justify-between mb-4">
          <div className="text-sm text-gray-500">
            Showing {page * pageSize + 1}-
            {Math.min((page + 1) * pageSize, creators.length)} of{' '}
            {creators.length}
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0}
              className={`px-3 py-1 rounded ${page === 0 ? 'bg-gray-200 text-gray-500' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
            >
              Previous
            </button>
            <button
              onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
              disabled={page === pageCount - 1}
              className={`px-3 py-1 rounded ${page === pageCount - 1 ? 'bg-gray-200 text-gray-500' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
            >
              Next
            </button>
          </div>
        </div>
      )}

      <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {paginatedCreators.map((creator: Creator) => (
          <li key={creator.creator_name}>
            <Link
              href={`/creators/${encodeURIComponent(creator.creator_name)}`}
              className="text-blue-600 hover:underline"
            >
              {creator.creator_name}{' '}
              {creator.market_count && `(${creator.market_count})`}
            </Link>
          </li>
        ))}
      </ul>

      {pageCount > 1 && (
        <div className="flex justify-center mt-6 gap-2">
          {[...Array(Math.min(5, pageCount))].map((_, i) => {
            // Show first page, last page, current page, and pages around current
            let pageNum;
            if (pageCount <= 5) {
              pageNum = i;
            } else if (page < 2) {
              pageNum = i;
            } else if (page > pageCount - 3) {
              pageNum = pageCount - 5 + i;
            } else {
              pageNum = page - 2 + i;
            }

            return (
              <button
                key={pageNum}
                onClick={() => setPage(pageNum)}
                className={`w-8 h-8 rounded-full ${
                  page === pageNum
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 hover:bg-gray-300'
                }`}
              >
                {pageNum + 1}
              </button>
            );
          })}

          {pageCount > 5 && page < pageCount - 3 && (
            <>
              <span className="px-2">...</span>
              <button
                onClick={() => setPage(pageCount - 1)}
                className="w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300"
              >
                {pageCount}
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
