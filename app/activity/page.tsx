'use client';

import React from 'react';
import { Suspense, useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import PositionsDashboard from '@/components/ui/Activity/PositionsDashboard';
import TradesDashboard from '@/components/ui/Activity/TradesDashboard';
import TransfersDashboard from '@/components/ui/Activity/TransfersDashboard';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import { cn } from '@/utils';

const Tabs = TabsPrimitive.Root;

const TabsList = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.List
    ref={ref}
    className={cn(
      'inline-flex h-9 md:h-11 items-center justify-center p-0.5 bg-white border border-gray-200 shadow-sm w-auto overflow-x-auto md:overflow-x-visible rounded-xl',
      className
    )}
    {...props}
  />
));
TabsList.displayName = TabsPrimitive.List.displayName;

const TabsTrigger = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Trigger
    ref={ref}
    className={cn(
      'inline-flex items-center justify-center whitespace-nowrap px-3 md:px-6 py-1 md:py-2 text-sm font-medium text-gray-600 transition-all duration-200',
      'hover:text-[#191919] hover:bg-gray-50',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#191919] focus-visible:ring-offset-0',
      'disabled:pointer-events-none disabled:opacity-50',
      'data-[state=active]:text-[#191919] data-[state=active]:font-semibold',
      'data-[state=active]:after:absolute data-[state=active]:after:bottom-0 data-[state=active]:after:left-0 data-[state=active]:after:right-0 data-[state=active]:after:h-[3px] data-[state=active]:after:bg-[#191919] data-[state=active]:after:rounded-b-sm',
      'data-[state=active]:bg-gradient-to-b data-[state=active]:from-[#191919]/10 data-[state=active]:to-[#191919]/5',
      'relative flex-shrink-0 rounded-t-md',
      className
    )}
    {...props}
  />
));
TabsTrigger.displayName = TabsPrimitive.Trigger.displayName;

const TabsContent = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Content
    ref={ref}
    className={cn(
      'mt-6 ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#191919] focus-visible:ring-offset-2',
      'animate-in fade-in-50 slide-in-from-bottom-1 duration-200',
      className
    )}
    {...props}
  />
));
TabsContent.displayName = TabsPrimitive.Content.displayName;

const VALID_ACTIVITY_TABS = ['positions', 'trades', 'transfers'];

export default function ActivityPage() {
  const router = useRouter();
  const pathname = usePathname();

  const getTabFromHash = () => {
    if (typeof window !== 'undefined') {
      const hash = window.location.hash.substring(1);
      if (VALID_ACTIVITY_TABS.includes(hash)) {
        return hash;
      }
    }
    return 'trades'; // Default tab changed to 'trades'
  };

  const [activeTab, setActiveTab] = useState<string>('trades');

  useEffect(() => {
    setActiveTab(getTabFromHash());
  }, []); // Run only once after mount

  const handleTabChange = (value: string) => {
    if (VALID_ACTIVITY_TABS.includes(value)) {
      setActiveTab(value);
      router.push(`${pathname}#${value}`, { scroll: false });
    }
  };

  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-gray-100">
      <div className="bg-[#191919]">
        <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <h1 className="text-3xl font-bold text-white font-display">
            Activity
          </h1>
          <p className="text-white/80 text-base mt-1">
            Browse all 100m+ trades and ~20m positions across Polymarket
          </p>
        </section>
      </div>
      <div className="bg-gray-100">
        <div className="max-w-7xl mx-auto pt-4 pb-8 px-4 sm:px-6">
          <Tabs
            value={activeTab}
            className="w-full"
            onValueChange={handleTabChange}
          >
            <div className="flex justify-start mb-6">
              <TabsList className="relative bg-white border border-gray-200">
                <TabsTrigger value="trades">Trades</TabsTrigger>
                <TabsTrigger value="positions">Positions</TabsTrigger>
                {/* <TabsTrigger value="transfers">
                  Deposits/Withdrawals{' '}
                  <span className="text-xs bg-blue-100 text-blue-600 px-1.5 py-0.5 rounded-full ml-1">
                    Beta
                  </span>
                </TabsTrigger> */}
              </TabsList>
            </div>
            <TabsContent value="trades">
              <Suspense fallback={<div>Loading Trades...</div>}>
                <TradesDashboard activeTab={activeTab} />
              </Suspense>
            </TabsContent>
            <TabsContent value="positions">
              <Suspense fallback={<div>Loading Positions...</div>}>
                <PositionsDashboard activeTab={activeTab} />
              </Suspense>
            </TabsContent>
            <TabsContent value="transfers">
              <Suspense fallback={<div>Loading Transfers...</div>}>
                <TransfersDashboard activeTab={activeTab} />
              </Suspense>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </main>
  );
}
