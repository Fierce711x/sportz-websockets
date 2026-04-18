export class MatchService {
  #broadcastMatchCreated;
  constructor({ broadcastMatchCreated }) {
    this.#broadcastMatchCreated = broadcastMatchCreated;
  }

  broadcastCreatedMatch(match) {
    this.#broadcastMatchCreated(match);
  }
}
