'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { usePathname } from 'next/navigation';

export const Header = () => {
    const { user, logout } = useAuth();
    const pathname = usePathname();

    const isActive = (path: string) => pathname === path;

    return (
        <header className="bg-white shadow-sm sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                <Link href="/" className="flex items-center gap-2">
                    <span className="text-2xl font-black text-blue-600 tracking-tight">HomeSpot</span>
                </Link>

                <nav className="flex items-center gap-6">
                    <Link href="/" className={`font-medium transition ${isActive('/') ? 'text-blue-600' : 'text-gray-600 hover:text-blue-600'}`}>
                        Home
                    </Link>

                    {user ? (
                        <>
                            <Link href="/favorites" className={`font-medium transition flex items-center gap-1 ${isActive('/favorites') ? 'text-red-500' : 'text-gray-600 hover:text-red-500'}`}>
                                Favorites
                            </Link>

                            {(user.role === 'admin' || user.role === 'agent') && (
                                <Link href="/admin/dashboard" className={`font-medium transition ${isActive('/admin/dashboard') ? 'text-blue-600' : 'text-gray-600 hover:text-blue-600'}`}>
                                    Dashboard
                                </Link>
                            )}

                            <button
                                onClick={logout}
                                className="font-medium text-gray-600 hover:text-gray-900 ml-2"
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <Link
                            href="/login"
                            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg font-bold transition shadow-sm"
                        >
                            Sign In
                        </Link>
                    )}
                </nav>
            </div>
        </header>
    );
};
