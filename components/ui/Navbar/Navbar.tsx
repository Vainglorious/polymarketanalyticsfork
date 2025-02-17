'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { MenuIcon } from 'lucide-react';
import { Button } from '@/components/ui/Button/Button';
import { Search } from '@/components/ui/Search/Search';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="bg-gray-200 border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link
              href="/"
              className="w-16 h-16 p-0 m-0 rounded-full"
              aria-label="Logo"
            >
              <Image
                src="/polymarketanalytics.png"
                alt="Logo"
                width={64}
                height={64}
              />
            </Link>
            <span className="text-lg font-bold ml-2 text-gray-800">
              Polymarket Analytics
            </span>
          </div>
          <div className="flex items-center gap-4">
            <nav className="hidden md:flex items-center space-x-6 mr-6">
              <Link
                href="/markets"
                className="text-gray-600 hover:text-[#1652f0] font-medium"
              >
                Markets
              </Link>
              <Link
                href="/traders"
                className="text-gray-600 hover:text-[#1652f0] font-medium"
              >
                Traders
              </Link>
              <Link
                href="/creators"
                className="text-gray-600 hover:text-[#1652f0] font-medium"
              >
                Creators
              </Link>
              <Link
                href="/tags"
                className="text-gray-600 hover:text-[#1652f0] font-medium"
              >
                Tags
              </Link>
            </nav>
            <div className="hidden sm:block">
              <Search />
            </div>
            <div className="flex items-center md:hidden">
              <Button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 bg-gray-200 text-gray-600 hover:text-[#1652f0] active:text-[#1652f0]/80 transition-colors"
              >
                <MenuIcon className="h-6 w-6" />
                <span className="sr-only">Open main menu</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-200">
          <div className="pt-2 pb-3 space-y-1">
            <div className="px-4 mb-4">
              <Search />
            </div>
            <Link
              href="/markets"
              className="block px-4 py-2 text-base font-medium text-gray-600 hover:text-[#1652f0] hover:bg-gray-50"
            >
              Markets
            </Link>
            <Link
              href="/traders"
              className="block px-4 py-2 text-base font-medium text-gray-600 hover:text-[#1652f0] hover:bg-gray-50"
            >
              Traders
            </Link>
            <Link
              href="/creators"
              className="block px-4 py-2 text-base font-medium text-gray-600 hover:text-[#1652f0] hover:bg-gray-50"
            >
              Creators
            </Link>
            <Link
              href="/tags"
              className="block px-4 py-2 text-base font-medium text-gray-600 hover:text-[#1652f0] hover:bg-gray-50"
            >
              Tags
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
