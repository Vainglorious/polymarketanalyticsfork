'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { MenuIcon, Settings } from 'lucide-react';
import { Button } from '@/components/ui/Button/Button';
import { Search } from '@/components/ui/Search/Search';

export default function Navlinks() {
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
            <div className="hidden sm:block">
              <Search />
            </div>
            <Link
              href="/tools"
              className="text-gray-600 hidden sm:flex items-center gap-1 hover:text-[#1652f0] transition-colors"
            >
              <Settings size={18} />
              <span className="font-medium">Tools</span>
            </Link>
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
              href="/tools"
              className="block text-gray-600 ml-4 hover:text-[#1652f0] transition-colors"
            >
              <div className="flex items-center gap-1 my-2 pb-2">
                <Settings size={18} />
                <span className="font-medium">Tools</span>
              </div>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
