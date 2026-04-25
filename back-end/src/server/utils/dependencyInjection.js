import EventProvider from "./eventProvider.js";
export class MatchService {
  #broadcastMatchCreated;
  #eventEmitter;
  constructor({ broadcastMatchCreated }, events = new EventProvider()) {
    this.#eventEmitter = events.eventEmitter;
    this.#broadcastMatchCreated = broadcastMatchCreated;
    this.listen();
  }

  listen() {
    this.#eventEmitter.on("match_created", ({ match }) => this.#broadcastMatchCreated(match));
  }

  matchCreated(match) {
    this.#eventEmitter.emit("match_created", { match });
  }
}
