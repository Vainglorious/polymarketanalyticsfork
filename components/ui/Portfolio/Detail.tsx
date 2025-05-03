'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  User,
  Loader2,
  X,
  Search,
  Wallet,
  LayoutGrid,
  CandlestickChart,
  Bitcoin,
  Save,
  BookmarkIcon,
  TrashIcon
} from 'lucide-react';
import { DataTable } from '@/components/ui/Charts/DataTable';
import { DetailColumns } from '@/components/ui/Traders/DetailColumns'; // Reuse columns
import { Item } from '@/utils/types'; // Reuse type
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { SortingState } from '@tanstack/react-table';
import type { Row } from '@tanstack/react-table';
import {
  CryptoBalancesColumns as BaseCryptoBalancesColumns,
  DuneBalanceItem as BaseDuneBalanceItem
} from '@/components/ui/Traders/CryptoBalancesColumns'; // Import crypto table components
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'; // Import Tabs components
import { cn } from '@/lib/utils'; // Import cn utility
import PieChartCard from '@/components/ui/Charts/PieChartCard'; // Import PieChartCard
import { ChartConfig } from '@/components/ui/Chart'; // Import ChartConfig
import DateRangeFilter from '@/components/ui/Filters/DateRangeFilter';
import EventTitleFilter from '@/components/ui/Filters/EventTitleFilter';
import { LineChartCard } from '@/components/ui/Charts/LineChartCard';
import { HistoryColumns } from '@/components/ui/Traders/HistoryColumns';
import type { ColumnDef } from '@tanstack/react-table';
import { usePrivy } from '@privy-io/react-auth';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from '@/components/ui/popover';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from '@/components/ui/dropdown-menu';

interface TraderSearchResult {
  trader_id: string;
  trader_name: string;
}

// Define a unified structure for selected items (traders or wallets)
interface SelectedSource {
  id: string; // trader_id or crypto_address
  name: string; // trader_name or crypto_address (formatted)
  type: 'trader' | 'wallet';
}

// Define structure for the summary data
interface PortfolioSummaryData {
  total_current_value: number;
  total_overall_gain: number;
  total_win_amount: number;
  total_loss_amount: number;
}

// Define the structure for the data returned by the API route
interface CryptoDataResponse {
  cryptoInfo: {
    crypto_wallet: string;
    crypto_name: string;
  } | null;
  duneBalancesRaw: string | null;
}

// Define PnL history data point structure
interface PnLDataPoint {
  dt: string;
  daily_pnl_usd: number;
}

// Define history item structure
interface HistoryItem {
  dt: string;
  event_id: string;
  event_title: string;
  position: string;
  day_change: number;
  trader_name?: string; // Add trader_name field for portfolio view
  trader_id?: string; // Add trader_id field for linking
}

// Define the structure for the full Dune response within the raw string
interface DuneBalancesResponse {
  request_time: string;
  response_time: string;
  wallet_address: string;
  balances: DuneBalanceItem[];
}

// Import DuneBalanceItem but extend it locally to add wallet_address
interface DuneBalanceItem extends BaseDuneBalanceItem {
  wallet_address?: string;
  source_id?: string; // Add source_id to link back to trader or wallet
  source_name?: string; // Add source name for clarity
  source_type?: 'trader' | 'wallet'; // Add source type
}

// Simple debounce hook implementation
const useDebounce = (value: string, delay: number): string => {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);
  return debouncedValue;
};

// Helper function to parse URL params (could be placed outside the component or in utils)
const getSourcesFromUrl = (params: URLSearchParams): SelectedSource[] => {
  const traderIdsParam = params.get('traders');
  const walletAddressesParam = params.get('wallets');
  const initialSources: SelectedSource[] = [];

  if (traderIdsParam) {
    traderIdsParam.split(',').forEach((id) => {
      if (id.trim()) {
        // We need the name! Temporarily use ID as name, fetch later.
        initialSources.push({
          id: id.trim(),
          name: `Trader ${id.trim().substring(0, 4)}...`, // Placeholder name
          type: 'trader'
        });
      }
    });
  }

  if (walletAddressesParam) {
    walletAddressesParam.split(',').forEach((address) => {
      if (
        address.trim() &&
        (/^0x[a-fA-F0-9]{40}$/.test(address.trim()) ||
          /^[1-9A-HJ-NP-Za-km-z]{44}$/.test(address.trim()))
      ) {
        initialSources.push({
          id: address.trim(),
          name: `${address.trim().substring(0, 6)}...${address.trim().substring(address.length - 4)}`,
          type: 'wallet'
        });
      }
    });
  }

  return initialSources;
};

