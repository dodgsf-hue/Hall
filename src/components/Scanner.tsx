import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { getWeightedLeagueTendency } from '../lib/logic';
import { Scan, Play, ChevronRight, Info, AlertCircle, Filter, Search, XCircle, RefreshCw } from 'lucide-react';
import { cn } from '../lib/utils';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

export default function Scanner() {
  const { leagues, setView, settings } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterAlignment, setFilterAlignment] = useState<'All' | 'Reinforces' | 'Neutral' | 'Contradicts'>('All');

  const { data: fixtures, isLoading, error } = useQuery({
    queryKey: ['fixtures', settings.trackedCompetitionIds],
    queryFn: async () => {
      const ids = settings.trackedCompetitionIds?.join(',');
      if (!ids) return [];
      const res = await axios.get(`/api/hall/fixtures?competitionIds=${ids}&days=3`);
      if (res.data.configured === false) return null;
      return res.data.map((m: any) => ({
        id: m.id,
        teamA: m.home_team.name,
        teamB: m.away_team.name,
        competition: m.competition.name,
        date: m.utc_date,
        leagueId: m.competition.id,
        raw: m
      }));
    },
    enabled: !!settings.trackedCompetitionIds?.length,
    staleTime: 1000 * 60 * 15 // 15 mins
  });

  const getAlignment = (f: any) => {
    const league = leagues.find(l => l.name.toLowerCase().includes(f.competition.toLowerCase()) || l.id === f.leagueId);
    const tendency = league ? getWeightedLeagueTendency(league) : null;
    
    if (tendency && tendency.reliability === 'Reliable') {
      const highTendency = tendency.weightedTendencies.some(t => t.rate > 0.65);
      if (highTendency) return 'Reinforces';
    }
    return 'Neutral';
  };

  const displayFixtures = fixtures || [];

  const filteredFixtures = displayFixtures.filter(f => {
    const matchesSearch = f.teamA.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          f.teamB.toLowerCase().includes(searchTerm.toLowerCase());
    const align = getAlignment(f);
    const matchesAlignment = filterAlignment === 'All' || align === filterAlignment;
    return matchesSearch && matchesAlignment;
  });

  const clearFilters = () => {
    setSearchTerm('');
    setFilterAlignment('All');
  };

  const isFilterActive = searchTerm !== '' || filterAlignment !== 'All';
  const isNotConfigured = fixtures === null;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-zinc-100 flex items-center gap-2">
            <Scan className="text-accent" />
            Fixture Scanner
          </h2>
          <p className="text-xs text-gray-400 dark:text-zinc-500 mt-1">Lookahead: 72 Hours • Active League Profiles</p>
        </div>
        <div className="bg-gray-100 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded px-3 py-1.5 flex items-center gap-2 text-[10px] font-bold text-gray-500 dark:text-zinc-400 uppercase">
          <Info size={14} className="text-accent" />
          {isNotConfigured ? "AI Search Mode Only" : "TheStatsAPI Verified Feed"}
        </div>
      </div>

      {isNotConfigured && (
        <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-900/30 p-4 rounded-xl flex gap-3">
          <AlertCircle className="text-amber-500 flex-shrink-0" size={18} />
          <div>
            <p className="text-xs font-bold text-amber-800 dark:text-amber-400 uppercase tracking-tight">StatsAPI Not Connected</p>
            <p className="text-[10px] text-amber-700 dark:text-amber-500 mt-1">
              Fixture discovery is currently limited. Connect TheStatsAPI in Settings for verified fixture data and automated tendency analysis.
            </p>
          </div>
        </div>
      )}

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
        <div className="space-y-1.5 w-full md:w-48">
          <label className="text-[10px] uppercase font-bold text-gray-400 dark:text-zinc-500 tracking-wider flex items-center gap-1.5">
            <Filter size={12} />
            Alignment
          </label>
          <select 
            value={filterAlignment}
            onChange={e => setFilterAlignment(e.target.value as any)}
            className="w-full bg-white dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded px-3 py-2 text-sm text-gray-900 dark:text-zinc-200 outline-none focus:border-accent transition-colors"
          >
            <option value="All">All Alignments</option>
            <option value="Reinforces">Reinforces</option>
            <option value="Neutral">Neutral</option>
            <option value="Contradicts">Contradicts</option>
          </select>
        </div>
        {isFilterActive && (
          <button 
            onClick={clearFilters}
            className="flex items-center gap-1.5 px-3 py-2 text-[10px] font-bold text-gray-400 dark:text-zinc-400 hover:text-accent transition-colors uppercase tracking-widest border border-dashed border-gray-300 dark:border-zinc-800 rounded mb-0.5"
          >
            <XCircle size={14} />
            Clear
          </button>
        )}
      </div>

      <div className="bg-white dark:bg-zinc-900/50 border border-gray-200 dark:border-zinc-800 rounded-xl overflow-hidden shadow-sm relative min-h-[300px]">
        {isLoading && (
          <div className="absolute inset-0 bg-white/50 dark:bg-zinc-950/50 backdrop-blur-[1px] flex items-center justify-center z-10">
            <div className="flex flex-col items-center gap-3">
              <RefreshCw size={24} className="text-accent animate-spin" />
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Scanning Global Catalogs...</span>
            </div>
          </div>
        )}
        <table className="w-full text-left">
          <thead className="bg-gray-50 dark:bg-zinc-950 border-b border-gray-200 dark:border-zinc-800">
            <tr>
              <th className="px-6 py-4 text-[10px] uppercase font-bold text-gray-400 dark:text-zinc-500 tracking-widest">Fixture</th>
              <th className="px-6 py-4 text-[10px] uppercase font-bold text-gray-400 dark:text-zinc-500 tracking-widest">Competition</th>
              <th className="px-6 py-4 text-[10px] uppercase font-bold text-gray-400 dark:text-zinc-500 tracking-widest">Tendency</th>
              <th className="px-6 py-4 text-[10px] uppercase font-bold text-gray-400 dark:text-zinc-500 tracking-widest text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-zinc-800/50">
            {filteredFixtures.map(f => (
              <ScannerRow key={f.id} fixture={f} />
            ))}
          </tbody>
        </table>
        {!isLoading && filteredFixtures.length === 0 && (
          <div className="py-20 text-center text-gray-400 dark:text-zinc-600 italic">
            {!settings.trackedCompetitionIds?.length 
              ? "Select competitions in Settings to begin scanning."
              : "No fixtures found matching current criteria."}
          </div>
        )}
      </div>

      <div className="bg-gray-50 dark:bg-zinc-900/20 border border-gray-200 dark:border-zinc-800 p-4 rounded-lg flex gap-3 shadow-sm">
        <AlertCircle className="text-gray-400 dark:text-zinc-500 flex-shrink-0" size={18} />
        <p className="text-[10px] text-gray-400 dark:text-zinc-500 leading-relaxed uppercase tracking-wide">
          Scanner results are prioritized by "Reinforces" matches where current market activity aligns with Reliable league tendencies. Non-Reliable leagues are treated as Neutral.
        </p>
      </div>
    </div>
  );
}

