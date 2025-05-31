'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Loader2,
  X,
  Search,
  LayoutGrid,
  CandlestickChart,
  Bitcoin,
  Save,
  BookmarkIcon,
  TrashIcon,
  Plus
} from 'lucide-react';
import { DataTable } from '@/components/ui/Charts/DataTable';
import { DetailColumns } from '@/components/ui/Portfolio/DetailColumns'; // Reuse columns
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
import { cn } from '@/utils'; // Import cn utility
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
  usdcValueOnPolygon?: number; // Added for Polymarket USDC balance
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
        : `https://blockscan.com/address/${wallet}`;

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

  // Define chain color mapping based on brand colors
  const chainColorMap: Record<
    string,
    { bg: string; text: string; border: string }
  > = {
    ethereum: {
      bg: 'bg-slate-200',
      text: 'text-slate-800',
      border: 'border border-slate-300'
    },
    base: {
      bg: 'bg-blue-100',
      text: 'text-blue-800',
      border: 'border border-blue-300'
    },
    arbitrum: {
      bg: 'bg-indigo-100',
      text: 'text-indigo-800',
      border: 'border border-indigo-300'
    },
    optimism: {
      bg: 'bg-red-100',
      text: 'text-red-800',
      border: 'border border-red-200'
    },
    bnb: {
      bg: 'bg-yellow-100',
      text: 'text-yellow-800',
      border: 'border border-yellow-300'
    },
    polygon: {
      bg: 'bg-purple-100',
      text: 'text-purple-800',
      border: 'border border-purple-300'
    },
    solana: {
      bg: 'bg-purple-100',
      text: 'text-purple-800',
      border: 'border border-purple-300'
    },
    // Default styling for chains without specific colors
    default: {
      bg: 'bg-gray-100',
      text: 'text-gray-800',
      border: 'border border-gray-300'
    }
  };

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

  // NEW state for toggling the search input when sources are selected
  const [showAddInput, setShowAddInput] = useState(false);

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
            // Special handling for native tokens like ETH
            const tokenKey =
              balance.address === 'native'
                ? `${balance.chain}-native-${balance.symbol}` // Create a special key for native tokens
                : balance.address || balance.symbol || 'unknown_token';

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
  // Create a stable string representation of sorted source IDs
  const stableSourceIds = useMemo(() => {
    const ids = selectedSources.map((s) => s.id).sort();
    return JSON.stringify(ids); // Stable dependency based only on IDs
  }, [selectedSources]);

  const traderIds = useMemo(
    () =>
      selectedSources
        .filter((s) => s.type === 'trader')
        .map((s) => s.id)
        .sort(), // Sort for stable dependency
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [stableSourceIds] // Depend on the stable ID string
  );
  const walletAddresses = useMemo(
    () =>
      selectedSources
        .filter((s) => s.type === 'wallet')
        .map((s) => s.id)
        .sort(), // Sort for stable dependency
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [stableSourceIds] // Depend on the stable ID string
  );
  const sourceIdsKey = useMemo(
    () => `traders:${traderIds.join(',')}|wallets:${walletAddresses.join(',')}`,
    [traderIds, walletAddresses]
  ); // Create a stable key based on derived IDs

  // Effect to fetch positions, summary, AND crypto for selected sources
  // Now depends on the stable sourceIdsKey derived from sorted IDs
  useEffect(() => {
    // Check if there are any selected sources using the memoized arrays
    if (traderIds.length === 0 && walletAddresses.length === 0) {
      setPositions([]);
      setSummaryData(null);
      setCryptoDataMap({});
      // Reset tab only if it wasn't overview and sources became empty
      if (activeTab !== 'overview') setActiveTab('overview');
      return;
    }

    // Define the async fetch function inside the effect
    // Pass the current sources state to avoid stale closures
    const fetchCombinedData = async (currentSources: SelectedSource[]) => {
      // Initialize loading states
      setIsLoadingPositions(traderIds.length > 0); // Use memoized traderIds
      setIsLoadingSummary(traderIds.length > 0); // Use memoized traderIds
      setIsLoadingCrypto(true); // Always true if sources exist

      // Reset data before fetching
      setPositions([]);
      setSummaryData(null);
      const newCryptoDataMap: Record<string, CryptoDataResponse | null> = {};

      try {
        // --- Fetch Polymarket Data (only if traders are selected) ---
        if (traderIds.length > 0) {
          // Use memoized traderIds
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

        // --- Fetch Crypto Data (for ALL selected sources passed in) ---
        // Use the 'currentSources' passed into the function
        const cryptoPromises = currentSources.map(async (source) => {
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
              // Include sourceInfo even on failure if needed downstream
              return { sourceId: source.id, data: null, sourceInfo: source };
            }
            const result = await response.json();
            return {
              sourceId: source.id,
              data: result.data as CryptoDataResponse,
              sourceInfo: source // Pass source info along
            };
          } catch (error) {
            console.error(
              `Error fetching crypto data for ${source.type} ${source.id}:`,
              error
            );
            // Include sourceInfo even on failure if needed downstream
            return { sourceId: source.id, data: null, sourceInfo: source };
          }
        });

        const cryptoResults = await Promise.allSettled(cryptoPromises);
        cryptoResults.forEach((result) => {
          if (result.status === 'fulfilled' && result.value) {
            // Store the data keyed by sourceId
            newCryptoDataMap[result.value.sourceId] = result.value.data;
          }
          // Log rejected promises for debugging
          if (result.status === 'rejected') {
            console.error(
              'A crypto fetch promise was rejected:',
              result.reason
            );
            // Optionally find the corresponding sourceId if needed for state update
            // const failedSource = currentSources.find(s => /* condition based on error */);
            // if(failedSource) newCryptoDataMap[failedSource.id] = null; // Mark as failed/null
          }
        });
        setCryptoDataMap(newCryptoDataMap);

        // After fetching, determine if the active tab needs adjustment
        const hasTraders = traderIds.length > 0; // Use memoized
        const hasCryptoData = Object.values(newCryptoDataMap).some(
          (d) => d?.duneBalancesRaw
        );

        // Logic to adjust activeTab based on available data
        setActiveTab((currentTab) => {
          // If current tab is polymarket but no traders, switch to crypto (if available) or overview
          if (currentTab === 'polymarket' && !hasTraders) {
            return hasCryptoData ? 'crypto' : 'overview';
          }
          // If current tab is crypto but no crypto data, switch to polymarket (if available) or overview
          else if (currentTab === 'crypto' && !hasCryptoData) {
            return hasTraders ? 'polymarket' : 'overview';
          }
          // If current tab is history but no traders, switch to crypto (if available) or overview
          else if (currentTab === 'polymarketHistory' && !hasTraders) {
            return hasCryptoData ? 'crypto' : 'overview';
          }
          // If sources became empty, reset to overview
          else if (currentSources.length === 0 && currentTab !== 'overview') {
            return 'overview';
          }
          // Otherwise, keep the current tab
          return currentTab;
        });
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

    // Call the fetch function with the current selectedSources value
    fetchCombinedData(selectedSources);

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sourceIdsKey]); // Depend ONLY on the key derived from IDs

  // Calculate Polymarket-only summary values
  const polymarketTotalValue = summaryData?.total_current_value || 0;
  const polymarketTotalGain = summaryData?.total_overall_gain || 0;

  // Calculate total Polymarket USDC value from traders
  const totalPolymarketUsdcValue = useMemo(() => {
    let totalUsdc = 0;
    selectedSources.forEach((source) => {
      if (source.type === 'trader') {
        const traderCryptoData = cryptoDataMap[source.id];
        if (
          traderCryptoData &&
          typeof traderCryptoData.usdcValueOnPolygon === 'number'
        ) {
          totalUsdc += traderCryptoData.usdcValueOnPolygon;
        }
      }
    });
    return totalUsdc;
  }, [cryptoDataMap, selectedSources]);

  // Calculate total crypto value
  const totalCryptoValue = useMemo(() => {
    if (!aggregatedCryptoBalances) return 0;
    return aggregatedCryptoBalances.reduce((sum, balance) => {
      // Ensure value_usd is treated as a number, defaulting to 0 if null/undefined
      return sum + (Number(balance.value_usd) || 0);
    }, 0);
  }, [aggregatedCryptoBalances]);

  // Calculate Combined Total Value (Polymarket Traders + All Crypto + Polymarket USDC)
  const combinedTotalValue =
    polymarketTotalValue + totalCryptoValue + totalPolymarketUsdcValue;

  // Data for Overview Charts
  const overallValueData = usePieData(
    [
      {
        label: 'Polymarket',
        value: polymarketTotalValue + totalPolymarketUsdcValue,
        fill: '#1652f0'
      }, // Blue - Combined Polymarket value including USDC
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
    if (traderCount >= 10) {
      console.error('Maximum of 10 traders reached.');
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
    if (walletCount >= 10) {
      setWalletAddressError('Maximum of 10 wallets reached.');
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

        const pnlResults = await Promise.allSettled(pnlDataPromises); // Changed to allSettled
        const positionResults = await Promise.allSettled(
          positionHistoryPromises
        ); // Changed to allSettled

        // Combine PnL data from all traders
        const combinedPnlData: Record<string, number> = {};
        pnlResults.forEach((settledResult, index) => {
          // Added index
          if (settledResult.status === 'fulfilled') {
            const result = settledResult.value;
            if (result && result.data && Array.isArray(result.data)) {
              // Check result and result.data
              result.data.forEach((point: PnLDataPoint) => {
                const date = point.dt;
                if (
                  typeof point.daily_pnl_usd === 'number' &&
                  !isNaN(point.daily_pnl_usd)
                ) {
                  // Ensure PnL is a valid number
                  if (!combinedPnlData[date]) {
                    combinedPnlData[date] = 0;
                  }
                  combinedPnlData[date] += point.daily_pnl_usd;
                } else {
                  console.warn(
                    `Invalid PnL data for trader ${traderSources[index]?.id} on date ${date}:`,
                    point
                  );
                }
              });
            } else {
              console.warn(
                `No PnL data or invalid format for trader ${traderSources[index]?.id}:`,
                result
              );
            }
          } else {
            // Log rejected promises
            console.error(
              `Error fetching PnL for trader ${traderSources[index]?.id}:`,
              settledResult.reason
            );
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
        positionResults.forEach((settledResult, index) => {
          // Added index
          if (settledResult.status === 'fulfilled') {
            const result = settledResult.value;
            if (result && result.data && Array.isArray(result.data)) {
              // Check result and result.data
              const traderName = traderSources[index]?.name; // Safe access with optional chaining
              const traderId = traderSources[index]?.id; // Safe access
              result.data.forEach((item: HistoryItem) => {
                allPositionHistory.push({
                  ...item,
                  trader_name: traderName, // Add trader name
                  trader_id: traderId // Add trader ID
                });
              });
            } else {
              console.warn(
                `No position history data or invalid format for trader ${traderSources[index]?.id}:`,
                result
              );
            }
          } else {
            console.error(
              `Error fetching position history for trader ${traderSources[index]?.id}:`,
              settledResult.reason
            );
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

  // Add the new function to handle wallet address input from the search field
  const handleAddWalletFromSearch = () => {
    const address = searchTerm.trim();
    setWalletAddressError(null); // Reset error state

    // Count existing wallets
    const walletCount = selectedSources.filter(
      (s) => s.type === 'wallet'
    ).length;

    // Check if already at limit
    if (walletCount >= 10) {
      setWalletAddressError('Maximum of 10 wallets reached.');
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
      setSearchTerm('');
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
      setSearchTerm('');
    } catch (error) {
      console.error('Error adding wallet (frontend state update):', error);
      setWalletAddressError('Error adding wallet. Please try again.');
    } finally {
      setIsAddingWallet(false);
    }
  };

  // --- EXTRACTED SEARCH INPUT SECTION ---
  const searchInputSection = (
    <>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Add Polymarket Account or Crypto Wallet
      </label>
      {/* Use bg-white for input container on bg-gray-50 section background */}
      <div className="flex items-center bg-white border border-gray-300 rounded-md shadow-sm p-1 focus-within:ring-1 focus-within:ring-blue-500 focus-within:border-blue-500 transition-colors duration-200">
        <Search className="h-5 w-5 text-gray-400 mx-2 flex-shrink-0" />
        <Input
          type="text"
          placeholder="Search traders or enter wallet address (Solana or EVM)..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setWalletAddressError(null);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              // Check if input looks like a wallet address
              const input = searchTerm.trim();
              const isEVM = /^0x[a-fA-F0-9]{40}$/.test(input);
              const isSolana = /^[1-9A-HJ-NP-Za-km-z]{44}$/.test(input);

              if (isEVM || isSolana) {
                // Treat as wallet address
                handleAddWalletFromSearch();
              }
              // For trader searches, we'll show results as they type
            }
          }}
          className={cn(
            'flex-grow border-none focus:ring-0 text-gray-800 placeholder-gray-400 bg-white p-1 h-8 focus-visible:ring-0 focus-visible:ring-offset-0 text-sm', // Ensure input bg is also white
            walletAddressError && 'border-red-500'
          )}
          disabled={
            searchTerm.match(/^0x[a-fA-F0-9]{40}$/) ||
            searchTerm.match(/^[1-9A-HJ-NP-Za-km-z]{44}$/)
              ? selectedSources.filter((s) => s.type === 'wallet').length >= 10
              : selectedSources.filter((s) => s.type === 'trader').length >= 10
          }
        />
        {isLoadingSearch && (
          <Loader2 className="h-5 w-5 animate-spin text-blue-500 mr-2 flex-shrink-0" />
        )}
        {searchTerm && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSearchTerm('')}
            className="p-1 h-auto text-gray-500 hover:text-gray-700 flex-shrink-0"
          >
            <X className="h-4 w-4" />
          </Button>
        )}

        {/* Add button that detects if input is a wallet address */}
        {searchTerm.trim() && (
          <Button
            onClick={handleAddWalletFromSearch}
            disabled={
              isAddingWallet ||
              !(
                /^0x[a-fA-F0-9]{40}$/.test(searchTerm.trim()) ||
                /^[1-9A-HJ-NP-Za-km-z]{44}$/.test(searchTerm.trim())
              ) ||
              selectedSources.filter((s) => s.type === 'wallet').length >= 10
            }
            size="sm"
            className={cn(
              'mr-1 text-white px-3 py-1 h-7 text-xs flex-shrink-0', // Common styles
              /^0x[a-fA-F0-9]{40}$/.test(searchTerm.trim())
                ? 'bg-slate-600 hover:bg-slate-700' // Ethereum colors - changed to slate/grey
                : /^[1-9A-HJ-NP-Za-km-z]{44}$/.test(searchTerm.trim())
                  ? 'bg-[#9945FF] hover:bg-[#8034E8]' // Solana colors
                  : 'bg-[#1652f0] hover:bg-blue-700' // Default colors
            )}
          >
            {isAddingWallet ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                {/^0x[a-fA-F0-9]{40}$/.test(searchTerm.trim()) && (
                  <img
                    src="https://dd.dexscreener.com/ds-data/chains/ethereum.png"
                    alt="Ethereum logo"
                    className="h-3.5 w-3.5 mr-1.5 rounded-full"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                    }}
                  />
                )}
                {/^[1-9A-HJ-NP-Za-km-z]{44}$/.test(searchTerm.trim()) && (
                  <img
                    src="https://dd.dexscreener.com/ds-data/chains/solana.png"
                    alt="Solana logo"
                    className="h-3.5 w-3.5 mr-1.5 rounded-full"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                    }}
                  />
                )}
                Add{' '}
                {/^0x[a-fA-F0-9]{40}$/.test(searchTerm.trim())
                  ? 'Ethereum'
                  : /^[1-9A-HJ-NP-Za-km-z]{44}$/.test(searchTerm.trim())
                    ? 'Solana'
                    : ''}{' '}
                Wallet
              </>
            )}
          </Button>
        )}
      </div>
      {/* Display error message */}
      {walletAddressError && (
        <div className="mt-1 text-xs text-red-600 pl-1">
          {walletAddressError}
        </div>
      )}
      {/* Show the right maximum message based on input type */}
      {/^0x[a-fA-F0-9]{40}$/.test(searchTerm.trim()) ||
      /^[1-9A-HJ-NP-Za-km-z]{44}$/.test(searchTerm.trim())
        ? selectedSources.filter((s) => s.type === 'wallet').length >= 10 && (
            <div className="mt-1 text-xs text-red-600 pl-1">
              Maximum of 10 wallets reached.
            </div>
          )
        : selectedSources.filter((s) => s.type === 'trader').length >= 10 && (
            <div className="mt-1 text-xs text-red-600 pl-1">
              Maximum of 10 traders reached.
            </div>
          )}

      {/* Example Options - Combined */}
      <div className="mt-2 flex flex-wrap gap-1.5">
        <span className="text-xs text-gray-500 self-center mr-1">
          Examples:
        </span>
        {/* Trader examples */}
        {[
          {
            id: '0x1f2dd6d473f3e824cd2f8a89d9c69fb96f6ad0cf',
            name: 'Fredi9999',
            type: 'trader' as const
          },
          // {
          //   id: '0x9d84ce0306f8551e02efef1680475fc0f1dc1344',
          //   name: 'JustPunched',
          //   type: 'trader' as const
          // },
          {
            id: '0xd31a2ea0b5f9a10c2eb78dcc36df016497d5386e',
            name: 'DarthVooncer',
            type: 'trader' as const
          },
          {
            id: '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045',
            name: 'Vitalik',
            type: 'wallet' as const
          },
          {
            id: 'AVAZvHLR2PcWpDf8BXY4rVxNHYRBytycHkcB5z5QNXYm',
            name: 'Ansem',
            type: 'wallet' as const
          }
        ].map((source) => (
          <Button
            key={source.id}
            variant="outline"
            size="sm" // Changed from xs
            className={cn(
              'text-xs rounded-full h-6 px-2 py-0 border-gray-300', // Adjusted styling (height/padding)
              selectedSources.some((s) => s.id === source.id)
                ? source.type === 'trader'
                  ? 'bg-blue-100 text-blue-700 border-blue-300 font-medium'
                  : source.id === '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045' // Vitalik's Ethereum address
                    ? 'bg-slate-100 text-slate-700 border-slate-300 font-medium' // Ethereum styling
                    : source.id ===
                        'AVAZvHLR2PcWpDf8BXY4rVxNHYRBytycHkcB5z5QNXYm' // Ansem's Solana address
                      ? 'bg-purple-100 text-purple-700 border-purple-300 font-medium' // Solana styling
                      : 'bg-emerald-100 text-emerald-700 border-emerald-300 font-medium' // Default wallet styling
                : 'text-gray-600 hover:bg-gray-100'
            )}
            onClick={() => {
              if (
                source.type === 'trader'
                  ? selectedSources.filter((s) => s.type === 'trader').length <
                      10 && !selectedSources.some((s) => s.id === source.id)
                  : selectedSources.filter((s) => s.type === 'wallet').length <
                      10 && !selectedSources.some((s) => s.id === source.id)
              ) {
                setSelectedSources([
                  ...selectedSources,
                  {
                    id: source.id,
                    name: source.name,
                    type: source.type
                  }
                ]);
              }
            }}
            disabled={
              source.type === 'trader'
                ? selectedSources.filter((s) => s.type === 'trader').length >=
                    10 && !selectedSources.some((s) => s.id === source.id)
                : selectedSources.filter((s) => s.type === 'wallet').length >=
                    10 && !selectedSources.some((s) => s.id === source.id)
            }
          >
            {source.type === 'trader' ? (
              <img
                src="/polymarket-icon.png"
                alt="Polymarket logo"
                className="w-3 h-3 mr-1 rounded-full"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                }}
              />
            ) : source.id.startsWith('0x') ? (
              <img
                src="https://dd.dexscreener.com/ds-data/chains/ethereum.png"
                alt="Ethereum logo"
                className="h-3.5 w-3.5 mr-1 rounded-full"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                }}
              />
            ) : (
              <img
                src="https://dd.dexscreener.com/ds-data/chains/solana.png"
                alt="Solana logo"
                className="h-3.5 w-3.5 mr-1 rounded-full"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                }}
              />
            )}
            {source.name}
          </Button>
        ))}
      </div>

      {/* Search Results Dropdown */}
      {searchTerm.length >= 3 &&
        !(
          /^0x[a-fA-F0-9]{40}$/.test(searchTerm.trim()) ||
          /^[1-9A-HJ-NP-Za-km-z]{44}$/.test(searchTerm.trim())
        ) &&
        searchResults.length > 0 && (
          <div className="absolute z-30 mt-1 w-[400px] md:w-[800px] bg-white rounded-md shadow-lg border border-gray-200 max-h-60 overflow-y-auto">
            <ul>
              {searchResults.map((trader) => (
                <li
                  key={trader.trader_id}
                  onClick={() => handleSelectTrader(trader)}
                  className="px-3 py-1.5 hover:bg-blue-50 cursor-pointer text-sm text-gray-700 flex items-center" // Added flex for alignment
                >
                  <img
                    src="/polymarket-icon.png"
                    alt="Polymarket logo"
                    className="w-4 h-4 mr-2 rounded-full flex-shrink-0" // Slightly larger for better visibility
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                    }}
                  />
                  <span>
                    {trader.trader_name} ({trader.trader_id.substring(0, 4)}
                    ...
                    {trader.trader_id.substring(trader.trader_id.length - 4)})
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      {searchTerm.length >= 3 &&
        !(
          /^0x[a-fA-F0-9]{40}$/.test(searchTerm.trim()) ||
          /^[1-9A-HJ-NP-Za-km-z]{44}$/.test(searchTerm.trim())
        ) &&
        !isLoadingSearch &&
        searchResults.length === 0 &&
        debouncedSearchTerm.length >= 3 && (
          <div className="absolute z-30 mt-1 w-[300px] md:w-[400px] bg-white rounded-md shadow-lg border border-gray-200 p-3 text-sm text-gray-500">
            {' '}
            {/* Reduced padding */}
            No traders found matching "{debouncedSearchTerm}".
          </div>
        )}
    </>
  );

  return (
    <main className="bg-gray-50 min-h-screen">
      {/* Header Section - Simplified with Blue Background */}
      {/* (Removed: now in page.tsx) */}

      {/* Input and Selection Area - REMOVED */}
      {/* <div className="bg-white border-b border-gray-200 pt-5 pb-3"> ... </div> */}

      {/* Portfolio View Section (Summary Metrics + Tabs) */}
      <div className="flex-grow bg-gray-50 pt-6 pb-16">
        {' '}
        {/* Adjusted padding */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* --- Conditional Rendering Logic --- */}
          {selectedSources.length === 0 ? (
            // --- STATE: No Sources Selected ---
            <>
              {/* Portfolio View Header (Simplified for empty state) */}
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-semibold text-gray-800">
                  Portfolio
                </h2>
                {/* Optionally keep Load button here */}
                {authenticated && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-gray-300 hover:bg-gray-50"
                        disabled={loadingSavedViews || savedViews.length === 0}
                      >
                        {loadingSavedViews ? (
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        ) : (
                          <BookmarkIcon className="h-4 w-4 mr-2" />
                        )}
                        Load Portfolio
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      align="end"
                      className="w-56 shadow-lg rounded-lg border-gray-200"
                    >
                      {/* ... (Dropdown content remains the same) ... */}
                      {savedViews.length === 0 ? (
                        <div className="px-2 py-4 text-center text-sm text-gray-500">
                          No saved views
                        </div>
                      ) : (
                        savedViews.map((view) => (
                          <div key={view.id} className="hover:bg-gray-50">
                            {' '}
                            {/* Subtle hover */}
                            <DropdownMenuItem
                              className="group flex justify-between items-center cursor-pointer px-3 py-2 focus:bg-primary focus:text-white"
                              onClick={() => handleLoadView(view)}
                            >
                              <span className="flex-grow text-gray-700 group-focus:text-white">
                                {view.name}
                              </span>
                              <Button
                                variant="ghost"
                                size="icon" // Use 'icon' size for consistency
                                className="h-7 w-7 p-0 rounded-full hover:bg-red-100 group-focus:hover:bg-white/20" // Subtle hover
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteView(view.id);
                                }}
                                disabled={deletingViewId === view.id}
                              >
                                {deletingViewId === view.id ? (
                                  <Loader2 className="h-4 w-4 animate-spin text-gray-500 group-focus:text-white" /> // Neutral spinner
                                ) : (
                                  <TrashIcon className="h-4 w-4 text-red-500 group-focus:text-white" />
                                )}
                              </Button>
                            </DropdownMenuItem>
                            {savedViews.indexOf(view) <
                              savedViews.length - 1 && (
                              <DropdownMenuSeparator className="bg-gray-200" />
                            )}
                          </div>
                        ))
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>
              {/* Render Search Input Section Here */}
              {/* Add md:w-2/3 and mx-auto here */}
              <div className="mt-6 bg-white rounded-lg shadow border border-gray-200 p-4 md:w-2/3 mx-auto">
                {searchInputSection}
              </div>
            </>
          ) : (
            // --- STATE: Sources Selected ---
            <>
              {/* Portfolio View Header */}
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-semibold text-gray-800">
                  Portfolio
                </h2>
                {/* Move Save/Load Buttons here */}
                <div className="flex items-center space-x-2">
                  <Button
                    onClick={() =>
                      authenticated
                        ? setShowSaveDialog(true)
                        : setShowLoginDialog(true)
                    }
                    size="sm"
                    variant="default"
                    className="bg-[#1652f0] hover:bg-blue-700 text-white border-transparent shadow-sm"
                  >
                    <Save className="h-4 w-4 mr-2" />
                    Save Portfolio
                  </Button>

                  {authenticated && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-gray-300 hover:bg-gray-50"
                          disabled={
                            loadingSavedViews || savedViews.length === 0
                          }
                        >
                          {loadingSavedViews ? (
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          ) : (
                            <BookmarkIcon className="h-4 w-4 mr-2" />
                          )}
                          Load Portfolio
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        align="end"
                        className="w-56 shadow-lg rounded-lg border-gray-200"
                      >
                        {/* ... (Dropdown content remains the same) ... */}
                        {savedViews.length === 0 ? (
                          <div className="px-2 py-4 text-center text-sm text-gray-500">
                            No saved views
                          </div>
                        ) : (
                          savedViews.map((view) => (
                            <div key={view.id} className="hover:bg-gray-50">
                              {' '}
                              {/* Subtle hover */}
                              <DropdownMenuItem
                                className="group flex justify-between items-center cursor-pointer px-3 py-2 focus:bg-primary focus:text-white"
                                onClick={() => handleLoadView(view)}
                              >
                                <span className="flex-grow text-gray-700 group-focus:text-white">
                                  {view.name}
                                </span>
                                <Button
                                  variant="ghost"
                                  size="icon" // Use 'icon' size for consistency
                                  className="h-7 w-7 p-0 rounded-full hover:bg-red-100 group-focus:hover:bg-white/20" // Subtle hover
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteView(view.id);
                                  }}
                                  disabled={deletingViewId === view.id}
                                >
                                  {deletingViewId === view.id ? (
                                    <Loader2 className="h-4 w-4 animate-spin text-gray-500 group-focus:text-white" /> // Neutral spinner
                                  ) : (
                                    <TrashIcon className="h-4 w-4 text-red-500 group-focus:text-white" />
                                  )}
                                </Button>
                              </DropdownMenuItem>
                              {savedViews.indexOf(view) <
                                savedViews.length - 1 && (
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
              {/* Tracking Pills - Moved outside Summary */}
              {selectedSources.length > 0 && (
                <div className="mb-6 pt-0 pb-1 flex flex-wrap items-center gap-2">
                  {selectedSources.map((source) =>
                    source.type === 'trader' ? (
                      <div
                        key={source.id}
                        className={cn(
                          'flex items-center rounded-full px-2.5 py-0.5 text-sm font-medium border',
                          'bg-blue-50 text-blue-700 border-blue-200'
                        )}
                      >
                        <img
                          src="/polymarket-icon.png"
                          alt="Polymarket logo"
                          className="h-3.5 w-3.5 mr-1 rounded-full"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.style.display = 'none';
                          }}
                        />
                        <Link
                          href={`/traders/${source.id}`}
                          passHref
                          legacyBehavior
                        >
                          <a
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:underline"
                            title={`View ${source.name} details`}
                          >
                            {source.name}
                          </a>
                        </Link>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleRemoveSource(source.id);
                          }}
                          className={cn(
                            'ml-1 p-0.5 h-5 w-5 rounded-full',
                            'hover:bg-blue-200'
                          )}
                        >
                          <X className="h-3 w-3 text-blue-600" />
                        </Button>
                      </div>
                    ) : (
                      <div
                        key={source.id}
                        className={cn(
                          'flex items-center rounded-full px-2.5 py-0.5 text-sm font-medium border',
                          /^0x[a-fA-F0-9]{40}$/.test(source.id)
                            ? 'bg-slate-100 text-slate-700 border-slate-200' // Ethereum styling
                            : /^[1-9A-HJ-NP-Za-km-z]{44}$/.test(source.id)
                              ? 'bg-purple-100 text-purple-700 border-purple-200' // Solana styling
                              : 'bg-emerald-50 text-emerald-700 border-emerald-200' // Fallback
                        )}
                      >
                        {/^[1-9A-HJ-NP-Za-km-z]{44}$/.test(source.id) ? (
                          <img
                            src="https://dd.dexscreener.com/ds-data/chains/solana.png"
                            alt="Solana logo"
                            className="h-3.5 w-3.5 mr-1 rounded-full"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.style.display = 'none';
                            }}
                          />
                        ) : (
                          <img
                            src="https://dd.dexscreener.com/ds-data/chains/ethereum.png"
                            alt="Ethereum logo"
                            className="h-3.5 w-3.5 mr-1 rounded-full"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.style.display = 'none';
                            }}
                          />
                        )}
                        <a
                          href={
                            /^[1-9A-HJ-NP-Za-km-z]{44}$/.test(source.id)
                              ? `https://solana.fm/address/${source.id}/tokens`
                              : `https://blockscan.com/address/${source.id}`
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:underline"
                          title={`View wallet ${source.name} on explorer`}
                        >
                          {source.name}
                        </a>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleRemoveSource(source.id);
                          }}
                          className={cn(
                            'ml-1 p-0.5 h-5 w-5 rounded-full',
                            /^0x[a-fA-F0-9]{40}$/.test(source.id)
                              ? 'hover:bg-slate-200' // Ethereum hover
                              : /^[1-9A-HJ-NP-Za-km-z]{44}$/.test(source.id)
                                ? 'hover:bg-purple-200' // Solana hover
                                : 'hover:bg-emerald-200' // Fallback hover
                          )}
                        >
                          <X
                            className={cn(
                              'h-3 w-3',
                              /^0x[a-fA-F0-9]{40}$/.test(source.id)
                                ? 'text-slate-600' // Ethereum text
                                : /^[1-9A-HJ-NP-Za-km-z]{44}$/.test(source.id)
                                  ? 'text-purple-600' // Solana text
                                  : 'text-emerald-600' // Fallback text
                            )}
                          />
                        </Button>
                      </div>
                    )
                  )}

                  {/* Add button in the same row as pills */}
                  {!showAddInput && (
                    <Button
                      variant="outline"
                      onClick={() => setShowAddInput(true)}
                      className="border-dashed border-gray-400 text-gray-600 hover:text-gray-800 hover:border-gray-500 rounded-full text-sm py-0.5 px-2.5 h-6 flex items-center"
                    >
                      <Plus className="h-3 w-3 -mr-1" />
                      Add Trader or Wallet
                    </Button>
                  )}
                </div>
              )}
              {/* Show input section in separate container when expanded */}
              {selectedSources.length > 0 && showAddInput && (
                <div className="mb-6">
                  {/* Add md:w-2/3 and mx-auto here */}
                  <div className="bg-white rounded-lg shadow border border-gray-200 p-4 relative md:w-2/3 mx-auto">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowAddInput(false)}
                      className="absolute top-2 right-2 h-8 w-8 p-0 rounded-full hover:bg-gray-100"
                      aria-label="Close"
                    >
                      <X className="h-4 w-4 text-gray-500" />
                    </Button>
                    {searchInputSection}
                  </div>
                </div>
              )}
              {/* Summary Metrics Card - Restyled */}
              {(isLoadingSummary ||
                isLoadingCrypto ||
                (selectedSources.length > 0 &&
                  (summaryData || totalCryptoValue > 0))) && (
                <div className="bg-gray-50 py-0 mb-6">
                  {' '}
                  {/* Removed py-5, border-b, added mb-6 */}
                  {isLoadingSummary || isLoadingCrypto ? (
                    <div className="bg-white rounded-lg shadow border border-gray-200 p-4 animate-pulse">
                      <div className="h-8 bg-gray-200 rounded w-3/4 mb-4"></div>
                      <div className="flex space-x-4">
                        <div className="h-12 bg-gray-200 rounded flex-1"></div>
                        <div className="h-12 bg-gray-200 rounded flex-1"></div>
                        <div className="h-12 bg-gray-200 rounded flex-1"></div>
                      </div>
                    </div>
                  ) : selectedSources.length > 0 ? (
                    <div className="bg-white rounded-lg shadow-md p-4 md:p-5">
                      {' '}
                      {/* Enhanced shadow */}
                      <div className="md:flex md:items-center">
                        {/* Combined Value */}
                        {(polymarketTotalValue > 0 || totalCryptoValue > 0) && (
                          <div className="mb-4 md:mb-0 md:mr-6">
                            <div className="text-sm text-gray-500 mb-0.5">
                              Total Portfolio Value
                            </div>
                            <div className="text-2xl font-semibold text-gray-900">
                              ${Math.round(combinedTotalValue).toLocaleString()}
                            </div>
                          </div>
                        )}
                        {/* Breakdowns */}
                        <div className="grid grid-cols-2 md:flex md:items-center gap-4 md:gap-6">
                          {/* Polymarket Position Value */}
                          {(polymarketTotalValue > 0 ||
                            (summaryData && polymarketTotalValue === 0)) && ( // Show zero if summary exists
                            <div className="border-l border-gray-300 pl-4 md:pl-6">
                              {' '}
                              <div className="text-xs text-gray-500">
                                {' '}
                                Polymarket Positions{' '}
                                {/* Changed from Polymarket */}
                              </div>
                              <div className="text-lg font-medium text-gray-900">
                                {' '}
                                $
                                {Math.round(
                                  polymarketTotalValue
                                ).toLocaleString()}
                              </div>
                            </div>
                          )}
                          {/* Polymarket USDC Value */}
                          {totalPolymarketUsdcValue > 0 && (
                            <div className="pl-4 md:pl-6">
                              <div className="text-xs text-gray-500">
                                Polymarket USDC
                              </div>
                              <div className="text-lg font-medium text-gray-900">
                                $
                                {Math.round(
                                  totalPolymarketUsdcValue
                                ).toLocaleString()}
                              </div>
                            </div>
                          )}
                          {/* Crypto Holdings Value */}
                          {(totalCryptoValue > 0 ||
                            (!isLoadingCrypto &&
                              totalCryptoValue === 0 &&
                              selectedSources.some(
                                (s) => s.type === 'wallet'
                              ))) && ( // Show zero if wallets added and loaded
                            <div className="pl-4 md:pl-6">
                              {' '}
                              <div className="text-xs text-gray-500">
                                {' '}
                                Crypto Holdings
                              </div>
                              <div className="text-lg font-medium text-gray-900">
                                {' '}
                                $
                                {Math.round(
                                  totalCryptoValue || 0
                                ).toLocaleString()}
                              </div>
                            </div>
                          )}
                          {/* Polymarket PnL */}
                          {summaryData && (
                            <div className="border-l border-gray-300 pl-4 md:pl-6">
                              {' '}
                              <div className="text-xs text-gray-500">
                                {' '}
                                Polymarket PnL
                              </div>
                              <div
                                className={`text-lg font-medium ${polymarketTotalGain > 0 ? 'text-green-600' : polymarketTotalGain < 0 ? 'text-red-600' : 'text-gray-900'}`}
                              >
                                {' '}
                                {polymarketTotalGain > 0 ? '+$' : '$'}
                                {polymarketTotalGain?.toLocaleString(
                                  undefined,
                                  {
                                    minimumFractionDigits: 0,
                                    maximumFractionDigits: 0
                                  }
                                ) ?? '0'}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                      {/* Tracking Pills - REMOVED from here */}
                    </div>
                  ) : null}
                  {/* </div> */}
                </div>
              )}
              {/* Positions and Crypto Tabs Section */}
              {/* <div className="flex-grow bg-gray-50"> MOVED UP */}
              {/* <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8"> MOVED UP */}
              {/* Only show tabs if sources are selected */}
              {selectedSources.length > 0 ? (
                <Tabs
                  value={activeTab}
                  onValueChange={setActiveTab}
                  className="w-full"
                >
                  <div className="flex justify-start mb-6">
                    {' '}
                    {/* Removed px-4 sm:px-0 */}
                    <TabsList
                      className={cn(
                        'inline-flex h-10 items-center justify-center rounded-lg bg-gray-100 p-1 text-gray-500 w-auto overflow-x-auto md:overflow-x-visible' // Modernized TabsList style
                      )}
                    >
                      {/* Always show Overview if sources are selected */}
                      <TabsTrigger
                        value="overview"
                        className={cn(
                          'inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium ring-offset-white transition-all',
                          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2',
                          'disabled:pointer-events-none disabled:opacity-50',
                          'data-[state=active]:bg-white data-[state=active]:text-blue-700 data-[state=active]:font-semibold data-[state=active]:shadow-sm' // Modernized active state
                        )}
                      >
                        Overview
                      </TabsTrigger>
                      {/* Conditionally render Polymarket tab */}
                      {(positions.length > 0 ||
                        isLoadingPositions ||
                        totalPolymarketUsdcValue > 0 || // Show tab if there's USDC value
                        selectedSources.some((s) => s.type === 'trader')) && (
                        <TabsTrigger
                          value="polymarket"
                          className={cn(
                            'inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium ring-offset-white transition-all',
                            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2',
                            'disabled:pointer-events-none disabled:opacity-50',
                            'data-[state=active]:bg-white data-[state=active]:text-blue-700 data-[state=active]:font-semibold data-[state=active]:shadow-sm' // Modernized active state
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
                            'inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium ring-offset-white transition-all',
                            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2',
                            'disabled:pointer-events-none disabled:opacity-50',
                            'data-[state=active]:bg-white data-[state=active]:text-blue-700 data-[state=active]:font-semibold data-[state=active]:shadow-sm' // Modernized active state
                          )}
                        >
                          Polymarket PnL History
                        </TabsTrigger>
                      )}
                      {/* Conditionally render Crypto tab */}
                      {(aggregatedCryptoBalances.length > 0 ||
                        isLoadingCrypto) && (
                        <TabsTrigger
                          value="crypto"
                          className={cn(
                            'inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium ring-offset-white transition-all',
                            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2',
                            'disabled:pointer-events-none disabled:opacity-50',
                            'data-[state=active]:bg-white data-[state=active]:text-blue-700 data-[state=active]:font-semibold data-[state=active]:shadow-sm' // Modernized active state
                          )}
                        >
                          Crypto Holdings
                        </TabsTrigger>
                      )}
                    </TabsList>
                  </div>

                  {/* Overview Tab Content */}
                  <TabsContent value="overview" className="mt-0">
                    {isLoadingPositions || isLoadingCrypto ? (
                      <div className="flex justify-center items-center h-64">
                        <Loader2 className="h-16 w-16 animate-spin text-blue-500" />
                      </div>
                    ) : combinedTotalValue > 0 ? (
                      /* Remove container styles for charts */
                      <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                        {' '}
                        {/* Removed bg-white rounded-lg shadow-md p-4 md:p-6 */}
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
                        {' '}
                        {/* Keep shadow & border for empty state */}
                        <p className="text-gray-500">
                          No holdings data available for the selected sources.
                        </p>
                      </div>
                    )}
                  </TabsContent>

                  {/* Polymarket Positions Tab Content */}
                  {(positions.length > 0 ||
                    isLoadingPositions ||
                    totalPolymarketUsdcValue > 0 || // Keep tab content if there's USDC value
                    selectedSources.some((s) => s.type === 'trader')) && (
                    <TabsContent value="polymarket" className="mt-0">
                      <div className="px-4 sm:px-0">
                        {/* No need for the H2 title here as it's in the tab */}
                        {isLoadingPositions ? (
                          <div className="flex justify-center items-center h-64">
                            <Loader2 className="h-16 w-16 animate-spin text-blue-500" />
                          </div>
                        ) : positions.length > 0 ? (
                          /* Enhanced shadow, remove border */
                          <div className="bg-white rounded-lg shadow-md overflow-hidden">
                            {' '}
                            {/* Changed shadow, removed border */}
                            <DataTable
                              columns={DetailColumns}
                              data={positions}
                              sorting={sorting}
                              onSortingChange={setSorting}
                            />
                          </div>
                        ) : (
                          <div className="text-center py-10 px-4 bg-white rounded-lg shadow border border-gray-200">
                            {' '}
                            {/* Keep shadow & border for empty state */}
                            <p className="text-gray-500">
                              {selectedSources.some((s) => s.type === 'trader')
                                ? 'No Polymarket positions found for the selected traders.'
                                : 'Select a Polymarket trader to view positions.'}
                            </p>
                          </div>
                        )}
                        {/* Display Polymarket USDC if no positions but USDC exists */}
                        {!isLoadingPositions &&
                          positions.length === 0 &&
                          totalPolymarketUsdcValue > 0 && (
                            <div className="text-center py-10 px-4 bg-white rounded-lg shadow border border-gray-200 mt-4">
                              <p className="text-gray-500">
                                No active Polymarket positions found. The
                                "Polymarket USDC" value of $
                                {totalPolymarketUsdcValue.toLocaleString()} is
                                displayed in the summary card above.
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
                                {selectedSources.some(
                                  (s) => s.type === 'trader'
                                )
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
                <div className="mt-6">
                  {' '}
                  {/* Removed px-4 sm:px-0 */}
                  <div className="text-center py-10 px-4 bg-white rounded-lg shadow border border-gray-200">
                    <p className="text-gray-500">
                      Search for traders or add wallet addresses above to view
                      their combined positions and holdings.
                    </p>
                  </div>
                </div>
              )}
            </>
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
