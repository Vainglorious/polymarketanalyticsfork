'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { type Connector, useConnect, useAccount } from 'wagmi';
import { Mail, Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from '@/components/ui/dialog';
import { useWalletModal } from '@/context/WalletModalContext';

// Only these wallets appear in the modal. Order matters.
const ALLOWED_WALLETS: {
  match: (id: string, name: string) => boolean;
  icon: string;
}[] = [
  {
    match: (id, name) => id.includes('metamask') || name.includes('metamask'),
    icon: '/wallets/metamask.svg'
  },
  {
    match: (id, name) => id.includes('walletconnect') || name.includes('walletconnect'),
    icon: '/wallets/walletconnect.svg'
  },
  {
    match: (id, name) => id.includes('coinbase') || name.includes('coinbase'),
    icon: '/wallets/coinbase.svg'
  },
  {
    match: (id, name) => id.includes('rabby') || name.includes('rabby'),
    icon: '/wallets/rabby.svg'
  }
];

export function WalletModal() {
  const { isOpen, closeModal } = useWalletModal();
  const { connect, connectors, isPending } = useConnect();
  const { isConnected } = useAccount();
  const [connectingUid, setConnectingUid] = useState<string | null>(null);

  // Auto-close on successful connection
  useEffect(() => {
    if (isConnected && isOpen) {
      closeModal();
      setConnectingUid(null);
    }
  }, [isConnected, isOpen, closeModal]);

  // Reset connecting state when modal closes
  useEffect(() => {
    if (!isOpen) {
      setConnectingUid(null);
    }
  }, [isOpen]);

  // Only show allowed wallets, deduplicated by matched wallet entry.
  const matched = new Set<number>();
  const displayConnectors: { connector: Connector; icon: string }[] = [];
  for (const c of connectors) {
    const idx = ALLOWED_WALLETS.findIndex(
      (w) => w.match(c.id.toLowerCase(), c.name.toLowerCase())
    );
    if (idx === -1 || matched.has(idx)) continue;
    matched.add(idx);
    displayConnectors.push({ connector: c, icon: ALLOWED_WALLETS[idx].icon });
  }
  // Sort to keep the ALLOWED_WALLETS order
  displayConnectors.sort((a, b) => {
    const ai = ALLOWED_WALLETS.findIndex((w) => w.icon === a.icon);
    const bi = ALLOWED_WALLETS.findIndex((w) => w.icon === b.icon);
    return ai - bi;
  });

  const handleConnect = (connector: Connector) => {
    setConnectingUid(connector.uid);
    connect(
      { connector },
      { onError: () => setConnectingUid(null) }
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && closeModal()}>
      <DialogContent className="rounded-xl sm:max-w-[420px]">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
            Connect a Wallet
          </DialogTitle>
          <DialogDescription>
            Choose how you want to connect.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-2">
          {displayConnectors.map(({ connector, icon }) => {
            const isConnecting =
              connectingUid === connector.uid && isPending;

            return (
              <button
                key={connector.uid}
                onClick={() => handleConnect(connector)}
                disabled={isPending}
                className="flex items-center gap-3 rounded-lg border border-zinc-200 px-4 py-3 text-left transition-colors hover:bg-zinc-50 disabled:opacity-60 dark:border-zinc-800 dark:hover:bg-zinc-900"
              >
                <Image
                  src={icon}
                  alt={connector.name}
                  width={32}
                  height={32}
                  className="shrink-0"
                />
                <span className="flex-1 text-sm font-medium text-zinc-900 dark:text-zinc-50">
                  {connector.name}
                </span>
                {isConnecting ? (
                  <Loader2 className="h-4 w-4 animate-spin text-zinc-400" />
                ) : null}
              </button>
            );
          })}

          {/* Separator */}
          <div className="my-1 border-t border-zinc-200 dark:border-zinc-800" />

          {/* Email option — UI only */}
          <button
            disabled
            className="flex items-center gap-3 rounded-lg border border-zinc-200 px-4 py-3 text-left opacity-60 dark:border-zinc-800"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-zinc-100 dark:bg-zinc-800">
              <Mail className="h-4 w-4 text-zinc-500" />
            </div>
            <span className="flex-1 text-sm font-medium text-zinc-900 dark:text-zinc-50">
              Continue with Email
            </span>
            <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-500 dark:bg-zinc-800">
              Coming soon
            </span>
          </button>
        </div>

        <p className="text-center text-xs text-zinc-400">
          By connecting, you agree to our Terms of Service.
        </p>
      </DialogContent>
    </Dialog>
  );
}
