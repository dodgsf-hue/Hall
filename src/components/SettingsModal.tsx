import React, { useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useSandbox } from '../context/SandboxContext';
import { Settings, Save, RefreshCw, ShieldAlert, Target, Palette, Download, Upload, Cpu, ZapOff, Check, X, AlertCircle } from 'lucide-react';
import { cn } from '../lib/utils';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';

export default function SettingsModal() {
  const { settings, updateSettings, saveData, leagues, bets } = useApp();
  const { isSandboxActive } = useSandbox();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();
  const [apiKey, setApiKey] = useState('');
  const [testResult, setTestResult] = useState<{ ok: boolean; error?: string } | null>(null);

  const { data: competitionsData, isLoading: loadingComps } = useQuery({
    queryKey: ['competitions'],
    queryFn: async () => {
      const res = await axios.get('/api/hall/competitions');
      return res.data;
    },
    enabled: true
  });

  const configMutation = useMutation({
    mutationFn: async (key: string) => {
      const res = await axios.post('/api/hall/config', { key });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['competitions'] });
      alert('API Key synchronized with backend.');
    }
  });

  const testMutation = useMutation({
    mutationFn: async () => {
      const res = await axios.get('/api/hall/test-connection');
      return res.data;
    },
    onSuccess: (data) => setTestResult(data)
  });

  const handleSave = () => {
    saveData();
    alert('Settings persisted to local storage.');
  };

  const isConfigured = competitionsData && competitionsData.configured !== false;

  const toggleCompetition = (id: string) => {
    const current = settings.trackedCompetitionIds || [];
    const next = current.includes(id) 
      ? current.filter(i => i !== id)
      : [...current, id];
    updateSettings({ trackedCompetitionIds: next });
  };

  const handleExport = () => {
    const data = {
      settings,
      leagues,
      bets,
      version: '1.0.0',
      timestamp: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hall_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!confirm('This will overwrite current LIVE data. Proceed?')) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (data.settings && data.leagues && data.bets) {
          localStorage.setItem('hall_settings', JSON.stringify({ ...settings, ...data.settings }));
          localStorage.setItem('hall_leagues', JSON.stringify(data.leagues));
          localStorage.setItem('hall_bets', JSON.stringify(data.bets));
          window.location.reload();
        } else {
          alert('Invalid backup file format: Missing core datasets.');
        }
      } catch (err) {
        alert('Failed to parse backup file. Please ensure it is valid JSON.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-8 pb-20">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900 dark:text-zinc-100 flex items-center gap-2">
          <Settings className="text-accent" />
          Terminal Configuration
        </h2>
        <div className="flex items-center gap-3">
          <button 
            onClick={handleExport}
            className="flex items-center gap-2 px-3 py-2 bg-gray-100 dark:bg-zinc-900 text-gray-700 dark:text-zinc-300 border border-gray-200 dark:border-zinc-800 rounded text-xs font-bold hover:bg-gray-200 dark:hover:bg-zinc-800 transition-colors"
          >
            <Download size={16} />
            Export
          </button>
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 px-3 py-2 bg-gray-100 dark:bg-zinc-900 text-gray-700 dark:text-zinc-300 border border-gray-200 dark:border-zinc-800 rounded text-xs font-bold hover:bg-gray-200 dark:hover:bg-zinc-800 transition-colors"
          >
            <Upload size={16} />
            Import
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleImport} 
            accept=".json" 
            className="hidden" 
          />
          <button 
            onClick={handleSave}
            className="bg-accent hover:opacity-90 text-white px-4 py-2 rounded font-bold flex items-center gap-2 transition-all shadow-lg shadow-accent/20"
          >
            <Save size={18} />
            Save Changes
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Risk Column */}
        <div className="space-y-6">
          <section className="bg-white dark:bg-zinc-900/50 border border-gray-200 dark:border-zinc-800 rounded-xl p-6 transition-colors">
            <h3 className="text-[10px] uppercase font-bold text-gray-500 dark:text-zinc-500 tracking-widest mb-6 flex items-center gap-2">
              <ShieldAlert size={14} className="text-accent" />
              Risk Architecture
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 dark:text-zinc-400 mb-2">Starting Bankroll</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-zinc-600">£</span>
                  <input 
                    type="number" 
                    value={settings.bankroll}
                    onChange={e => updateSettings({ bankroll: parseFloat(e.target.value) })}
                    className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded pl-7 pr-3 py-2 text-gray-900 dark:text-zinc-200 outline-none focus:border-accent transition-colors"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 dark:text-zinc-400 mb-2">Fractional Kelly</label>
                <p className="text-[10px] text-gray-400 mb-2">Scale factor for model-suggested stake.</p>
                <input 
                  type="range" 
                  min="0.05" 
                  max="1.0" 
                  step="0.05"
                  value={settings.kellyFraction}
                  onChange={e => updateSettings({ kellyFraction: parseFloat(e.target.value) })}
                  className="w-full accent-accent"
                />
                <div className="flex justify-between text-[10px] text-gray-400 dark:text-zinc-600 mt-1 font-mono uppercase font-black">
                  <span>Conservative</span>
                  <span className="text-accent">{(settings.kellyFraction * 100).toFixed(0)}% Applied</span>
                  <span>Aggressive</span>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 dark:text-zinc-400 mb-2">Max Single Stake (%)</label>
                <input 
                  type="number" 
                  value={settings.maxStakePct}
                  onChange={e => updateSettings({ maxStakePct: parseFloat(e.target.value) })}
                  className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded px-3 py-2 text-gray-900 dark:text-zinc-200 outline-none focus:border-accent transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 dark:text-zinc-400 mb-2">Drawdown Warning (%)</label>
                <input 
                  type="number" 
                  value={settings.drawdownThreshold}
                  onChange={e => updateSettings({ drawdownThreshold: parseFloat(e.target.value) })}
                  className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded px-3 py-2 text-gray-900 dark:text-zinc-200 outline-none focus:border-accent transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 dark:text-zinc-400 mb-2">Quant Edge Threshold (%)</label>
                <input 
                  type="number" 
                  value={settings.quantEdgeThreshold}
                  onChange={e => updateSettings({ quantEdgeThreshold: parseFloat(e.target.value) })}
                  className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded px-3 py-2 text-gray-900 dark:text-zinc-200 outline-none focus:border-accent transition-colors"
                />
                <p className="text-[9px] text-gray-400 dark:text-zinc-600 mt-1">Minimum edge required to surface a Quant Mode pick.</p>
              </div>
            </div>
          </section>
        </div>

        {/* Aesthetics Column */}
        <div className="space-y-6">
          <section className="bg-white dark:bg-zinc-900/50 border border-gray-200 dark:border-zinc-800 rounded-xl p-6 transition-colors">
            <h3 className="text-[10px] uppercase font-bold text-gray-500 dark:text-zinc-500 tracking-widest mb-6 flex items-center gap-2">
              <Palette size={14} className="text-accent" />
              Interface & Theme
            </h3>
            <div className="space-y-6">
              <div className="space-y-3">
                <label className="block text-xs font-medium text-gray-600 dark:text-zinc-400">Color Appearance</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['dark', 'light', 'system'] as const).map(t => (
                    <button 
                      key={t}
                      onClick={() => updateSettings({ theme: t })}
                      className={cn(
                        "py-2 rounded border text-[10px] font-bold uppercase tracking-widest transition-all",
                        settings.theme === t 
                          ? "bg-accent/10 border-accent text-accent" 
                          : "bg-gray-50 dark:bg-zinc-950 border-gray-200 dark:border-zinc-800 text-gray-400 dark:text-zinc-600 hover:border-gray-300 dark:hover:border-zinc-700"
                      )}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-medium text-gray-600 dark:text-zinc-400">Terminal Accent</label>
                  {isSandboxActive && (
                    <span className="text-[8px] font-bold text-red-500 uppercase tracking-widest">Locked: Sandbox</span>
                  )}
                </div>
                <div className="flex items-center gap-4">
                  <input 
                    type="color" 
                    value={isSandboxActive ? '#ef4444' : settings.accentColor}
                    disabled={isSandboxActive}
                    onChange={e => updateSettings({ accentColor: e.target.value })}
                    className={cn(
                      "w-12 h-12 rounded cursor-pointer bg-transparent border-none",
                      isSandboxActive && "opacity-50 cursor-not-allowed"
                    )}
                  />
                  <div className="flex-1">
                    <p className="text-[10px] text-gray-500 dark:text-zinc-500 font-mono">{isSandboxActive ? '#EF4444' : settings.accentColor.toUpperCase()}</p>
                    <p className="text-[9px] text-gray-400 dark:text-zinc-600 mt-1 leading-tight">
                      {isSandboxActive 
                        ? "Custom accent applies to Live mode only." 
                        : "Applies to UI borders, active states, and decorative chrome."}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-zinc-800">
                <div className="flex items-center gap-2">
                  <ZapOff size={14} className="text-gray-400 dark:text-zinc-600" />
                  <span className="text-xs font-medium text-gray-600 dark:text-zinc-400">Reduce Motion</span>
                </div>
                <button 
                  onClick={() => updateSettings({ reduceMotion: !settings.reduceMotion })}
                  className={cn(
                    "w-10 h-5 rounded-full transition-colors relative",
                    settings.reduceMotion ? "bg-accent" : "bg-gray-200 dark:bg-zinc-800"
                  )}
                >
                  <div className={cn(
                    "absolute top-1 w-3 h-3 rounded-full bg-white transition-all",
                    settings.reduceMotion ? "left-6" : "left-1"
                  )} />
                </button>
              </div>
            </div>
          </section>
        </div>

        {/* API Column */}
        <div className="space-y-6">
          <section className="bg-white dark:bg-zinc-900/50 border border-gray-200 dark:border-zinc-800 rounded-xl p-6 transition-colors">
            <h3 className="text-[10px] uppercase font-bold text-gray-500 dark:text-zinc-500 tracking-widest mb-6 flex items-center gap-2">
              <Cpu size={14} className="text-accent" />
              TheStatsAPI Linkage
            </h3>
            <div className="space-y-4">
              <div className="flex gap-2">
                <input 
                  type="password" 
                  value={apiKey}
                  onChange={e => setApiKey(e.target.value)}
                  placeholder={isConfigured ? "Key is set (masked)" : "Enter API Key..."}
                  className="flex-1 bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded px-3 py-2 text-gray-900 dark:text-zinc-200 outline-none focus:border-accent transition-colors text-xs"
                />
                <button 
                  onClick={() => configMutation.mutate(apiKey)}
                  disabled={!apiKey || configMutation.isPending}
                  className="px-4 py-2 bg-accent text-white rounded text-[10px] font-bold uppercase tracking-widest hover:opacity-90 disabled:opacity-50 transition-all"
                >
                  {configMutation.isPending ? <RefreshCw className="animate-spin" size={14} /> : "Link"}
                </button>
              </div>
              
              <div className="flex flex-col gap-2">
                <button 
                  onClick={() => testMutation.mutate()}
                  className="w-full py-2 bg-gray-100 dark:bg-zinc-800 text-gray-500 dark:text-zinc-400 text-[10px] font-bold uppercase tracking-widest rounded border border-gray-200 dark:border-zinc-700 hover:bg-gray-200 dark:hover:bg-zinc-700 transition-colors flex items-center justify-center gap-2"
                >
                  {testMutation.isPending && <RefreshCw size={14} className="animate-spin" />}
                  Test Connection
                </button>
                {testResult && (
                  <div className={cn(
                    "flex items-center gap-2 p-2 rounded text-[10px] font-medium border",
                    testResult.ok ? "bg-emerald-50 dark:bg-emerald-900/10 border-emerald-100 dark:border-emerald-900/30 text-emerald-600 dark:text-emerald-400" : "bg-red-50 dark:bg-red-900/10 border-red-100 dark:border-red-900/30 text-red-600 dark:text-red-400"
                  )}>
                    {testResult.ok ? <Check size={14} /> : <X size={14} />}
                    {testResult.ok ? "Connection verified. All systems active." : testResult.error}
                  </div>
                )}
              </div>

              {!isConfigured && (
                <div className="flex gap-2 p-3 bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-900/30 rounded-lg">
                  <AlertCircle size={14} className="text-amber-500 flex-shrink-0" />
                  <p className="text-[9px] text-amber-700 dark:text-amber-400 leading-tight">
                    StatsAPI not linked. Fixture discovery and verified stats are disabled. Connect key to unlock professional data feeds.
                  </p>
                </div>
              )}
              
              {isConfigured && (
                <div className="pt-4 border-t border-gray-100 dark:border-zinc-800">
                  <label className="block text-[10px] uppercase font-bold text-gray-500 dark:text-zinc-500 tracking-widest mb-3">Tracked Competitions</label>
                  <div className="space-y-1 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                    {loadingComps ? (
                      <div className="flex items-center gap-2 text-zinc-500 text-[10px] animate-pulse py-2">
                        <RefreshCw size={12} className="animate-spin" />
                        Synchronizing catalogs...
                      </div>
                    ) : competitionsData?.data?.map((comp: any) => (
                      <button
                        key={comp.id}
                        onClick={() => toggleCompetition(comp.id)}
                        className={cn(
                          "w-full text-left px-3 py-2 rounded border text-[10px] font-medium transition-all flex items-center justify-between group",
                          settings.trackedCompetitionIds?.includes(comp.id)
                            ? "bg-accent/10 border-accent text-accent"
                            : "bg-gray-50 dark:bg-zinc-950 border-gray-100 dark:border-zinc-800 text-gray-500 dark:text-zinc-600 hover:border-gray-200 dark:hover:border-zinc-700"
                        )}
                      >
                        <span className="truncate">{comp.name} ({comp.country})</span>
                        {settings.trackedCompetitionIds?.includes(comp.id) && <Check size={12} />}
                      </button>
                    ))}
                  </div>
                  <p className="text-[9px] text-gray-400 dark:text-zinc-600 mt-2">
                    Only selected competitions will be scanned for upcoming fixtures.
                  </p>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
