import { LeagueProfile } from '../types';

export function calculateApproxOdds(hitRate: number): number {
  return (1 / (hitRate / 100)) * 1.05;
}

export function isMarketValid(approxOdds: number): boolean {
  return approxOdds >= 1.15 && approxOdds <= 1.80;
}

export function calculateKelly(
  odds: number,
  winProb: number,
  fraction: number,
  maxStakePct: number,
  bankroll: number
): number {
  if (odds <= 1) return 0;
  const b = odds - 1;
  const p = winProb;
  const q = 1 - p;
  
  const fullKelly = (b * p - q) / b;
  const recommendedKelly = Math.max(0, fullKelly * fraction);
  const maxStake = bankroll * (maxStakePct / 100);
  
  return Math.min(bankroll * recommendedKelly, maxStake);
}

export function getWeightedLeagueTendency(league: LeagueProfile) {
  const activeRuns = league.runs;
  if (activeRuns.length === 0) return null;

  const totalSample = activeRuns.reduce((sum, run) => sum + run.sampleSize, 0);
  const reliability = totalSample >= 20 ? 'Reliable' : 'Low Sample';

  const marketTotals: Record<string, number> = {};

  activeRuns.forEach(run => {
    run.tendencies.forEach(t => {
      const [market, rateStr] = t.split(':');
      const rate = parseFloat(rateStr);
      if (!isNaN(rate)) {
        marketTotals[market] = (marketTotals[market] || 0) + (rate * run.sampleSize);
      }
    });
  });

  const weightedTendencies = Object.entries(marketTotals).map(([market, total]) => ({
    market,
    rate: total / totalSample
  }));

  return {
    totalSample,
    reliability,
    weightedTendencies
  };
}
