# Utils Directory

This directory contains all shared utilities for the Polymarket Analytics application.

## Structure

- **`cn.ts`** - Contains the `cn()` function for merging Tailwind CSS classes
- **`formatting.ts`** - Number and text formatting utilities (e.g., `formatNumber()`)
- **`helpers.ts`** - General helper functions (URL handling, date conversion, toast redirects)
- **`types.ts`** - TypeScript type definitions and interfaces
- **`index.ts`** - Main entry point that re-exports all utilities

## Usage

Import utilities from the main index file:

```typescript
import { cn, formatNumber, getURL } from '@/utils';
```

Or import specific utilities:

```typescript
import { cn } from '@/utils/cn';
import { formatNumber } from '@/utils/formatting';
import type { MarketStats } from '@/utils/types';
```

## Why This Structure?

Previously, utilities were split between `lib/utils.ts` and the `utils/` folder, causing:
- Duplicate code (e.g., `cn()` function in both locations)
- Confusion about which imports to use
- Inconsistent organization

Now all utilities are consolidated in the `utils/` folder with a clear structure and single source of truth. 