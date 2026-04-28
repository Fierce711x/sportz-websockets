import { WebSocket, WebSocketServer } from "ws";
import { wsArcjet } from "../arcjet.js";
import { subscriptionMessageSchema, validJsonSchema } from "../validation/jsonMessages.js";

const matchSubscribers = new Map();

function subscribe(matchId, socket) {
  if (!matchSubscribers.has(matchId)) matchSubscribers.set(matchId, new Set());
  matchSubscribers.get(matchId).add(socket);
}

function unsubscribe(matchId, socket) {
  const subscribers = matchSubscribers.get(matchId);

  if (!subscribers) return;

  subscribers.delete(socket);
  if (subscribers.size === 0) matchSubscribers.delete(matchId);
}

function cleanupSubscriptions(socket) {
  for (const matchId of socket.subscriptions) unsubscribe(matchId, socket);
}

function broadcastToMatch(matchId, payload) {
  const subscribers = matchSubscribers.get(matchId);
  if (!subscribers || subscribers.size === 0) return;

  for (const client of subscribers) sendJson(client, payload);
}

function handleSubscriptionMessage(socket, data) {
  const validJson = validJsonSchema.safeParse(data.toString());
  if (!validJson.success) sendJson(socket, { error: validJson.error.message, details: validJson.error.issues });

  const subscriptionMessage = subscriptionMessageSchema.safeParse(JSON.parse(validJson.data));
  if (!subscriptionMessage.success)
    sendJson(socket, { error: "Not Valid Subscription Message", details: subscriptionMessage.error.issues });

  const { type, matchId } = subscriptionMessage.data;
  if (type === "subscribe") {
    subscribe(matchId, socket);
    socket.subscriptions.add(matchId);
    sendJson(socket, { type: "subscribed", matchId });
  } else {
    unsubscribe(matchId, socket);
    socket.subscriptions.delete(matchId);
    sendJson(socket, { type: "unsubscribed", matchId });
  }
}

function sendJson(socket, payload) {
  if (socket.readyState !== WebSocket.OPEN) return;

  socket.send(JSON.stringify(payload));
}

function broadcastToAll(wss, payload) {
  for (const client of wss.clients) client.readyState === WebSocket.OPEN && client.send(JSON.stringify(payload));
}

export function attachWebSocketServer(server) {
  const wss = new WebSocketServer({ noServer: true, path: "/ws", maxPayload: 1024 * 1024 });
  server.on("upgrade", async (req, socket, head) => {
    if (wsArcjet) {
      try {
        const decision = await wsArcjet.protect(req);
        if (decision.isDenied()) {
          if (decision.reason.isRateLimit()) {
            socket.write("HTTP/1.1 429 Too Many Requests\r\n\r\n");
          } else {
            socket.write("HTTP/1.1 403 Forbidden\r\n\r\n");
          }
          socket.destroy();
          return;
        }
      } catch (err) {
        console.error("WS upgrade protection error", err);
        socket.write("HTTP/1.1 500 Internal Server Error\r\n\r\n");
        socket.destroy();
        return;
      }
    }
    wss.handleUpgrade(req, socket, head, ws => {
      wss.emit("connection", ws, req);
    });
  });
  wss.on("connection", async (socket, req) => {
    socket.isAlive = true;
    socket.on("pong", () => {
      socket.isAlive = true;
    });

    socket.subscriptions = new Set();

    socket.on("message", data => {
      handleSubscriptionMessage(socket, data);
    });

    socket.on("error", () => {
      socket.terminate();
    });

    socket.on("close", () => {
      cleanupSubscriptions(socket);
    });

    sendJson(socket, { type: "welcome" });

    socket.on("error", console.error);
  });

  const interval = setInterval(() => {
    wss.clients.forEach(client => {
      if (!client.isAlive) return client.terminate();
      client.isAlive = false;
      client.ping();
    });
  }, 30000);

  server.on("close", () => {
    clearInterval(interval);
    wss.close();
  });

  function broadcastMatchCreated(match) {
    broadcastToAll(wss, { type: "match_created", data: match });
  }

  function broadcastCommentary(matchId, comment) {
    broadcastToMatch(matchId, { type: "commentary", data: comment });
  }
  return { broadcastMatchCreated, broadcastCommentary };
}
