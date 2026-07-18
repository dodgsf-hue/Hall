import React, { useState } from 'react';
import { QuantPrediction, Bet } from '../types';
import { useApp } from '../context/AppContext';
import { calculateKelly } from '../lib/logic';
import { TrendingUp, Info, AlertTriangle, RefreshCw, Zap, Target, UserMinus } from 'lucide-react';
import { cn, formatCurrency } from '../lib/utils';
import { useSandbox } from '../context/SandboxContext';

interface QuantModeProps {
  prediction?: QuantPrediction;
  loading: boolean;
  analysisTarget: any;
}

export default function QuantMode({ prediction, loading, analysisTarget }: QuantModeProps) {
  const { settings, addBet, saveData } = useApp();
  const { isSandboxActive } = useSandbox();
  const [oddsInput, setOddsInput] = useState<{ [key: string]: string }>({});

  if (!analysisTarget) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-gray-300 dark:text-zinc-700 border-2 border-dashed border-gray-200 dark:border-zinc-800 rounded-xl p-12 bg-gray-50/50 dark:bg-transparent">
        <Target size={48} className="mb-4 opacity-10" />
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-center leading-relaxed">No Fixture Selected<br />Select a match to run Quant Mode</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="bg-white dark:bg-zinc-900/50 border border-gray-200 dark:border-zinc-800 rounded-xl p-12 flex flex-col items-center justify-center space-y-4">
        <RefreshCw size={32} className="text-accent animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-zinc-500">Computing Poisson Grid...</p>
      </div>
    );
  }

  if (!prediction) {
    return (
      <div className="bg-white dark:bg-zinc-900/50 border border-gray-200 dark:border-zinc-800 rounded-xl p-12 flex flex-col items-center justify-center space-y-4">
        <AlertTriangle size={32} className="text-red-500" />
        <p className="text-[10px] font-black uppercase tracking-widest text-red-500">Prediction Engine Failed</p>
      </div>
    );
  }

  const markets = [
    { id: 'homeWin', label: 'Home Win', prob: prediction.outcomeProbabilities.homeWin },
    { id: 'draw', label: 'Draw', prob: prediction.outcomeProbabilities.draw },
    { id: 'awayWin', label: 'Away Win', prob: prediction.outcomeProbabilities.awayWin },
    { id: 'over1.5', label: 'Over 1.5 Goals', prob: prediction.goalLineProbabilities.over15 },
    { id: 'over2.5', label: 'Over 2.5 Goals', prob: prediction.goalLineProbabilities.over25 },
    { id: 'over3.5', label: 'Over 3.5 Goals', prob: prediction.goalLineProbabilities.over35 },
    { id: 'btts', label: 'BTTS - Yes', prob: prediction.bttsYesProbability },
  ];

  const handleCommit = (market: string, prob: number, odds: number, edge: number) => {
    const stake = calculateKelly(
      odds,
      prob,
      0.25, // Defaulting to 0.25 scaling factor
      settings.maxStakePct,
      settings.bankroll
    );

    const bet: Bet = {
      id: Math.random().toString(36).substr(2, 9),
      date: analysisTarget.utc_date.split('T')[0],
      fixture: `${analysisTarget.home_team.name} v ${analysisTarget.away_team.name}`,
      league: analysisTarget.competition.name,
      market: market,
      odds: odds,
      modelProb: prob,
      impliedProb: 1 / odds,
      edge: edge / 100,
      stake: stake,
      status: 'pending',
      tier: 'Value Trade'
    };

    addBet(bet);
    saveData();
    alert(`Quant Trade saved: ${stake.toFixed(2)} staked on ${bet.market}`);
  };

  return (
    <div className="bg-white dark:bg-zinc-900/50 border border-gray-200 dark:border-zinc-800 rounded-xl p-6 animate-in fade-in slide-in-from-right-4 duration-500 shadow-sm space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-black text-gray-900 dark:text-zinc-100 tracking-tight">Quant Mode Engine</h3>
          <p className="text-[10px] text-gray-400 dark:text-zinc-500 uppercase font-bold tracking-[0.2em]">Deterministic Value Scouter</p>
        </div>
        <div className={cn(
          "px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest border",
          prediction.dataQuality === 'full' 
            ? "bg-emerald-50 dark:bg-emerald-900/10 border-emerald-100 dark:border-emerald-900/30 text-emerald-600 dark:text-emerald-400"
            : "bg-amber-50 dark:bg-amber-900/10 border-amber-100 dark:border-amber-900/30 text-amber-600 dark:text-amber-400"
        )}>
          Data Quality: {prediction.dataQuality}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-gray-50 dark:bg-zinc-950 p-4 rounded border border-gray-200 dark:border-zinc-800">
          <p className="text-[10px] uppercase font-black text-gray-400 dark:text-zinc-500 mb-1 tracking-widest">λ Home (Exp Goals)</p>
          <p className="text-3xl font-black text-gray-900 dark:text-zinc-100 font-mono tracking-tighter">{prediction.homeExpectedGoals.toFixed(2)}</p>
        </div>
        <div className="bg-gray-50 dark:bg-zinc-950 p-4 rounded border border-gray-200 dark:border-zinc-800">
          <p className="text-[10px] uppercase font-black text-gray-400 dark:text-zinc-500 mb-1 tracking-widest">λ Away (Exp Goals)</p>
          <p className="text-3xl font-black text-gray-900 dark:text-zinc-100 font-mono tracking-tighter">{prediction.awayExpectedGoals.toFixed(2)}</p>
        </div>
      </div>

      {(prediction.injuries.home.length > 0 || prediction.injuries.away.length > 0) && (
        <div className="space-y-4">
          <h4 className="text-[10px] uppercase font-black text-gray-400 dark:text-zinc-500 tracking-widest flex items-center gap-2">
            <UserMinus size={14} className="text-red-500" />
            Squad Availability
          </h4>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <p className="text-[8px] font-black text-gray-400 uppercase mb-2">Home Absences</p>
              {prediction.injuries.home.length > 0 ? prediction.injuries.home.slice(0, 5).map((inj: any, i: number) => (
                <div key={i} className="text-[10px] text-gray-600 dark:text-zinc-400 flex items-center justify-between">
                  <span>{inj.player.name}</span>
                  <span className="text-[8px] opacity-60">{inj.type}</span>
                </div>
              )) : <p className="text-[10px] text-gray-400 italic">No major absences</p>}
            </div>
            <div className="space-y-1">
              <p className="text-[8px] font-black text-gray-400 uppercase mb-2">Away Absences</p>
              {prediction.injuries.away.length > 0 ? prediction.injuries.away.slice(0, 5).map((inj: any, i: number) => (
                <div key={i} className="text-[10px] text-gray-600 dark:text-zinc-400 flex items-center justify-between">
                  <span>{inj.player.name}</span>
                  <span className="text-[8px] opacity-60">{inj.type}</span>
                </div>
              )) : <p className="text-[10px] text-gray-400 italic">No major absences</p>}
            </div>
          </div>
        </div>
      )}

      <div className="space-y-4">
        <h4 className="text-[10px] uppercase font-black text-gray-400 dark:text-zinc-500 tracking-widest flex items-center gap-2">
          <Zap size={14} className="text-accent" />
          Market Value Scanner
        </h4>
        
        <div className="overflow-hidden border border-gray-100 dark:border-zinc-800 rounded-lg">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-zinc-950/50">
                <th className="px-4 py-3 text-[10px] uppercase font-black text-gray-400 dark:text-zinc-500 tracking-widest">Market</th>
                <th className="px-4 py-3 text-[10px] uppercase font-black text-gray-400 dark:text-zinc-500 tracking-widest text-center">Model %</th>
                <th className="px-4 py-3 text-[10px] uppercase font-black text-gray-400 dark:text-zinc-500 tracking-widest text-center">Market Odds</th>
                <th className="px-4 py-3 text-[10px] uppercase font-black text-gray-400 dark:text-zinc-500 tracking-widest text-right">Edge</th>
                <th className="px-4 py-3 text-[10px] uppercase font-black text-gray-400 dark:text-zinc-500 tracking-widest text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-zinc-800">
              {markets.map(m => {
                const odds = parseFloat(oddsInput[m.id] || '0');
                const inRange = odds >= 1.15 && odds <= 1.80;
                const edge = (m.prob * odds - 1) * 100;
                const hasValue = inRange && edge > 0;

                return (
                  <tr key={m.id} className="hover:bg-gray-50 dark:hover:bg-zinc-900/30 transition-colors">
                    <td className="px-4 py-4 text-xs font-bold text-gray-900 dark:text-zinc-100 uppercase tracking-tight">{m.label}</td>
                    <td className="px-4 py-4 text-center font-mono text-xs text-gray-600 dark:text-zinc-400">{(m.prob * 100).toFixed(1)}%</td>
                    <td className="px-4 py-4 text-center">
                      <div className="flex flex-col items-center">
                        <input 
                          type="number" 
                          step="0.01"
                          value={oddsInput[m.id] || ''}
                          onChange={e => setOddsInput({...oddsInput, [m.id]: e.target.value})}
                          className={cn(
                            "w-16 bg-white dark:bg-zinc-950 border rounded px-2 py-1 text-xs font-mono text-center outline-none",
                            odds > 0 && !inRange ? "border-amber-300 text-amber-600" : "border-gray-200 dark:border-zinc-800 text-gray-900 dark:text-zinc-100 focus:border-accent"
                          )}
                          placeholder="Odds"
                        />
                        {odds > 0 && !inRange && <span className="text-[7px] text-amber-600 font-bold mt-0.5">OUT OF RANGE</span>}
                      </div>
                    </td>
                    <td className={cn(
                      "px-4 py-4 text-right font-mono text-xs font-black",
                      odds > 1 ? (edge > 0 ? "text-emerald-500" : "text-gray-400") : "text-gray-300 dark:text-zinc-800"
                    )}>
                      {odds > 1 ? `${edge > 0 ? '+' : ''}${edge.toFixed(1)}%` : '--'}
                    </td>
                    <td className="px-4 py-4 text-right">
                      <button 
                        onClick={() => handleCommit(m.label, m.prob, odds, edge)}
                        disabled={!hasValue}
                        className={cn(
                          "px-3 py-1.5 rounded text-[8px] font-black uppercase tracking-widest transition-all",
                          hasValue 
                            ? "bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20" 
                            : "bg-gray-100 dark:bg-zinc-800 text-gray-400 dark:text-zinc-600 cursor-not-allowed"
                        )}
                      >
                        {hasValue ? "Execute" : (odds > 0 && !inRange ? "No Trade" : (odds > 0 ? "Skip" : "Enter Odds"))}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/30 p-4 rounded-xl flex gap-3">
        <Info className="text-blue-500 shrink-0" size={16} />
        <div className="space-y-2">
          <p className="text-[9px] text-blue-700 dark:text-blue-400 leading-relaxed font-bold uppercase tracking-wider">Trading Logic Disclaimer</p>
          <p className="text-[9px] text-blue-700 dark:text-blue-400 leading-relaxed opacity-80">
            Poisson models estimate baseline probability from historical scoring rates. This engine ignores game state, red cards, or extreme weather. Trades are only authorized for market odds between 1.15 and 1.80 where positive edge is identified.
          </p>
        </div>
      </div>
    </div>
  );
}
