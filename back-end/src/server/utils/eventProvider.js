import { EventEmitter } from "events";
export default class EventProvider {
  static #_instance = null;
  static get instance() {
    return this.#_instance;
  }
  static set instance(instance) {
    if (this.#_instance) return;
    this.#_instance = instance;
  }
  #_eventEmmiter;
  constructor() {
    if (EventProvider.instance) return EventProvider.instance;
    this.#_eventEmmiter = new EventEmitter();
    EventProvider.instance = this;
  }

  get eventEmitter() {
    return this.#_eventEmmiter;
  }
}
