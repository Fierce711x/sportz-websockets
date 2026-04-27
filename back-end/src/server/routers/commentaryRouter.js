import { Router } from "express";
import { getCommentary, createCommentary } from "../controllers/commentaryController.js";

const commentaryRouter = Router({ mergeParams: true });

commentaryRouter.post("/", createCommentary);

commentaryRouter.get("/", getCommentary);

export default commentaryRouter;
