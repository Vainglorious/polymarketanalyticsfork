'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/Button/Button';
import { Search } from '@/components/ui/Search/Search';
import { usePrivy } from '@privy-io/react-auth';


export default function Navbar() {
  const { login, logout, authenticated, user } = usePrivy();

  React.useEffect(() => {
    if (authenticated && user) {
      console.log("User object:", user);
    }
  }, [authenticated, user]);

  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-background/80 border-b border-border/5">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-all group">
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
            <span className="font-semibold tracking-tight">Polymarket Analytics</span>
          </Link>
          <nav className="hidden md:flex items-center gap-6">
            {["Markets", "Traders", "Creators", "Tags", ...(authenticated ? ["Profile"] : [])].map((item) => (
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
          <Search />
          <Button 
            onClick={authenticated ? logout : login}
            className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl transition-all duration-200 relative group overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-primary/80 to-primary opacity-0 group-hover:opacity-100 transition-opacity" />
            <span className="relative">
              {authenticated ? 'Logout' : 'Connect'}
            </span>
          </Button>
        </div>
      </div>
    </header>
  );
}
