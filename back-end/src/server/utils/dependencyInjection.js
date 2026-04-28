import EventProvider from "./eventProvider.js";
export class MatchService {
  #broadcastMatchCreated;
  #eventEmitter;
  constructor({ broadcastMatchCreated }, eventProvider = new EventProvider()) {
    this.#eventEmitter = eventProvider.eventEmitter;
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

export class CommentaryService {
  #broadcastCommentary;
  #eventEmitter;
  constructor({ broadcastCommentary }, eventProvider = new EventProvider()) {
    this.#eventEmitter = eventProvider.eventEmitter;
    this.#broadcastCommentary = broadcastCommentary;
    this.listen();
  }

  listen() {
    this.#eventEmitter.on("commentary_created", ({ matchId, comment }) => this.#broadcastCommentary(matchId, comment));
  }

  commentaryCreated(matchId, comment) {
    this.#eventEmitter.emit("commentary_created", { matchId, comment });
  }
}
