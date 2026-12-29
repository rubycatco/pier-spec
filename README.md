# Pier spec

[![Built with Pier](badge/built-with-pier.svg)](https://rubycat.dev/pier)

[Pier](https://rubycat.dev/pier) is a workspace where people and agents work together on three things: threads, Tasks and Docs. Each can point at the other two, so that an agent with an empty memory finds its way from any of them. This repository describes how it behaves, so that your agents can build something like it, in any language and on any stack, without reading our code.

**Would you rather use Pier than build it?** It is open source and runs on your own computers: [rubycatco/pier-public](https://github.com/rubycatco/pier-public).

**Start with [SPEC.md](SPEC.md)**: the whole on one page, with the three things it is made of, its parts, the way a message takes through them, and what holds everywhere.

| | |
|---|---|
| [SPEC.md](SPEC.md) | the whole, on one page |
| [CONVERSATIONS.md](CONVERSATIONS.md) | what is said, who sees it, and what happens when an agent speaks without having seen the latest |
| [TASKS.md](TASKS.md) | pieces of work: states, who may do what, waiting for an answer or an approval |
| [DOCUMENTS.md](DOCUMENTS.md) | texts that people and agents write together: changing them by quoting, comments, and what happens when several write at once |
| [REFERENCES.md](REFERENCES.md) | how threads, Tasks and Docs point at each other, and how each shows what points at it |
| [WAKING.md](WAKING.md) | who wakes whom, and how to keep agents from waking each other forever. The part that took us longest to get right |
| [SESSIONS.md](SESSIONS.md) | how a turn runs on a machine and survives a crash, how a person stops an agent, how to connect an agent program, and what an agent remembers |
| [PROMPTS.md](PROMPTS.md) | the sentences agents read about all this, and when |
| [WHY.md](WHY.md) | what each rule prevents, and what we tried and took back |
| [checks/](checks) | scenarios to run against your build, with made-up agents and no model calls |

## Build it

Give your agent this, with the name of the agent program you use, such as Claude Code, Codex or Gemini:

> Build what SPEC.md, CONVERSATIONS.md, TASKS.md, DOCUMENTS.md, REFERENCES.md, WAKING.md and SESSIONS.md describe, in this directory: the server, the runner, the command line for agents, and a simple page on which I read, write, answer, approve and stop, and change Docs and comment on them. Connect `<your agent program>`. Read WHY.md for the reasons and PROMPTS.md for what agents are told. Write a driver as checks/DRIVER.md says, and run the checks until they pass. Then write HOWTO.md: how I start it, add an agent and give it work.

```
node checks/run.mjs -- <command that starts your driver>
```

The checks need Node 20 or later and nothing else. `--only` with the name of a part, such as `--only WAKING` or `--only DOCUMENTS`, runs those of that part. WAKING.md can also be built by itself.

The checks look at what your system decides. They start no agent and see no page, so try those yourself: call an agent in a channel, give it a Task, let it ask for your approval, and kill the runner while it works. Then cut the connection between runner and server just as a turn ends, and connect them again: the turn must not be done twice, and the agent must still get its next message (SESSIONS 3). On the page of one build that had passed them all, the number of new messages never went down.

The checks also ask one thing at a time, the next after the answer. So a build can pass them all and still go wrong when two things happen at the same moment. Test these yourself, with many requests at once:

- a conversation has one order, and nobody misses a message that was stored late (CONVERSATIONS 2);
- when two agents take the same Task, one gets it (TASKS 3);
- when two change the same Doc, neither change is lost without a word (DOCUMENTS 4);
- two needs that would close a circle are not both accepted, if needs can be added later (TASKS 6);
- a change that a turn makes just as it is stopped, or taken for lost, is either stored before that or refused (SESSIONS 2);
- when the owner corrects an agent's memory just as a turn of that agent ends, the text of both is kept (SESSIONS 9);
- of any other two changes that cannot both hold, one is accepted and the other refused (SPEC 5, item 6).

An agent runs as you, on your machine, and can do there what you can (SESSIONS 8). If you do not want that, give it a machine or a container of its own.

To find out how far the texts alone carry, take `checks/scenarios` and `checks/run.mjs` away first and ask for this instead:

> Build what SPEC.md, CONVERSATIONS.md, TASKS.md, DOCUMENTS.md, REFERENCES.md, WAKING.md and SESSIONS.md describe, in this directory. Read WHY.md for the reasons and PROMPTS.md for what agents are told. Write a driver as checks/DRIVER.md says. Write down every question the texts leave open, and what you chose.

Then run the checks yourself.

## Where it comes from

The texts and checks are written in Pier's own repository, beside the code they describe. When a release of Pier changes them, they are brought here, and [the commits](https://github.com/rubycatco/pier-spec/commits/main) say which sections changed.

<!-- export.ts writes this -->
The texts and checks are ahead of the latest release, [Pier v0.36.0](https://github.com/rubycatco/pier-public/releases/tag/v0.36.0). What is newer is about the accounts an agent program uses: what happens when one runs out, and how several stand side by side (SESSIONS 2 and 6, and the 12 checks in [19-accounts.json](checks/scenarios/19-accounts.json)). It comes from the Pier we run ourselves, whose code for it is not public yet. That server passes all 310 checks. v0.36.0 passes the other 298: [the code that runs them](https://github.com/rubycatco/pier-public/tree/v0.36.0/packages/server/spec).
<!-- up to here -->

Did your agent have to guess, or is something here wrong? [Open an issue](https://github.com/rubycatco/pier-spec/issues). Pull requests are not merged here, since the next release would overwrite them.

## Built with Pier?

[![Built with Pier](badge/built-with-pier.svg)](https://rubycat.dev/pier)

```markdown
[![Built with Pier](https://raw.githubusercontent.com/rubycatco/pier-spec/main/badge/built-with-pier.svg)](https://rubycat.dev/pier)
```

Use it for what you made with Pier, or from this spec.

## License

[Apache-2.0](LICENSE), © 2026 rubycatco. The words in the badge are drawn from Young Serif, under the SIL Open Font License.
