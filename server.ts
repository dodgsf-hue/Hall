import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import * as statsProvider from "./src/server/statsProvider";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // TheStatsAPI Routes
  const checkConfig = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (!statsProvider.isConfigured()) {
      return res.json({ configured: false });
    }
    next();
  };

  app.get("/api/hall/test-connection", async (req, res) => {
    const result = await statsProvider.testConnection();
    res.json(result);
  });

  app.post("/api/hall/config", async (req, res) => {
    try {
      const { key } = req.body;
      if (!key) return res.status(400).json({ error: "Key is required" });
      statsProvider.saveApiKey(key);
      res.json({ ok: true });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get("/api/hall/competitions", checkConfig, async (req, res) => {
    try {
      const data = await statsProvider.getCompetitions();
      res.json(data);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get("/api/hall/fixtures", checkConfig, async (req, res) => {
    try {
      const compIds = (req.query.competitionIds as string || "").split(",").filter(Boolean);
      const days = parseInt(req.query.days as string) || 3;
      const data = await statsProvider.getFixtures(compIds, days);
      res.json(data);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get("/api/hall/match/:matchId", checkConfig, async (req, res) => {
    try {
      const data = await statsProvider.getMatchDetail(req.params.matchId);
      res.json(data);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get("/api/hall/predict/:matchId", checkConfig, async (req, res) => {
    try {
      const data = await statsProvider.predictMatch(req.params.matchId);
      res.json(data);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get("/api/hall/team/:teamId/form", checkConfig, async (req, res) => {
    try {
      const data = await statsProvider.getTeamForm(req.params.teamId, req.query.seasonId as string);
      res.json(data);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get("/api/hall/h2h", checkConfig, async (req, res) => {
    try {
      const data = await statsProvider.getH2H(req.query.teamA as string, req.query.teamB as string);
      res.json(data);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get("/api/hall/standings/:competitionId/:seasonId", checkConfig, async (req, res) => {
    try {
      const data = await statsProvider.getStandings(req.params.competitionId, req.params.seasonId);
      res.json(data);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get("/api/hall/league-tendencies/:competitionId", checkConfig, async (req, res) => {
    try {
      const data = await statsProvider.getLeagueTendencies(req.params.competitionId, req.query.seasonId as string);
      res.json(data);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
