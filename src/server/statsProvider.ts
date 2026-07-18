import axios from "axios";
import NodeCache from "node-cache";
import { format, addDays, subYears } from "date-fns";
import fs from "fs";
import path from "path";

const cache = new NodeCache();
const BASE_URL = "https://api.thestatsapi.com/api";
const CONFIG_PATH = path.join(process.cwd(), "data", "config.json");

const getClient = () => {
  let token = process.env.THESTATSAPI_KEY;
  
  if (!token && fs.existsSync(CONFIG_PATH)) {
    try {
      const config = JSON.parse(fs.readFileSync(CONFIG_PATH, "utf-8"));
      token = config.THESTATSAPI_KEY;
    } catch (e) {
      console.error("Error reading config.json", e);
    }
  }

  return axios.create({
    baseURL: BASE_URL,
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

export function saveApiKey(key: string) {
  const dir = path.dirname(CONFIG_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(CONFIG_PATH, JSON.stringify({ THESTATSAPI_KEY: key }));
  // Clear cache that might be invalid
  cache.flushAll();
}

export function isConfigured() {
  if (process.env.THESTATSAPI_KEY) return true;
  if (fs.existsSync(CONFIG_PATH)) {
    try {
      const config = JSON.parse(fs.readFileSync(CONFIG_PATH, "utf-8"));
      return !!config.THESTATSAPI_KEY;
    } catch {
      return false;
    }
  }
  return false;
}

export async function getCompetitions() {
  const cacheKey = "competitions";
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const client = getClient();
  let allCompetitions: any[] = [];
  let page = 1;
  let totalPages = 1;

  try {
    while (page <= totalPages) {
      const response = await client.get("/football/competitions", {
        params: { 
          page, 
          per_page: 100,
          type: 'league' // Structural filter for major competition types
        }
      });
      
      if (response.data && response.data.data) {
        allCompetitions = [...allCompetitions, ...response.data.data];
        totalPages = response.data.meta.total_pages;
        page++;
      } else {
        break;
      }

      // 100ms throttle between requests to avoid rate limits
      if (page <= totalPages) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    }
  } catch (error) {
    console.error("Error fetching competitions, returning partial data:", error);
    // If we have some data, we return it instead of failing
    if (allCompetitions.length === 0) throw error;
  }

  // Sort alphabetically
  allCompetitions.sort((a, b) => a.name.localeCompare(b.name));

  cache.set(cacheKey, allCompetitions, 3600); // 1 hour
  return allCompetitions;
}

export async function getFixtures(competitionIds: string[], days: number = 3) {
  const today = format(new Date(), "yyyy-MM-dd");
  const end = format(addDays(new Date(), days), "yyyy-MM-dd");
  const cacheKey = `fixtures-${competitionIds.join(",")}-${days}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const client = getClient();
  const promises = competitionIds.map(id => 
    client.get("/football/matches", {
      params: {
        competition_id: id,
        status: "scheduled",
        date_from: today,
        date_to: end,
        per_page: 100
      }
    })
  );

  const results = await Promise.all(promises);
  const flatMatches = results.flatMap(r => r.data.data).sort((a: any, b: any) => 
    new Date(a.utc_date).getTime() - new Date(b.utc_date).getTime()
  );

  cache.set(cacheKey, flatMatches, 900); // 15 mins
  return flatMatches;
}

export async function getMatchDetail(matchId: string) {
  const cacheKey = `match-${matchId}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const client = getClient();
  const matchRes = await client.get(`/football/matches/${matchId}`);
  const match = matchRes.data.data;

  const [stats, lineups, homeInjuries, awayInjuries] = await Promise.all([
    client.get(`/football/matches/${matchId}/stats`).catch(() => ({ data: { data: null } })),
    client.get(`/football/matches/${matchId}/lineups`).catch(() => ({ data: { data: null } })),
    client.get(`/football/teams/${match.home_team.id}/injuries-suspensions`).catch(() => ({ data: { data: [] } })),
    client.get(`/football/teams/${match.away_team.id}/injuries-suspensions`).catch(() => ({ data: { data: [] } }))
  ]);

  const result = {
    detail: match,
    stats: stats.data.data,
    lineups: lineups.data.data,
    homeInjuries: homeInjuries.data.data,
    awayInjuries: awayInjuries.data.data
  };

  cache.set(cacheKey, result, 900); // 15 mins
  return result;
}

export async function getTeamForm(teamId: string, seasonId: string) {
  const cacheKey = `form-${teamId}-${seasonId}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const client = getClient();
  const response = await client.get(`/football/teams/${teamId}/stats`, {
    params: { season_id: seasonId }
  });

  cache.set(cacheKey, response.data.data, 900); // 15 mins
  return response.data.data;
}

export async function getH2H(teamA: string, teamB: string) {
  const cacheKey = `h2h-${teamA}-${teamB}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const client = getClient();
  const twoYearsAgo = format(subYears(new Date(), 2), "yyyy-MM-dd");
  
  const response = await client.get("/football/matches", {
    params: {
      team_id: teamA,
      status: "finished",
      date_from: twoYearsAgo,
      per_page: 50
    }
  });

  const matches = response.data.data.filter((m: any) => 
    m.home_team.id === teamB || m.away_team.id === teamB
  ).slice(0, 10);

  cache.set(cacheKey, matches, 3600); // 1 hour
  return matches;
}

export async function getStandings(competitionId: string, seasonId: string) {
  const cacheKey = `standings-${competitionId}-${seasonId}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const client = getClient();
  const response = await client.get(`/football/competitions/${competitionId}/seasons/${seasonId}/standings`);

  cache.set(cacheKey, response.data.data, 3600); // 1 hour
  return response.data.data;
}

export async function getLeagueTendencies(competitionId: string, seasonId: string) {
  const cacheKey = `tendencies-${competitionId}-${seasonId}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const client = getClient();
  const seasonIds = seasonId.split(",");
  
  let allMatches: any[] = [];
  
  for (const sId of seasonIds) {
    let page = 1;
    let totalPages = 1;
    
    while (page <= totalPages) {
      const response = await client.get("/football/matches", {
        params: {
          competition_id: competitionId,
          season_id: sId,
          status: "finished",
          page,
          per_page: 100
        }
      });
      
      allMatches = [...allMatches, ...response.data.data];
      totalPages = response.data.meta.total_pages;
      page++;
    }
  }

  if (allMatches.length === 0) return null;

  const sampleSize = allMatches.length;
  let homeWins = 0, draws = 0, awayWins = 0, btts = 0;
  let over15 = 0, over25 = 0, over35 = 0;

  allMatches.forEach(m => {
    const h = m.score.home;
    const a = m.score.away;
    const total = h + a;

    if (h > a) homeWins++;
    else if (h < a) awayWins++;
    else draws++;

    if (h > 0 && a > 0) btts++;
    if (total > 1.5) over15++;
    if (total > 2.5) over25++;
    if (total > 3.5) over35++;
  });

  const pct = (val: number) => Math.round((val / sampleSize) * 100);

  const result = {
    competitionId,
    seasonId,
    sampleSize,
    tendencies: [
      `Home Win: ${pct(homeWins)}%`,
      `Draw: ${pct(draws)}%`,
      `Away Win: ${pct(awayWins)}%`,
      `BTTS: ${pct(btts)}%`,
      `Over 1.5 Goals: ${pct(over15)}%`,
      `Under 1.5 Goals: ${100 - pct(over15)}%`,
      `Over 2.5 Goals: ${pct(over25)}%`,
      `Under 2.5 Goals: ${100 - pct(over25)}%`,
      `Over 3.5 Goals: ${pct(over35)}%`,
      `Under 3.5 Goals: ${100 - pct(over35)}%`
    ]
  };

  cache.set(cacheKey, result, 3600); // 1 hour
  return result;
}

export async function predictMatch(matchId: string) {
  const cacheKey = `predict-${matchId}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const client = getClient();
  const matchRes = await client.get(`/football/matches/${matchId}`);
  const match = matchRes.data.data;
  
  const competitionId = match.competition.id;
  const seasonId = match.season.id;
  const homeTeamId = match.home_team.id;
  const awayTeamId = match.away_team.id;

  // 1. Fetch League-wide Avg
  const standings = await getStandings(competitionId, seasonId);
  if (!standings) throw new Error("Standings not available for prediction");

  const totalGoals = standings.reduce((acc: number, team: any) => acc + team.goals_for, 0);
  const totalMatches = standings.reduce((acc: number, team: any) => acc + team.matches_played, 0);
  const leagueAvgGoalsPerTeam = totalGoals / totalMatches;

  // 2. Fetch Last 30 finished matches for both teams to get 15 home/away samples
  const [homeTeamMatchesRes, awayTeamMatchesRes, homeInjuriesRes, awayInjuriesRes] = await Promise.all([
    client.get("/football/matches", {
      params: { team_id: homeTeamId, status: "finished", per_page: 50 }
    }),
    client.get("/football/matches", {
      params: { team_id: awayTeamId, status: "finished", per_page: 50 }
    }),
    client.get(`/football/teams/${homeTeamId}/injuries-suspensions`).catch(() => ({ data: { data: [] } })),
    client.get(`/football/teams/${awayTeamId}/injuries-suspensions`).catch(() => ({ data: { data: [] } }))
  ]);

  const homeMatches = homeTeamMatchesRes.data.data.filter((m: any) => m.home_team.id === homeTeamId).slice(0, 15);
  const awayMatches = awayTeamMatchesRes.data.data.filter((m: any) => m.away_team.id === awayTeamId).slice(0, 15);

  let dataQuality: "full" | "fallback" = "full";
  let homeAvgGoalsFor, homeAvgGoalsAgainst, awayAvgGoalsFor, awayAvgGoalsAgainst;

  if (homeMatches.length >= 5 && awayMatches.length >= 5) {
    homeAvgGoalsFor = homeMatches.reduce((acc: number, m: any) => acc + m.score.home, 0) / homeMatches.length;
    homeAvgGoalsAgainst = homeMatches.reduce((acc: number, m: any) => acc + m.score.away, 0) / homeMatches.length;
    awayAvgGoalsFor = awayMatches.reduce((acc: number, m: any) => acc + m.score.away, 0) / awayMatches.length;
    awayAvgGoalsAgainst = awayMatches.reduce((acc: number, m: any) => acc + m.score.home, 0) / awayMatches.length;
  } else {
    dataQuality = "fallback";
    // Fallback to overall standings stats if match history is thin
    const homeStats = standings.find((s: any) => s.team.id === homeTeamId);
    const awayStats = standings.find((s: any) => s.team.id === awayTeamId);
    homeAvgGoalsFor = homeStats.goals_for / homeStats.matches_played;
    homeAvgGoalsAgainst = homeStats.goals_against / homeStats.matches_played;
    awayAvgGoalsFor = awayStats.goals_for / awayStats.matches_played;
    awayAvgGoalsAgainst = awayStats.goals_against / awayStats.matches_played;
  }

  // 3. Expected Goals (λ)
  const homeAttackStrength = homeAvgGoalsFor / leagueAvgGoalsPerTeam;
  const awayDefenseWeakness = awayAvgGoalsAgainst / leagueAvgGoalsPerTeam;
  const homeExpectedGoals = leagueAvgGoalsPerTeam * homeAttackStrength * awayDefenseWeakness;

  const awayAttackStrength = awayAvgGoalsFor / leagueAvgGoalsPerTeam;
  const homeDefenseWeakness = homeAvgGoalsAgainst / leagueAvgGoalsPerTeam;
  const awayExpectedGoals = leagueAvgGoalsPerTeam * awayAttackStrength * homeDefenseWeakness;

  // Poisson Distribution
  const factorial = (n: number): number => {
    if (n === 0 || n === 1) return 1;
    let res = 1;
    for (let i = 2; i <= n; i++) res *= i;
    return res;
  };

  const poisson = (k: number, lambda: number): number => {
    return (Math.pow(lambda, k) * Math.exp(-lambda)) / factorial(k);
  };

  const maxGoals = 6;
  let homeWinProb = 0, drawProb = 0, awayWinProb = 0, bttsProb = 0;
  const totalGoalProbs: { [key: number]: number } = {};

  for (let i = 0; i <= maxGoals; i++) {
    for (let j = 0; j <= maxGoals; j++) {
      const prob = poisson(i, homeExpectedGoals) * poisson(j, awayExpectedGoals);
      if (i > j) homeWinProb += prob;
      else if (i < j) awayWinProb += prob;
      else drawProb += prob;
      if (i > 0 && j > 0) bttsProb += prob;
      const total = i + j;
      totalGoalProbs[total] = (totalGoalProbs[total] || 0) + prob;
    }
  }

  const result = {
    matchId,
    homeExpectedGoals,
    awayExpectedGoals,
    outcomeProbabilities: {
      homeWin: homeWinProb,
      draw: drawProb,
      awayWin: awayWinProb
    },
    goalLineProbabilities: {
      over05: Object.entries(totalGoalProbs).filter(([k]) => Number(k) > 0.5).reduce((a, b) => a + b[1], 0),
      over15: Object.entries(totalGoalProbs).filter(([k]) => Number(k) > 1.5).reduce((a, b) => a + b[1], 0),
      over25: Object.entries(totalGoalProbs).filter(([k]) => Number(k) > 2.5).reduce((a, b) => a + b[1], 0),
      over35: Object.entries(totalGoalProbs).filter(([k]) => Number(k) > 3.5).reduce((a, b) => a + b[1], 0)
    },
    bttsYesProbability: bttsProb,
    injuries: {
      home: homeInjuriesRes.data.data || [],
      away: awayInjuriesRes.data.data || []
    },
    dataQuality
  };

  cache.set(cacheKey, result, 900); // 15 mins
  return result;
}

export async function testConnection() {
  const client = getClient();
  try {
    await client.get("/football/competitions", { params: { per_page: 1 } });
    return { ok: true };
  } catch (error: any) {
    return { ok: false, error: error.response?.data?.error?.message || error.message };
  }
}
