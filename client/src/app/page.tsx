'use client';

import TodoList from '@/components/TodoList';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';

export default function Home() {
    const { user, isLoading } = useAuth();

    if (isLoading) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-t-2 border-indigo-600"></div>
            </div>
        );
    }

    return (
        <main className="min-h-screen bg-gray-50 py-10 px-4">
            <div className="max-w-4xl mx-auto">
                <div className="text-center mb-10">
                    <h1 className="text-4xl font-extrabold text-indigo-600 mb-2">Todo App Fullstack</h1>
                    <p className="text-gray-600">Next.js + NestJS + MySQL</p>
                </div>

                {user ? (
                    <TodoList />
                ) : (
                    <div className="rounded-lg bg-white p-8 text-center shadow-md">
                        <h2 className="mb-4 text-2xl font-bold text-gray-800">Welcome to Todo App</h2>
                        <p className="mb-8 text-gray-600">
                            Please login or register to manage your tasks effectively.
                        </p>
                        <div className="space-x-4">
                            <Link
                                href="/login"
                                className="rounded-md bg-indigo-600 px-6 py-3 font-medium text-white hover:bg-indigo-700"
                            >
                                Login
                            </Link>
                            <Link
                                href="/register"
                                className="rounded-md bg-white border border-indigo-600 px-6 py-3 font-medium text-indigo-600 hover:bg-indigo-50"
                            >
                                Register
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </main>
    );
}
