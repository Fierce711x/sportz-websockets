import { listMatchesQuerySchema, createMatchSchema } from "../validation/matches.js";
import { getMatchStatus } from "../utils/match-status.js";
import { desc } from "drizzle-orm";
import { matches } from "../../db/schema.js";
import { db } from "../../db/db.js";
import { matchServices } from "../server.js";
const MAX_LIMIT = 100;
export async function getAllMatches(req, res) {
  const parsed = listMatchesQuerySchema.safeParse(req.query);

  if (!parsed.success) return res.status(400).json({ error: "invalid query.", details: parsed.error.issues });

  const limit = Math.min(parsed.data.limit ?? 50, MAX_LIMIT);
  try {
    const data = await db.select().from(matches).orderBy(desc(matches.createdAt)).limit(limit);
    res.status(200).json({ data });
  } catch (e) {
    res.status(404).json({ error: "failed to list matches." });
  }
}

export async function createMatch(req, res) {
  const parsed = createMatchSchema.safeParse(req.body);

  if (!parsed.success) return res.status(400).json({ error: "invalid payload.", details: parsed.error.issues });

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
    matchServices.broadcastCreatedMatch(event);
    res.status(201).json({ data: event });
  } catch (e) {
    res.status(500).json({ error: "failed to create match." });
  }
}
