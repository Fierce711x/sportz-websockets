import { commentary, matches } from "../../db/schema.js";
import { matchIdParamSchema } from "../validation/matches.js";
import { db } from "../../db/db.js";
import { createCommentarySchema, listCommentaryQuerySchema } from "../validation/commentary.js";
import { CommentaryServices } from "../server.js";
import { desc, eq } from "drizzle-orm";
const MAX_LIMIT = 100;

export const getCommentary = async (req, res) => {
  const paramsResult = matchIdParamSchema.safeParse(req.params);
  if (!paramsResult.success) return res.status(400).json({ message: "Not valid params", details: paramsResult.error.issues });

  const queryResult = listCommentaryQuerySchema.safeParse(req.query);
  if (!queryResult.success) return res.status(400).json({ message: "Not valid query", details: queryResult.error.issues });

  try {
    const { id: matchId } = paramsResult.data;
    const { limit = MAX_LIMIT } = queryResult.data;
    const safeLimit = Math.min(limit, MAX_LIMIT);

    const commentaries = await db
      .select()
      .from(commentary)
      .where(eq(commentary.matchId, matchId))
      .orderBy(desc(commentary.createdAt))
      .limit(safeLimit);

    res.status(200).json({ commentaries });
  } catch (err) {
    console.log("Failed to fetch commentary:", err);
    res.status(500).json({ error: "Failed to fetch commentary." });
  }
};

export const createCommentary = async (req, res) => {
  const paramsResult = matchIdParamSchema.safeParse(req.params);
  if (!paramsResult.success) return res.status(400).json({ message: "Not Valid Params", details: paramsResult.error.issues });

  const bodyResult = createCommentarySchema.safeParse(req.body);
  if (!bodyResult.success) return res.status(400).json({ message: "Not Valid Body", details: bodyResult.error.issues });

  const { id: matchId } = paramsResult.data;
  const { minute, ...rest } = bodyResult.data;

  const existingMatches = await db.select().from(matches).where(eq(matches.id, matchId));
  if (existingMatches.length === 0) return res.status(400).json({ message: "No Match with this ID" });

  try {
    const [comment] = await db
      .insert(commentary)
      .values({ matchId: matchId, minute, ...rest })
      .returning();

    CommentaryServices.commentaryCreated(matchId, comment);

    res.status(201).json({ data: comment });
  } catch (err) {
    console.log("Failed to create commentary:", err);
    res.status(500).json({ error: "Failed to create commentary." });
  }
};
