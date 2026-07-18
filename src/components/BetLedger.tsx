import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Bet, Tier } from '../types';
import { formatCurrency, formatPercent } from '../lib/utils';
import { History, TrendingUp, TrendingDown, Trash2, CheckCircle2, XCircle, MinusCircle, Filter, Search, XCircle as XCircleIcon, MessageSquare } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export default function BetLedger() {
  const { bets, updateBet, saveData } = useApp();
  const [filterTier, setFilterTier] = useState<Tier | 'All'>('All');
  const [filterStatus, setFilterStatus] = useState<Bet['status'] | 'All'>('All');
  const [searchTerm, setSearchTerm] = useState('');

  const handleStatusUpdate = (bet: Bet, status: Bet['status']) => {
    updateBet({ ...bet, status });
    saveData();
  };

  const handleCLVUpdate = (bet: Bet, closingOdds: number) => {
    const clv = ((bet.odds / closingOdds) - 1) * 100;
    updateBet({ ...bet, closingOdds, clv });
    saveData();
  };

  const handleNotesUpdate = (bet: Bet, userNotes: string) => {
    updateBet({ ...bet, userNotes });
    saveData();
  };

  const filteredBets = bets.filter(b => {
    const matchesTier = filterTier === 'All' || b.tier === filterTier;
    const matchesStatus = filterStatus === 'All' || b.status === filterStatus;
    const matchesSearch = b.fixture.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesTier && matchesStatus && matchesSearch;
  });

  const clearFilters = () => {
    setFilterTier('All');
    setFilterStatus('All');
    setSearchTerm('');
  };

  const isFilterActive = filterTier !== 'All' || filterStatus !== 'All' || searchTerm !== '';

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900 dark:text-zinc-100 flex items-center gap-2">
          <TrendingUp className="text-accent" />
          Bet Ledger
        </h2>
        <div className="text-[10px] font-bold text-gray-400 dark:text-zinc-500 uppercase tracking-widest">
          {bets.length} Executed Positions
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4 items-end bg-gray-50 dark:bg-zinc-900/30 p-4 rounded-xl border border-gray-200 dark:border-zinc-800/50">
        <div className="flex-1 space-y-1.5 w-full">
          <label className="text-[10px] uppercase font-bold text-gray-400 dark:text-zinc-500 tracking-wider flex items-center gap-1.5">
            <Search size={12} />
            Fixture Search
          </label>
          <input 
            type="text" 
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Search fixtures..."
            className="w-full bg-white dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded px-3 py-2 text-sm text-gray-900 dark:text-zinc-200 outline-none focus:border-accent transition-colors"
          />
        </div>
        <div className="space-y-1.5 w-full md:w-40">
          <label className="text-[10px] uppercase font-bold text-gray-400 dark:text-zinc-500 tracking-wider flex items-center gap-1.5">
            <Filter size={12} />
            Tier
          </label>
          <select 
            value={filterTier}
            onChange={e => setFilterTier(e.target.value as Tier | 'All')}
            className="w-full bg-white dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded px-3 py-2 text-sm text-gray-900 dark:text-zinc-200 outline-none focus:border-accent transition-colors"
          >
            <option value="All">All Tiers</option>
            <option value="Elite">Elite</option>
            <option value="Authorized">Authorized</option>
            <option value="Allowed">Allowed</option>
          </select>
        </div>
        <div className="space-y-1.5 w-full md:w-40">
          <label className="text-[10px] uppercase font-bold text-gray-400 dark:text-zinc-500 tracking-wider flex items-center gap-1.5">
            <Filter size={12} />
            Status
          </label>
          <select 
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value as Bet['status'] | 'All')}
            className="w-full bg-white dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded px-3 py-2 text-sm text-gray-900 dark:text-zinc-200 outline-none focus:border-accent transition-colors"
          >
            <option value="All">All Status</option>
            <option value="pending">Pending</option>
            <option value="won">Won</option>
            <option value="lost">Lost</option>
            <option value="void">Void</option>
          </select>
        </div>
        {isFilterActive && (
          <button 
            onClick={clearFilters}
            className="flex items-center gap-1.5 px-3 py-2 text-[10px] font-bold text-gray-400 dark:text-zinc-400 hover:text-accent transition-colors uppercase tracking-widest border border-dashed border-gray-300 dark:border-zinc-800 rounded mb-0.5"
          >
            <XCircleIcon size={14} />
            Clear
          </button>
        )}
      </div>

      <div className="bg-white dark:bg-zinc-900/50 border border-gray-200 dark:border-zinc-800 rounded-xl overflow-hidden shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-gray-50 dark:bg-zinc-950 border-b border-gray-200 dark:border-zinc-800">
            <tr>
              <th className="px-6 py-4 text-[10px] uppercase font-bold text-gray-400 dark:text-zinc-500 tracking-widest">Fixture / League</th>
              <th className="px-6 py-4 text-[10px] uppercase font-bold text-gray-400 dark:text-zinc-500 tracking-widest text-center">Market / Edge</th>
              <th className="px-6 py-4 text-[10px] uppercase font-bold text-gray-400 dark:text-zinc-500 tracking-widest text-center">Model vs Market</th>
              <th className="px-6 py-4 text-[10px] uppercase font-bold text-gray-400 dark:text-zinc-500 tracking-widest">Stake / Odds</th>
              <th className="px-6 py-4 text-[10px] uppercase font-bold text-gray-400 dark:text-zinc-500 tracking-widest">CLV</th>
              <th className="px-6 py-4 text-[10px] uppercase font-bold text-gray-400 dark:text-zinc-500 tracking-widest text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-zinc-800/50">
            <AnimatePresence mode="popLayout">
              {filteredBets.map(bet => (
                <motion.tr 
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  key={bet.id} 
                  className="hover:bg-gray-50 dark:hover:bg-zinc-800/30 transition-colors"
                >
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-gray-900 dark:text-zinc-200">{bet.fixture}</span>
                      <span className="text-[10px] text-gray-400 dark:text-zinc-500 uppercase font-black tracking-tight">{bet.league}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center">
                     <div className="inline-flex flex-col items-center">
                       <span className="text-[10px] font-black text-gray-900 dark:text-zinc-100 uppercase tracking-tighter">{bet.market}</span>
                       <span className={cn(
                         "text-[10px] font-mono font-black px-1.5 py-0.5 rounded mt-1",
                         (bet.edge || 0) > 0 ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400" : "bg-gray-100 dark:bg-zinc-800 text-gray-400"
                       )}>
                         {((bet.edge || 0) * 100).toFixed(1)}% EDGE
                       </span>
                     </div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <div className="inline-flex flex-col items-center">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-mono font-bold text-gray-900 dark:text-zinc-100">{((bet.modelProb || 0) * 100).toFixed(1)}%</span>
                        <span className="text-[8px] text-gray-400">vs</span>
                        <span className="text-[10px] font-mono font-bold text-gray-400">{((bet.impliedProb || 0) * 100).toFixed(1)}%</span>
                      </div>
                      <span className="text-[8px] text-gray-400 dark:text-zinc-600 uppercase font-black">Model vs Implied</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-gray-900 dark:text-zinc-200 font-mono">{formatCurrency(bet.stake)}</span>
                      <span className="text-[10px] text-gray-400 dark:text-zinc-500 font-mono">@ {bet.odds.toFixed(2)}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <input 
                          type="number" 
                          step="0.01" 
                          placeholder="Close"
                          defaultValue={bet.closingOdds}
                          onBlur={(e) => {
                            const val = parseFloat(e.target.value);
                            if (!isNaN(val)) handleCLVUpdate(bet, val);
                          }}
                          className="w-16 bg-white dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded px-2 py-1 text-[10px] text-gray-600 dark:text-zinc-400 outline-none focus:border-accent transition-colors"
                      />
                      {bet.clv !== undefined && (
                        <div className={cn(
                          "flex items-center gap-1 text-[10px] font-black uppercase",
                          bet.clv > 0 ? "text-emerald-600 dark:text-emerald-400" : bet.clv < 0 ? "text-red-600 dark:text-red-400" : "text-gray-400 dark:text-zinc-500"
                        )}>
                          {bet.clv > 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                          {bet.clv.toFixed(1)}%
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <StatusButton 
                        active={bet.status === 'won'} 
                        onClick={() => handleStatusUpdate(bet, 'won')}
                        icon={<CheckCircle2 size={16} />}
                        color="emerald"
                      />
                      <StatusButton 
                        active={bet.status === 'lost'} 
                        onClick={() => handleStatusUpdate(bet, 'lost')}
                        icon={<XCircle size={16} />}
                        color="red"
                      />
                      <StatusButton 
                        active={bet.status === 'void'} 
                        onClick={() => handleStatusUpdate(bet, 'void')}
                        icon={<MinusCircle size={16} />}
                        color="zinc"
                      />
                    </div>
                  </td>
                </motion.tr>
              ))}
            </AnimatePresence>
          </tbody>
        </table>
        {filteredBets.length === 0 && (
          <div className="py-20 text-center text-gray-400 dark:text-zinc-600 italic">No bets recorded in ledger matching filters.</div>
        )}
      </div>
    </div>
  );
}

function StatusButton({ active, onClick, icon, color }: { active: boolean; onClick: () => void; icon: any; color: string }) {
  const styles: any = {
    emerald: active ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/50" : "text-gray-400 dark:text-zinc-600 hover:text-emerald-600 dark:hover:text-emerald-500 border-transparent",
    red: active ? "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 border-red-200 dark:border-red-900/50" : "text-gray-400 dark:text-zinc-600 hover:text-red-600 dark:hover:text-red-500 border-transparent",
    zinc: active ? "bg-gray-200 dark:bg-zinc-800 text-gray-700 dark:text-zinc-200 border-gray-300 dark:border-zinc-700" : "text-gray-400 dark:text-zinc-600 hover:text-gray-600 dark:hover:text-zinc-400 border-transparent"
  };

  return (
    <button 
      onClick={onClick}
      className={cn(
        "p-1.5 rounded border transition-all",
        styles[color]
      )}
    >
      {icon}
    </button>
  );
}
