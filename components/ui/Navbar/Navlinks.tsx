'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Logo from '@/components/icons/Logo';
import { MenuIcon, Users, BarChart2, Settings, Heart } from 'lucide-react';
import { Button } from '@/components/ui/Button/Button';
import { TipsDialog } from '@/components/ui/Dialog/TipsDialog';

export default function Navlinks() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [tipsDialogOpen, setTipsDialogOpen] = useState(false);

  return (
    <header className="bg-[#e5e5e5] shadow">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link
              href="/"
              className="w-16 h-16 p-0 m-0 rounded-full"
              aria-label="Logo"
            >
              <Logo />
            </Link>
            <span className="text-lg font-bold ml-2 text-[#060759]">
              Polymarket Analytics
            </span>
            <Link
              href="/traders"
              className="text-[#060759] ml-4 hidden sm:inline-block ml-8 hover:text-[#050648]"
            >
              <div className="flex items-center gap-1">
                <Users size={18} />
                Traders
              </div>
            </Link>
            <Link
              href="/markets"
              className="text-[#060759] ml-4 hidden sm:inline-block ml-8 hover:text-[#050648]"
            >
              <div className="flex items-center gap-1">
                <BarChart2 size={18} />
                Markets
              </div>
            </Link>
            <Link
              href="/tools"
              className="text-[#060759] ml-4 hidden sm:inline-block ml-8 hover:text-[#050648]"
            >
              <div className="flex items-center gap-1">
                <Settings size={18} />
                Tools
              </div>
            </Link>
          </div>
          <div className="flex items-center">
            <Button
              onClick={() => setTipsDialogOpen(true)}
              className="hidden sm:flex items-center gap-1 mr-4 bg-green-500 text-white hover:bg-green-600 active:bg-green-700 border border-green-500"
            >
              <Heart size={18} className="text-white" />
              Tips
            </Button>
            <TipsDialog
              open={tipsDialogOpen}
              onOpenChange={setTipsDialogOpen}
            />
            <div className="flex items-center md:hidden ml-4">
              <Button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 bg-[#e5e5e5] text-[#060759] hover:bg-[#d5d5d5] active:bg-[#d5d5d5]"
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
        <div className="md:hidden">
          <div className="pt-2 pb-3 space-y-1">
            <Link
              href="/traders"
              className="block text-[#060759] ml-4 hover:text-[#050648]"
            >
              <div className="flex items-center gap-1 my-2">
                <Users size={18} />
                Traders
              </div>
            </Link>
            <Link
              href="/markets"
              className="block text-[#060759] ml-4 hover:text-[#050648]"
            >
              <div className="flex items-center gap-1 my-3">
                <BarChart2 size={18} />
                Markets
              </div>
            </Link>
            <Link
              href="/tools"
              className="block text-[#060759] ml-4 hover:text-[#050648]"
            >
              <div className="flex items-center gap-1 my-2">
                <Settings size={18} />
                Tools
              </div>
            </Link>
            <br />

            <div className="flex items-center gap-1 my-2 mx-2">
              <Button
                onClick={() => {
                  setTipsDialogOpen(true);
                  setMobileMenuOpen(false);
                }}
                className="flex items-center gap-1 bg-green-500 text-white hover:bg-green-600 active:bg-green-700 border border-green-500"
              >
                <Heart size={18} className="text-white" />
                Tips
              </Button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
