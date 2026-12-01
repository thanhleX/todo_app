'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useRouter } from 'next/navigation';
import {
  getAdminStats,
  getUsers,
  updateUserRole,
  updateUserStatus,
} from '@/lib/api';
import { AdminStats, AdminUser, PaginationMeta } from '@/types/todo';

export default function AdminDashboard() {
  const { user, isLoading } = useAuth();
  const { addToast } = useToast();
  const router = useRouter();

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  });
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchDashboardData = useCallback(async () => {
    setLoadingUsers(true);
    setError('');
    try {
      const [usersRes, statsRes] = await Promise.all([
        getUsers({ search: debouncedSearch, page, limit: 10 }),
        getAdminStats(),
      ]);
      setUsers(usersRes.data);
      setMeta(usersRes.meta);
      setStats(statsRes);
    } catch (err: unknown) {
      setError('Failed to load admin data');
      console.error(err);
    } finally {
      setLoadingUsers(false);
    }
  }, [debouncedSearch, page]);

  useEffect(() => {
    if (!isLoading) {
      if (!user || user.role !== 'admin') {
        router.push('/');
      } else {
        void fetchDashboardData();
      }
    }
  }, [user, isLoading, router, fetchDashboardData]);

  const handleToggleStatus = async (target: AdminUser) => {
    setUpdatingId(target.id);
    try {
      const updated = await updateUserStatus(target.id, !target.isActive);
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      void getAdminStats().then(setStats);
      addToast(
        `${updated.email} is now ${updated.isActive ? 'active' : 'disabled'}`,
        'success',
      );
    } catch {
      addToast('Failed to update user status', 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleChangeRole = async (
    target: AdminUser,
    role: 'user' | 'admin',
  ) => {
    setUpdatingId(target.id);
    try {
      const updated = await updateUserRole(target.id, role);
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      addToast(`Updated role for ${updated.email} to ${role}`, 'success');
    } catch {
      addToast('Failed to update user role', 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  if (isLoading || (loadingUsers && user?.role === 'admin' && !stats)) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-t-2 border-indigo-600" />
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6 sm:p-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search users by email..."
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-indigo-500 focus:outline-none sm:w-72"
          />
        </div>

        {stats && (
          <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-xl bg-white p-4 shadow-sm">
              <p className="text-xs font-medium uppercase text-gray-500">
                Total Users
              </p>
              <p className="mt-1 text-2xl font-bold text-gray-900">
                {stats.totalUsers}
              </p>
            </div>
            <div className="rounded-xl bg-white p-4 shadow-sm">
              <p className="text-xs font-medium uppercase text-emerald-600">
                Active Users
              </p>
              <p className="mt-1 text-2xl font-bold text-emerald-700">
                {stats.activeUsers}
              </p>
            </div>
            <div className="rounded-xl bg-white p-4 shadow-sm">
              <p className="text-xs font-medium uppercase text-indigo-600">
                Total Tasks
              </p>
              <p className="mt-1 text-2xl font-bold text-indigo-700">
                {stats.totalTodos}
              </p>
            </div>
            <div className="rounded-xl bg-white p-4 shadow-sm">
              <p className="text-xs font-medium uppercase text-purple-600">
                Completed Tasks
              </p>
              <p className="mt-1 text-2xl font-bold text-purple-700">
                {stats.completedTodos}
              </p>
            </div>
          </div>
        )}

        {error && (
          <div className="mb-4 rounded-md bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="overflow-x-auto rounded-xl bg-white shadow">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Role
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Joined At
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {users.map((u) => {
                const isSelf = u.id === user.id;
                const isBusy = updatingId === u.id;
                return (
                  <tr key={u.id} className="hover:bg-gray-50">
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">
                      {u.id}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-700">
                      {u.email}
                      {isSelf && (
                        <span className="ml-2 rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-500">
                          You
                        </span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                      <select
                        value={u.role}
                        disabled={isSelf || isBusy}
                        onChange={(e) =>
                          void handleChangeRole(
                            u,
                            e.target.value as 'user' | 'admin',
                          )
                        }
                        className="rounded-md border border-gray-300 bg-white px-2 py-1 text-xs font-medium text-gray-700 disabled:bg-gray-100 disabled:opacity-60"
                      >
                        <option value="user">user</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          u.isActive
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {u.isActive ? 'Active' : 'Disabled'}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                      {new Date(u.created_at).toLocaleDateString()}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-right text-sm">
                      <button
                        type="button"
                        disabled={isSelf || isBusy}
                        onClick={() => void handleToggleStatus(u)}
                        className={`rounded-md px-3 py-1 text-xs font-medium disabled:opacity-40 ${
                          u.isActive
                            ? 'border border-rose-200 text-rose-700 hover:bg-rose-50'
                            : 'border border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                        }`}
                      >
                        {u.isActive ? 'Disable' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {meta.totalPages > 1 && (
          <div className="mt-4 flex items-center justify-between text-sm text-gray-600">
            <span>
              Page {meta.page} of {meta.totalPages} ({meta.total} users)
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 font-medium hover:bg-gray-50 disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page >= meta.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 font-medium hover:bg-gray-50 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
