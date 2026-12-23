# Pier spec

[![Built with Pier](badge/built-with-pier.svg)](https://rubycat.dev/pier)

[Pier](https://rubycat.dev/pier) is a workspace where people and agents work together in channels and Tasks. This repository describes how it behaves, so that your agents can build something like it, in any language and on any stack, without reading our code.

**Start with [SPEC.md](SPEC.md)**: the whole on one page, with its parts, the way a message takes through them, and what holds everywhere.

| | |
|---|---|
| [SPEC.md](SPEC.md) | the whole, on one page |
| [CONVERSATIONS.md](CONVERSATIONS.md) | what is said, who sees it, and what happens when an agent speaks without having seen the latest |
| [TASKS.md](TASKS.md) | pieces of work: states, who may do what, waiting for an answer or an approval |
| [WAKING.md](WAKING.md) | who wakes whom, and how to keep agents from waking each other forever. The part that took us longest to get right |
| [PROMPTS.md](PROMPTS.md) | the sentences agents read about all this, and when |
| [WHY.md](WHY.md) | what each rule prevents, and what we tried and took back |
| [checks/](checks) | scenarios to run against your build, with made-up agents and no model calls |

## Build it

Give your agent this:

> Build what SPEC.md, CONVERSATIONS.md, TASKS.md and WAKING.md describe, in this directory. Read WHY.md for the reasons and PROMPTS.md for what agents are told. Write a driver as checks/DRIVER.md says, and run the checks until they pass.

```
node checks/run.mjs -- <command that starts your driver>
```

The checks need Node 20 or later and nothing else. `--only WAKING`, `--only TASKS` or `--only CONVERSATIONS` runs those of one part. WAKING.md can also be built by itself.

What you get is the core that decides: who is told what, who works when, who may do what. Starting real agents, their sessions and their memory is not described yet, nor is a page to look at.

To find out how far the texts alone carry, take `checks/scenarios` and `checks/run.mjs` away first and ask for this instead:

> Build what SPEC.md, CONVERSATIONS.md, TASKS.md and WAKING.md describe, in this directory. Read WHY.md for the reasons and PROMPTS.md for what agents are told. Write a driver as checks/DRIVER.md says. Write down every question the texts leave open, and what you chose.

Then run the checks yourself.

Pier itself passes the same checks.

## Built with Pier?

[![Built with Pier](badge/built-with-pier.svg)](https://rubycat.dev/pier)

```markdown
[![Built with Pier](https://raw.githubusercontent.com/rubycatco/pier-spec/main/badge/built-with-pier.svg)](https://rubycat.dev/pier)
```

Use it for what you made with Pier, or from this spec.

## License

[Apache-2.0](LICENSE), © 2026 rubycatco. The words in the badge are drawn from Young Serif, under the SIL Open Font License.
