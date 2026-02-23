'use client';

import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';

type EmailStep = 'closed' | 'wallets' | 'email-input' | 'otp-input';

interface WalletModalContextValue {
  isOpen: boolean;
  openModal: () => void;
  closeModal: () => void;
  emailStep: EmailStep;
  setEmailStep: (step: EmailStep) => void;
  pendingEmail: string;
  setPendingEmail: (email: string) => void;
}

const WalletModalContext = createContext<WalletModalContextValue | null>(null);

export function WalletModalProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [emailStep, setEmailStep] = useState<EmailStep>('wallets');
  const [pendingEmail, setPendingEmail] = useState('');

  const openModal = useCallback(() => {
    setEmailStep('wallets');
    setPendingEmail('');
    setIsOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsOpen(false);
    setEmailStep('wallets');
    setPendingEmail('');
  }, []);

  return (
    <WalletModalContext.Provider
      value={{
        isOpen,
        openModal,
        closeModal,
        emailStep,
        setEmailStep,
        pendingEmail,
        setPendingEmail
      }}
    >
      {children}
    </WalletModalContext.Provider>
  );
}

export function useWalletModal() {
  const ctx = useContext(WalletModalContext);
  if (!ctx) {
    throw new Error('useWalletModal must be used within a WalletModalProvider');
  }
  return ctx;
}
