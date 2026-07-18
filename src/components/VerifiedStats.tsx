import React from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { Shield, Users, Activity, History, Info, AlertTriangle, CheckCircle2, ChevronRight, TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '../lib/utils';

interface VerifiedStatsProps {
  matchId: string;
  homeTeamId: string;
  awayTeamId: string;
  seasonId?: string;
  competitionId?: string;
}

export default function VerifiedStats({ matchId, homeTeamId, awayTeamId, seasonId, competitionId }: VerifiedStatsProps) {
  const { data: matchData, isLoading: loadingMatch } = useQuery({
    queryKey: ['match', matchId],
    queryFn: async () => {
      const res = await axios.get(`/api/hall/match/${matchId}`);
      return res.data;
    },
    enabled: !!matchId
  });

  const { data: homeForm, isLoading: loadingHomeForm } = useQuery({
    queryKey: ['form', homeTeamId, seasonId],
    queryFn: async () => {
      const res = await axios.get(`/api/hall/team/${homeTeamId}/form?seasonId=${seasonId}`);
      return res.data;
    },
    enabled: !!homeTeamId && !!seasonId
  });

  const { data: awayForm, isLoading: loadingAwayForm } = useQuery({
    queryKey: ['form', awayTeamId, seasonId],
    queryFn: async () => {
      const res = await axios.get(`/api/hall/team/${awayTeamId}/form?seasonId=${seasonId}`);
      return res.data;
    },
    enabled: !!awayTeamId && !!seasonId
  });

  const { data: h2h, isLoading: loadingH2h } = useQuery({
    queryKey: ['h2h', homeTeamId, awayTeamId],
    queryFn: async () => {
      const res = await axios.get(`/api/hall/h2h?teamA=${homeTeamId}&teamB=${awayTeamId}`);
      return res.data;
    },
    enabled: !!homeTeamId && !!awayTeamId
  });

  if (loadingMatch || loadingHomeForm || loadingAwayForm || loadingH2h) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-24 bg-gray-100 dark:bg-zinc-800 rounded-xl" />
        <div className="h-40 bg-gray-100 dark:bg-zinc-800 rounded-xl" />
        <div className="h-40 bg-gray-100 dark:bg-zinc-800 rounded-xl" />
      </div>
    );
  }

  const { detail, stats, lineups, homeInjuries, awayInjuries } = matchData || {};

  return (
    <div className="space-y-6">
      {/* Form & Standings Comparison */}
      <section className="bg-white dark:bg-zinc-900/50 border border-gray-200 dark:border-zinc-800 rounded-xl p-4 shadow-sm">
        <h4 className="text-[10px] uppercase font-black text-gray-400 dark:text-zinc-500 tracking-widest mb-4 flex items-center gap-2">
          <Activity size={14} className="text-accent" />
          Verified Season Form
        </h4>
        <div className="grid grid-cols-2 gap-8">
          <TeamFormDisplay teamName={detail?.home_team?.name} form={homeForm} />
          <TeamFormDisplay teamName={detail?.away_team?.name} form={awayForm} />
        </div>
      </section>

      {/* Head to Head */}
      <section className="bg-white dark:bg-zinc-900/50 border border-gray-200 dark:border-zinc-800 rounded-xl p-4 shadow-sm">
        <h4 className="text-[10px] uppercase font-black text-gray-400 dark:text-zinc-500 tracking-widest mb-4 flex items-center gap-2">
          <History size={14} className="text-accent" />
          Head to Head (Last 10)
        </h4>
        <div className="space-y-1">
          {h2h?.length > 0 ? h2h.map((m: any) => (
            <div key={m.id} className="flex items-center justify-between py-1 border-b border-gray-50 dark:border-zinc-800 last:border-0 text-[10px]">
              <span className="text-gray-500 dark:text-zinc-500 font-mono">{new Date(m.utc_date).toLocaleDateString()}</span>
              <div className="flex items-center gap-2 flex-1 justify-center px-4">
                <span className={cn("truncate text-right", m.home_team.id === homeTeamId ? "font-bold text-gray-900 dark:text-zinc-200" : "text-gray-400 dark:text-zinc-600")}>{m.home_team.name}</span>
                <span className="bg-gray-100 dark:bg-zinc-800 px-2 rounded font-black text-gray-700 dark:text-zinc-300 tabular-nums">{m.score.home} - {m.score.away}</span>
                <span className={cn("truncate text-left", m.away_team.id === homeTeamId ? "font-bold text-gray-900 dark:text-zinc-200" : "text-gray-400 dark:text-zinc-600")}>{m.away_team.name}</span>
              </div>
              <span className="text-gray-400 dark:text-zinc-600 uppercase font-black tracking-tighter text-[8px] w-12 text-right">{m.competition.name}</span>
            </div>
          )) : (
            <p className="text-[10px] text-gray-400 dark:text-zinc-600 italic py-4 text-center">No recent meetings found.</p>
          )}
        </div>
      </section>

      {/* Injuries & Suspensions */}
      <section className="bg-white dark:bg-zinc-900/50 border border-gray-200 dark:border-zinc-800 rounded-xl p-4 shadow-sm">
        <h4 className="text-[10px] uppercase font-black text-gray-400 dark:text-zinc-500 tracking-widest mb-4 flex items-center gap-2">
          <AlertTriangle size={14} className="text-red-500" />
          Squad Intel (Injuries/Suspensions)
        </h4>
        <div className="grid grid-cols-2 gap-4">
          <InjuryList teamName={detail?.home_team?.name} list={homeInjuries} />
          <InjuryList teamName={detail?.away_team?.name} list={awayInjuries} />
        </div>
      </section>

      {/* Match Stats */}
      {stats && (
        <section className="bg-white dark:bg-zinc-900/50 border border-gray-200 dark:border-zinc-800 rounded-xl p-4 shadow-sm">
          <h4 className="text-[10px] uppercase font-black text-gray-400 dark:text-zinc-500 tracking-widest mb-4 flex items-center gap-2">
            <Activity size={14} className="text-accent" />
            Season Stats Averages
          </h4>
          <div className="space-y-3">
             <StatRow label="Avg Goals" home={homeForm?.goals_for / homeForm?.matches_played} away={awayForm?.goals_for / awayForm?.matches_played} />
             <StatRow label="Avg xG" home={homeForm?.expected_goals_for / homeForm?.matches_played} away={awayForm?.expected_goals_for / awayForm?.matches_played} />
             <StatRow label="Clean Sheets" home={homeForm?.clean_sheets} away={awayForm?.clean_sheets} />
          </div>
        </section>
      )}
    </div>
  );
}

