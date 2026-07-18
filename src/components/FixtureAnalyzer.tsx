import React from 'react';
import { useApp } from '../context/AppContext';
import { QuantPrediction } from '../types';
import { Search, Database, Info, LineChart } from 'lucide-react';
import { cn } from '../lib/utils';
import VerifiedStats from './VerifiedStats';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import QuantMode from './QuantMode';

export default function FixtureAnalyzer() {
  const { analysisTarget } = useApp();

  const { data: prediction, isLoading: loadingPrediction } = useQuery({
    queryKey: ['prediction', analysisTarget?.id],
    queryFn: async () => {
      const res = await axios.get(`/api/hall/predict/${analysisTarget.id}`);
      return res.data as QuantPrediction;
    },
    enabled: !!analysisTarget?.id
  });

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-8">
      <div className="flex items-center justify-between bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 p-6 rounded-2xl shadow-sm">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-accent/10 rounded-xl">
            <LineChart className="text-accent" size={24} />
          </div>
          <div>
            <h2 className="text-xl font-black text-gray-900 dark:text-zinc-100 tracking-tight">Quant Mode Engine</h2>
            <p className="text-[10px] text-gray-400 dark:text-zinc-500 uppercase font-black tracking-widest">Deterministic Scoring Probabilities</p>
          </div>
        </div>
        {analysisTarget ? (
          <div className="text-right">
            <p className="text-sm font-black text-gray-900 dark:text-zinc-100">{analysisTarget.home_team.name} v {analysisTarget.away_team.name}</p>
            <p className="text-[10px] text-gray-400 dark:text-zinc-500 uppercase font-bold tracking-widest">{analysisTarget.competition.name}</p>
          </div>
        ) : (
          <div className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-zinc-800 rounded-lg text-[10px] font-black uppercase tracking-widest text-gray-400">
            <Search size={14} />
            Fixture Idle
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-8">
          <QuantMode 
            prediction={prediction} 
            loading={loadingPrediction} 
            analysisTarget={analysisTarget}
          />
        </div>

        <div className="space-y-8">
          {analysisTarget ? (
            <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm">
              <h3 className="text-sm font-black text-gray-900 dark:text-zinc-100 mb-6 uppercase tracking-widest flex items-center gap-2">
                <Database size={16} className="text-accent" />
                Raw Verified Feed
              </h3>
              
              <div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/30 p-4 rounded-xl flex gap-3 mb-8">
                <Info className="text-blue-500 shrink-0" size={16} />
                <p className="text-[10px] text-blue-700 dark:text-blue-400 leading-relaxed font-bold uppercase tracking-wide">
                  Real-time data synchronization with TheStatsAPI.
                </p>
              </div>

              <VerifiedStats 
                matchId={analysisTarget.id}
                homeTeamId={analysisTarget.home_team.id}
                awayTeamId={analysisTarget.away_team.id}
                seasonId={analysisTarget.season?.id}
                competitionId={analysisTarget.competition?.id}
              />
            </div>
          ) : (
            <div className="h-full min-h-[400px] flex flex-col items-center justify-center text-gray-300 dark:text-zinc-700 border-2 border-dashed border-gray-200 dark:border-zinc-800 rounded-2xl p-12 bg-gray-50/50 dark:bg-transparent">
              <Database size={48} className="mb-4 opacity-10" />
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-center leading-relaxed">No Data Feed<br />Select a fixture in Scanner to sync</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
