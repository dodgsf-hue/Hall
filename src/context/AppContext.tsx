import React, { createContext, useContext, useState, useEffect } from 'react';
import { AppSettings, LeagueProfile, Bet, View } from '../types';
import { useSandbox } from './SandboxContext';
import { getStorageKey } from '../lib/storage';

interface AppContextType {
  settings: AppSettings;
  updateSettings: (settings: Partial<AppSettings>) => void;
  leagues: LeagueProfile[];
  addLeague: (league: LeagueProfile) => void;
  updateLeague: (league: LeagueProfile) => void;
  bets: Bet[];
  addBet: (bet: Bet) => void;
  updateBet: (bet: Bet) => void;
  currentView: View;
  setView: (view: View) => void;
  analysisTarget: any | null;
  setAnalysisTarget: (target: any | null) => void;
  saveData: () => void;
}

const defaultSettings: AppSettings = {
  bankroll: 1000,
  kellyFraction: 0.25,
  maxStakePct: 5,
  drawdownThreshold: 15,
  theme: 'dark',
  accentColor: '#0ea5e9',
  reduceMotion: false,
  trackedCompetitionIds: [],
  quantEdgeThreshold: 5,
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const { isSandboxActive } = useSandbox();
  
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [leagues, setLeagues] = useState<LeagueProfile[]>([]);
  const [bets, setBets] = useState<Bet[]>([]);
  const [currentView, setView] = useState<View>('Dashboard');
  const [analysisTarget, setAnalysisTarget] = useState<any | null>(null);

  // Load from localStorage on mount
  useEffect(() => {
    const settingsKey = getStorageKey('settings', isSandboxActive);
    const leaguesKey = getStorageKey('leagues', isSandboxActive); // Shared
    const betsKey = getStorageKey('bets', isSandboxActive);

    const storedSettings = localStorage.getItem(settingsKey);
    const storedLeagues = localStorage.getItem(leaguesKey);
    const storedBets = localStorage.getItem(betsKey);

    if (storedSettings) setSettings(JSON.parse(storedSettings));
    if (storedLeagues) setLeagues(JSON.parse(storedLeagues));
    if (storedBets) setBets(JSON.parse(storedBets));
  }, [isSandboxActive]);

  const saveData = () => {
    // Re-derive keys fresh before writes
    const settingsKey = getStorageKey('settings', isSandboxActive);
    const leaguesKey = getStorageKey('leagues', isSandboxActive);
    const betsKey = getStorageKey('bets', isSandboxActive);

    localStorage.setItem(settingsKey, JSON.stringify(settings));
    localStorage.setItem(leaguesKey, JSON.stringify(leagues));
    localStorage.setItem(betsKey, JSON.stringify(bets));
  };

  const updateSettings = (newSettings: Partial<AppSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  const addLeague = (league: LeagueProfile) => {
    setLeagues(prev => [...prev, league]);
  };

  const updateLeague = (updated: LeagueProfile) => {
    setLeagues(prev => prev.map(l => l.id === updated.id ? updated : l));
  };

  const addBet = (bet: Bet) => {
    setBets(prev => [bet, ...prev]);
  };

  const updateBet = (updated: Bet) => {
    setBets(prev => prev.map(b => b.id === updated.id ? updated : b));
  };

  return (
    <AppContext.Provider value={{
      settings, updateSettings,
      leagues, addLeague, updateLeague,
      bets, addBet, updateBet,
      currentView, setView,
      analysisTarget, setAnalysisTarget,
      saveData
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
}
