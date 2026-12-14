#!/usr/bin/env node
/**
 * GAIA CORE v0.1.0
 * Event bus + capability registry + ADAM gated evolution.
 * Run: node gaia.mjs --self-test
 */
export class EventBus {
  #listeners = new Map();
  on(topic, handler) {
    if (typeof handler !== "function") throw new TypeError("handler must be a function");
    const list = this.#listeners.get(topic) ?? []; list.push(handler); this.#listeners.set(topic,list);
    return () => this.#listeners.set(topic,(this.#listeners.get(topic)??[]).filter(x=>x!==handler));
  }
  emit(topic, event) { return (this.#listeners.get(topic)??[]).map(handler=>handler(event)); }
}
export class GaiaCore {
  constructor() { this.bus = new EventBus(); this.modules = new Map(); this.phase = "OBSERVE"; }
  register(name, module) {
    if (!/^[a-z][a-z0-9-]{1,48}$/.test(name)) throw new Error("invalid module name");
    if (this.modules.has(name)) throw new Error("module already registered");
    this.modules.set(name,Object.freeze({name,version:module.version??"0.0.0",capabilities:[...(module.capabilities??[])]}));
    this.bus.emit("module.registered",{name}); return this.modules.get(name);
  }
  transition(next, evidence = {}) {
    const allowed = { OBSERVE:"PROPOSE", PROPOSE:"VALIDATE", VALIDATE:"PROMOTE", PROMOTE:"OBSERVE" };
    if (allowed[this.phase] !== next) throw new Error(`invalid transition ${this.phase} -> ${next}`);
    if (next === "PROMOTE" && evidence.validated !== true) throw new Error("promotion requires validated evidence");
    const previous = this.phase; this.phase = next;
    this.bus.emit("phase.changed",{previous,next,evidence}); return this.phase;
  }
  status() { return {phase:this.phase,modules:[...this.modules.values()]}; }
}
if (process.argv.includes("--self-test")) {
  const core=new GaiaCore(); let seen=0; core.bus.on("module.registered",()=>seen++);
  core.register("chronosphere",{version:"0.1.0",capabilities:["event-ledger"]});
  core.transition("PROPOSE"); core.transition("VALIDATE"); core.transition("PROMOTE",{validated:true});
  if(seen!==1 || core.status().phase!=="PROMOTE") throw new Error("core self-test failed");
  console.log("GAIA_CORE_SELF_TEST=PASS",JSON.stringify(core.status()));
}