// Create extended columns with wallet address column
const CryptoBalancesColumns = [
  // Add wallet address column at the beginning
  {
    accessorKey: 'wallet_address',
    header: 'Wallet',
    cell: ({ row }: { row: Row<DuneBalanceItem> }) => {
      const wallet = row.getValue('wallet_address') as string;
      const sourceName = row.original.source_name; // Get source name
      const sourceType = row.original.source_type; // Get source type

      if (!wallet) return 'Unknown';
      // Format the wallet address to show first and last few characters
      const formattedAddress = `${wallet.substring(0, 4)}...${wallet.substring(wallet.length - 4)}`;

      // Provide context based on source type
      const displayWallet =
        sourceType === 'trader'
          ? `${formattedAddress} (${sourceName})`
          : formattedAddress;

      // Determine explorer URL based on address format
      const explorerUrl = /^[1-9A-HJ-NP-Za-km-z]{44}$/.test(wallet)
        ? `https://solana.fm/address/${wallet}/tokens`
        : `https://etherscan.io/address/${wallet}`;

      return (
        <a
          href={explorerUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 hover:text-blue-800 hover:underline"
          title={
            sourceType === 'trader'
              ? `Wallet associated with ${sourceName}`
              : `Manually added wallet`
          }
        >
          {displayWallet}
        </a>
      );
    }
  },
  // Include all the original columns
  ...BaseCryptoBalancesColumns
];

// Chart Configs
const pieChartConfigOverall = {
  value: { label: 'Value' }
} satisfies ChartConfig;
const pieChartConfigPolymarket = {
  value: { label: 'Current Value' }
} satisfies ChartConfig;
const pieChartConfigCrypto = {
  value: { label: 'Crypto Value' }
} satisfies ChartConfig;

// Define color palettes
const GREEN_COLORS = [
  '#10b981', // emerald-500
  '#34d399', // emerald-400
  '#6ee7b7', // emerald-300
  '#a7f3d0', // emerald-200
  '#d1fae5' // emerald-100
];

// Hook for Pie Chart Data (adapted from Detail.tsx)
const usePieData = (
  data: any[], // Can be Item[] or DuneBalanceItem[] or the overall value structure
  valueKey: string, // Key to access the numeric value
  nameKey: string, // Key to access the name/label (e.g., 'question' or 'symbol')
  filterThreshold: number = 0.01, // Minimum value to include
  maxSlices: number = 10 // Maximum slices to show
) => {
  return useMemo(() => {
    if (!data) return [];

    // Special handling for Polymarket data (positions)
    if (valueKey === 'current_value' && nameKey === 'question') {
      const valuesByCombinedLabel = data.reduce(
        (acc: Record<string, number>, item: Item) => {
          const label = `${item.event_title || 'Unknown Event'} - ${item.question || 'Unknown Question'}`;
          if (!acc[label]) {
            acc[label] = 0;
          }
          const value = Number(item[valueKey] || 0);
          if (value > 0) {
            // Only sum positive values
            acc[label] += value;
          }
          return acc;
        },
        {} as Record<string, number>
      );

      const totalValue = (
        Object.values(valuesByCombinedLabel) as number[]
      ).reduce((sum, v) => sum + v, 0);
      const threshold = totalValue * filterThreshold; // Use the filterThreshold passed in (default 1%)

      const mainSlices: { label: string; value: number }[] = [];
      let otherValue = 0;

      (Object.entries(valuesByCombinedLabel) as [string, number][]).forEach(
        ([label, value]) => {
          if (value >= threshold && value > 0) {
            // Ensure value is above threshold and positive
            mainSlices.push({ label, value });
          } else if (value > 0) {
            // Add positive values below threshold to 'Other'
            otherValue += value;
          }
        }
      );

      mainSlices.sort((a, b) => b.value - a.value);

      const chartData = mainSlices.map((slice, index) => ({
        question: slice.label, // Use combined label
        value: slice.value,
        fill: '#60a5fa' // Assign a default blue color (index-based coloring handled by PieChartCard if fill is missing)
        // Let PieChartCard handle the color palette cycling based on index
      }));

      if (otherValue > 0) {
        chartData.push({
          question: 'Other',
          value: otherValue,
          fill: '#9ca3af' // Tailwind gray-400 for Other
        });
      }

      return chartData;
    }

    // Modify the accumulator to store fill color along with value
    const valuesByName = data.reduce(
      (acc: Record<string, { value: number; fill?: string }>, item: any) => {
        const name = item[nameKey] || 'Unknown';
        const value = Number(item[valueKey] || 0);
        const fill = item.fill; // Get fill color from input item

        if (value > filterThreshold) {
          if (!acc[name]) {
            acc[name] = { value: 0, fill: fill }; // Initialize with value and fill
          }
          acc[name].value += value;
          // Optionally handle cases where fill might differ for the same key, though unlikely here
        }
        return acc;
      },
      {} as Record<string, { value: number; fill?: string }>
    );

    // Special handling for the overall chart which has a predefined structure
    if (valueKey === 'value' && nameKey === 'label') {
      return Object.entries(valuesByName)
        .filter(([_, data]) => data.value > 0) // Filter based on data.value
        .sort((a, b) => b[1].value - a[1].value) // Sort based on data.value
        .map(([label, data]) => ({
          question: label,
          value: data.value,
          fill: data.fill // Pass the fill color through
        }));
    }

    // Default handling for positions and crypto
    return Object.entries(valuesByName)
      .filter(([_, data]) => data.value > 0) // Filter based on data.value
      .sort((a, b) => b[1].value - a[1].value) // Sort based on data.value
      .slice(0, maxSlices)
      .map(([name, data], index) => ({
        question: name,
        value: data.value,
        fill: data.fill // Pass fill color if available
        // No need to add default fill here, PieChartCard handles fallback
      }));
  }, [data, valueKey, nameKey, filterThreshold, maxSlices]);
};

// NEW hook specifically for Polymarket positions pie chart

// Define the structure for the pie chart data items
type PolymarketPieChartItem = {
  question: string;
  value: number;
  fill?: string; // Make fill optional
};

const usePolymarketPieData = (
  positions: Item[],
  filterThreshold: number = 0.01
) => {
  return useMemo(() => {
    if (!positions) return [];

    const valuesByCombinedLabel = positions.reduce(
      (acc: Record<string, number>, item: Item) => {
        const label = `${item.event_title || 'Unknown Event'} - ${item.question || 'Unknown Question'}`;
        if (!acc[label]) {
          acc[label] = 0;
        }
        const value = Number(item.current_value || 0);
        if (value > 0) {
          // Only sum positive values
          acc[label] += value;
        }
        return acc;
      },
      {} as Record<string, number>
    );

    const totalValue = Object.values(valuesByCombinedLabel).reduce(
      (sum, v) => sum + v,
      0
    );
    const threshold = totalValue * filterThreshold;

    const mainSlices: { label: string; value: number }[] = [];
    let otherValue = 0;

    Object.entries(valuesByCombinedLabel).forEach(([label, value]) => {
      if (value >= threshold && value > 0) {
        mainSlices.push({ label, value });
      } else if (value > 0) {
        otherValue += value;
      }
    });

    mainSlices.sort((a, b) => b.value - a.value);

    const chartData: PolymarketPieChartItem[] = mainSlices.map(
      (slice, index) => ({
        question: slice.label, // Use combined label, key is 'question' for PieChartCard
        value: slice.value
        // fill is implicitly undefined here, matching the optional type
      })
    );

    if (otherValue > 0) {
      chartData.push({
        question: 'Other',
        value: otherValue,
        fill: '#9ca3af' // Tailwind gray-400 for Other
      });
    }

    return chartData;
  }, [positions, filterThreshold]);
};

// New interface for saved views
interface SavedPortfolioView {
  id: number;
  userId: string;
  name: string;
  traderIds: string[];
  walletAddresses: string[];
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
}

const PortfolioDetail = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { authenticated, login, user, getAccessToken } = usePrivy();

  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<TraderSearchResult[]>([]);
  // Unified state for selected traders AND wallets - Initialized from URL
  const [selectedSources, setSelectedSources] = useState<SelectedSource[]>(() =>
    getSourcesFromUrl(searchParams)
  );
  const [isInitialized, setIsInitialized] = useState(false); // Track initial fetch
  const [isLoadingSearch, setIsLoadingSearch] = useState(false);
  const [isLoadingPositions, setIsLoadingPositions] = useState(false);
  const [positions, setPositions] = useState<Item[]>([]);
  const [sorting, setSorting] = useState<SortingState>([
    { id: 'overall_gain_usd', desc: true }
  ]);
  // State for summary data
  const [summaryData, setSummaryData] = useState<PortfolioSummaryData | null>(
    null
  );
  const [isLoadingSummary, setIsLoadingSummary] = useState(false);

  // State for crypto data
  const [cryptoDataMap, setCryptoDataMap] = useState<
    Record<string, CryptoDataResponse | null>
  >({});
  const [isLoadingCrypto, setIsLoadingCrypto] = useState(false);
  const [cryptoSorting, setCryptoSorting] = useState<SortingState>([
    { id: 'value_usd', desc: true } // Default sort by value
  ]);
  const [activeTab, setActiveTab] = useState('overview'); // Default to overview tab
  // State for manual wallet input
  const [walletAddressInput, setWalletAddressInput] = useState('');
  const [isAddingWallet, setIsAddingWallet] = useState(false);
  const [walletAddressError, setWalletAddressError] = useState<string | null>(
    null
  );

  // State for PnL history data
  const [pnlHistoryData, setPnlHistoryData] = useState<PnLDataPoint[]>([]);
  const [positionHistoryData, setPositionHistoryData] = useState<HistoryItem[]>(
    []
  );
  const [isLoadingPnlHistory, setIsLoadingPnlHistory] = useState(false);
  const [historySorting, setHistorySorting] = useState<SortingState>([
    { id: 'dt', desc: true }
  ]);
  const [historyStartDate, setHistoryStartDate] = useState<Date | null>(null);
  const [historyEndDate, setHistoryEndDate] = useState<Date | null>(null);
  const [historicalEventTitle, setHistoricalEventTitle] = useState<
    string | null
  >(null);

  // Add new state variables for saved views functionality
  const [savedViews, setSavedViews] = useState<SavedPortfolioView[]>([]);
  const [loadingSavedViews, setLoadingSavedViews] = useState(false);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [viewName, setViewName] = useState('');
  const [savingView, setSavingView] = useState(false);
  const [deletingViewId, setDeletingViewId] = useState<number | null>(null);
  const [showLoginDialog, setShowLoginDialog] = useState(false);

  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  // Fetch search results
  useEffect(() => {
    if (debouncedSearchTerm.length < 3) {
      setSearchResults([]);
      return;
    }

    const fetchTraders = async () => {
      setIsLoadingSearch(true);
      try {
        const response = await fetch('/api/traders-search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: debouncedSearchTerm })
        });
        if (!response.ok) throw new Error('Search failed');
        const data = await response.json();
        // Filter out already selected traders OR wallets (using the id)
        const availableTraders = data.data.filter(
          (trader: TraderSearchResult) =>
            !selectedSources.some((source) => source.id === trader.trader_id)
        );
        setSearchResults(availableTraders);
      } catch (error) {
        console.error('Error searching traders:', error);
        setSearchResults([]);
      } finally {
        setIsLoadingSearch(false);
      }
    };

    fetchTraders();
  }, [debouncedSearchTerm, selectedSources]);

  // Define the fetch function using useCallback
  const fetchTraderNames = useCallback(
    async (traderSourcesToFetch: SelectedSource[]) => {
      if (traderSourcesToFetch.length === 0) return; // No traders to fetch

      const traderIds = traderSourcesToFetch.map((source) => source.id);

      try {
        // We'll use traders-positions API since it might return trader details
        const response = await fetch('/api/traders-positions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ trader_ids: traderIds })
        });

        if (!response.ok) {
          throw new Error(
            `Failed to fetch trader names via positions: ${response.status}`
          );
        }

        const result = await response.json();
        let namesFound = false;

        // Check if the API returned names directly
        if (result.trader_names) {
          setSelectedSources((currentSources) => {
            return currentSources.map((source) => {
              if (
                source.type === 'trader' &&
                traderIds.includes(source.id) // Only update names for the traders we fetched
              ) {
                const traderName = result.trader_names[source.id];
                if (traderName) {
                  namesFound = true;
                  return { ...source, name: traderName };
                }
              }
              return source;
            });
          });
        }

        // If positions API didn't provide names, fallback to search
        if (!namesFound) {
          const namePromises = traderIds.map(async (traderId) => {
            try {
              const searchResponse = await fetch('/api/traders-search', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ query: traderId }) // Search by ID directly
              });

              if (!searchResponse.ok) return { id: traderId, name: null };

              const searchResult = await searchResponse.json();
              const matchingTrader = searchResult.data.find(
                (t: TraderSearchResult) =>
                  t.trader_id.toLowerCase() === traderId.toLowerCase()
              );

              return {
                id: traderId,
                name: matchingTrader?.trader_name || null
              };
            } catch (err) {
              console.error(`Error searching trader ${traderId}:`, err);
              return { id: traderId, name: null };
            }
          });

          const nameResults = await Promise.all(namePromises);

          // Update names based on search results
          setSelectedSources((currentSources) => {
            return currentSources.map((source) => {
              if (
                source.type === 'trader' &&
                traderIds.includes(source.id) // Only update names for the traders we fetched
              ) {
                const nameResult = nameResults.find(
                  (r) => r.id.toLowerCase() === source.id.toLowerCase()
                );
                if (nameResult?.name) {
                  return { ...source, name: nameResult.name };
                }
              }
              return source;
            });
          });
        }
      } catch (error) {
        console.error('Error fetching trader names:', error);
        // Handle potential need for fallback if positions API fails completely
        // Could try search API here as a final attempt if the first try failed
      }
    },
    [setSelectedSources] // Dependency: only needs setSelectedSources
  );

  // Effect to fetch trader names based on IDs from URL (Run only once after mount)
  useEffect(() => {
    if (!isInitialized) {
      const initialTradersFromUrl = selectedSources.filter(
        (s) => s.type === 'trader'
      );
      if (initialTradersFromUrl.length > 0) {
        // Check if the names are just placeholders before fetching
        const tradersNeedingNames = initialTradersFromUrl.filter((t) =>
          t.name.startsWith('Trader ')
        );
        if (tradersNeedingNames.length > 0) {
          fetchTraderNames(tradersNeedingNames); // Call the reusable function
        }
      }
      setIsInitialized(true); // Mark as initialized regardless of fetch
    }
  }, [isInitialized, selectedSources, fetchTraderNames]); // Add fetchTraderNames dependency

  // Effect to update URL when selectedSources changes
  useEffect(() => {
    // Only update URL after the initial state is potentially hydrated with names
    if (!isInitialized) return;

    const traderIds = selectedSources
      .filter((s) => s.type === 'trader')
      .map((s) => s.id)
      .join(',');
    const walletAddresses = selectedSources
      .filter((s) => s.type === 'wallet')
      .map((s) => s.id)
      .join(',');

    const params = new URLSearchParams(searchParams); // Use current params as base

    if (traderIds) {
      params.set('traders', traderIds);
    } else {
      params.delete('traders');
    }

    if (walletAddresses) {
      params.set('wallets', walletAddresses);
    } else {
      params.delete('wallets');
    }

    // Use replace to avoid polluting browser history for every selection change
    // Check if window is defined for SSR safety although this is a client component
    if (typeof window !== 'undefined') {
      router.replace(`${window.location.pathname}?${params.toString()}`, {
        scroll: false
      });
    }
  }, [selectedSources, router, searchParams, isInitialized]); // Include searchParams and isInitialized

  // Aggregate Crypto Balances from all sources
  const aggregatedCryptoBalances = useMemo(() => {
    const balances: Record<string, DuneBalanceItem> = {};

    // Iterate through the cryptoDataMap which contains data for both traders and wallets
    Object.entries(cryptoDataMap).forEach(([sourceId, traderOrWalletData]) => {
      // Find the original source info (name, type)
      const sourceInfo = selectedSources.find((s) => s.id === sourceId);
      // if (!sourceInfo) {
      //   console.warn(`Could not find source info for ID: ${sourceId}`);
      //   // continue; // Skip if we can't map back to source
      // }

      if (traderOrWalletData?.duneBalancesRaw) {
        try {
          const parsedDuneData: DuneBalancesResponse = JSON.parse(
            traderOrWalletData.duneBalancesRaw
          );
          const walletAddress =
            parsedDuneData.wallet_address ||
            traderOrWalletData.cryptoInfo?.crypto_wallet ||
            sourceId; // Fallback to sourceId if needed

          const validBalances = (parsedDuneData.balances || []).filter(
            (balance) =>
              typeof balance.value_usd === 'number' &&
              !isNaN(balance.value_usd) &&
              Math.round(balance.value_usd ?? 0) > 0.01 // Lower threshold slightly for direct wallets
          );

          validBalances.forEach((balance) => {
            const tokenKey =
              balance.address || balance.symbol || 'unknown_token';
            if (tokenKey === 'unknown_token') return;

            // Composite key: walletAddress:tokenKey ensures uniqueness per token per wallet
            const key = `${walletAddress}:${tokenKey}`;

            // Create or update the balance entry, adding source details
            balances[key] = {
              ...balance,
              wallet_address: walletAddress, // Explicitly add wallet address
              source_id: sourceId, // Link back to the source (trader or manual wallet)
              source_name: sourceInfo?.name || sourceId, // Use the source name
              source_type: sourceInfo?.type // Use the source type, allow undefined
            };
          });
        } catch (parseError) {
          console.error(
            `Error parsing Dune balances JSON for source ${sourceId}:`,
            parseError,
            traderOrWalletData.duneBalancesRaw
          );
        }
      }
    });

    return Object.values(balances);
  }, [cryptoDataMap, selectedSources]); // Depend on cryptoDataMap AND selectedSources

  // --- Refactor for Data Fetching Dependency ---
  // Memoize IDs to prevent unnecessary refetches when only names change
  const traderIds = useMemo(
    () =>
      selectedSources
        .filter((s) => s.type === 'trader')
        .map((s) => s.id)
        .sort(), // Sort for stable dependency
    [selectedSources]
  );
  const walletAddresses = useMemo(
    () =>
      selectedSources
        .filter((s) => s.type === 'wallet')
        .map((s) => s.id)
        .sort(), // Sort for stable dependency
    [selectedSources]
  );
  const sourceIdsKey = useMemo(
    () => `traders:${traderIds.join(',')}|wallets:${walletAddresses.join(',')}`,
    [traderIds, walletAddresses]
  ); // Create a stable key

  // Effect to fetch positions, summary, AND crypto for selected sources
  // Now depends on the stable sourceIdsKey derived from sorted IDs
  useEffect(() => {
    // Check if there are any selected sources using the memoized arrays
    if (traderIds.length === 0 && walletAddresses.length === 0) {
      setPositions([]);
      setSummaryData(null);
      setCryptoDataMap({});
      if (activeTab !== 'overview') setActiveTab('overview');
      return;
    }

    const fetchCombinedData = async () => {
      // Separate traders and wallets - USE MEMOIZED IDs
      // const traderSources = selectedSources.filter((s) => s.type === 'trader'); // No longer needed directly here
      // const walletSources = selectedSources.filter((s) => s.type === 'wallet'); // No longer needed directly here
      // const traderIds = traderSources.map((t) => t.id); // Use memoized traderIds below

      // Initialize loading states
      setIsLoadingPositions(traderIds.length > 0);
      setIsLoadingSummary(traderIds.length > 0);
      setIsLoadingCrypto(true); // Always true if sources exist

      // Reset data before fetching
      setPositions([]);
      setSummaryData(null);
      const newCryptoDataMap: Record<string, CryptoDataResponse | null> = {};

      try {
        // --- Fetch Polymarket Data (only if traders are selected) ---
        if (traderIds.length > 0) {
          // Use memoized traderIds
          const [positionsResponse, summaryResponse] = await Promise.all([
            fetch('/api/traders-positions', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ trader_ids: traderIds }) // Use memoized traderIds
            }),
            fetch('/api/portfolio-summary', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ trader_ids: traderIds }) // Use memoized traderIds
            })
          ]);

          // Process positions
          if (!positionsResponse.ok)
            throw new Error('Failed to fetch positions');
          const positionsData = await positionsResponse.json();
          // We still need the source name for positions, so map it back if needed
          // Or adjust the API/DataTable to handle IDs if names aren't required there
          // For now, assuming the positions API returns data usable without explicit name mapping here
          setPositions(positionsData.data || []);

          // Process summary
          if (!summaryResponse.ok) throw new Error('Failed to fetch summary');
          const summaryResult = await summaryResponse.json();
          setSummaryData(summaryResult.data);
        } else {
          // No traders selected, clear Polymarket-specific data
          setPositions([]);
          setSummaryData(null);
        }

        // --- Fetch Crypto Data (for ALL selected sources) ---
        // We still need the full source object here to know the type and ID for the API call
        const cryptoPromises = selectedSources.map(async (source) => {
          const requestBody =
            source.type === 'trader'
              ? { trader_id: source.id }
              : { crypto_address: source.id };

          try {
            const response = await fetch('/api/traders-crypto', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(requestBody)
            });
            if (!response.ok) {
              console.error(
                `Failed to fetch crypto data for ${source.type} ${source.id}: ${response.status}`
              );
              return { sourceId: source.id, data: null, sourceInfo: source };
            }
            const result = await response.json();
            return {
              sourceId: source.id,
              data: result.data as CryptoDataResponse,
              sourceInfo: source
            };
          } catch (error) {
            console.error(
              `Error fetching crypto data for ${source.type} ${source.id}:`,
              error
            );
            return { sourceId: source.id, data: null, sourceInfo: source };
          }
        });

        const cryptoResults = await Promise.allSettled(cryptoPromises);
        cryptoResults.forEach((result) => {
          if (result.status === 'fulfilled' && result.value) {
            newCryptoDataMap[result.value.sourceId] = result.value.data;
          }
          if (result.status === 'rejected') {
            console.error(
              'A crypto fetch promise was rejected:',
              result.reason
            );
          }
        });
        setCryptoDataMap(newCryptoDataMap);

        // After fetching, determine if the active tab needs adjustment
        const hasTraders = traderIds.length > 0; // Use memoized
        const hasCryptoData = Object.values(newCryptoDataMap).some(
          (d) => d?.duneBalancesRaw
        );

        // If current tab is polymarket but no traders, switch to overview (if crypto exists) or stay overview
        if (activeTab === 'polymarket' && !hasTraders) {
          setActiveTab(hasCryptoData ? 'crypto' : 'overview');
        }
        // If current tab is crypto but no crypto data, switch to overview (if traders exist) or stay overview
        else if (activeTab === 'crypto' && !hasCryptoData) {
          setActiveTab(hasTraders ? 'polymarket' : 'overview');
        }
        // If the user removed the last source and the active tab was not 'overview', reset it
        else if (selectedSources.length === 0 && activeTab !== 'overview') {
          // Check original array length here
          setActiveTab('overview');
        }
      } catch (error) {
        console.error('Error fetching combined portfolio data:', error);
        setPositions([]);
        setSummaryData(null);
        setCryptoDataMap({});
      } finally {
        setIsLoadingPositions(false);
        setIsLoadingSummary(false);
        setIsLoadingCrypto(false);
      }
    };

    fetchCombinedData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sourceIdsKey, selectedSources]); // Depend on the stable key AND selectedSources for crypto fetch

  // Calculate Polymarket-only summary values
  const polymarketTotalValue = summaryData?.total_current_value || 0;
  const polymarketTotalGain = summaryData?.total_overall_gain || 0;

  // Calculate total crypto value
  const totalCryptoValue = useMemo(() => {
    if (!aggregatedCryptoBalances) return 0;
    return aggregatedCryptoBalances.reduce((sum, balance) => {
      // Ensure value_usd is treated as a number, defaulting to 0 if null/undefined
      return sum + (Number(balance.value_usd) || 0);
    }, 0);
  }, [aggregatedCryptoBalances]);

  // Calculate Combined Total Value (Polymarket Traders + All Crypto)
  const combinedTotalValue = polymarketTotalValue + totalCryptoValue;

  // Data for Overview Charts
  const overallValueData = usePieData(
    [
      { label: 'Polymarket', value: polymarketTotalValue, fill: '#1652f0' }, // Blue
      { label: 'Crypto', value: totalCryptoValue, fill: '#10b981' } // Green (emerald-500)
    ],
    'value',
    'label',
    0 // No threshold needed here
  );

  const polymarketValuePieData = usePolymarketPieData(positions); // Use the new dedicated hook

  const cryptoHoldingsPieData = usePieData(
    aggregatedCryptoBalances,
    'value_usd',
    'symbol' // Use 'symbol' for crypto names
  ).map((entry, index) => ({
    ...entry,
    fill: GREEN_COLORS[index % GREEN_COLORS.length] // Add green fill color
  }));

  const handleSelectTrader = (trader: TraderSearchResult) => {
    // Count existing traders
    const traderCount = selectedSources.filter(
      (s) => s.type === 'trader'
    ).length;

    // Check if already at limit
    if (traderCount >= 5) {
      console.error('Maximum of 5 traders reached.');
      // Could add a toast notification here
      return;
    }

    if (!selectedSources.some((source) => source.id === trader.trader_id)) {
      // Add as type 'trader'
      setSelectedSources([
        ...selectedSources,
        { id: trader.trader_id, name: trader.trader_name, type: 'trader' }
      ]);
    }
    setSearchTerm('');
    setSearchResults([]);
  };

  // Function to handle adding a manual wallet address
  const handleAddWallet = async () => {
    const address = walletAddressInput.trim();
    setWalletAddressError(null); // Reset error state

    // Count existing wallets
    const walletCount = selectedSources.filter(
      (s) => s.type === 'wallet'
    ).length;

    // Check if already at limit
    if (walletCount >= 5) {
      setWalletAddressError('Maximum of 5 wallets reached.');
      return;
    }

    // Basic validation (check if it looks like an address)
    const isEVM = /^0x[a-fA-F0-9]{40}$/.test(address);
    const isSolana = /^[1-9A-HJ-NP-Za-km-z]{44}$/.test(address);

    if (!isEVM && !isSolana) {
      setWalletAddressError(
        'Invalid address format. Must be either a 42-character EVM address or a 44-character Solana address.'
      );
      return;
    }

    // Check if already added
    if (
      selectedSources.some(
        (source) => source.id.toLowerCase() === address.toLowerCase()
      )
    ) {
      setWalletAddressError('Wallet address already added.');
      setWalletAddressInput('');
      return;
    }

    setIsAddingWallet(true);

    try {
      setSelectedSources([
        ...selectedSources,
        {
          id: address,
          name: `${address.substring(0, 6)}...${address.substring(address.length - 4)}`,
          type: 'wallet'
        }
      ]);
      setWalletAddressInput('');
    } catch (error) {
      console.error('Error adding wallet (frontend state update):', error);
      setWalletAddressError('Error adding wallet. Please try again.');
    } finally {
      setIsAddingWallet(false);
    }
  };

  const handleRemoveSource = (idToRemove: string) => {
    setSelectedSources(
      selectedSources.filter((source) => source.id !== idToRemove)
    );
    // Optionally, trigger a toast notification
    console.log('Source removed.');
  };

  // Effect to fetch PnL history data when the polymarketHistory tab is active
  useEffect(() => {
    const fetchPnlHistoryData = async () => {
      const traderSources = selectedSources.filter((s) => s.type === 'trader');
      if (activeTab !== 'polymarketHistory' || traderSources.length === 0) {
        return;
      }

      setIsLoadingPnlHistory(true);
      setPnlHistoryData([]);
      setPositionHistoryData([]);

      try {
        // For each trader, fetch PnL history and position history
        const pnlDataPromises = traderSources.map((trader) =>
          fetch('/api/traders-pnl-history', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              trader_id: trader.id,
              event_title: historicalEventTitle
            })
          }).then((res) => res.json())
        );

        const positionHistoryPromises = traderSources.map((trader) =>
          fetch('/api/traders-positions-history', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              trader_id: trader.id,
              event_title: historicalEventTitle
            })
          }).then((res) => res.json())
        );

        const pnlResults = await Promise.all(pnlDataPromises);
        const positionResults = await Promise.all(positionHistoryPromises);

        // Combine PnL data from all traders
        const combinedPnlData: Record<string, number> = {};
        pnlResults.forEach((result) => {
          if (result.data) {
            result.data.forEach((point: PnLDataPoint) => {
              const date = point.dt;
              if (!combinedPnlData[date]) {
                combinedPnlData[date] = 0;
              }
              combinedPnlData[date] += point.daily_pnl_usd;
            });
          }
        });

        // Convert combined data to array format
        const pnlDataArray = Object.entries(combinedPnlData)
          .map(([dt, daily_pnl_usd]) => ({
            dt,
            daily_pnl_usd
          }))
          .sort((a, b) => a.dt.localeCompare(b.dt));

        // Combine position history data
        const allPositionHistory: HistoryItem[] = [];
        positionResults.forEach((result, index) => {
          if (result.data) {
            const traderName = traderSources[index].name;
            const traderId = traderSources[index].id; // Get trader ID for linking
            result.data.forEach((item: HistoryItem) => {
              allPositionHistory.push({
                ...item,
                trader_name: traderName, // Add trader name
                trader_id: traderId // Add trader ID
              });
            });
          }
        });

        setPnlHistoryData(pnlDataArray);
        setPositionHistoryData(allPositionHistory);
      } catch (error) {
        console.error('Error fetching PnL history data:', error);
      } finally {
        setIsLoadingPnlHistory(false);
      }
    };

    fetchPnlHistoryData();
  }, [activeTab, selectedSources, historicalEventTitle]);

  // Filter PnL history data based on date range
  const filteredPnlHistory = useMemo(() => {
    return pnlHistoryData.filter((item) => {
      const itemDate = new Date(item.dt);
      if (historyStartDate && itemDate < historyStartDate) return false;
      if (historyEndDate) {
        const endOfDay = new Date(historyEndDate);
        endOfDay.setHours(23, 59, 59, 999);
        if (itemDate > endOfDay) return false;
      }
      return true;
    });
  }, [pnlHistoryData, historyStartDate, historyEndDate]);

  // Filter position history data based on date range
  const filteredPositionHistory = useMemo(() => {
    return positionHistoryData.filter((item) => {
      const itemDate = new Date(item.dt);
      if (historyStartDate && itemDate < historyStartDate) return false;
      if (historyEndDate) {
        const endOfDay = new Date(historyEndDate);
        endOfDay.setHours(23, 59, 59, 999);
        if (itemDate > endOfDay) return false;
      }
      return true;
    });
  }, [positionHistoryData, historyStartDate, historyEndDate]);

  // Get unique event titles from positions for filters
  const getUniqueEventTitles = useMemo(() => {
    return Array.from(
      new Set(positions.map((item) => item.event_title))
    ).sort();
  }, [positions]);

  // Create a customized version of HistoryColumns for portfolio view with trader column
  const PortfolioHistoryColumns = useMemo(() => {
    // Define the trader column
    const traderColumn: ColumnDef<HistoryItem> = {
      accessorKey: 'trader_name',
      header: 'Trader',
      cell: ({ row }) => {
        const traderName = row.getValue('trader_name') as string;
        const traderId = row.original.trader_id;

        return (
          <a
            href={`/traders/${traderId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:underline hover:text-blue-800 font-medium"
          >
            {traderName || 'Unknown'}
          </a>
        );
      }
    };

    // Place the trader column at the beginning (left of Date)
    return [
      traderColumn, // Trader column first
      ...HistoryColumns // All original columns after
    ];
  }, []);

  // Function to fetch saved views
  useEffect(() => {
    const fetchSavedViews = async () => {
      if (!authenticated || !user?.id) return;

      try {
        setLoadingSavedViews(true);
        const token = await getAccessToken();
        const response = await fetch(
          `/api/favorites/portfolio-views?userId=${user.id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        if (response.ok) {
          const data = await response.json();
          setSavedViews(data);
        } else {
          // Better error handling
          const errorText = await response.text();
          console.error(
            `Failed to fetch saved views: ${response.status}. Response:`,
            errorText
          );
          try {
            const errorJson = JSON.parse(errorText);
            console.error('Error details:', errorJson);
          } catch (e) {
            // Text wasn't JSON
          }
        }
      } catch (error) {
        console.error('Error fetching saved views:', error);
      } finally {
        setLoadingSavedViews(false);
      }
    };

    if (authenticated) {
      fetchSavedViews();
    }
  }, [authenticated, user?.id, getAccessToken]);

  // Function to handle saving a view
  const handleSaveView = async () => {
    if (!authenticated) {
      setShowLoginDialog(true);
      return;
    }

    if (!viewName.trim()) {
      return;
    }

    const traderIds = selectedSources
      .filter((s) => s.type === 'trader')
      .map((s) => s.id);

    const walletAddresses = selectedSources
      .filter((s) => s.type === 'wallet')
      .map((s) => s.id);

    try {
      setSavingView(true);
      const token = await getAccessToken();
      const requestBody = {
        userId: user?.id,
        name: viewName,
        traderIds,
        walletAddresses
      };

      const response = await fetch('/api/favorites/portfolio-views', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(requestBody)
      });

      if (response.ok) {
        // Refresh the saved views list
        const fetchResponse = await fetch(
          `/api/favorites/portfolio-views?userId=${user?.id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        if (fetchResponse.ok) {
          const data = await fetchResponse.json();
          setSavedViews(data);
        } else {
          const errorText = await fetchResponse.text();
          console.error(
            `Failed to fetch views after save: ${fetchResponse.status}. Response:`,
            errorText
          );
        }

        setShowSaveDialog(false);
        setViewName('');
      } else {
        const errorText = await response.text();
        console.error(
          `Failed to save view: ${response.status}. Response:`,
          errorText
        );
        try {
          const errorJson = JSON.parse(errorText);
          console.error('Error details:', errorJson);
          // You could display an error toast here
        } catch (e) {
          // Text wasn't JSON
        }
      }
    } catch (error) {
      console.error('Error saving view:', error);
    } finally {
      setSavingView(false);
    }
  };

  // Function to handle deleting a view
  const handleDeleteView = async (viewId: number) => {
    if (!authenticated || !user?.id) return;

    try {
      setDeletingViewId(viewId);
      const token = await getAccessToken();
      const requestBody = {
        viewId,
        userId: user.id
      };

      console.log('Deleting portfolio view:', requestBody);

      const response = await fetch('/api/favorites/portfolio-views', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(requestBody)
      });

      if (response.ok) {
        // Update the saved views list by removing the deleted view
        setSavedViews((prevViews) =>
          prevViews.filter((view) => view.id !== viewId)
        );
      } else {
        const errorText = await response.text();
        console.error(
          `Failed to delete view: ${response.status}. Response:`,
          errorText
        );
        try {
          const errorJson = JSON.parse(errorText);
          console.error('Error details:', errorJson);
        } catch (e) {
          // Text wasn't JSON
        }
      }
    } catch (error) {
      console.error('Error deleting view:', error);
    } finally {
      setDeletingViewId(null);
    }
  };

  // Function to load a saved view
  const handleLoadView = (view: SavedPortfolioView) => {
    const newSources: SelectedSource[] = [];
    const tradersToFetchNamesFor: SelectedSource[] = [];

    // Add traders
    view.traderIds.forEach((traderId) => {
      const traderSource = {
        id: traderId,
        name: `Trader ${traderId.substring(0, 4)}...`, // Placeholder name
        type: 'trader' as const
      };
      newSources.push(traderSource);
      tradersToFetchNamesFor.push(traderSource); // Add to list for name fetching
    });

    // Add wallets
    view.walletAddresses.forEach((address) => {
      if (address && /^0x[a-fA-F0-9]{40}$/.test(address)) {
        newSources.push({
          id: address,
          name: `${address.substring(0, 6)}...${address.substring(address.length - 4)}`,
          type: 'wallet' as const
        });
      }
    });

    setSelectedSources(newSources);

    // After setting the sources, fetch names for the traders
    if (tradersToFetchNamesFor.length > 0) {
      fetchTraderNames(tradersToFetchNamesFor);
    }
  };

  return (
    <main>
      {/* Header Section */}
      <div className="relative z-20 bg-gradient-to-b from-blue-600 to-blue-700 pb-8 pt-6 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-4xl font-bold text-white font-display">
              Polymarket & Crypto Portfolio Tracker
            </h1>
            {/* Add Saved Views Button and Dropdown */}
            <div className="flex items-center space-x-2">
              <Button
                onClick={() =>
                  authenticated
                    ? setShowSaveDialog(true)
                    : setShowLoginDialog(true)
                }
                size="sm"
                className="bg-emerald-600 hover:bg-emerald-700 text-white border-none shadow-md transition-all duration-200 px-4 py-2 rounded-lg font-medium"
              >
                <Save className="h-4 w-4 mr-2" />
                Save Portfolio
              </Button>

              {authenticated && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      size="sm"
                      className="bg-emerald-600 hover:bg-emerald-700 text-white border-none shadow-md transition-all duration-200 px-4 py-2 rounded-lg font-medium focus:ring-0 focus:outline-none focus-visible:ring-0"
                      disabled={loadingSavedViews || savedViews.length === 0}
                    >
                      {loadingSavedViews ? (
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <BookmarkIcon className="h-4 w-4 mr-2" />
                      )}
                      Saved Portfolios
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    className="w-56 shadow-lg rounded-lg border-gray-200"
                  >
                    {savedViews.length === 0 ? (
                      <div className="px-2 py-4 text-center text-sm text-gray-500">
                        No saved portfolios
                      </div>
                    ) : (
                      savedViews.map((view) => (
                        <div key={view.id} className="hover:bg-white">
                          <DropdownMenuItem className="flex justify-between items-center cursor-pointer px-3 py-2">
                            <span
                              className="flex-grow text-gray-700"
                              onClick={() => handleLoadView(view)}
                            >
                              {view.name}
                            </span>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0 rounded-full"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteView(view.id);
                              }}
                              disabled={deletingViewId === view.id}
                            >
                              {deletingViewId === view.id ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <TrashIcon className="h-4 w-4 text-red-500" />
                              )}
                            </Button>
                          </DropdownMenuItem>
                          {savedViews.indexOf(view) < savedViews.length - 1 && (
                            <DropdownMenuSeparator className="bg-gray-200" />
                          )}
                        </div>
                      ))
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </div>

          <p className="text-blue-100 text-lg mb-6">
            Track Polymarket positions across multiple accounts and view crypto
            assets for multiple wallets on Solana, Ethereum, Polygon, Base &
            more!
          </p>

          {/* Inputs wrapped in a card for better visual hierarchy */}
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-5 shadow-lg border border-white/20 mb-6">
            {/* Section Headers - Outside the grid for full-width */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-2">
              <h3 className="text-white text-base font-semibold">
                Add Polymarket Account
              </h3>
              <h3 className="text-white text-base font-semibold">
                Add Crypto Wallet
              </h3>
            </div>

            {/* Two-column layout for inputs */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Column 1: Polymarket Trader Search */}
              <div className="flex flex-col">
                <div className="relative">
                  <div className="flex items-center bg-white rounded-lg shadow-md p-1 focus-within:shadow-xl transition-shadow duration-200">
                    <Search className="h-5 w-5 text-gray-400 mx-2" />
                    <Input
                      type="text"
                      placeholder="Search traders by name or address..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="flex-grow border-none focus:ring-0 text-gray-700 placeholder-gray-500 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0"
                      disabled={
                        selectedSources.filter((s) => s.type === 'trader')
                          .length >= 5
                      }
                    />
                    {isLoadingSearch && (
                      <Loader2 className="h-5 w-5 animate-spin text-blue-500 mr-2" />
                    )}
                    {searchTerm && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSearchTerm('')}
                        className="p-1 h-auto text-gray-500 hover:text-gray-700"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>

                  {selectedSources.filter((s) => s.type === 'trader').length >=
                    5 && (
                    <div className="mt-1 text-xs text-amber-600 pl-1">
                      Maximum of 5 traders reached
                    </div>
                  )}

                  {/* Default Trader Options */}
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-xs bg-white/80 text-blue-600 border-blue-200 hover:bg-blue-50 rounded-full h-7 py-0"
                      onClick={() => {
                        if (
                          selectedSources.filter((s) => s.type === 'trader')
                            .length < 5 &&
                          !selectedSources.some(
                            (s) =>
                              s.id ===
                              '0x1f2dd6d473f3e824cd2f8a89d9c69fb96f6ad0cf'
                          )
                        ) {
                          setSelectedSources([
                            ...selectedSources,
                            {
                              id: '0x1f2dd6d473f3e824cd2f8a89d9c69fb96f6ad0cf',
                              name: 'Fredi9999',
                              type: 'trader'
                            }
                          ]);
                        }
                      }}
                      disabled={
                        selectedSources.some(
                          (s) =>
                            s.id ===
                            '0x1f2dd6d473f3e824cd2f8a89d9c69fb96f6ad0cf'
                        ) ||
                        selectedSources.filter((s) => s.type === 'trader')
                          .length >= 5
                      }
                    >
                      <User className="h-3 w-3 text-blue-600" />
                      Fredi9999
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-xs bg-white/80 text-blue-600 border-blue-200 hover:bg-blue-50 rounded-full h-7 py-0"
                      onClick={() => {
                        if (
                          selectedSources.filter((s) => s.type === 'trader')
                            .length < 5 &&
                          !selectedSources.some(
                            (s) =>
                              s.id ===
                              '0x9d84ce0306f8551e02efef1680475fc0f1dc1344'
                          )
                        ) {
                          setSelectedSources([
                            ...selectedSources,
                            {
                              id: '0x9d84ce0306f8551e02efef1680475fc0f1dc1344',
                              name: 'JustPunched',
                              type: 'trader'
                            }
                          ]);
                        }
                      }}
                      disabled={
                        selectedSources.some(
                          (s) =>
                            s.id ===
                            '0x9d84ce0306f8551e02efef1680475fc0f1dc1344'
                        ) ||
                        selectedSources.filter((s) => s.type === 'trader')
                          .length >= 5
                      }
                    >
                      <User className="h-3 w-3 text-blue-600" />
                      JustPunched
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-xs bg-white/80 text-blue-600 border-blue-200 hover:bg-blue-50 rounded-full h-7 py-0"
                      onClick={() => {
                        if (
                          selectedSources.filter((s) => s.type === 'trader')
                            .length < 5 &&
                          !selectedSources.some(
                            (s) =>
                              s.id ===
                              '0xd31a2ea0b5f9a10c2eb78dcc36df016497d5386e'
                          )
                        ) {
                          setSelectedSources([
                            ...selectedSources,
                            {
                              id: '0xd31a2ea0b5f9a10c2eb78dcc36df016497d5386e',
                              name: 'DarthVooncer',
                              type: 'trader'
                            }
                          ]);
                        }
                      }}
                      disabled={
                        selectedSources.some(
                          (s) =>
                            s.id ===
                            '0xd31a2ea0b5f9a10c2eb78dcc36df016497d5386e'
                        ) ||
                        selectedSources.filter((s) => s.type === 'trader')
                          .length >= 5
                      }
                    >
                      <User className="h-3 w-3 text-blue-600" />
                      DarthVooncer
                    </Button>
                  </div>

                  {/* Search Results Dropdown */}
                  {searchTerm.length >= 3 && searchResults.length > 0 && (
                    <div className="absolute z-10 mt-1 w-full bg-white rounded-md shadow-lg border border-gray-200 max-h-60 overflow-y-auto">
                      <ul>
                        {searchResults.map((trader) => (
                          <li
                            key={trader.trader_id}
                            onClick={() => handleSelectTrader(trader)}
                            className="px-4 py-2 hover:bg-blue-50 cursor-pointer text-sm text-gray-700"
                          >
                            {trader.trader_name} (
                            {trader.trader_id.substring(0, 4)}
                            ...
                            {trader.trader_id.substring(
                              trader.trader_id.length - 4
                            )}
                            )
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {searchTerm.length >= 3 &&
                    !isLoadingSearch &&
                    searchResults.length === 0 &&
                    debouncedSearchTerm.length >= 3 && (
                      <div className="absolute z-10 mt-1 w-full bg-white rounded-md shadow-lg border border-gray-200 p-4 text-center text-sm text-gray-500">
                        No traders found matching "{debouncedSearchTerm}".
                      </div>
                    )}
                </div>
              </div>

              {/* Column 2: Manual Wallet Input */}
              <div className="flex flex-col">
                <div className="flex items-center bg-white rounded-lg shadow-md p-1 focus-within:shadow-xl transition-shadow duration-200">
                  <Wallet className="h-5 w-5 text-gray-400 mx-2" />
                  <Input
                    type="text"
                    placeholder="Enter wallet address (i.e. Solana or EVM)"
                    value={walletAddressInput}
                    onChange={(e) => {
                      setWalletAddressInput(e.target.value);
                      setWalletAddressError(null); // Clear error when input changes
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddWallet();
                    }}
                    className={cn(
                      'flex-grow border-none focus:ring-0 text-gray-700 placeholder-gray-500 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0',
                      walletAddressError && 'border-red-500'
                    )}
                    disabled={
                      selectedSources.filter((s) => s.type === 'wallet')
                        .length >= 5
                    }
                  />
                  <Button
                    onClick={handleAddWallet}
                    disabled={
                      !walletAddressInput.trim() ||
                      isAddingWallet ||
                      selectedSources.filter((s) => s.type === 'wallet')
                        .length >= 5
                    }
                    size="sm"
                    className="mr-1 bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 h-auto text-xs"
                  >
                    {isAddingWallet ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      'Add Wallet'
                    )}
                  </Button>
                </div>
                {walletAddressError && (
                  <div className="mt-1 text-xs pl-2 py-1 bg-red-500/90 text-white rounded-md shadow-sm backdrop-blur-sm">
                    {walletAddressError}
                  </div>
                )}
                {selectedSources.filter((s) => s.type === 'wallet').length >=
                  5 && (
                  <div className="mt-1 text-xs text-amber-600 pl-1">
                    Maximum of 5 wallets reached
                  </div>
                )}

                {/* Default Wallet Options */}
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-xs bg-white/80 text-emerald-600 border-emerald-200 hover:bg-emerald-50 rounded-full h-7 py-0"
                    onClick={() => {
                      if (
                        selectedSources.filter((s) => s.type === 'wallet')
                          .length < 5 &&
                        !selectedSources.some(
                          (s) =>
                            s.id ===
                            '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045'
                        )
                      ) {
                        setSelectedSources([
                          ...selectedSources,
                          {
                            id: '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045',
                            name: 'Vitalik',
                            type: 'wallet'
                          }
                        ]);
                      }
                    }}
                    disabled={
                      selectedSources.some(
                        (s) =>
                          s.id === '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045'
                      ) ||
                      selectedSources.filter((s) => s.type === 'wallet')
                        .length >= 5
                    }
                  >
                    <Wallet className="h-3 w-3" />
                    Vitalik
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-xs bg-white/80 text-emerald-600 border-emerald-200 hover:bg-emerald-50 rounded-full h-7 py-0"
                    onClick={() => {
                      if (
                        selectedSources.filter((s) => s.type === 'wallet')
                          .length < 5 &&
                        !selectedSources.some(
                          (s) =>
                            s.id ===
                            'AVAZvHLR2PcWpDf8BXY4rVxNHYRBytycHkcB5z5QNXYm'
                        )
                      ) {
                        setSelectedSources([
                          ...selectedSources,
                          {
                            id: 'AVAZvHLR2PcWpDf8BXY4rVxNHYRBytycHkcB5z5QNXYm',
                            name: 'Ansem',
                            type: 'wallet'
                          }
                        ]);
                      }
                    }}
                    disabled={
                      selectedSources.some(
                        (s) =>
                          s.id ===
                          'AVAZvHLR2PcWpDf8BXY4rVxNHYRBytycHkcB5z5QNXYm'
                      ) ||
                      selectedSources.filter((s) => s.type === 'wallet')
                        .length >= 5
                    }
                  >
                    <Wallet className="h-3 w-3" />
                    Ansem
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Selected Sources Pills (Traders + Wallets) */}
          {selectedSources.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {selectedSources.map((source) =>
                source.type === 'trader' ? (
                  <Link
                    key={source.id}
                    href={`/traders/${source.id}`}
                    passHref
                    legacyBehavior
                  >
                    <a
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(
                        'flex items-center rounded-full px-3 py-1 text-sm font-medium shadow-sm border cursor-pointer',
                        'bg-blue-100 text-blue-800 border-blue-200 hover:bg-blue-200 hover:underline transition-colors'
                      )}
                    >
                      {' '}
                      <User className="h-3 w-3 mr-1.5 text-blue-600" />
                      <span>{source.name}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleRemoveSource(source.id);
                        }}
                        className={cn(
                          'ml-1 p-0.5 h-auto rounded-full',
                          'hover:bg-blue-300'
                        )}
                      >
                        <X className="h-3 w-3 text-blue-600" />
                      </Button>
                    </a>
                  </Link>
                ) : (
                  <a
                    key={source.id}
                    href={
                      /^[1-9A-HJ-NP-Za-km-z]{44}$/.test(source.id)
                        ? `https://solana.fm/address/${source.id}/tokens`
                        : `https://blockscan.com/address/${source.id}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(
                      'flex items-center rounded-full px-3 py-1 text-sm font-medium shadow-sm border cursor-pointer',
                      'bg-green-100 text-green-800 border-green-200 hover:bg-green-200 hover:underline transition-colors'
                    )}
                  >
                    <Wallet className="h-3 w-3 mr-1.5 text-green-600" />
                    <span>{source.name}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleRemoveSource(source.id);
                      }}
                      className={cn(
                        'ml-1 p-0.5 h-auto rounded-full',
                        'hover:bg-green-300'
                      )}
                    >
                      <X className="h-3 w-3 text-green-600" />
                    </Button>
                  </a>
                )
              )}
            </div>
          )}
        </div>
      </div>
      {/* Summary Metrics Section - Now in a separate row */}
      {(isLoadingSummary ||
        isLoadingCrypto ||
        (selectedSources.length > 0 &&
          (summaryData || totalCryptoValue > 0))) && (
        <div className="bg-blue-900 py-4 border-t border-gray-700 shadow-inner">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h3 className="text-lg font-semibold text-white mb-3 font-display">
              Overall
            </h3>
            {isLoadingSummary || isLoadingCrypto ? (
              <div className="grid grid-cols-2 md:flex md:flex-row flex-wrap gap-3">
                {/* Skeleton loaders */}
                <div className="h-14 bg-white/10 rounded-xl flex-grow animate-pulse col-span-2"></div>
                <div className="h-14 bg-white/10 rounded-xl w-32 animate-pulse"></div>
                <div className="h-14 bg-white/10 rounded-xl w-32 animate-pulse"></div>
              </div>
            ) : selectedSources.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-2 md:flex md:flex-row flex-wrap gap-3">
                {/* Combined Metrics Container */}
                {/* Show combined only if there's *some* value */}
                {(polymarketTotalValue > 0 || totalCryptoValue > 0) && (
                  <div className="flex flex-col w-full sm:w-auto col-span-2">
                    <div className="bg-white/10 backdrop-blur-sm rounded-xl px-4 py-3 shadow border border-white/10 flex-grow md:flex-grow-0">
                      <div className="grid grid-cols-3 gap-4">
                        <div className="col-span-1">
                          <div className="text-white/70 text-xs">
                            Overall Value
                          </div>
                          <div className="text-white font-semibold">
                            ${Math.round(combinedTotalValue).toLocaleString()}
                          </div>
                        </div>
                        <div className="col-span-1">
                          <div className="text-white/70 text-xs">
                            Polymarket Positions
                          </div>
                          <div className="text-white font-semibold">
                            ${Math.round(polymarketTotalValue).toLocaleString()}
                          </div>
                        </div>
                        <div className="col-span-1">
                          <div className="text-white/70 text-xs">
                            Crypto Holdings
                          </div>
                          <div className="text-white font-semibold">
                            $
                            {Math.round(totalCryptoValue || 0).toLocaleString()}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Polymarket PnL Container - Only show if there are selected traders */}
                {summaryData && (
                  <div className="flex flex-col w-full sm:w-auto">
                    <div className="bg-white/10 backdrop-blur-sm rounded-xl px-4 py-2 shadow border border-white/10 h-full flex flex-col justify-center">
                      <div>
                        <span className="text-white/70 text-xs">
                          Polymarket PnL
                        </span>
                        <div className="text-white font-semibold">
                          $
                          {polymarketTotalGain?.toLocaleString(undefined, {
                            minimumFractionDigits: 0,
                            maximumFractionDigits: 0
                          }) ?? '0'}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : null}
          </div>{' '}
          {/* End max-w-7xl */}
        </div> /* End bg-gray-500 */
      )}{' '}
      {/* End outer conditional */}
      {/* Positions and Crypto Tabs Section */}
      <div className="flex-grow bg-gray-50">
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          {/* Only show tabs if sources are selected */}
          {selectedSources.length > 0 ? (
            <Tabs
              value={activeTab}
              onValueChange={setActiveTab}
              className="w-full"
            >
              <div className="flex justify-start mb-6 px-4 sm:px-0">
                <TabsList
                  className={cn(
                    'inline-flex h-9 md:h-11 items-center justify-center p-0.5 bg-white border border-gray-200 shadow-sm w-auto overflow-x-auto md:overflow-x-visible rounded-xl'
                  )}
                >
                  {/* Always show Overview if sources are selected */}
                  <TabsTrigger
                    value="overview"
                    className={cn(
                      'inline-flex items-center justify-center whitespace-nowrap px-3 md:px-6 py-1 md:py-2 text-sm font-medium text-gray-600 transition-all duration-200',
                      'hover:text-[#1652f0] hover:bg-gray-50',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1652f0] focus-visible:ring-offset-0',
                      'disabled:pointer-events-none disabled:opacity-50',
                      'data-[state=active]:text-[#1652f0] data-[state=active]:font-semibold',
                      'data-[state=active]:after:absolute data-[state=active]:after:bottom-0 data-[state=active]:after:left-0 data-[state=active]:after:right-0 data-[state=active]:after:h-[3px] data-[state=active]:after:bg-[#1652f0] data-[state=active]:after:rounded-b-sm',
                      'data-[state=active]:bg-gradient-to-b data-[state=active]:from-[#1652f0]/10 data-[state=active]:to-[#1652f0]/5',
                      'relative flex-shrink-0 rounded-t-md'
                    )}
                  >
                    Overview
                  </TabsTrigger>
                  {/* Conditionally render Polymarket tab */}
                  {(positions.length > 0 ||
                    isLoadingPositions ||
                    selectedSources.some((s) => s.type === 'trader')) && (
                    <TabsTrigger
                      value="polymarket"
                      className={cn(
                        'inline-flex items-center justify-center whitespace-nowrap px-3 md:px-6 py-1 md:py-2 text-sm font-medium text-gray-600 transition-all duration-200',
                        'hover:text-[#1652f0] hover:bg-gray-50',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1652f0] focus-visible:ring-offset-0',
                        'disabled:pointer-events-none disabled:opacity-50',
                        'data-[state=active]:text-[#1652f0] data-[state=active]:font-semibold',
                        'data-[state=active]:after:absolute data-[state=active]:after:bottom-0 data-[state=active]:after:left-0 data-[state=active]:after:right-0 data-[state=active]:after:h-[3px] data-[state=active]:after:bg-[#1652f0] data-[state=active]:after:rounded-b-sm',
                        'data-[state=active]:bg-gradient-to-b data-[state=active]:from-[#1652f0]/10 data-[state=active]:to-[#1652f0]/5',
                        'relative flex-shrink-0 rounded-t-md'
                      )}
                    >
                      Polymarket Positions
                    </TabsTrigger>
                  )}
                  {/* Add Polymarket History tab - only if there are traders */}
                  {selectedSources.some((s) => s.type === 'trader') && (
                    <TabsTrigger
                      value="polymarketHistory"
                      className={cn(
                        'inline-flex items-center justify-center whitespace-nowrap px-3 md:px-6 py-1 md:py-2 text-sm font-medium text-gray-600 transition-all duration-200',
                        'hover:text-[#1652f0] hover:bg-gray-50',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1652f0] focus-visible:ring-offset-0',
                        'disabled:pointer-events-none disabled:opacity-50',
                        'data-[state=active]:text-[#1652f0] data-[state=active]:font-semibold',
                        'data-[state=active]:after:absolute data-[state=active]:after:bottom-0 data-[state=active]:after:left-0 data-[state=active]:after:right-0 data-[state=active]:after:h-[3px] data-[state=active]:after:bg-[#1652f0] data-[state=active]:after:rounded-b-sm',
                        'data-[state=active]:bg-gradient-to-b data-[state=active]:from-[#1652f0]/10 data-[state=active]:to-[#1652f0]/5',
                        'relative flex-shrink-0 rounded-t-md'
                      )}
                    >
                      Polymarket PnL History
                    </TabsTrigger>
                  )}
                  {/* Conditionally render Crypto tab */}
                  {aggregatedCryptoBalances.length > 0 || isLoadingCrypto ? (
                    <TabsTrigger
                      value="crypto"
                      className={cn(
                        'inline-flex items-center justify-center whitespace-nowrap px-3 md:px-6 py-1 md:py-2 text-sm font-medium text-gray-600 transition-all duration-200',
                        'hover:text-[#1652f0] hover:bg-gray-50',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1652f0] focus-visible:ring-offset-0',
                        'disabled:pointer-events-none disabled:opacity-50',
                        'data-[state=active]:text-[#1652f0] data-[state=active]:font-semibold',
                        'data-[state=active]:after:absolute data-[state=active]:after:bottom-0 data-[state=active]:after:left-0 data-[state=active]:after:right-0 data-[state=active]:after:h-[3px] data-[state=active]:after:bg-[#1652f0] data-[state=active]:after:rounded-b-sm',
                        'data-[state=active]:bg-gradient-to-b data-[state=active]:from-[#1652f0]/10 data-[state=active]:to-[#1652f0]/5',
                        'relative flex-shrink-0 rounded-t-md'
                      )}
                    >
                      Crypto Holdings
                    </TabsTrigger>
                  ) : null}
                </TabsList>
              </div>

              {/* Overview Tab Content */}
              <TabsContent value="overview" className="mt-0">
                <div className="px-4 sm:px-0">
                  {isLoadingPositions || isLoadingCrypto ? (
                    <div className="flex justify-center items-center h-64">
                      <Loader2 className="h-16 w-16 animate-spin text-blue-500" />
                    </div>
                  ) : combinedTotalValue > 0 ? (
                    <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 mb-6">
                      {/* Overall Value Chart */}
                      <PieChartCard
                        title="Overall Value"
                        icon={LayoutGrid}
                        pieChartData={overallValueData}
                        pieChartConfig={pieChartConfigOverall}
                        isLoss={false}
                      />
                      {/* Polymarket Value Chart */}
                      {polymarketTotalValue > 0 && (
                        <PieChartCard
                          title="Polymarket by Value"
                          icon={CandlestickChart}
                          pieChartData={polymarketValuePieData}
                          pieChartConfig={pieChartConfigPolymarket}
                          isLoss={false}
                        />
                      )}
                      {/* Crypto Value Chart */}
                      {totalCryptoValue > 0 && (
                        <PieChartCard
                          title="Crypto Holdings"
                          icon={Bitcoin}
                          pieChartData={cryptoHoldingsPieData}
                          pieChartConfig={pieChartConfigCrypto}
                          isLoss={false}
                        />
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-10 px-4 bg-white rounded-lg shadow border border-gray-200">
                      <p className="text-gray-500">
                        No holdings data available for the selected sources.
                      </p>
                    </div>
                  )}
                </div>
              </TabsContent>

              {/* Polymarket Positions Tab Content */}
              {(positions.length > 0 ||
                isLoadingPositions ||
                selectedSources.some((s) => s.type === 'trader')) && (
                <TabsContent value="polymarket" className="mt-0">
                  <div className="px-4 sm:px-0">
                    {/* No need for the H2 title here as it's in the tab */}
                    {isLoadingPositions ? (
                      <div className="flex justify-center items-center h-64">
                        <Loader2 className="h-16 w-16 animate-spin text-blue-500" />
                      </div>
                    ) : positions.length > 0 ? (
                      <div className="bg-white rounded-lg shadow overflow-hidden border border-gray-200">
                        <DataTable
                          columns={DetailColumns}
                          data={positions}
                          sorting={sorting}
                          onSortingChange={setSorting}
                        />
                      </div>
                    ) : (
                      <div className="text-center py-10 px-4 bg-white rounded-lg shadow border border-gray-200">
                        <p className="text-gray-500">
                          {selectedSources.some((s) => s.type === 'trader')
                            ? 'No Polymarket positions found for the selected traders.'
                            : 'Select a Polymarket trader to view positions.'}
                        </p>
                      </div>
                    )}
                  </div>
                </TabsContent>
              )}

              {/* Polymarket History Tab Content */}
              <TabsContent value="polymarketHistory" className="mt-0">
                <div className="px-4 sm:px-0">
                  <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 mb-6">
                    <h2 className="text-2xl font-display mb-2 text-gray-800 border-b pb-2 border-gray-200 col-span-1 sm:col-span-2">
                      PnL Over Time
                    </h2>
                    <div>
                      <DateRangeFilter
                        startDate={historyStartDate}
                        endDate={historyEndDate}
                        onSelect={(start, end) => {
                          setHistoryStartDate(start);
                          setHistoryEndDate(end);
                        }}
                      />
                    </div>
                    <div>
                      <EventTitleFilter
                        eventTitles={getUniqueEventTitles}
                        selectedEventTitles={
                          historicalEventTitle ? [historicalEventTitle] : []
                        }
                        onSelect={(titles) =>
                          setHistoricalEventTitle(titles[0] || null)
                        }
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
                    <div className="col-span-2 mb-6">
                      {isLoadingPnlHistory ? (
                        <div className="flex justify-center items-center h-64 flex-col">
                          <Loader2 className="h-32 w-32 animate-spin text-[#1652f0]" />
                          <span className="text-gray-500 mt-4">
                            Loading historical data...
                          </span>
                        </div>
                      ) : filteredPnlHistory.length > 0 ? (
                        <LineChartCard
                          title="Historical PnL"
                          subtitle="Estimated profit and loss by day over time"
                          data={filteredPnlHistory}
                          selectedTraderName="Combined Portfolio"
                        />
                      ) : (
                        <div className="text-center py-10 px-4 bg-white rounded-lg shadow border border-gray-200">
                          <p className="text-gray-500">
                            {selectedSources.some((s) => s.type === 'trader')
                              ? 'No historical PnL data found for the selected traders.'
                              : 'Select a Polymarket trader to view historical PnL.'}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-2">
                    <h2 className="text-2xl font-display mt-2 mb-4 text-gray-800 border-b pb-2 border-gray-200 col-span-2">
                      Daily PnL By Position
                    </h2>
                    <div>
                      {isLoadingPnlHistory ? (
                        <div className="flex justify-center items-center h-64">
                          <Loader2 className="h-32 w-32 animate-spin text-[#1652f0]" />
                        </div>
                      ) : filteredPositionHistory.length > 0 ? (
                        <DataTable
                          columns={PortfolioHistoryColumns}
                          data={filteredPositionHistory}
                          sorting={historySorting}
                          onSortingChange={setHistorySorting}
                        />
                      ) : (
                        <div className="text-center py-10 px-4 bg-white rounded-lg shadow border border-gray-200">
                          <p className="text-gray-500">
                            No position history data found for the selected
                            parameters.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* Crypto Holdings Tab Content */}
              {aggregatedCryptoBalances.length > 0 || isLoadingCrypto ? (
                <TabsContent value="crypto" className="mt-0">
                  <div className="px-4 sm:px-0">
                    {/* No need for the H2 title here as it's in the tab */}
                    {isLoadingCrypto ? (
                      <div className="flex justify-center items-center h-64">
                        <Loader2 className="h-16 w-16 animate-spin text-blue-500" />
                      </div>
                    ) : aggregatedCryptoBalances.length > 0 ? (
                      <div className="bg-white rounded-lg shadow overflow-hidden border border-gray-200">
                        <DataTable
                          columns={CryptoBalancesColumns}
                          data={aggregatedCryptoBalances}
                          sorting={cryptoSorting}
                          onSortingChange={setCryptoSorting}
                        />
                      </div>
                    ) : (
                      <div className="text-center py-10 px-4 bg-white rounded-lg shadow border border-gray-200">
                        <p className="text-gray-500">
                          No combined crypto holdings found (or balances are
                          below $0.01).
                        </p>
                      </div>
                    )}
                  </div>
                </TabsContent>
              ) : null}
            </Tabs>
          ) : (
            // Fallback content when no sources are selected
            <div className="px-4 sm:px-0 mt-6">
              <div className="text-center py-10 px-4 bg-white rounded-lg shadow border border-gray-200">
                <p className="text-gray-500">
                  Search for traders or add wallet addresses above to view their
                  combined positions and holdings.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
      {/* Add save view dialog */}
      <Dialog open={showSaveDialog} onOpenChange={setShowSaveDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Save Portfolio View</DialogTitle>
            <DialogDescription>
              Give your portfolio view a name to save it for later use.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <label
                htmlFor="name"
                className="text-right text-sm font-medium col-span-1"
              >
                Name
              </label>
              <Input
                id="name"
                value={viewName}
                onChange={(e) => setViewName(e.target.value)}
                className="col-span-3"
                placeholder="My Portfolio View"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type="submit"
              onClick={handleSaveView}
              disabled={!viewName.trim() || savingView}
            >
              {savingView ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {/* Login dialog */}
      <Dialog open={showLoginDialog} onOpenChange={setShowLoginDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Sign in to save views</DialogTitle>
            <DialogDescription>
              Create an account or sign in to save and manage your portfolio
              views.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4">
            <Button
              onClick={() => {
                setShowLoginDialog(false);
                login();
              }}
              className="w-full"
            >
              Create an account / Sign in
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </main>
  );
};

export default PortfolioDetail;