function TeamFormDisplay({ teamName, form }: { teamName: string; form: any }) {
  if (!form) return null;
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-bold text-gray-900 dark:text-zinc-200 truncate pr-2">{teamName}</span>
        <span className="text-[10px] font-mono text-gray-400 dark:text-zinc-500">POS: {form.position}</span>
      </div>
      <div className="flex gap-1">
        {form.form?.split('').map((r: string, i: number) => (
          <span key={i} className={cn(
            "w-5 h-5 rounded flex items-center justify-center text-[10px] font-black",
            r === 'W' ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400" :
            r === 'L' ? "bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400" :
            "bg-gray-100 dark:bg-zinc-800 text-gray-500 dark:text-zinc-400"
          )}>
            {r}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-2 text-center text-[9px] font-bold text-gray-400 dark:text-zinc-600 uppercase tracking-widest">
        <div className="bg-gray-50 dark:bg-zinc-950 p-1 rounded border border-gray-100 dark:border-zinc-900">
          W:{form.wins}
        </div>
        <div className="bg-gray-50 dark:bg-zinc-950 p-1 rounded border border-gray-100 dark:border-zinc-900">
          D:{form.draws}
        </div>
        <div className="bg-gray-50 dark:bg-zinc-950 p-1 rounded border border-gray-100 dark:border-zinc-900">
          L:{form.losses}
        </div>
      </div>
    </div>
  );
}

function InjuryList({ teamName, list }: { teamName: string; list: any[] }) {
  return (
    <div className="space-y-2">
      <p className="text-[9px] font-bold text-gray-500 dark:text-zinc-600 truncate uppercase border-b border-gray-50 dark:border-zinc-800 pb-1">{teamName}</p>
      <div className="space-y-1">
        {list?.length > 0 ? list.slice(0, 5).map((p: any) => (
          <div key={p.id} className="flex flex-col">
            <span className="text-[10px] font-bold text-gray-700 dark:text-zinc-300">{p.player.name}</span>
            <span className="text-[8px] text-red-500 dark:text-red-400 uppercase font-black tracking-tighter">{p.type} • {p.expected_return || 'Unknown'}</span>
          </div>
        )) : (
          <p className="text-[9px] text-gray-400 dark:text-zinc-600 italic">No verified absences.</p>
        )}
      </div>
    </div>
  );
}

function StatRow({ label, home, away }: { label: string; home: number; away: number }) {
  const hVal = isNaN(home) ? 0 : home;
  const aVal = isNaN(away) ? 0 : away;

  return (
    <div className="space-y-1">
      <div className="flex justify-between text-[8px] font-black text-gray-400 dark:text-zinc-600 uppercase tracking-widest">
        <span>{label}</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-[10px] font-mono font-bold text-gray-700 dark:text-zinc-300 w-8">{hVal.toFixed(1)}</span>
        <div className="flex-1 h-1 bg-gray-100 dark:bg-zinc-800 rounded-full flex overflow-hidden">
          <div 
            className="h-full bg-accent opacity-60" 
            style={{ width: `${(hVal / (hVal + aVal || 1)) * 100}%` }} 
          />
          <div 
            className="h-full bg-accent" 
            style={{ width: `${(aVal / (hVal + aVal || 1)) * 100}%` }} 
          />
        </div>
        <span className="text-[10px] font-mono font-bold text-gray-700 dark:text-zinc-300 w-8 text-right">{aVal.toFixed(1)}</span>
      </div>
    </div>
  );
}
