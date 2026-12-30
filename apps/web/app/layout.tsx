import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = { title: 'Mini Fiber' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900">
        <header className="flex gap-6 border-b border-slate-200 bg-white px-6 py-4">
          <Link href="/" className="font-semibold">Collections app</Link>
          {/* A separate app, so this needs a full page load. */}
          <a href="/toolshed" className="text-blue-700 underline">Rental shop</a>
        </header>
        <main className="mx-auto max-w-5xl p-6">{children}</main>
      </body>
    </html>
  );
}
