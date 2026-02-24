'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { MenuIcon, User, LogOut, LogIn, Wallet } from 'lucide-react';
import { Button } from '@/components/ui/Button/Button';
import { Search } from '@/components/ui/Search/Search';
import { useWallet } from '@/lib/useWallet';
import { track } from '@vercel/analytics';
import { useAccount } from 'wagmi';
import { SubscriptionBadge } from '@/components/subscription/SubscriptionBadge';

export default function Navbar() {
  const { login, logout, authenticated, user } = useWallet();
  const { address } = useAccount();

  // Format wallet address for display
  const formatAddress = (addr: string) =>
    `${addr.slice(0, 6)}...${addr.slice(-4)}`;

  // Display label: wallet address or email
  const displayLabel = address
    ? formatAddress(address)
    : user?.email
      ? user.email
      : null;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex h-16 items-center justify-between">
        <div className="flex items-center gap-8">
          <Link
            href="/"
            className="flex items-center gap-2 hover:opacity-80 transition-all group"
          >
            <div className="relative">
              <div className="absolute inset-0 transition-all" />
              <Image
                src="/polymarketanalytics.svg"
                alt="Logo"
                width={120}
                height={120}
                className="relative"
              />
            </div>
          </Link>
          <nav className="hidden md:flex items-center gap-6">
            <Link
              href="/traders"
              className="relative group text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
            >
              Traders
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary group-hover:w-full transition-all duration-300" />
            </Link>

            <Link
              href="/markets"
              className="relative group text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
            >
              Markets
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary group-hover:w-full transition-all duration-300" />
            </Link>

            {['Activity'].map((item) => (
              <Link
                key={item}
                href={`/${item.toLowerCase().replace(' ', '-')}`}
                className="relative group text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
              >
                {item}
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary group-hover:w-full transition-all duration-300" />
              </Link>
            ))}

            <Link
              href="/creators"
              className="relative group text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
            >
              <img src="/twitter.svg" alt="" className="inline-block h-3 w-3" />
              Creators
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary group-hover:w-full transition-all duration-300" />
            </Link>

            <Link
              href="/pricing"
              className="relative group text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
            >
              Pricing
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary group-hover:w-full transition-all duration-300" />
            </Link>
          </nav>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden sm:block w-52 md:w-64 lg:w-80">
            <Search />
          </div>
          {authenticated && (
            <Link
              href="/profile"
              className="hidden md:flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <User className="h-4 w-4" />
              <span>Profile</span>
              <SubscriptionBadge />
            </Link>
          )}
          {authenticated ? (
            <div className="hidden md:flex items-center gap-2">
              {displayLabel && (
                <span className="text-sm text-muted-foreground font-mono bg-gray-100 px-2 py-1 rounded-lg flex items-center gap-1 max-w-[200px] truncate">
                  <Wallet className="h-3 w-3" />
                  {displayLabel}
                </span>
              )}
              <Button
                onClick={logout}
                className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl transition-all duration-200 relative group overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-primary/80 to-primary opacity-0 group-hover:opacity-100 transition-opacity" />
                <span className="relative flex items-center gap-1">
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </span>
              </Button>
            </div>
          ) : (
            <Button
              onClick={login}
              className="hidden md:flex bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl transition-all duration-200 relative group overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-primary/80 to-primary opacity-0 group-hover:opacity-100 transition-opacity" />
              <span className="relative flex items-center gap-1">
                <LogIn className="h-4 w-4" />
                <span>Login</span>
              </span>
            </Button>
          )}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              onTouchStart={(e) => {
                e.preventDefault();
                setMobileMenuOpen(!mobileMenuOpen);
              }}
              className="p-2 cursor-pointer text-muted-foreground hover:text-primary transition-colors touch-manipulation"
              type="button"
              aria-label="Toggle mobile menu"
              aria-expanded={mobileMenuOpen}
            >
              <MenuIcon className="h-6 w-6" />
              <span className="sr-only">Open main menu</span>
            </button>
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-200">
          <div className="pt-2 pb-3 space-y-1">
            <div className="px-4 mb-4 w-full">
              <div
                className="touch-manipulation"
                onTouchStart={(e) => e.stopPropagation()}
              >
                <Search onSearch={() => setMobileMenuOpen(false)} />
              </div>
            </div>
            <Link
              href="/traders"
              className="block px-4 py-2 text-base font-medium text-muted-foreground hover:text-primary hover:bg-background/50 touch-manipulation"
              onClick={() => setMobileMenuOpen(false)}
            >
              Traders
            </Link>

            <Link
              href="/markets"
              className="block px-4 py-2 text-base font-medium text-muted-foreground hover:text-primary hover:bg-background/50 touch-manipulation"
              onClick={() => setMobileMenuOpen(false)}
            >
              Markets
            </Link>

            {['Activity', ...(authenticated ? ['Profile'] : [])].map((item) => (
              <Link
                key={item}
                href={`/${item.toLowerCase().replace(' ', '-')}`}
                className="block px-4 py-2 text-base font-medium text-muted-foreground hover:text-primary hover:bg-background/50 touch-manipulation"
                onClick={() => setMobileMenuOpen(false)}
              >
                {item}
              </Link>
            ))}

            <Link
              href="/creators"
              className="block px-4 py-2 text-base font-medium text-muted-foreground hover:text-primary hover:bg-background/50 touch-manipulation"
              onClick={() => setMobileMenuOpen(false)}
            >
              <img
                src="/twitter.svg"
                alt=""
                className="inline-block h-3 w-3 mr-2"
              />
              Creators
            </Link>

            <Link
              href="/pricing"
              className="block px-4 py-2 text-base font-medium text-muted-foreground hover:text-primary hover:bg-background/50 touch-manipulation"
              onClick={() => setMobileMenuOpen(false)}
            >
              Pricing
            </Link>
            <div className="px-4 py-2 space-y-2">
              {authenticated && displayLabel && (
                <div className="text-sm text-muted-foreground font-mono bg-gray-100 px-3 py-2 rounded-lg flex items-center justify-center gap-1 truncate">
                  <Wallet className="h-3 w-3" />
                  {displayLabel}
                </div>
              )}
              <Button
                onClick={() => {
                  track('Login', { location: 'navbar' });
                  authenticated ? logout() : login();
                  setMobileMenuOpen(false);
                }}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl transition-all duration-200 relative group overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-primary/80 to-primary opacity-0 group-hover:opacity-100 transition-opacity" />
                <span className="relative flex items-center justify-center gap-1">
                  {authenticated ? (
                    <>
                      <LogOut className="h-4 w-4" />
                      <span>Logout</span>
                    </>
                  ) : (
                    <>
                      <LogIn className="h-4 w-4" />
                      <span>Login</span>
                    </>
                  )}
                </span>
              </Button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
