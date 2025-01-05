'use client';

import * as React from 'react';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import { cn } from '@/lib/utils';
import { Dashboard as MarketsDashboard } from '@/components/ui/Markets/Dashboard';
import { Dashboard as TradersDashboard } from '@/components/ui/Traders/Dashboard';

const Tabs = TabsPrimitive.Root;

const TabsList = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.List
    ref={ref}
    className={cn(
      'inline-flex h-14 items-center justify-center rounded-md p-0.5 backdrop-blur-sm border border-orange-500/10 bg-black/50',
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
      'inline-flex items-center justify-center whitespace-nowrap rounded-[4px] px-8 py-3 text-lg font-medium text-white/70 ring-offset-background transition-all',
      'hover:text-orange-500/80 hover:bg-orange-500/5',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2',
      'disabled:pointer-events-none disabled:opacity-50',
      'data-[state=active]:bg-orange-500/10 data-[state=active]:text-orange-500',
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
      'mt-6 ring-offset-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2',
      'animate-in fade-in-50 slide-in-from-bottom-1 duration-200',
      className
    )}
    {...props}
  />
));
TabsContent.displayName = TabsPrimitive.Content.displayName;

export function DashboardTabs() {
  return (
    <Tabs defaultValue="markets" className="w-full">
      <div className="flex justify-center mt-8 mb-0">
        <TabsList className="relative">
          <TabsTrigger value="markets">Markets</TabsTrigger>
          <TabsTrigger value="traders">Traders</TabsTrigger>
        </TabsList>
      </div>
      <TabsContent value="markets" className="mt-0">
        <MarketsDashboard />
      </TabsContent>
      <TabsContent value="traders" className="mt-0">
        <TradersDashboard />
      </TabsContent>
    </Tabs>
  );
}
