'use client';

import React from 'react';
import { Button } from './Button';
import { usePolymarketData } from '@/context/DataContext';
import { toast } from './Toasts/use-toast';

export function ClearCacheButton() {
  const { clearQueryCache } = usePolymarketData();

  const handleClearCache = () => {
    clearQueryCache();
    toast({
      title: 'Cache cleared',
      description: 'Data will be refreshed on next request',
      duration: 3000
    });

    // Force page refresh to clear all UI state
    window.location.reload();
  };

  return (
    <Button variant="destructive" onClick={handleClearCache}>
      Clear Data Cache
    </Button>
  );
}
