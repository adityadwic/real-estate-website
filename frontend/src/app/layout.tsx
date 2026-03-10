import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';

import { Toaster } from 'react-hot-toast';

import { Header } from '@/components/Header';
const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'HomeSpot - Real Estate Platform',
  description: 'Find your dream property with HomeSpot.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-gray-50 text-gray-900 min-h-screen flex flex-col`}>
        <Toaster position="top-center" />
        <AuthProvider>
          {/* Dynamic Header */}
          <Header />

          {/* Main Content */}
          <main className="flex-1 w-full flex flex-col">
            {children}
          </main>

          {/* Simple Footer */}
          <footer className="bg-gray-800 text-white py-8 mt-auto">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
              <p>&copy; {new Date().getFullYear()} HomeSpot MVP.</p>
            </div>
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
