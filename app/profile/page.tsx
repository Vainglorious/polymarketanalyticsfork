'use client';

import { usePrivy } from '@privy-io/react-auth';
import { redirect } from 'next/navigation';
import ProfileDashboard from '@/components/ui/Profile/Dashboard';

export default function ProfilePage() {
  const { authenticated } = usePrivy();

  if (!authenticated) {
    redirect('/');
  }

  return (
    <main className="min-h-screen w-full overflow-x-hidden">
      <div className="w-full pt-12 pb-6 px-4 sm:px-6 lg:px-8 bg-[#1652f0]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-4 sm:mb-6 text-white">
              Profile
            </h1>
            <p className="text-xl text-white/80 mb-6">
              Your favorite traders, markets, and saved views
            </p>
          </div>
        </div>
      </div>
      <div className="bg-gray-100">
        <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8">
          <ProfileDashboard />
        </div>
      </div>
    </main>
  );
} 