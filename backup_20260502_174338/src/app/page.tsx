/**
 * =============================================================================
 * AVIATION SAFETY WEBAPP - Finalized Folder Structure v2.0
 * =============================================================================
 *
 * FILE PATH: src/app/page.tsx
 * VERSION: A2.0
 * CREATED: 2026-05-02
 * LAST UPDATED: 2026-05-02
 *
 * OBJECTIVE: Professional aviation-themed landing page.
 * =============================================================================
 */

import Link from 'next/link';
import { Plane, Shield, TrendingUp, Award, Users } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-zinc-900/95 backdrop-blur-md z-50 border-b border-zinc-800">
        <div className="max-w-7xl mx-auto px-8 py-5 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="bg-sky-500 text-white p-3 rounded-xl">
              <Plane className="w-7 h-7" />
            </div>
            <div>
              <div className="text-3xl font-bold tracking-tighter">AviSafe</div>
              <div className="text-xs text-zinc-500 -mt-1">Aviation Safety Intelligence</div>
            </div>
          </div>

          <div className="flex items-center gap-10 text-lg font-medium">
            <Link href="#about" className="hover:text-sky-400 transition">About</Link>
            <Link href="#impact" className="hover:text-sky-400 transition">Impact</Link>
            <Link href="/dashboard" className="hover:text-sky-400 transition">Dashboard</Link>
          </div>

          <Link 
            href="/dashboard"
            className="bg-white hover:bg-sky-400 hover:text-white text-black px-8 py-3 rounded-full font-semibold transition flex items-center gap-2"
          >
            Launch Dashboard
            <TrendingUp className="w-5 h-5" />
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-24 px-8 text-center">
        <div className="max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-zinc-900 px-5 py-2 rounded-full mb-8 border border-zinc-700">
            <Shield className="w-5 h-5 text-emerald-400" />
            <span className="uppercase tracking-widest text-sm font-medium text-emerald-400">1975 — 2025</span>
          </div>

          <h1 className="text-7xl md:text-8xl font-bold tracking-tighter leading-none mb-8">
            How Aviation<br />
            Became <span className="text-sky-400">Safer</span>
          </h1>

          <p className="text-2xl text-zinc-400 max-w-3xl mx-auto mb-12">
            From tragedy to transformation — a visual journey through major accidents, 
            life-saving safety reforms, and unprecedented global passenger growth.
          </p>

          <Link 
            href="/dashboard"
            className="inline-flex items-center gap-4 bg-white text-black px-10 py-5 rounded-2xl text-2xl font-semibold hover:bg-sky-400 hover:text-white transition group"
          >
            Explore the Dashboard
            <span className="group-hover:translate-x-1 transition">→</span>
          </Link>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="bg-zinc-900 py-16">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-12 px-8 text-center">
          <div>
            <div className="text-6xl font-bold text-red-400">583</div>
            <div className="text-zinc-400 mt-2">Highest Fatalities (Tenerife 1977)</div>
          </div>
          <div>
            <div className="text-6xl font-bold text-sky-400">10×</div>
            <div className="text-zinc-400 mt-2">Passenger Growth</div>
          </div>
          <div>
            <div className="text-6xl font-bold text-emerald-400">0</div>
            <div className="text-zinc-400 mt-2">Target Fatalities (ICAO Goal)</div>
          </div>
          <div>
            <div className="text-6xl font-bold text-amber-400">14+</div>
            <div className="text-zinc-400 mt-2">Major Global Reforms</div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-black py-16 border-t border-zinc-800">
        <div className="max-w-7xl mx-auto px-8 text-center">
          <p className="text-zinc-400">
            A project of <a href="https://gsacharya.com" target="_blank" className="text-sky-400 hover:underline">Ghanshyam Acharya</a>
          </p>
          <p className="text-sm text-zinc-500 mt-3">
            Visualizing aviation safety evolution • 1975–2025
          </p>
        </div>
      </footer>
    </div>
  );
}