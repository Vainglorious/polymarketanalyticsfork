'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { usePrivy } from '@privy-io/react-auth';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/Button/Button';
import { Loader2, CheckCircle, AlertCircle, LogIn } from 'lucide-react';
import { useAuth } from '@/lib/useAuth';

type MigrationStep =
  | 'ask'
  | 'logging-in'
  | 'migrating'
  | 'success'
  | 'error'
  | 'no-data';

export function MigrationModal() {
  const { authenticated, user, needsPrivyMigration } = useAuth();
  const { login: privyLogin, authenticated: privyAuthenticated, user: privyUser, logout: privyLogout } = usePrivy();

  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState<MigrationStep>('ask');
  const [error, setError] = useState('');
  const [migratedCount, setMigratedCount] = useState(0);
  const [shouldMigrate, setShouldMigrate] = useState(false);

  // Show the modal only when auto-migration didn't find a match
  // (needsPrivyMigration = user is logged in but no old Privy record matched their wallet/email)
  useEffect(() => {
    if (needsPrivyMigration && user?.id) {
      const dismissedKey = `migration_dismissed_${user.id}`;
      const wasDismissed = localStorage.getItem(dismissedKey);

      if (!wasDismissed) {
        const timer = setTimeout(() => {
          setIsOpen(true);
        }, 1500);
        return () => clearTimeout(timer);
      }
    }
  }, [needsPrivyMigration, user?.id]);

  // Handle migration after Privy login
  const performMigration = useCallback(async () => {
    if (!privyUser?.id || !user?.id) return;

    setStep('migrating');
    setError('');

    try {
      const response = await fetch('/api/migrate-user-data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          oldUserId: privyUser.id
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Migration failed');
      }

      // Logout from Privy after migration
      await privyLogout();

      if (data.migratedCount === 0) {
        setStep('no-data');
      } else {
        setMigratedCount(data.migratedCount);
        setStep('success');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Migration failed');
      setStep('error');
      await privyLogout();
    }
  }, [privyUser?.id, user?.id, privyLogout]);

  // Watch for Privy authentication and trigger migration automatically
  useEffect(() => {
    if (shouldMigrate && privyAuthenticated && privyUser?.id && user?.id) {
      setShouldMigrate(false);
      performMigration();
    }
  }, [shouldMigrate, privyAuthenticated, privyUser?.id, user?.id, performMigration]);

  const dismissForever = () => {
    if (user?.id) {
      localStorage.setItem(
        `migration_dismissed_${user.id}`,
        'true'
      );
    }
    setIsOpen(false);
    setStep('ask');
    setError('');
    setShouldMigrate(false);
  };

  const handleHaveData = () => {
    setStep('logging-in');
    setShouldMigrate(true);
    try {
      privyLogin();
    } catch {
      setError('Failed to open login. Please try again.');
      setStep('error');
    }
  };

  const handleClose = () => {
    if (step === 'success' || step === 'no-data') {
      dismissForever();
    } else if (step === 'logging-in') {
      setShouldMigrate(false);
      setStep('ask');
    } else {
      setIsOpen(false);
      setStep('ask');
      setError('');
    }
  };

  if (!authenticated || !user?.id) return null;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px] rounded-xl border-2 border-gray-200">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {step === 'success' && (
              <CheckCircle className="h-5 w-5 text-green-500" />
            )}
            {step === 'error' && (
              <AlertCircle className="h-5 w-5 text-red-500" />
            )}
            {step === 'ask' && 'Welcome Back!'}
            {step === 'logging-in' && 'Sign In to Your Old Account'}
            {step === 'migrating' && 'Copying Your Data...'}
            {step === 'success' && 'Migration Complete!'}
            {step === 'error' && 'Migration Failed'}
            {step === 'no-data' && 'No Data Found'}
          </DialogTitle>
        </DialogHeader>

        {/* Step 1: Ask if they have existing data */}
        {step === 'ask' && (
          <div className="space-y-4">
            <DialogDescription className="text-gray-600">
              Did you have a Polymarket Analytics account before we switched to
              wallet login? We can copy your watchlist and saved views to
              your new account.
            </DialogDescription>
            <p className="text-xs text-gray-400">
              Your old data will be preserved — we just copy it over.
            </p>
            <div className="flex flex-col gap-2">
              <Button
                onClick={handleHaveData}
                className="w-full bg-primary hover:bg-primary/90 text-white rounded-xl"
              >
                <LogIn className="mr-2 h-4 w-4" />
                Yes, sign in to migrate
              </Button>
              <Button
                onClick={dismissForever}
                variant="outline"
                className="w-full rounded-xl"
              >
                No, I'm a new user
              </Button>
            </div>
            <p className="text-xs text-gray-400 text-center">
              You won't be asked again after this
            </p>
          </div>
        )}

        {/* Step 2: Waiting for Privy login */}
        {step === 'logging-in' && (
          <div className="flex flex-col items-center justify-center py-8 space-y-4">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <p className="text-gray-600 text-center">
              Sign in with your old account to migrate your data.
            </p>
            <p className="text-sm text-gray-400 text-center">
              Use email or Google for the smoothest experience. Wallet login
              works too but may require an extra signature.
            </p>
            <Button
              onClick={() => {
                setShouldMigrate(false);
                setStep('ask');
              }}
              variant="outline"
              className="mt-4 rounded-xl"
            >
              Cancel
            </Button>
          </div>
        )}

        {/* Step 3: Migrating */}
        {step === 'migrating' && (
          <div className="flex flex-col items-center justify-center py-8 space-y-4">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <p className="text-gray-600">Copying your data...</p>
            <p className="text-sm text-gray-400">
              Your old data stays intact — we're just copying it to your account
            </p>
          </div>
        )}

        {/* Step 4: Success */}
        {step === 'success' && (
          <div className="space-y-4">
            <DialogDescription className="text-gray-600">
              Successfully copied{' '}
              <span className="font-semibold text-green-600">
                {migratedCount} item{migratedCount !== 1 ? 's' : ''}
              </span>{' '}
              to your new account!
            </DialogDescription>
            <p className="text-sm text-gray-500">
              Your favorites and saved views are now available.
              Your old account data has been preserved.
            </p>
            <Button
              onClick={dismissForever}
              className="w-full bg-primary hover:bg-primary/90 text-white rounded-xl"
            >
              Got it!
            </Button>
          </div>
        )}

        {/* Step 5: Error */}
        {step === 'error' && (
          <div className="space-y-4">
            <DialogDescription className="text-red-600">
              {error}
            </DialogDescription>
            <div className="flex gap-2">
              <Button
                onClick={() => setStep('ask')}
                variant="outline"
                className="flex-1 rounded-xl"
              >
                Try Again
              </Button>
              <Button
                onClick={dismissForever}
                className="flex-1 bg-gray-600 hover:bg-gray-700 text-white rounded-xl"
              >
                Skip
              </Button>
            </div>
          </div>
        )}

        {/* Step 6: No Data Found */}
        {step === 'no-data' && (
          <div className="space-y-4">
            <DialogDescription className="text-gray-600">
              We couldn't find any saved data in your old account. This could
              mean:
            </DialogDescription>
            <ul className="text-sm text-gray-500 list-disc list-inside space-y-1">
              <li>You might have signed in with a different account</li>
              <li>Your data may have already been migrated</li>
              <li>You might not have had any saved favorites</li>
            </ul>
            <div className="flex gap-2">
              <Button
                onClick={() => setStep('ask')}
                variant="outline"
                className="flex-1 rounded-xl"
              >
                Try Different Account
              </Button>
              <Button
                onClick={dismissForever}
                className="flex-1 bg-primary hover:bg-primary/90 text-white rounded-xl"
              >
                Continue
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
