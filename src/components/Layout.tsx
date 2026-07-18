import React, { useEffect } from 'react';
import Sidebar from './Sidebar';
import { useApp } from '../context/AppContext';
import { useSandbox } from '../context/SandboxContext';
import Dashboard from './Dashboard';
import FixtureAnalyzer from './FixtureAnalyzer';
import Scanner from './Scanner';
import LeagueProfiles from './LeagueProfiles';
import BetLedger from './BetLedger';
import SettingsModal from './SettingsModal';

import SandboxBanner from './SandboxBanner';

export default function Layout() {
  const { currentView, settings } = useApp();
  const { isSandboxActive } = useSandbox();

  useEffect(() => {
    const root = document.documentElement;
    const isDark = settings.theme === 'dark' || (settings.theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    const accent = isSandboxActive ? '#ef4444' : settings.accentColor;
    root.style.setProperty('--hall-accent', accent);

    if (settings.reduceMotion) {
      root.classList.add('reduce-motion');
    } else {
      root.classList.remove('reduce-motion');
    }
  }, [settings.theme, settings.accentColor, settings.reduceMotion, isSandboxActive]);

  const renderView = () => {
    switch (currentView) {
      case 'Dashboard': return <Dashboard />;
      case 'Analyzer': return <FixtureAnalyzer />;
      case 'Scanner': return <Scanner />;
      case 'Leagues': return <LeagueProfiles />;
      case 'Ledger': return <BetLedger />;
      case 'Settings': return <SettingsModal />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen bg-white dark:bg-zinc-950 text-gray-900 dark:text-zinc-200 overflow-hidden font-sans selection:bg-accent/30 selection:text-accent transition-colors duration-300">
      <Sidebar />
      <main className="flex-1 overflow-y-auto bg-gray-50 dark:bg-zinc-950 dark:bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] dark:from-zinc-900 dark:via-zinc-950 dark:to-zinc-950 transition-colors duration-300">
        <SandboxBanner />
        <header className="h-14 border-b border-gray-200 dark:border-zinc-800 flex items-center justify-between px-6 bg-white/80 dark:bg-zinc-950/50 backdrop-blur-md sticky top-0 z-10 transition-colors duration-300">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black uppercase text-gray-400 dark:text-zinc-500 tracking-[0.2em]">Terminal</span>
            <span className="text-gray-300 dark:text-zinc-700">/</span>
            <span className="text-xs font-bold text-gray-900 dark:text-zinc-100 uppercase tracking-widest">{currentView}</span>
          </div>
          <div className="flex items-center gap-4">
             <div className="flex items-center gap-1.5 px-3 py-1 bg-gray-100 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-full transition-colors">
               <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
               <span className="text-[10px] font-bold text-gray-500 dark:text-zinc-400 uppercase tracking-tighter">Live Trading Session</span>
             </div>
          </div>
        </header>
        <div className="max-w-[1600px] mx-auto">
          {renderView()}
        </div>
      </main>
    </div>
  );
}
