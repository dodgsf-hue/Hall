import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { LeagueProfile, LeagueRun } from '../types';
import { getWeightedLeagueTendency } from '../lib/logic';
import { Plus, Archive, History, BarChart3, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '../lib/utils';

export default function LeagueProfiles() {
  const { leagues, addLeague, updateLeague, saveData } = useApp();
  const [showArchived, setShowArchived] = useState(false);
  const [newLeagueName, setNewLeagueName] = useState('');
  const [expandedLeagueId, setExpandedLeagueId] = useState<string | null>(null);

  const filteredLeagues = leagues.filter(l => showArchived ? true : !l.isArchived);

  const handleAddLeague = () => {
    if (!newLeagueName.trim()) return;
    const newLeague: LeagueProfile = {
      id: Math.random().toString(36).substr(2, 9),
      name: newLeagueName,
      isArchived: false,
      runs: []
    };
    addLeague(newLeague);
    setNewLeagueName('');
    saveData();
  };

  const toggleArchive = (league: LeagueProfile) => {
    updateLeague({ ...league, isArchived: !league.isArchived });
    saveData();
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-zinc-100 flex items-center gap-2">
          <History className="text-emerald-500" />
          League Profiles
        </h2>
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 text-xs text-zinc-500 font-medium cursor-pointer">
            <input 
              type="checkbox" 
              checked={showArchived} 
              onChange={e => setShowArchived(e.target.checked)}
              className="rounded border-zinc-800 bg-zinc-950 text-emerald-600 focus:ring-emerald-500"
            />
            Show Archived
          </label>
        </div>
      </div>

      <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4 flex gap-2">
        <input 
          type="text" 
          value={newLeagueName}
          onChange={e => setNewLeagueName(e.target.value)}
          placeholder="New League Name (e.g. Bundesliga)"
          className="flex-1 bg-zinc-950 border border-zinc-800 rounded px-4 py-2 text-zinc-200 outline-none focus:border-emerald-500"
        />
        <button 
          onClick={handleAddLeague}
          className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded font-bold flex items-center gap-2 transition-colors"
        >
          <Plus size={18} />
          Create Profile
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {filteredLeagues.map(league => (
          <LeagueCard 
            key={league.id} 
            league={league} 
            isExpanded={expandedLeagueId === league.id}
            onToggle={() => setExpandedLeagueId(expandedLeagueId === league.id ? null : league.id)}
            onArchive={() => toggleArchive(league)}
          />
        ))}
        {filteredLeagues.length === 0 && (
          <div className="text-center py-20 border-2 border-dashed border-zinc-800 rounded-xl text-zinc-700">
            <BarChart3 size={48} className="mx-auto mb-4 opacity-10" />
            <p>No league profiles defined.</p>
          </div>
        )}
      </div>
    </div>
  );
}

interface LeagueCardProps {
  key?: React.Key;
  league: LeagueProfile;
  isExpanded: boolean;
  onToggle: () => void;
  onArchive: () => void;
}

function LeagueCard({ league, isExpanded, onToggle, onArchive }: LeagueCardProps) {
  const { updateLeague, saveData } = useApp();
  const tendency = getWeightedLeagueTendency(league);
  
  const [newRun, setNewRun] = useState({ sampleSize: 20, tendencies: '' });

  const handleAddRun = () => {
    if (!newRun.tendencies.trim()) return;
    const run: LeagueRun = {
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toISOString().split('T')[0],
      sampleSize: newRun.sampleSize,
      tendencies: newRun.tendencies.split(',').map(s => s.trim())
    };
    updateLeague({ ...league, runs: [...league.runs, run] });
    setNewRun({ sampleSize: 20, tendencies: '' });
    saveData();
  };

  return (
    <div className={cn(
      "bg-zinc-900/50 border rounded-xl transition-all",
      league.isArchived ? "border-zinc-800 opacity-60" : "border-zinc-800 hover:border-zinc-700"
    )}>
      <div className="p-5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-zinc-950 border border-zinc-800 flex items-center justify-center text-zinc-500 font-bold">
            {league.name.substring(0, 2).toUpperCase()}
          </div>
          <div>
            <h3 className="font-bold text-zinc-100">{league.name}</h3>
            <div className="flex items-center gap-3">
              <span className={cn(
                "text-[10px] font-black uppercase px-2 py-0.5 rounded",
                tendency?.reliability === 'Reliable' ? "bg-emerald-900/30 text-emerald-400" : "bg-zinc-800 text-zinc-500"
              )}>
                {tendency?.reliability || 'No Data'}
              </span>
              <span className="text-[10px] text-zinc-600 font-bold uppercase">{tendency?.totalSample || 0} Total Sample</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <button 
            onClick={onArchive}
            className="p-2 hover:bg-zinc-800 rounded-md text-zinc-500 transition-colors"
            title={league.isArchived ? "Unarchive" : "Archive"}
          >
            <Archive size={18} />
          </button>
          <button 
            onClick={onToggle}
            className="p-2 hover:bg-zinc-800 rounded-md text-zinc-200 transition-colors"
          >
            {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="px-5 pb-5 border-t border-zinc-800 pt-5 space-y-6 animate-in slide-in-from-top-2 duration-200">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h4 className="text-[10px] uppercase font-bold text-zinc-500 tracking-widest mb-4">Weighted Tendencies</h4>
              <div className="space-y-3">
                {tendency?.weightedTendencies.map((t, idx) => (
                  <div key={idx} className="flex flex-col gap-1">
                    <div className="flex justify-between items-end text-xs mb-1">
                      <span className="text-zinc-300 font-medium">{t.market}</span>
                      <span className="text-zinc-500 font-mono">{(t.rate * 100).toFixed(1)}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-zinc-950 rounded-full overflow-hidden">
                      <div 
                        className={cn("h-full", t.rate > 0.6 ? "bg-emerald-500" : "bg-zinc-700")}
                        style={{ width: `${t.rate * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
                {!tendency && <p className="text-xs text-zinc-600 italic">No tendency data available for this league.</p>}
              </div>
            </div>

            <div className="bg-zinc-950 p-4 rounded-lg border border-zinc-800">
              <h4 className="text-[10px] uppercase font-bold text-zinc-500 tracking-widest mb-4">Add Research Run</h4>
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-zinc-600 mb-1">Sample Size (Matches)</label>
                  <input 
                    type="number" 
                    value={newRun.sampleSize}
                    onChange={e => setNewRun({...newRun, sampleSize: parseInt(e.target.value)})}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-1.5 text-sm text-zinc-200"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold text-zinc-600 mb-1">Tendencies (Colon separated, comma list)</label>
                  <input 
                    type="text" 
                    value={newRun.tendencies}
                    onChange={e => setNewRun({...newRun, tendencies: e.target.value})}
                    placeholder="Under 2.5:68, BTTS Yes:55"
                    className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-1.5 text-sm text-zinc-200"
                  />
                </div>
                <button 
                  onClick={handleAddRun}
                  className="w-full bg-zinc-800 hover:bg-zinc-700 text-zinc-200 py-2 rounded text-xs font-bold border border-zinc-700 transition-colors"
                >
                  Log Research Run
                </button>
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-[10px] uppercase font-bold text-zinc-500 tracking-widest mb-4">Research History</h4>
            <div className="space-y-2">
              {league.runs.map((run) => (
                <div key={run.id} className="flex items-center justify-between p-3 bg-zinc-950 border border-zinc-800 rounded text-xs">
                   <div className="flex items-center gap-4">
                     <span className="text-zinc-600 font-mono">{run.date}</span>
                     <span className="text-zinc-300 font-bold">{run.sampleSize} Matches</span>
                     <span className="text-zinc-500 truncate max-w-[300px]">{run.tendencies.join(', ')}</span>
                   </div>
                   <button 
                    onClick={() => {
                      updateLeague({...league, runs: league.runs.filter(r => r.id !== run.id)});
                      saveData();
                    }}
                    className="text-zinc-600 hover:text-red-400"
                   >
                     <Trash2 size={14} />
                   </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
