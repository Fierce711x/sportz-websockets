import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { WebSocket } from "ws";
const socket = new WebSocket("ws://localhost:8080");
const rl = readline.createInterface({ input, output });
async function sendMessage() {
  try {
    const message = await rl.question("> ");
    if (socket.readyState === socket.OPEN) socket.send(message);
  } catch (err) {
    if (err.name === "AbortError") {
      console.log("\nClosing connection...");
      socket.close();
      rl.close();
      process.exit(0);
    } else {
      console.error("An unexpected error occurred:", err);
    }
  }
}

socket.onmessage = (event) => {
  process.stdout.write(`\r--> message from server: ${event.data}\n> `);
};

socket.onopen = async () => {
  while (socket.readyState === socket.OPEN) {
    await sendMessage();
  }
};

socket.onerror = (err) => {
  console.log("error: ", err);
};

socket.onclose = () => {
  console.log("\n connection down");
  rl.close();
};
