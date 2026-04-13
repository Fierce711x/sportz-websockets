import express from "express";
import { createMatchSchema, listMatchesQuerySchema } from "../validation/matches.js";
import { db } from "../../db/db.js";
import { matches } from "../../db/schema.js";
import { getMatchStatus } from "../utils/match-status.js";
import { desc } from "drizzle-orm";
const matchesRouter = express.Router();
const MAX_LIMIT = 100;
matchesRouter.get("/", async (req, res) => {
  const parsed = listMatchesQuerySchema.safeParse(req.query);

  if (!parsed.success) return res.status(400).json({ error: "invalid query.", details: JSON.stringify(parsed.error) });

  const limit = Math.min(parsed.data.limit ?? 50, MAX_LIMIT);
  try {
    const data = await db.select().from(matches).orderBy(desc(matches.createdAt)).limit(limit);
    res.status(200).json({ data });
  } catch (e) {
    res.status(404).json({ error: "failed to list matches." });
  }
});

matchesRouter.post("/", async (req, res) => {
  const parsed = createMatchSchema.safeParse(req.body);

  if (!parsed.success) return res.status(400).json({ error: "invalid payload.", details: JSON.stringify(parsed.error) });

  const {
    data: { startTime, endTime, homeScore, awayScore },
  } = parsed;

  const values = {
    ...parsed.data,
    startTime: new Date(startTime),
    endTime: new Date(endTime),
    homeScore: homeScore ?? 0,
    awayScore: awayScore ?? 0,
    status: getMatchStatus(startTime, endTime),
  };

  try {
    const [event] = await db.insert(matches).values(values).returning();
    res.status(201).json({ data: event });
  } catch (e) {
    res.status(500).json({ error: "failed to create match.", details: JSON.stringify(e) });
  }
});

export default matchesRouter;
