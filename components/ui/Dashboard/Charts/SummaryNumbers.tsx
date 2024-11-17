import React from 'react';
import SummaryCard from '@/components/ui/Dashboard/Charts/SummaryCard';
import { CalculatorIcon, HandshakeIcon } from 'lucide-react';
import { Item } from '@/components/ui/Dashboard/Pages/Traders/TradersDashboard';

interface SummaryNumbersProps {
  filteredItems: Item[];
  totalRealizedGains: number;
  totalUnrealizedGains: number;
}

const SummaryNumbers: React.FC<SummaryNumbersProps> = ({
  filteredItems,
  totalRealizedGains,
  totalUnrealizedGains
}) => {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-6">
      <SummaryCard
        title="Total Bets"
        icon={HandshakeIcon}
        value={filteredItems.length}
        isGain={null}
      />
      <SummaryCard
        title="Net Realized P/L"
        icon={CalculatorIcon}
        value={`$${totalRealizedGains.toLocaleString(undefined, {
          minimumFractionDigits: 0,
          maximumFractionDigits: 0
        })}`}
        isGain={totalRealizedGains > 0}
      />
      <SummaryCard
        title="Net Unrealized P/L"
        icon={CalculatorIcon}
        value={`$${totalUnrealizedGains.toLocaleString(undefined, {
          minimumFractionDigits: 0,
          maximumFractionDigits: 0
        })}`}
        isGain={totalUnrealizedGains > 0}
      />
    </div>
  );
};

export default SummaryNumbers;
