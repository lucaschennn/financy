'use client';

import { useSession, signOut } from 'next-auth/react';
import DashboardGrid from '@/components/DashboardGrid';
import { useEditMode } from '@/lib/EditModeContext';

export default function Home() {
  const { data: session } = useSession();
  const { editMode, setEditMode } = useEditMode();

  return (
    <main className="h-screen flex flex-col overflow-hidden pt-16 lg:pt-8 px-4 sm:px-8">
        <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-200 dark:border-gray-700 shrink-0">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-[#2B85B1] to-[#771851] bg-clip-text text-transparent">
            Dashboard
          </h1>
          <div className="flex items-center gap-4">
            {session?.user?.image && (
              <img
                src={session.user.image}
                alt={session.user.name ?? 'User'}
                className="w-8 h-8 rounded-full"
              />
            )}
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: '/signin' })}
              className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              Sign out
            </button>
          </div>
        </div>

        {/* Grid fills remaining space, fixed height */}
        <div className="flex-1 min-h-0 overflow-hidden">
          <DashboardGrid editMode={editMode} setEditMode={setEditMode} />
        </div>
    </main>
  );
}
