'use client';

import React, { useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { LiveRunner } from '@/components/LiveRunner';
import { DashboardView } from '@/components/DashboardView';
import { ArchitectureGuide } from '@/components/ArchitectureGuide';

export default function Home() {
  const [activeTab, setActiveTab] = useState<'runner' | 'dashboard' | 'architecture'>('runner');

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      {/* Top Navbar */}
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeTab === 'runner' && <LiveRunner />}
        {activeTab === 'dashboard' && <DashboardView />}
        {activeTab === 'architecture' && <ArchitectureGuide />}
      </main>

      {/* Bottom Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-5 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>
            Zamp AI Solutions Analyst Case Study · PS-2 Operations: Vendor Onboarding
          </p>
          <p className="font-mono text-[11px] text-slate-600">
            Next.js 14 · TypeScript · Tailwind CSS · Pure Algorithmic AP Verification
          </p>
        </div>
      </footer>
    </div>
  );
}
