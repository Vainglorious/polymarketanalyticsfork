'use client';

import { useState } from 'react';
import Link from 'next/link';

interface Tag {
  tag_name: string;
  count?: number;
}

// Client component for pagination
export function TagsListClient({
  tags,
  title
}: {
  tags: Tag[];
  title: string;
}) {
  const [page, setPage] = useState(0);
  const pageSize = 50;
  const pageCount = Math.ceil(tags.length / pageSize);

  const paginatedTags = tags.slice(page * pageSize, (page + 1) * pageSize);

  // Add a hidden section with all tag links for crawlers
  // This ensures all links are in the HTML even if JavaScript doesn't run
  return (
    <div className="mb-12">
      <h2 className="text-2xl font-bold mb-4 text-gray-700">
        {title} ({tags.length})
      </h2>

      {/* Hidden links for crawlers - all tags in one list */}
      <div className="hidden">
        {tags.map((tag) => (
          <Link
            key={`crawler-${tag.tag_name}`}
            href={`/tags/${encodeURIComponent(tag.tag_name)}`}
          >
            {tag.tag_name} {tag.count && `(${tag.count})`}
          </Link>
        ))}
      </div>

      {pageCount > 1 && (
        <div className="flex items-center justify-between mb-4">
          <div className="text-sm text-gray-500">
            Showing {page * pageSize + 1}-
            {Math.min((page + 1) * pageSize, tags.length)} of {tags.length}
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
        {paginatedTags.map((tag: Tag) => (
          <li key={tag.tag_name}>
            <Link
              href={`/tags/${encodeURIComponent(tag.tag_name)}`}
              className="text-blue-600 hover:underline"
            >
              {tag.tag_name} {tag.count && `(${tag.count})`}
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
