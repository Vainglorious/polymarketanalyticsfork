'use client';

import { useState } from 'react';
import Link from 'next/link';

// Define types
interface Market {
  event_id: string;
  event_title?: string;
  title?: string;
}

interface Tag {
  tag_name: string;
  count?: number;
}

interface Creator {
  creator_name: string;
  market_count?: number;
}

interface Trader {
  trader_id: string;
  trader_name: string;
  active_positions?: number;
}

// Client component for markets pagination
export function MarketsListClient({
  markets,
  title
}: {
  markets: Market[];
  title: string;
}) {
  const [page, setPage] = useState(0);
  const pageSize = 50;
  const pageCount = Math.ceil(markets.length / pageSize);

  const paginatedMarkets = markets.slice(
    page * pageSize,
    (page + 1) * pageSize
  );

  return (
    <div className="mb-12">
      <h2 className="text-2xl font-bold mb-4 text-gray-700">
        {title} ({markets.length})
      </h2>

      {/* Hidden links for crawlers - all markets in one list */}
      <div className="hidden">
        {markets.map((market) => (
          <Link
            key={`crawler-${market.event_id}`}
            href={`/markets/${encodeURIComponent(market.event_id)}`}
          >
            {market.event_title || market.title || `Market ${market.event_id}`}
          </Link>
        ))}
      </div>

      {pageCount > 1 && (
        <div className="flex items-center justify-between mb-4">
          <div className="text-sm text-gray-500">
            Showing {page * pageSize + 1}-
            {Math.min((page + 1) * pageSize, markets.length)} of{' '}
            {markets.length}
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
        {paginatedMarkets.map((market: Market) => (
          <li key={market.event_id}>
            <Link
              href={`/markets/${encodeURIComponent(market.event_id)}`}
              className="text-blue-600 hover:underline"
            >
              {market.event_title ||
                market.title ||
                `Market ${market.event_id}`}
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

// Client component for tags pagination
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

// Client component for creators pagination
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

// Client component for traders pagination
export function TradersListClient({
  traders,
  title
}: {
  traders: Trader[];
  title: string;
}) {
  const [page, setPage] = useState(0);
  const pageSize = 50;
  const pageCount = Math.ceil(traders.length / pageSize);

  const paginatedTraders = traders.slice(
    page * pageSize,
    (page + 1) * pageSize
  );

  return (
    <div className="mb-12">
      <h2 className="text-2xl font-bold mb-4 text-gray-700">
        {title} ({traders.length})
      </h2>

      {/* Hidden links for crawlers - all traders in one list */}
      <div className="hidden">
        {traders.map((trader) => (
          <Link
            key={`crawler-${trader.trader_id}`}
            href={`/traders/${encodeURIComponent(trader.trader_id)}`}
          >
            {trader.trader_name}
          </Link>
        ))}
      </div>

      {pageCount > 1 && (
        <div className="flex items-center justify-between mb-4">
          <div className="text-sm text-gray-500">
            Showing {page * pageSize + 1}-
            {Math.min((page + 1) * pageSize, traders.length)} of{' '}
            {traders.length}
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
        {paginatedTraders.map((trader: Trader) => (
          <li key={trader.trader_id}>
            <Link
              href={`/traders/${encodeURIComponent(trader.trader_id)}`}
              className="text-blue-600 hover:underline"
            >
              {trader.trader_name}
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
