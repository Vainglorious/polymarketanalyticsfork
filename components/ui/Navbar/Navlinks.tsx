'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { SignOut } from '@/utils/auth-helpers/server';
import { handleRequest } from '@/utils/auth-helpers/client';
import Logo from '@/components/icons/Logo';
import { usePathname, useRouter } from 'next/navigation';
import { getRedirectMethod } from '@/utils/auth-helpers/settings';
import { MenuIcon } from 'lucide-react';
import { Button } from '@/components/ui/Button/Button';

interface NavlinksProps {
  user?: any;
}

export default function Navlinks({ user }: NavlinksProps) {
  const router = getRedirectMethod() === 'client' ? useRouter() : null;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="bg-white shadow">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link href="/" className="w-10 h-10 rounded-full" aria-label="Logo">
              <Logo />
            </Link>
            <span className="text-xl font-bold ml-2 text-black">
              Polymarket Analytics
            </span>
            <Link href="/" className="text-black ml-4">
              Traders
            </Link>
            <Link href="/markets" className="text-black ml-4">
              Markets
            </Link>
          </div>
          {/* <div className="hidden md:flex md:items-center md:space-x-8 text-black">
            {user ? (
              <>
                <Link href="/account" className="">
                  Account
                </Link>
                <form onSubmit={(e) => handleRequest(e, SignOut, router)}>
                  <input type="hidden" name="pathName" value={usePathname()} />
                  <button type="submit" className="">
                    Sign out
                  </button>
                </form>
              </>
            ) : (
              <Link href="/signin" className="">
                Sign In
              </Link>
            )}
          </div> */}
          {/* <div className="flex items-center md:hidden">
            <Button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 bg-white text-black hover:bg-white active:bg-white"
            >
              <MenuIcon className="h-6 w-6" />
              <span className="sr-only">Open main menu</span>
            </Button>
          </div> */}
        </div>
      </div>

      {/* Mobile menu */}
      {/* {mobileMenuOpen && (
        <div className="md:hidden">
          <div className="pt-2 pb-3 space-y-1">
            {user ? (
              <>
                <Link
                  href="/account"
                  className="block px-3 py-2 text-base font-medium text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                >
                  Account
                </Link>
                <form onSubmit={(e) => handleRequest(e, SignOut, router)}>
                  <input type="hidden" name="pathName" value={usePathname()} />
                  <button
                    type="submit"
                    className="block w-full text-left px-3 py-2 text-base font-medium text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                  >
                    Sign out
                  </button>
                </form>
              </>
            ) : (
              <Link
                href="/signin"
                className="block px-3 py-2 text-base font-medium text-gray-700 hover:bg-gray-50 hover:text-gray-900"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      )} */}
    </header>
  );
}
