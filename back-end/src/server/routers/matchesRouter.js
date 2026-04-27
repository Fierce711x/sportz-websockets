import express from "express";
import { getAllMatches, createMatch } from "../controllers/matchesController.js";
const matchesRouter = express.Router();

matchesRouter.get("/", getAllMatches);

matchesRouter.post("/", createMatch);

export default matchesRouter;
