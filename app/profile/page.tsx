'use client';

import { usePrivy } from '@privy-io/react-auth';
import { redirect } from 'next/navigation';
import ProfileDashboard from '@/components/ui/Profile/Dashboard';
import { Loader2 } from 'lucide-react';

export default function ProfilePage() {
  const { authenticated, ready } = usePrivy();

  if (!ready) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="h-32 w-32 animate-spin text-[#1652f0]" />
      </div>
    );
  }

  if (!authenticated) {
    redirect('/');
  }

  return (
    <main className="min-h-screen w-full overflow-x-hidden">
      <div className="w-full pt-8 pb-4 px-4 sm:px-6 lg:px-8 bg-[#1652f0]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-4">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-2 sm:mb-3 text-white">
              Profile
            </h1>
            <p className="text-lg text-white/80 mb-2">
              Manage your favorites, track insights, and customize your market
              experience
            </p>
          </div>
        </div>
      </div>
      <div className="bg-gray-100">
        <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
          <ProfileDashboard />
        </div>
      </div>
    </main>
  );
}
