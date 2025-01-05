'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from '@/components/ui/Dialog/dialog';
import { Copy } from 'lucide-react';
import { Button } from '@/components/ui/Button/Button';
import { useState } from 'react';

interface TipsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TipsDialog({ open, onOpenChange }: TipsDialogProps) {
  const [copiedAddress, setCopiedAddress] = useState<string | null>(null);

  const addresses = {
    ethereum: '0xb478BD21B2510AC0e65adEDD1AbF4C63a15f601a',
    solana: 'Df5BdLhwr627Mb38u9eSpDKCTVbaNJhJJzeDhpdtifBR',
    bitcoin: 'bc1qtm0mx6c3v6v46ltz8kh5yczupcxrm07lyd3e3u'
  };

  const truncateAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const copyToClipboard = async (address: string, type: string) => {
    await navigator.clipboard.writeText(address);
    setCopiedAddress(type);
    setTimeout(() => setCopiedAddress(null), 2000);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-black text-orange-500 border-2 border-orange-500/50">
        <DialogHeader>
          <DialogTitle className="text-orange-500">Support Us</DialogTitle>
          <DialogDescription className="text-orange-300/70">
            Send any cryptocurrencies (USDC, BTC, SOL, ETH, POL, etc...) to any
            of the following addresses to support this project.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <label className="font-medium text-orange-500">
              EVM (Ethereum, Polygon, Base, etc...)
            </label>
            <div className="flex items-center gap-2">
              <code className="flex-1 rounded bg-[#111] px-2 py-1 font-mono text-sm text-orange-300/70">
                {truncateAddress(addresses.ethereum)}
              </code>
              <Button
                onClick={() => copyToClipboard(addresses.ethereum, 'eth')}
                variant="outline"
                size="icon"
                className="border-orange-900/30 hover:bg-[#111] text-orange-500"
              >
                <Copy className="h-4 w-4" />
              </Button>
            </div>
            {copiedAddress === 'eth' && (
              <p className="text-sm text-green-500">Full address copied!</p>
            )}
          </div>

          <div className="space-y-2">
            <label className="font-medium text-orange-500">Solana</label>
            <div className="flex items-center gap-2">
              <code className="flex-1 rounded bg-[#111] px-2 py-1 font-mono text-sm text-orange-300/70">
                {truncateAddress(addresses.solana)}
              </code>
              <Button
                onClick={() => copyToClipboard(addresses.solana, 'sol')}
                variant="outline"
                size="icon"
                className="border-orange-900/30 hover:bg-[#111] text-orange-500"
              >
                <Copy className="h-4 w-4" />
              </Button>
            </div>
            {copiedAddress === 'sol' && (
              <p className="text-sm text-green-500">Full address copied!</p>
            )}
          </div>

          <div className="space-y-2">
            <label className="font-medium text-orange-500">Bitcoin</label>
            <div className="flex items-center gap-2">
              <code className="flex-1 rounded bg-[#111] px-2 py-1 font-mono text-sm text-orange-300/70">
                {truncateAddress(addresses.bitcoin)}
              </code>
              <Button
                onClick={() => copyToClipboard(addresses.bitcoin, 'btc')}
                variant="outline"
                size="icon"
                className="border-orange-900/30 hover:bg-[#111] text-orange-500"
              >
                <Copy className="h-4 w-4" />
              </Button>
            </div>
            {copiedAddress === 'btc' && (
              <p className="text-sm text-green-500">Full address copied!</p>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
