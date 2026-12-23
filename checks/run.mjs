#!/usr/bin/env node
// Runs the scenarios in checks/scenarios against your implementation. No dependencies; Node 20 or later.
//
//   node checks/run.mjs [--only <text>] [--jobs <n>] [--verbose] -- <command that starts your driver>
//
// DRIVER.md says what the command has to speak. Each scenario gets a process of its own and an empty STATE_DIR.

import { spawn } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";

const RESPONSE_TIMEOUT_MS = Number(process.env.CHECK_TIMEOUT_MS ?? 15_000);
const here = dirname(fileURLToPath(import.meta.url));

const args = process.argv.slice(2);
const split = args.indexOf("--");
if (split === -1 || split === args.length - 1) {
  console.error("usage: node checks/run.mjs [--only <text>] [--jobs <n>] [--verbose] -- <driver command> [args]");
  process.exit(2);
}
const options = args.slice(0, split);
const command = args.slice(split + 1);
const valueOf = (name) => (options.includes(name) ? options[options.indexOf(name) + 1] : undefined);
const only = valueOf("--only");
const jobs = Number(valueOf("--jobs") ?? 4);
const verbose = options.includes("--verbose");

/** The driver process of one scenario. `crash` kills it without a word and starts it again on the same state. */
class Driver {
  constructor(stateDir) {
    this.stateDir = stateDir;
    this.stderr = "";
    this.start();
  }
  start() {
    this.child = spawn(command[0], command.slice(1), { env: { ...process.env, STATE_DIR: this.stateDir }, stdio: ["pipe", "pipe", "pipe"] });
    this.waiting = undefined;
    this.exited = new Promise((resolve) => this.child.once("close", resolve));
    this.child.once("error", (error) => this.fail(`the driver did not start: ${error.message}`));
    this.child.once("close", (code) => this.fail(`the driver exited (${code})`));
    this.child.stdin.on("error", () => {});
    this.child.stderr.on("data", (chunk) => (this.stderr = (this.stderr + chunk).slice(-4_000)));
    createInterface({ input: this.child.stdout }).on("line", (line) => {
      if (line.trim() === "") return;
      const waiting = this.waiting;
      this.waiting = undefined;
      if (waiting === undefined) return;
      try {
        waiting.resolve(JSON.parse(line));
      } catch {
        waiting.reject(new Error(`the driver wrote a line that is not JSON: ${line.slice(0, 200)}`));
      }
    });
  }
  fail(why) {
    this.waiting?.reject(new Error(why));
    this.waiting = undefined;
  }
  call(request) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => this.fail(`no response in ${RESPONSE_TIMEOUT_MS} ms to ${JSON.stringify(request)}`), RESPONSE_TIMEOUT_MS);
      this.waiting = {
        resolve: (value) => (clearTimeout(timer), resolve(value)),
        reject: (error) => (clearTimeout(timer), reject(error)),
      };
      if (this.child.exitCode !== null || this.child.signalCode !== null) return this.fail("the driver is not running");
      this.child.stdin.write(`${JSON.stringify(request)}\n`);
    });
  }
  async stop() {
    this.child.kill("SIGKILL");
    await this.exited;
  }
  async crash() {
    await this.stop();
    this.start();
  }
}

const sorted = (list) => [...new Set(list ?? [])].sort();
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
/** Key order apart: `{"thread":"m1"}`. */
const place = (value) => (value === undefined ? undefined : Object.entries(value).map(([kind, name]) => `${kind} ${name}`).join());

/** Replaces `$name` by the id it was saved under, in every string that is nothing else. */
function resolved(value, saved) {
  if (typeof value === "string" && /^\$[a-z]\w*$/i.test(value)) {
    if (!(value.slice(1) in saved)) throw new Error(`the scenario uses ${value} before it is set`);
    return saved[value.slice(1)];
  }
  if (Array.isArray(value)) return value.map((each) => resolved(each, saved));
  if (typeof value === "object" && value !== null) return Object.fromEntries(Object.entries(value).map(([key, each]) => [key, resolved(each, saved)]));
  return value;
}

const describeTurn = (turn, names) =>
  `${turn.agent} in ${place(turn.in) ?? "?"} at hop ${turn.hop}, for ${sorted(turn.why).join(" + ") || "nothing"}${
    (turn.messages ?? []).length === 0 ? "" : ` (${turn.messages.map((id) => names.get(id) ?? id).join(", ")})`
  }`;

/** Compares what the driver started with what the scenario expects. Order does not matter. */
function compareTurns(expected, actual, saved) {
  const names = new Map(Object.entries(saved).map(([name, id]) => [id, name]));
  const left = [...actual];
  const missing = [];
  for (const want of expected) {
    const at = left.findIndex(
      (turn) =>
        turn.agent === want.agent &&
        place(turn.in) === place(want.in) &&
        turn.hop === want.hop &&
        same(sorted(turn.why), sorted(want.why)) &&
        same(sorted(turn.messages), sorted(want.messages)) &&
        (want.turn === undefined || turn.turn === want.turn),
    );
    if (at === -1) missing.push(want);
    else {
      const [found] = left.splice(at, 1);
      if (want.as !== undefined) saved[want.as] = found.turn;
    }
  }
  if (missing.length === 0 && left.length === 0) return undefined;
  const list = (turns) => (turns.length === 0 ? "      nobody" : turns.map((turn) => `      ${describeTurn(turn, names)}`).join("\n"));
  return `expected to be woken:\n${list(expected)}\n    were woken:\n${list(actual)}`;
}

