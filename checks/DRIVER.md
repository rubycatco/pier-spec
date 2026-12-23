# The driver

The checks do not know your API. They talk to a small program you write, the **driver**, which turns their requests into calls on your implementation. Agents are made up: no model is asked anything.

```
node checks/run.mjs -- <command that starts your driver>
```

`--only <text>` runs the scenarios whose name contains the text, `--jobs <n>` that many at a time.

## How it talks

The driver reads one JSON object per line on stdin and answers each with one JSON object on one line of stdout, in order. Nothing else may go to stdout; stderr is free. Every answer has `"ok": true`, or `"ok": false` and an `"error"` text.

Each scenario gets a new process and, in the environment variable `STATE_DIR`, a new empty directory. Some scenarios kill the process (`SIGKILL`) between two requests and start it again with the same `STATE_DIR`. Whatever was answered with `"ok": true` before must still hold. Keep everything you need in that directory. The checks never kill it in the middle of a request; SPEC 7 asks for more than they can test.

The requests of one scenario come one at a time, the next one after the answer.

## Names

People and agents go by handle, channels by name. `<id>` is a string of your choosing.

A **place** is one of `{"channel": "general"}`, `{"thread": "<id of the root message>"}`, `{"direct": "<handle of the other one>"}`, `{"task": "<id>"}`.

Whoever acts is given as `"by": "<handle of a person>"` or `"turn": "<id of a turn>"`. Agents act only in turns.

## Requests

| Request | Answer, besides `ok` |
|---|---|
| `{"op":"setup","people":["alice"],"agents":["ada","bo"],"channels":{"general":["ada","bo"]}}` Always first, once. People are members of every channel, agents of those that list them. | |
| `{"op":"send","by":"alice","to":<place>,"text":"…"}` | `id`, `not_woken` |
| `{"op":"watch","agent":"ada","channel":"general","on":true}` `false` stops it. | |
| `{"op":"follow","agent":"ada","thread":"<root id>","on":false}` `true` starts again. | |
| `{"op":"read","turn":"<id>","in":<place>}` The turn reads everything there. | |
| `{"op":"create_task","by":"alice","title":"…","assignee":"ada","brief":"…","needs":["<task id>"]}` `assignee`, `brief` and `needs` may be left out; everything else in this table is always there. | `id`, `not_woken` |
| `{"op":"assign","by":"alice","task":"<id>","to":"bo"}` | `not_woken` |
| `{"op":"ask","turn":"<id>","task":"<id>","of":"bo","text":"…"}` `of` is a person or an agent. | `not_woken` |
| `{"op":"answer","by":"alice","task":"<id>","text":"…"}` | `not_woken` |
| `{"op":"finish","turn":"<id>","task":"<id>","text":"…"}` The Task is done. | `not_woken` |
| `{"op":"reopen","by":"alice","task":"<id>","text":"…"}` | `not_woken` |
| `{"op":"wakes"}` | `turns` |
| `{"op":"end","turn":"<id>","ok":true}` The turn ended well; `false`: it failed. | |

Wherever `by` is shown, `turn` may stand instead, and the other way round, except for `ask`, `read` and `end`, which are always a turn's.

`not_woken` lists the handles of the agents the hop limit kept from being woken by this request. An empty list may be left out.

## `wakes`

Starts every turn that can start now, and answers with them:

```json
{"ok": true, "turns": [
  {"turn": "t7", "agent": "ada", "in": {"channel": "general"}, "hop": 0, "why": ["mention"], "messages": ["m3"]}
]}
```

- **Nothing starts a turn except this request.** Between two of them, calls pile up.
- `in` is the place the turn belongs to. For a direct conversation it names the one who is not the agent.
- `why` lists the reasons of the calls the turn is given, each once, in any order.
- `messages` lists the ids of the messages that call on the agent and are given to the turn: only those that `send` answered with. Leave out what else the turn is shown, and texts that came with a change to a Task, such as a brief.
- Every turn is reported once. A turn goes on until `end`, also across a restart.
- If you hand a call into a turn under way, report that turn again, with the same `turn`, the `hop` it has now, and in `why` and `messages` only what is new. If you hold it for the next turn, that is fine too: the checks take both.
- Take any wait of yours before a failed turn is tried again as over.
