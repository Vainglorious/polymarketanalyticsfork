import React, { useEffect, useState } from 'react';
import { SortingState } from '@tanstack/react-table';
import { DataTable } from '@/components/ui/Charts/DataTable';
import { Loader2 } from 'lucide-react';
import { DashboardColumns } from './DashboardColumns';
import CategoryFilter from '@/components/ui/Filters/CategoryFilter';

interface TagStats {
  tag: string;
  market_count: number;
  total_volume: number;
}

export function Dashboard() {
  const [tagStats, setTagStats] = useState<TagStats[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [sorting, setSorting] = useState<SortingState>([
    { id: 'market_count', desc: true }
  ]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  useEffect(() => {
    const fetchTagStats = async () => {
      setIsLoading(true);
      try {
        const response = await fetch('/api/tags-dashboard', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          }
        });
        if (!response.ok) {
          throw new Error('Failed to fetch tag stats');
        }
        const data = await response.json();
        setTagStats(data.data);
      } catch (error) {
        console.error('Error fetching tag stats:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTagStats();
  }, []);

  const allTags = React.useMemo(() => {
    return tagStats.map((stat) => stat.tag).sort();
  }, [tagStats]);

  const filteredTagStats = React.useMemo(() => {
    if (selectedTags.length === 0) return tagStats;
    return tagStats.filter((stat) => selectedTags.includes(stat.tag));
  }, [tagStats, selectedTags]);

  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="h-32 w-32 animate-spin text-[#1652f0]" />
        </div>
      ) : (
        <div>
          <div className="mb-6 w-48">
            <CategoryFilter
              categories={allTags}
              selectedCategories={selectedTags}
              onSelect={setSelectedTags}
            />
          </div>
          <DataTable
            columns={DashboardColumns}
            data={filteredTagStats}
            sorting={sorting}
            onSortingChange={setSorting}
          />
        </div>
      )}
    </section>
  );
}
