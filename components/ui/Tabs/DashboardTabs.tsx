'use client';

import * as React from 'react';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import { cn } from '@/lib/utils';
import { Dashboard as MarketsDashboard } from '@/components/ui/Markets/Dashboard';
import { Dashboard as TradersDashboard } from '@/components/ui/Traders/Dashboard';
import { Dashboard as TagsDashboard } from '@/components/ui/Tags/Dashboard';
import { Dashboard as CreatorsDashboard } from '@/components/ui/Creators/Dashboard';
import { Dashboard as PricesDashboard } from '@/components/ui/Prices/Dashboard';

const Tabs = TabsPrimitive.Root;

const TabsList = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.List
    ref={ref}
    className={cn(
      'inline-flex h-12 md:h-14 items-center justify-center p-0.5 bg-white border border-gray-200 shadow-sm w-[95%] md:w-auto overflow-x-auto md:overflow-x-visible',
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
      'inline-flex items-center justify-center whitespace-nowrap px-3 md:px-8 py-2 md:py-3 text-sm md:text-lg font-medium text-gray-600 ring-offset-background transition-all',
      'hover:text-[#1652f0] hover:bg-gray-50',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1652f0] focus-visible:ring-offset-2',
      'disabled:pointer-events-none disabled:opacity-50',
      'data-[state=active]:bg-[#1652f0]/5 data-[state=active]:text-[#1652f0]',
      'flex-shrink-0',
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
      'mt-6 ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1652f0] focus-visible:ring-offset-2',
      'animate-in fade-in-50 slide-in-from-bottom-1 duration-200',
      className
    )}
    {...props}
  />
));
TabsContent.displayName = TabsPrimitive.Content.displayName;

export function DashboardTabs() {
  return (
    <Tabs defaultValue="prices" className="w-full">
      <div className="flex justify-center mt-8 mb-0">
        <TabsList className="relative bg-white border border-gray-200">
          <TabsTrigger value="prices">Prices</TabsTrigger>
          <TabsTrigger value="markets">Markets</TabsTrigger>
          <TabsTrigger value="traders">Traders</TabsTrigger>
          <TabsTrigger value="creators">Creators</TabsTrigger>
          <TabsTrigger value="tags">Tags</TabsTrigger>
        </TabsList>
      </div>
      <TabsContent value="prices" className="mt-0">
        <PricesDashboard />
      </TabsContent>
      <TabsContent value="markets" className="mt-0">
        <MarketsDashboard />
      </TabsContent>
      <TabsContent value="traders" className="mt-0">
        <TradersDashboard />
      </TabsContent>
      <TabsContent value="creators" className="mt-0">
        <CreatorsDashboard />
      </TabsContent>
      <TabsContent value="tags" className="mt-0">
        <TagsDashboard />
      </TabsContent>
    </Tabs>
  );
}