/** What `given` counts: how often each message was handed to each agent, over the whole scenario. */
const givenKey = (agent, message) => `${agent} ${message}`;

async function runScenario(scenario) {
  const stateDir = mkdtempSync(join(tmpdir(), "wake-check-"));
  const driver = new Driver(stateDir);
  const saved = {};
  const given = new Map();
  let at = 0;
  const wakes = async () => {
    const response = await driver.call({ op: "wakes" });
    if (response.ok !== true || !Array.isArray(response.turns)) throw new Error(`"wakes" answered ${JSON.stringify(response)}`);
    for (const turn of response.turns) for (const id of turn.messages ?? []) given.set(givenKey(turn.agent, id), (given.get(givenKey(turn.agent, id)) ?? 0) + 1);
    return response.turns;
  };
  try {
    const setup = await driver.call({ op: "setup", people: scenario.people ?? ["alice"], agents: scenario.agents, channels: scenario.channels ?? {} });
    if (setup.ok !== true) throw new Error(`"setup" answered ${JSON.stringify(setup)}`);
    for (const step of scenario.steps) {
      at += 1;
      if (step.crash === true) await driver.crash();
      else if (step.wakes !== undefined) {
        const problem = compareTurns(resolved(step.wakes.map(({ as, ...rest }) => rest), saved).map((want, i) => ({ ...want, as: step.wakes[i].as })), await wakes(), saved);
        if (problem !== undefined) throw new Error(problem);
      } else if (step.given !== undefined) {
        const { agent, message, times } = resolved(step.given, saved);
        const found = given.get(givenKey(agent, message)) ?? 0;
        if (found !== times) throw new Error(`${agent} was handed ${step.given.message.slice(1)} ${found} times, expected ${times}`);
      } else if (step.drain === true) {
        // Collects whatever is started without judging it, and ends each turn well. For what may come in either of two ways.
        for (let round = 0; round < 10; round += 1) {
          const turns = await wakes();
          if (turns.length === 0) break;
          for (const id of new Set(turns.map((turn) => turn.turn))) await driver.call({ op: "end", turn: id, ok: true });
        }
      } else {
        const { as, not_woken: notWoken, ...request } = step;
        const response = await driver.call(resolved(request, saved));
        if (response.ok !== true) throw new Error(`"${step.op}" answered ${JSON.stringify(response)}`);
        if (as !== undefined) {
          if (typeof response.id !== "string") throw new Error(`"${step.op}" answered without an id: ${JSON.stringify(response)}`);
          saved[as] = response.id;
        }
        if (notWoken !== undefined && !same(sorted(response.not_woken), sorted(notWoken))) {
          throw new Error(`expected not_woken ${JSON.stringify(notWoken)}, got ${JSON.stringify(response.not_woken ?? [])}`);
        }
      }
    }
    return undefined;
  } catch (error) {
    return { at, step: scenario.steps[at - 1], why: error.message, stderr: driver.stderr };
  } finally {
    await driver.stop();
    rmSync(stateDir, { recursive: true, force: true });
  }
}

const files = readdirSync(join(here, "scenarios")).filter((name) => name.endsWith(".json")).sort();
const scenarios = files
  .flatMap((file) => JSON.parse(readFileSync(join(here, "scenarios", file), "utf8")).map((scenario) => ({ file, ...scenario })))
  .filter((scenario) => only === undefined || `${scenario.file} ${scenario.name}`.includes(only));

const results = new Array(scenarios.length);
let next = 0;
await Promise.all(
  Array.from({ length: Math.max(1, Math.min(jobs, scenarios.length)) }, async () => {
    while (next < scenarios.length) {
      const mine = next++;
      results[mine] = await runScenario(scenarios[mine]);
    }
  }),
);

let failed = 0;
scenarios.forEach((scenario, i) => {
  const failure = results[i];
  if (failure === undefined) {
    if (verbose) console.log(`ok    ${scenario.name}`);
    return;
  }
  failed += 1;
  console.log(`FAIL  ${scenario.name}  (SPEC ${scenario.spec}, ${scenario.file})`);
  console.log(`    step ${failure.at}: ${JSON.stringify(failure.step)}`);
  console.log(`    ${failure.why}`);
  if (failure.stderr.trim() !== "") console.log(`    stderr: ${failure.stderr.trim().split("\n").slice(-6).join("\n            ")}`);
});
console.log(`${scenarios.length - failed} of ${scenarios.length} scenarios pass`);
process.exit(failed === 0 ? 0 : 1);
