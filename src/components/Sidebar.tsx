import React from 'react';
import { 
  LayoutDashboard, 
  Search, 
  Scan, 
  BookOpen, 
  History, 
  Settings,
  ChevronLeft,
  ChevronRight,
  TrendingUp
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { View } from '../types';
import { cn } from '../lib/utils';

export default function Sidebar() {
  const { currentView, setView } = useApp();
  const [isCollapsed, setIsCollapsed] = React.useState(false);

  const menuItems: { id: View; label: string; icon: any }[] = [
    { id: 'Dashboard', label: 'Terminal', icon: LayoutDashboard },
    { id: 'Analyzer', label: 'Analyze', icon: Search },
    { id: 'Scanner', label: 'Scanner', icon: Scan },
    { id: 'Leagues', label: 'Profiles', icon: History },
    { id: 'Ledger', label: 'Ledger', icon: TrendingUp },
    { id: 'Settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside className={cn(
      "h-screen bg-white dark:bg-zinc-950 border-r border-gray-200 dark:border-zinc-800 transition-all duration-300 flex flex-col",
      isCollapsed ? "w-16" : "w-64"
    )}>
      <div className="p-4 flex items-center justify-between border-b border-gray-200 dark:border-zinc-800">
        {!isCollapsed && (
          <div className="flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-accent" />
            <span className="font-bold text-xl tracking-tight text-gray-900 dark:text-zinc-100">HALL</span>
          </div>
        )}
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-1.5 hover:bg-gray-100 dark:hover:bg-zinc-900 rounded-md text-gray-400 dark:text-zinc-500 transition-colors"
        >
          {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      <nav className="flex-1 p-2 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setView(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-md transition-all duration-200",
                isActive 
                  ? "bg-gray-100 dark:bg-zinc-900 text-accent font-bold border border-accent/20 shadow-sm" 
                  : "text-gray-500 dark:text-zinc-400 hover:bg-gray-50 dark:hover:bg-zinc-900 hover:text-gray-900 dark:hover:text-zinc-200"
              )}
            >
              <Icon size={20} className={isActive ? "stroke-accent" : ""} />
              {!isCollapsed && <span>{item.label}</span>}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-200 dark:border-zinc-800">
        {!isCollapsed && (
          <div className="text-[10px] uppercase tracking-widest text-gray-400 dark:text-zinc-600 font-bold mb-1">
            System
          </div>
        )}
        <div className="flex items-center gap-2">
          {!isCollapsed && <span className="text-xs text-gray-400 dark:text-zinc-500 font-mono">v1.0.0-alpha</span>}
        </div>
      </div>
    </aside>
  );
}
