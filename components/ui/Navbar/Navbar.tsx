'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { MenuIcon, User, LogOut, LogIn, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/Button/Button';
import { Search } from '@/components/ui/Search/Search';
import { usePrivy } from '@privy-io/react-auth';

export default function Navbar() {
  const { login, logout, authenticated } = usePrivy();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-8">
          <Link
            href="/"
            className="flex items-center gap-2 hover:opacity-80 transition-all group"
          >
            <div className="relative">
              <div className="absolute inset-0 transition-all" />
              <Image
                src="/polymarketanalytics.png"
                alt="Logo"
                width={40}
                height={40}
                className="relative"
              />
            </div>
            <span className="font-semibold tracking-tight text-[#155cdeff]">
              Polymarket Analytics
            </span>
          </Link>
          <nav className="hidden md:flex items-center gap-6">
            {[
              'Traders',
              'Markets',
              'Prices',
              'Polymarket vs Kalshi',
              'Research',
              'Portfolio'
            ].map((item) => (
              <Link
                key={item}
                href={`/${
                  item === 'Polymarket vs Kalshi'
                    ? 'polymarket-vs-kalshi'
                    : item === 'Prices'
                      ? 'terminal'
                      : item === 'Traders'
                        ? 'traders'
                        : item.toLowerCase().replace(' ', '-')
                }`}
                className="relative group text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                {item}
                {item === 'Portfolio' && (
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-xs font-medium bg-green-100 text-green-700 absolute -top-2 -right-10">
                    {/* <Sparkles className="h-3 w-3 mr-0.5 text-green-500" /> */}
                    NEW
                  </span>
                )}
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary group-hover:w-full transition-all duration-300" />
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden sm:block w-52 md:w-64 lg:w-80">
            <Search />
          </div>
          {authenticated && (
            <Link
              href="/profile"
              className="hidden md:flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <User className="h-4 w-4" />
              <span>Profile</span>
            </Link>
          )}
          <Button
            onClick={authenticated ? logout : login}
            className="hidden md:flex bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl transition-all duration-200 relative group overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-primary/80 to-primary opacity-0 group-hover:opacity-100 transition-opacity" />
            <span className="relative flex items-center gap-1">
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
          <div className="flex items-center md:hidden">
            <div
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 cursor-pointer text-muted-foreground hover:text-primary transition-colors"
            >
              <MenuIcon className="h-6 w-6" />
              <span className="sr-only">Open main menu</span>
            </div>
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-200">
          <div className="pt-2 pb-3 space-y-1">
            <div className="px-4 mb-4 w-full">
              <Search />
            </div>
            {[
              'Traders',
              'Markets',
              'Prices',
              'Polymarket vs Kalshi',
              'Research',
              'Portfolio',
              ...(authenticated ? ['Profile'] : [])
            ].map((item) => (
              <Link
                key={item}
                href={`/${
                  item === 'Polymarket vs Kalshi'
                    ? 'polymarket-vs-kalshi'
                    : item === 'Prices'
                      ? 'terminal'
                      : item === 'Traders'
                        ? 'traders'
                        : item.toLowerCase().replace(' ', '-')
                }`}
                className="block px-4 py-2 text-base font-medium text-muted-foreground hover:text-primary hover:bg-background/50 relative"
                onClick={() => setMobileMenuOpen(false)}
              >
                <div className="relative inline-block">
                  {item}
                  {item === 'Portfolio' && (
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-xs font-medium bg-green-100 text-green-700 absolute -top-2 right-[-40px]">
                      {/* <Sparkles className="h-3 w-3 mr-0.5 text-green-500" /> */}
                      NEW
                    </span>
                  )}
                </div>
              </Link>
            ))}
            <div className="px-4 py-2">
              <Button
                onClick={() => {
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
