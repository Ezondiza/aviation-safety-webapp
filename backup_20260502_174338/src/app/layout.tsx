/**
 * =============================================================================
 * AVIATION SAFETY WEBAPP - Finalized Folder Structure v2.0
 * =============================================================================
 *
 * FILE PATH: src/app/layout.tsx
 * VERSION: A2.0
 * CREATED: 2026-05-02
 * LAST UPDATED: 2026-05-02
 *
 * OBJECTIVE: Root layout with dark theme and global metadata.
 * =============================================================================
 */

import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AviSafe | Aviation Safety Dashboard',
  description: 'Visualizing 50 years of aviation safety evolution (1975–2025)',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-zinc-950 text-white antialiased">
        {children}
      </body>
    </html>
  );
}