'use client';

import Image from 'next/image';
import { useEffect, useState, useRef } from 'react';
import { type Connector, useConnect, useAccount } from 'wagmi';
import { Mail, Loader2, ArrowLeft } from 'lucide-react';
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

function EmailForm({ onSuccess }: { onSuccess: () => void }) {
  const {
    emailStep,
    setEmailStep,
    pendingEmail,
    setPendingEmail
  } = useWalletModal();

  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleSendOtp = async () => {
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to send code');
        return;
      }

      setPendingEmail(email);
      setEmailStep('otp-input');
    } catch {
      setError('Failed to send code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    const code = otp.join('');
    if (code.length !== 6) {
      setError('Please enter the full 6-digit code');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: pendingEmail, code })
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Invalid code');
        return;
      }

      onSuccess();
    } catch {
      setError('Verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);

    // Auto-advance to next input
    if (value && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
    if (e.key === 'Enter') {
      handleVerifyOtp();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    const newOtp = [...otp];
    for (let i = 0; i < pasted.length; i++) {
      newOtp[i] = pasted[i];
    }
    setOtp(newOtp);
    // Focus the last filled input or the next empty one
    const focusIdx = Math.min(pasted.length, 5);
    otpRefs.current[focusIdx]?.focus();
  };

  if (emailStep === 'otp-input') {
    return (
      <div className="flex flex-col gap-3">
        <button
          onClick={() => {
            setEmailStep('email-input');
            setOtp(['', '', '', '', '', '']);
            setError('');
          }}
          className="flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 w-fit"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Use different email
        </button>

        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Enter the 6-digit code sent to{' '}
          <span className="font-medium text-zinc-900 dark:text-zinc-100">
            {pendingEmail}
          </span>
        </p>

        <div className="flex gap-2 justify-center" onPaste={handleOtpPaste}>
          {otp.map((digit, i) => (
            <input
              key={i}
              ref={(el) => { otpRefs.current[i] = el; }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleOtpChange(i, e.target.value)}
              onKeyDown={(e) => handleOtpKeyDown(i, e)}
              className="h-12 w-10 rounded-lg border border-zinc-200 text-center text-lg font-semibold text-zinc-900 outline-none transition-colors focus:border-zinc-400 focus:ring-1 focus:ring-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:focus:border-zinc-500"
            />
          ))}
        </div>

        {error && (
          <p className="text-sm text-red-500 text-center">{error}</p>
        )}

        <button
          onClick={handleVerifyOtp}
          disabled={loading || otp.join('').length !== 6}
          className="flex items-center justify-center gap-2 rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            'Verify'
          )}
        </button>
      </div>
    );
  }

  // Email input step
  return (
    <div className="flex flex-col gap-3">
      <button
        onClick={() => setEmailStep('wallets')}
        className="flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 w-fit"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to wallets
      </button>

      <div className="flex gap-2">
        <input
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setError('');
          }}
          onKeyDown={(e) => e.key === 'Enter' && handleSendOtp()}
          className="flex-1 rounded-lg border border-zinc-200 px-3 py-2.5 text-sm text-zinc-900 outline-none transition-colors placeholder:text-zinc-400 focus:border-zinc-400 focus:ring-1 focus:ring-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:focus:border-zinc-500"
        />
        <button
          onClick={handleSendOtp}
          disabled={loading}
          className="flex items-center gap-1.5 rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            'Send Code'
          )}
        </button>
      </div>

      {error && (
        <p className="text-sm text-red-500">{error}</p>
      )}
    </div>
  );
}

export function WalletModal() {
  const { isOpen, closeModal, emailStep, setEmailStep } = useWalletModal();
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

  const showEmailForm = emailStep === 'email-input' || emailStep === 'otp-input';

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && closeModal()}>
      <DialogContent className="rounded-xl sm:max-w-[420px]">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
            {showEmailForm ? 'Continue with Email' : 'Connect a Wallet'}
          </DialogTitle>
          <DialogDescription>
            {showEmailForm
              ? 'We\'ll send you a one-time code to sign in.'
              : 'Choose how you want to connect.'}
          </DialogDescription>
        </DialogHeader>

        {showEmailForm ? (
          <EmailForm
            onSuccess={() => {
              closeModal();
              // Trigger a page reload to pick up the new session
              window.location.reload();
            }}
          />
        ) : (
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

            {/* Email option */}
            <button
              onClick={() => setEmailStep('email-input')}
              className="flex items-center gap-3 rounded-lg border border-zinc-200 px-4 py-3 text-left transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-zinc-100 dark:bg-zinc-800">
                <Mail className="h-4 w-4 text-zinc-500" />
              </div>
              <span className="flex-1 text-sm font-medium text-zinc-900 dark:text-zinc-50">
                Continue with Email
              </span>
            </button>
          </div>
        )}

        <p className="text-center text-xs text-zinc-400">
          By connecting, you agree to our Terms of Service.
        </p>
      </DialogContent>
    </Dialog>
  );
}
