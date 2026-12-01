'use client';

import Link from 'next/link';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
    const { user, logout } = useAuth();

    return (
        <nav className="bg-white shadow">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="flex h-16 justify-between">
                    <div className="flex bg-white h-16 items-center">
                        <Link href="/" className="flex flex-shrink-0 items-center font-bold text-indigo-600 mr-4">
                            Todo App
                        </Link>
                        {user && user.role === 'admin' && (
                            <Link href="/admin" className="text-sm font-medium text-gray-700 hover:text-indigo-600">
                                Admin Dashboard
                            </Link>
                        )}
                    </div>

                    <div className="flex items-center">
                        {user ? (
                            <div className="flex items-center space-x-4">
                                <span className="text-sm text-gray-700">Welcome, {user.email}</span>
                                <button
                                    onClick={() => void logout()}
                                    className="rounded-md bg-gray-100 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200"
                                >
                                    Logout
                                </button>
                            </div>
                        ) : (
                            <div className="space-x-4">
                                <Link
                                    href="/login"
                                    className="rounded-md bg-indigo-50 px-3 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-100"
                                >
                                    Login
                                </Link>
                                <Link
                                    href="/register"
                                    className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                                >
                                    Register
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
}
