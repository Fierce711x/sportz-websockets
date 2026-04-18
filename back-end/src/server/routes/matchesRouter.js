import express from "express";
import { createMatchSchema, listMatchesQuerySchema } from "../validation/matches.js";
import { db } from "../../db/db.js";
import { matches } from "../../db/schema.js";
import { getMatchStatus } from "../utils/match-status.js";
import { desc } from "drizzle-orm";
import { getAllMatches, createMatch } from "../controllers/matchesController.js";
const matchesRouter = express.Router();
const MAX_LIMIT = 100;
matchesRouter.get("/", getAllMatches);

matchesRouter.post("/", createMatch);

export default matchesRouter;
