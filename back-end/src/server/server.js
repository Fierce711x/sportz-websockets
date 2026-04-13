import "dotenv/config";
import express from "express";
import matchesRouter from "./routes/matchesRouter.js";
const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.send("hello world");
});
app.use("/matches", matchesRouter);

app.listen(8080, err => {
  console.log("server running");
});

// const server = http.createServer(app);
// import { WebSocket, WebSocketServer } from "ws";
// const wss = new WebSocketServer({ server });
// const clients = new Map();
// let id = 1;
// wss.on("connection", (socket, req) => {
//   const clientId = id++;
//   clients.set(clientId, socket);
//   socket.on("message", (data) => {
//     const string = data.toString();
//     const [message, clientId] = string.split(":");
//     const client = clients.get(Number(clientId));
//     console.log(message);
//     if (client && client.readyState === client.OPEN)
//       client.send(
//         `message from ${+clientId === 1 ? "eyad" : "mohamed"}: ${message}`,
//       );
//   });
//   socket.on("close", () => {
//     console.log("connection closed");
//     socket.send("connection closed");
//   });
//   socket.on("error", (err) => {
//     console.log(err);
//   });
// });
// server.listen(8080, (err) => {
//   console.log("server running");
// });
