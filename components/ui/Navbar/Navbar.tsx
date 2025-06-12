'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { MenuIcon, User, LogOut, LogIn, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/Button/Button';
import { Search } from '@/components/ui/Search/Search';
import { usePrivy } from '@privy-io/react-auth';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';

export default function Navbar() {
  const { login, logout, authenticated } = usePrivy();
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

            <DropdownMenu>
              <DropdownMenuTrigger className="relative group text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1 outline-none">
                Markets
                <ChevronDown className="h-3 w-3" />
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary group-hover:w-full transition-all duration-300" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-128">
                <DropdownMenuItem
                  asChild
                  className="focus:bg-white focus:border focus:border-primary focus:text-primary focus:outline-none"
                >
                  <Link
                    href="/polymarket-vs-kalshi"
                    className="cursor-pointer flex items-center gap-3 py-1"
                  >
                    <span className="text-sm">Active</span>
                    <div className="flex items-center gap-2">
                      <Image
                        src="/polymarket-logo.png"
                        alt="Polymarket"
                        width={80}
                        height={20}
                        className="rounded-full"
                      />
                      <span className="text-xs">&</span>
                      <Image
                        src="/kalshi.svg"
                        alt="Kalshi"
                        width={40}
                        height={20}
                      />
                    </div>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem
                  asChild
                  className="focus:bg-white focus:border focus:border-primary focus:text-primary focus:outline-none"
                >
                  <Link
                    href="/markets"
                    className="cursor-pointer flex items-center gap-3 py-1"
                  >
                    <span className="text-sm">Active & Closed</span>
                    <Image
                      src="/polymarket-logo.png"
                      alt="Polymarket"
                      width={80}
                      height={20}
                      className="rounded-full"
                    />
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {['Activity', 'Portfolio', 'Research'].map((item) => (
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
            <Link
              href="/traders"
              className="block px-4 py-2 text-base font-medium text-muted-foreground hover:text-primary hover:bg-background/50 relative flex items-center gap-2"
              onClick={() => setMobileMenuOpen(false)}
            >
              <div className="relative inline-block">Traders</div>
            </Link>

            <div className="px-4 py-2">
              <div className="text-md font-medium text-gray-500 tracking-wide">
                Markets
              </div>
            </div>
            <Link
              href="/polymarket-vs-kalshi"
              className="block px-8 py-2 text-base font-medium text-muted-foreground hover:text-primary hover:bg-background/50 relative flex items-center gap-2"
              onClick={() => setMobileMenuOpen(false)}
            >
              <div className="relative inline-flex items-center gap-3">
                <span className="text-sm">Active</span>
                <div className="flex items-center gap-2">
                  <Image
                    src="/polymarket-logo.png"
                    alt="Polymarket"
                    width={80}
                    height={16}
                    className="rounded-full"
                  />
                  <span className="text-xs">&</span>
                  <Image
                    src="/kalshi.svg"
                    alt="Kalshi"
                    width={40}
                    height={16}
                  />
                </div>
              </div>
            </Link>

            <Link
              href="/markets"
              className="block px-8 py-2 text-base font-medium text-muted-foreground hover:text-primary hover:bg-background/50 relative flex items-center gap-2"
              onClick={() => setMobileMenuOpen(false)}
            >
              <div className="relative inline-flex items-center gap-3">
                <span className="text-sm">Active & Closed</span>
                <Image
                  src="/polymarket-logo.png"
                  alt="Polymarket"
                  width={80}
                  height={16}
                  className="rounded-full"
                />
              </div>
            </Link>

            {[
              'Activity',
              'Portfolio',
              'Research',
              ...(authenticated ? ['Profile'] : [])
            ].map((item) => (
              <Link
                key={item}
                href={`/${item.toLowerCase().replace(' ', '-')}`}
                className="block px-4 py-2 text-base font-medium text-muted-foreground hover:text-primary hover:bg-background/50 relative flex items-center gap-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                <div className="relative inline-block">{item}</div>
              </Link>
            ))}

            <Link
              href="/creators"
              className="block px-4 py-2 text-base font-medium text-muted-foreground hover:text-primary hover:bg-background/50 relative flex items-center gap-2"
              onClick={() => setMobileMenuOpen(false)}
            >
              <div className="relative inline-flex items-center gap-2">
                <img
                  src="/twitter.svg"
                  alt=""
                  className="inline-block h-3 w-3"
                />
                Creators
              </div>
            </Link>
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
