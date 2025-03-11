'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { MenuIcon } from 'lucide-react';
import { Button } from '@/components/ui/Button/Button';
import { Search } from '@/components/ui/Search/Search';
import { usePrivy } from '@privy-io/react-auth';

export default function Navbar() {
  const { login, logout, authenticated } = usePrivy();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-background/80 border-b border-border/5">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-8">
          <Link
            href="/"
            className="flex items-center gap-2 hover:opacity-80 transition-all group"
          >
            <div className="relative">
              <div className="absolute inset-0 bg-primary/30 blur-lg group-hover:blur-xl transition-all" />
              <Image
                src="/polymarketanalytics.png"
                alt="Logo"
                width={40}
                height={40}
                className="relative"
              />
            </div>
            <span className="font-semibold tracking-tight">
              Polymarket Analytics
            </span>
          </Link>
          <nav className="hidden md:flex items-center gap-6">
            {[
              'Markets',
              'Traders',
              'Creators',
              'Tags',
              ...(authenticated ? ['Profile'] : [])
            ].map((item) => (
              <Link
                key={item}
                href={`/${item.toLowerCase()}`}
                className="relative group text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                {item}
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary group-hover:w-full transition-all duration-300" />
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden sm:block">
            <Search />
          </div>
          <Button
            onClick={authenticated ? logout : login}
            className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl transition-all duration-200 relative group overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-primary/80 to-primary opacity-0 group-hover:opacity-100 transition-opacity" />
            <span className="relative">
              {authenticated ? 'Logout' : 'Connect'}
            </span>
          </Button>
          <div className="flex items-center md:hidden">
            <Button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 bg-background text-muted-foreground hover:text-primary transition-colors"
            >
              <MenuIcon className="h-6 w-6" />
              <span className="sr-only">Open main menu</span>
            </Button>
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden bg-background border-t border-border/5">
          <div className="pt-2 pb-3 space-y-1">
            <div className="px-4 mb-4">
              <Search />
            </div>
            {[
              'Markets',
              'Traders',
              'Creators',
              'Tags',
              ...(authenticated ? ['Profile'] : [])
            ].map((item) => (
              <Link
                key={item}
                href={`/${item.toLowerCase()}`}
                className="block px-4 py-2 text-base font-medium text-muted-foreground hover:text-primary hover:bg-background/50"
              >
                {item}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
