'use client';

import { useWallet } from '@/lib/useWallet';
import { redirect } from 'next/navigation';
import ProfileDashboard from '@/components/ui/Profile/Dashboard';
import { ManageSubscription } from '@/components/subscription/ManageSubscription';
import { Loader2 } from 'lucide-react';

export default function ProfilePage() {
  const { authenticated, ready } = useWallet();

  if (!ready) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="h-32 w-32 animate-spin text-off-black" />
      </div>
    );
  }

  if (!authenticated) {
    redirect('/');
  }

  return (
    <main className="min-h-screen w-full overflow-x-hidden">
      <div className="bg-off-black">
        <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <h1 className="text-3xl font-bold text-white font-display">
            Profile
          </h1>
          <p className="text-white/80 text-base mt-1">
            Manage your favorites, track insights, and customize your market
            experience
          </p>
        </section>
      </div>
      <div className="bg-gray-100">
        <div className="max-w-7xl mx-auto pb-8">
          <div className="px-4 sm:px-6 lg:px-8 pt-6">
            <ManageSubscription />
          </div>
          <ProfileDashboard />
        </div>
      </div>
    </main>
  );
}
