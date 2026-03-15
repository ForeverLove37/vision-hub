'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/Navbar';
import { useAuth } from '@/hooks/useAuth';
import { Loader, Users, Clock } from 'lucide-react';

export default function AdminPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const adminEmail = process.env.NEXT_PUBLIC_ADMIN_EMAIL;

  useEffect(() => {
    if (!loading && (!user || (adminEmail && user.email !== adminEmail))) {
      router.replace('/');
    }
  }, [user, loading, router, adminEmail]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-[#131314]">
        <Loader className="w-6 h-6 animate-spin text-gray-400" />
      </div>
    );
  }

  if (!user || (adminEmail && user.email !== adminEmail)) {
    return null;
  }

  return (
    <div className="min-h-screen bg-white dark:bg-[#131314]">
      <Navbar user={user} onSignOut={() => router.push('/login')} />

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 border-r border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50 min-h-screen">
          <nav className="p-6 space-y-2">
            <button className="w-full text-left px-4 py-2.5 rounded-lg bg-gray-900 dark:bg-gray-50 text-white dark:text-gray-900 font-medium text-sm transition-colors">
              Dashboard
            </button>
            <button className="w-full text-left px-4 py-2.5 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-800 font-medium text-sm transition-colors">
              Users
            </button>
            <button className="w-full text-left px-4 py-2.5 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-800 font-medium text-sm transition-colors">
              Tasks
            </button>
            <button className="w-full text-left px-4 py-2.5 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-800 font-medium text-sm transition-colors">
              Settings
            </button>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-8">
          <div className="max-w-6xl mx-auto space-y-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-50 mb-2">
                Admin Dashboard
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Manage users, tasks, and system settings
              </p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="border border-gray-200 dark:border-gray-800 rounded-lg p-6 bg-white dark:bg-gray-900/50">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Users</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-gray-50">—</p>
                  </div>
                  <Users className="w-8 h-8 text-gray-400" />
                </div>
              </div>

              <div className="border border-gray-200 dark:border-gray-800 rounded-lg p-6 bg-white dark:bg-gray-900/50">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Tasks Processed</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-gray-50">—</p>
                  </div>
                  <Clock className="w-8 h-8 text-gray-400" />
                </div>
              </div>

              <div className="border border-gray-200 dark:border-gray-800 rounded-lg p-6 bg-white dark:bg-gray-900/50">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Success Rate</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-gray-50">—</p>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-gray-400" />
                </div>
              </div>
            </div>

            {/* Recent Tasks Table */}
            <div className="border border-gray-200 dark:border-gray-800 rounded-lg overflow-hidden bg-white dark:bg-gray-900/50">
              <div className="border-b border-gray-200 dark:border-gray-800 p-6">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-50">Recent Global Tasks</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                    <tr>
                      <th className="px-6 py-3 text-left font-medium text-gray-700 dark:text-gray-300">Task ID</th>
                      <th className="px-6 py-3 text-left font-medium text-gray-700 dark:text-gray-300">User</th>
                      <th className="px-6 py-3 text-left font-medium text-gray-700 dark:text-gray-300">Type</th>
                      <th className="px-6 py-3 text-left font-medium text-gray-700 dark:text-gray-300">Status</th>
                      <th className="px-6 py-3 text-left font-medium text-gray-700 dark:text-gray-300">Created</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                      <td className="px-6 py-4 text-gray-900 dark:text-gray-50">—</td>
                      <td className="px-6 py-4 text-gray-600 dark:text-gray-400">—</td>
                      <td className="px-6 py-4 text-gray-600 dark:text-gray-400">—</td>
                      <td className="px-6 py-4 text-gray-600 dark:text-gray-400">—</td>
                      <td className="px-6 py-4 text-gray-600 dark:text-gray-400">—</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="px-6 py-4 text-center text-sm text-gray-500 dark:text-gray-400">
                No tasks yet
              </div>
            </div>

            {/* User Management Table */}
            <div className="border border-gray-200 dark:border-gray-800 rounded-lg overflow-hidden bg-white dark:bg-gray-900/50">
              <div className="border-b border-gray-200 dark:border-gray-800 p-6">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-50">User Management</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                    <tr>
                      <th className="px-6 py-3 text-left font-medium text-gray-700 dark:text-gray-300">Email</th>
                      <th className="px-6 py-3 text-left font-medium text-gray-700 dark:text-gray-300">Tasks</th>
                      <th className="px-6 py-3 text-left font-medium text-gray-700 dark:text-gray-300">Joined</th>
                      <th className="px-6 py-3 text-left font-medium text-gray-700 dark:text-gray-300">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                      <td className="px-6 py-4 text-gray-900 dark:text-gray-50">—</td>
                      <td className="px-6 py-4 text-gray-600 dark:text-gray-400">—</td>
                      <td className="px-6 py-4 text-gray-600 dark:text-gray-400">—</td>
                      <td className="px-6 py-4 text-gray-600 dark:text-gray-400">—</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="px-6 py-4 text-center text-sm text-gray-500 dark:text-gray-400">
                No users yet
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
