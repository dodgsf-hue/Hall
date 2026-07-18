/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Tier = 'Elite' | 'Authorized' | 'Allowed' | 'Skip' | 'Reject' | 'Value Trade';

export interface LeagueRun {
  id: string;
  date: string;
  sampleSize: number;
  tendencies: string[]; // format "Market:Rate%"
  notes?: string;
}

export interface LeagueProfile {
  id: string;
  name: string;
  isArchived: boolean;
  runs: LeagueRun[];
}

export interface QuantRecord {
  id: string;
  timestamp: string;
  fixture: string;
  competition: string;
  date: string;
  market: string;
  modelProb: number;
  impliedProb: number;
  edge: number;
  odds: number;
  stake: number;
  status: 'Value Trade' | 'Skip';
}

export interface Bet {
  id: string;
  date: string;
  fixture: string;
  league?: string;
  market: string;
  odds: number;
  modelProb: number;
  impliedProb: number;
  edge: number;
  stake: number;
  status: 'pending' | 'won' | 'lost' | 'void';
  closingOdds?: number;
  clv?: number;
  tier?: Tier;
  userNotes?: string;
}

export interface AppSettings {
  bankroll: number;
  kellyFraction: number;
  maxStakePct: number;
  drawdownThreshold: number;
  theme: 'dark' | 'light' | 'system';
  accentColor: string;
  reduceMotion: boolean;
  trackedCompetitionIds: string[];
  quantEdgeThreshold: number;
}

export interface QuantPrediction {
  matchId: string;
  homeExpectedGoals: number;
  awayExpectedGoals: number;
  outcomeProbabilities: {
    homeWin: number;
    draw: number;
    awayWin: number;
  };
  goalLineProbabilities: {
    over05: number;
    over15: number;
    over25: number;
    over35: number;
  };
  bttsYesProbability: number;
  injuries: {
    home: any[];
    away: any[];
  };
  dataQuality: "full" | "fallback";
}

export type View = 'Dashboard' | 'Analyzer' | 'Scanner' | 'Leagues' | 'Ledger' | 'Settings';