interface ScannerRowProps {
  key?: React.Key;
  fixture: any;
}

function ScannerRow({ fixture }: ScannerRowProps) {
  const { leagues, setView, setAnalysisTarget } = useApp();
  const league = leagues.find(l => l.name.toLowerCase().includes(fixture.competition.toLowerCase()) || l.id === fixture.leagueId);
  const tendency = league ? getWeightedLeagueTendency(league) : null;
  
  let alignment = 'Neutral';
  let alignmentColor = 'text-gray-400 dark:text-zinc-500';
  
  if (tendency && tendency.reliability === 'Reliable') {
    const highTendency = tendency.weightedTendencies.some(t => t.rate > 0.65);
    if (highTendency) {
      alignment = 'Reinforces';
      alignmentColor = 'text-emerald-600 dark:text-emerald-400';
    }
  }

  const handleAnalyze = () => {
    setAnalysisTarget(fixture.raw);
    setView('Analyzer');
  };

  return (
    <tr className="hover:bg-gray-50 dark:hover:bg-zinc-800/30 transition-colors group">
      <td className="px-6 py-4">
        <div className="flex flex-col">
          <span className="text-sm font-bold text-gray-900 dark:text-zinc-200">{fixture.teamA} v {fixture.teamB}</span>
          <span className="text-[10px] text-gray-400 dark:text-zinc-500 font-mono">{new Date(fixture.date).toLocaleString()}</span>
        </div>
      </td>
      <td className="px-6 py-4">
        <span className="text-xs text-gray-400 dark:text-zinc-400 font-medium">{fixture.competition}</span>
      </td>
      <td className="px-6 py-4">
        <div className="flex items-center gap-2">
          <div className={cn("w-1.5 h-1.5 rounded-full bg-current", alignmentColor)} />
          <span className={cn("text-[10px] font-black uppercase tracking-tight", alignmentColor)}>
            {alignment}
          </span>
        </div>
      </td>
      <td className="px-6 py-4 text-right">
        <button 
          onClick={handleAnalyze}
          className="px-4 py-2 bg-gray-100 dark:bg-zinc-800 hover:bg-accent text-gray-900 dark:text-zinc-100 hover:text-white rounded-lg text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 ml-auto"
        >
          <Play size={12} className="fill-current" />
          Quant Sync
        </button>
      </td>
    </tr>
  );
}
