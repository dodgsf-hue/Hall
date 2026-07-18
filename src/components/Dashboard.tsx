import React from 'react';
import { useApp } from '../context/AppContext';
import { formatCurrency, formatPercent } from '../lib/utils';
import { TrendingUp, TrendingDown, AlertTriangle, Play, Plus, Cpu, Settings as SettingsIcon } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { cn } from '../lib/utils';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

export default function Dashboard() {
  const { settings, bets, setView } = useApp();

  const { data: configStatus } = useQuery({
    queryKey: ['config-status'],
    queryFn: async () => {
      const res = await axios.get('/api/hall/competitions');
      return { configured: res.data.configured !== false };
    }
  });

  const bankroll = settings.bankroll;
  const settledBets = bets.filter(b => b.status !== 'pending');
  const winRate = settledBets.length > 0 
    ? settledBets.filter(b => b.status === 'won').length / settledBets.length 
    : 0;
  
  const totalProfit = settledBets.reduce((acc, b) => {
    if (b.status === 'won') return acc + (b.stake * (b.odds - 1));
    if (b.status === 'lost') return acc - b.stake;
    return acc;
  }, 0);

  const totalStaked = settledBets.reduce((acc, b) => acc + b.stake, 0);
  const roi = totalStaked > 0 ? totalProfit / totalStaked : 0;

  // Simple drawdown calculation
  let maxBalance = settings.bankroll;
  let currentBalance = settings.bankroll;
  let maxDrawdown = 0;

  // Re-calculate balance history for chart
  const history = bets.slice().reverse().reduce((acc: any[], bet) => {
    if (bet.status === 'won') currentBalance += (bet.stake * (bet.odds - 1));
    if (bet.status === 'lost') currentBalance -= bet.stake;
    
    if (currentBalance > maxBalance) maxBalance = currentBalance;
    const drawdown = ((maxBalance - currentBalance) / maxBalance) * 100;
    if (drawdown > maxDrawdown) maxDrawdown = drawdown;

    acc.push({ date: bet.date, balance: currentBalance });
    return acc;
  }, [{ date: 'Start', balance: settings.bankroll }]);

  const isDrawdownCritical = maxDrawdown > settings.drawdownThreshold;
  const accentColor = getComputedStyle(document.documentElement).getPropertyValue('--hall-accent').trim();

  return (
    <div className="p-6 space-y-6">
      {configStatus?.configured === false && (
        <div className="bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50 p-4 rounded-xl flex items-center justify-between gap-3 text-indigo-900 dark:text-indigo-200 shadow-sm animate-in fade-in slide-in-from-top-4 duration-700">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-100 dark:bg-indigo-900/50 rounded-lg">
              <Cpu className="text-indigo-600 dark:text-indigo-400" size={20} />
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-widest">TheStatsAPI Disconnected</p>
              <p className="text-[10px] opacity-70 font-medium">Verified data feeds and automated fixture scanning are currently offline.</p>
            </div>
          </div>
          <button 
            onClick={() => setView('Settings')}
            className="flex items-center gap-2 px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[10px] font-black uppercase tracking-widest transition-all shadow-lg shadow-indigo-600/20"
          >
            <SettingsIcon size={14} />
            Configure
          </button>
        </div>
      )}

      {isDrawdownCritical && (
        <div className="bg-amber-100 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-900/50 p-4 rounded-lg flex items-center gap-3 text-amber-800 dark:text-amber-200">
          <AlertTriangle className="text-amber-600 dark:text-amber-500" />
          <div>
            <p className="font-bold">Drawdown Alert</p>
            <p className="text-sm opacity-80">Current max drawdown ({maxDrawdown.toFixed(1)}%) exceeds threshold ({settings.drawdownThreshold}%).</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard 
          label="Bankroll" 
          value={formatCurrency(currentBalance)} 
          subLabel="Available Balance"
          icon={<TrendingUp className="text-emerald-600 dark:text-emerald-500" />}
        />
        <StatCard 
          label="Win Rate" 
          value={formatPercent(winRate)} 
          subLabel={`${settledBets.length} Settled Bets`}
          trend={winRate > 0.5 ? 'up' : 'down'}
        />
        <StatCard 
          label="ROI" 
          value={formatPercent(roi)} 
          subLabel="Return on Investment"
          trend={roi > 0 ? 'up' : 'down'}
        />
        <StatCard 
          label="Max Drawdown" 
          value={`${maxDrawdown.toFixed(1)}%`} 
          subLabel="Peak to Trough"
          trend={maxDrawdown < 10 ? 'up' : 'down'}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-zinc-900/50 border border-gray-200 dark:border-zinc-800 rounded-xl p-6 shadow-sm">
          <h3 className="text-gray-500 dark:text-zinc-400 text-xs font-bold uppercase tracking-widest mb-6">Performance Trajectory</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={history}>
                <defs>
                  <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={accentColor} stopOpacity={0.3}/>
                    <stop offset="95%" stopColor={accentColor} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-gray-100 dark:text-zinc-800" vertical={false} />
                <XAxis dataKey="date" stroke="currentColor" className="text-gray-400 dark:text-zinc-600" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="currentColor" className="text-gray-400 dark:text-zinc-600" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(val) => `£${val}`} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'var(--tw-bg-opacity, #fff)', 
                    borderColor: 'var(--tw-border-opacity, #e5e7eb)', 
                    borderRadius: '8px' 
                  }}
                  itemStyle={{ color: accentColor }}
                  labelStyle={{ color: '#6b7280' }}
                />
                <Area type="monotone" dataKey="balance" stroke={accentColor} fillOpacity={1} fill="url(#colorBalance)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white dark:bg-zinc-900/50 border border-gray-200 dark:border-zinc-800 rounded-xl p-6 shadow-sm">
            <h3 className="text-gray-500 dark:text-zinc-400 text-xs font-bold uppercase tracking-widest mb-4">Quick Actions</h3>
            <div className="grid grid-cols-1 gap-2">
              <button 
                onClick={() => setView('Analyzer')}
                className="flex items-center gap-3 px-4 py-3 bg-accent text-white rounded-lg transition-all font-bold shadow-lg shadow-accent/20 hover:opacity-90"
              >
                <Play size={18} className="fill-white" />
                Run Analysis
              </button>
              <button 
                onClick={() => setView('Leagues')}
                className="flex items-center gap-3 px-4 py-3 bg-gray-100 dark:bg-zinc-800 hover:bg-gray-200 dark:hover:bg-zinc-700 text-gray-900 dark:text-zinc-100 rounded-lg transition-colors font-bold border border-gray-200 dark:border-zinc-700"
              >
                <Plus size={18} />
                Add League Profile
              </button>
            </div>
          </div>

          <div className="bg-white dark:bg-zinc-900/50 border border-gray-200 dark:border-zinc-800 rounded-xl p-6 shadow-sm">
            <h3 className="text-gray-500 dark:text-zinc-400 text-xs font-bold uppercase tracking-widest mb-4">Recent Activity</h3>
            <div className="space-y-3">
              {bets.slice(0, 5).map((bet) => (
                <div key={bet.id} className="flex items-center justify-between p-2 rounded hover:bg-gray-50 dark:hover:bg-zinc-800/50 transition-colors">
                  <div className="min-w-0 flex-1 mr-4">
                    <p className="text-sm font-bold text-gray-900 dark:text-zinc-200 truncate">{bet.fixture}</p>
                    <p className="text-[10px] text-gray-500 dark:text-zinc-500 uppercase font-mono">{bet.market} @ {bet.odds}</p>
                  </div>
                  <div className={cn(
                    "text-[10px] font-black px-2 py-1 rounded tracking-tighter shrink-0",
                    bet.status === 'won' ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400" :
                    bet.status === 'lost' ? "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400" :
                    "bg-gray-100 dark:bg-zinc-800 text-gray-500 dark:text-zinc-400"
                  )}>
                    {bet.status.toUpperCase()}
                  </div>
                </div>
              ))}
              {bets.length === 0 && (
                <p className="text-xs text-gray-400 dark:text-zinc-600 italic text-center py-4">No recent bets found.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, subLabel, icon, trend }: { label: string; value: string; subLabel: string; icon?: React.ReactNode; trend?: 'up' | 'down' }) {
  return (
    <div className="bg-white dark:bg-zinc-900/50 border border-gray-200 dark:border-zinc-800 rounded-xl p-5 hover:border-accent/30 dark:hover:border-zinc-700 transition-all group shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <span className="text-gray-400 dark:text-zinc-500 text-[10px] uppercase font-bold tracking-widest">{label}</span>
        {icon || (trend && (
          trend === 'up' ? <TrendingUp size={16} className="text-emerald-600 dark:text-emerald-500" /> : <TrendingDown size={16} className="text-red-600 dark:text-red-500" />
        ))}
      </div>
      <div className="flex flex-col">
        <span className="text-2xl font-black text-gray-900 dark:text-zinc-100 mb-1 font-mono tracking-tight">{value}</span>
        <span className="text-[10px] text-gray-400 dark:text-zinc-600 font-bold uppercase tracking-tighter">{subLabel}</span>
      </div>
    </div>
  );
}
