import AgentAPI from "apminsight";
AgentAPI.config();

import "dotenv/config";
import http from "http";
import express from "express";
import { attachWebSocketServer } from "./ws/server.js";
import matchesRouter from "./routers/matchesRouter.js";
import commentaryRouter from "./routers/commentaryRouter.js";
import { MatchService, CommentaryService } from "./utils/dependencyInjection.js";
import { securityMiddleware } from "./arcjet.js";

const PORT = process.env.PORT || 8080;
const HOST = process.env.HOST || "0.0.0.0";

const app = express();
const server = http.createServer(app);

app.use(express.json());

app.get("/", (req, res) => {
  res.send("hello world");
});

app.use(securityMiddleware());
app.use("/matches", matchesRouter);
app.use("/matches/:id/commentary", commentaryRouter);

const { broadcastMatchCreated, broadcastCommentary } = attachWebSocketServer(server);
export const matchServices = new MatchService({ broadcastMatchCreated });
export const CommentaryServices = new CommentaryService({ broadcastCommentary });
server.listen(PORT, HOST, err => {
  const baseUrl = HOST === "0.0.0.0" ? `http://localhost:${PORT}` : `http://${HOST}:${PORT}`;
  console.log(`Server is running on ${baseUrl}`);
  console.log(`WebSocket Server is running on ${baseUrl.replace("http", "ws")}/ws`);
});

process.on("SIGTERM", () => server.close());
process.on("SIGINT", () => server.close());
