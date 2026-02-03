'use client';

import { useCopyTrade } from '@/lib/ads/use-copy-trade';

interface CopyTradeButtonProps {
  traderId: string;
  source: string;
  variant?: 'icon' | 'full';
}

export function CopyTradeButton({
  traderId,
  source,
  variant = 'full',
}: CopyTradeButtonProps) {
  const { bot, handleCopyTradeClick } = useCopyTrade();

  if (!bot) return null;

  if (variant === 'icon') {
    return (
      <button
        onClick={() => handleCopyTradeClick(traderId, source)}
        className="p-1 hover:bg-gray-100 rounded-full transition-colors"
        // title={`Copy trade on ${bot.name}`}
        title= {`Copy Trade`}
      >
        <img
          src={bot.logoUrl}
          alt={bot.name}
          className="h-5 w-5 rounded-full object-cover"
        />
      </button>
    );
  }

  return (
    <button
      onClick={() => handleCopyTradeClick(traderId, source)}
      className="backdrop-blur-sm hover:opacity-80 transition-colors rounded-lg px-3 py-1.5 flex items-center gap-1.5 text-white text-xs font-medium border"
      style={{
        backgroundColor: `${bot.brandColor}33`,
        borderColor: `${bot.brandColor}4D`,
      }}
    >
      <img
        src={bot.logoUrl}
        alt={bot.name}
        className="h-5 w-5 rounded-full object-cover"
      />
      {/* Copy Trade on {bot.name} */}
      Copy Trade
    </button>
  );
}
