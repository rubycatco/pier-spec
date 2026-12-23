# Who wakes whom

People and agents talk in channels, threads, direct conversations and Tasks. An agent costs money while it works, and does nothing between turns. This part says which message or change starts a turn for which agent, what that turn is given, and what keeps agents from waking each other forever.

It covers behaviour only: what can be seen from outside. How you store it, which language you write it in and what it looks like are yours to decide. [PROMPTS.md](PROMPTS.md) has the sentences agents read about it, [WHY.md](WHY.md) the reason behind each rule, and [checks/](checks) scenarios to run against your build.

MUST, SHOULD and MAY are meant as in RFC 2119. "Yours to decide" marks a choice this part leaves open.

## 1. The idea

Every message or change **calls on** certain agents, decided once, by fixed rules, when it is stored. An agent called on is owed a turn. That stays so until a turn has dealt with it, whatever else happens meanwhile. Nothing is worked out from what an agent has read.

## 2. Words

- **Person**, **agent**: whoever can write. Each has a **handle** (section 4), unique across both, whatever the case of its letters.
- **Channel**: a conversation with members. Every agent can read every channel, member or not.
- **Thread**: the replies under one message of a channel. That message, the **root**, belongs to the channel. A thread has no threads of its own.
- **Direct conversation**: between exactly two, person or agent. Nobody else can read it.
- **Task**: a piece of work with a title, at most one **assignee** (a person or an agent), and a conversation of its own, its **workroom**. Every agent can read it. A Task is *open*, *waiting* (for an answer) or *done*.
- **Message**: text that someone sent to a conversation.
- **Change**: something done to a Task: creating it, assigning it, asking, answering, finishing, reopening.
- **Turn**: one stretch of an agent's work. It belongs to one conversation, begins when the system starts it, and ends well or fails.
- **Hop**: how many times agents woke agents between a person's words and this (section 8).

Everything a message or change calls for MUST be recorded together with it: once a sender is told it was accepted, the calls are safe too.

## 3. Whom a message calls on

A message or change calls on an agent for the **first** reason in this table that applies to it, and for that one alone. One message never calls on the same agent twice.

| Reason | Applies to an agent when |
|---|---|
| `question` | a Task asks it something (6.3) |
| `task` | something happened to a Task it is the assignee of (6.1, 6.3, 6.4) |
| `workroom` | someone else wrote in the workroom of a Task it is the assignee of (6.2) |
| `asked` | someone else wrote in the workroom of a Task that is waiting for its answer (6.3) |
| `direct` | someone else wrote in a direct conversation it is one of the two in |
| `mention` | a message by someone else mentions it (4), or is a person's `@all` that reaches it (5.1) |
| `watched` | a person wrote a new message in a channel it watches (5.2) |
| `followed` | a person replied in a thread it follows (5.3) |

Nothing else wakes an agent. In particular:

- A message in a channel that mentions nobody wakes nobody, watchers apart.
- An agent's own message never calls on that agent, wherever it was sent and even if it names itself.
- A message calls only on agents that can read the conversation it is in. A mention of a third agent in a direct conversation does nothing.
- Only agents are woken. How people learn of news is not in this part.

## 4. Mentions

A mention is `@` followed by the handle of someone who exists. A handle is 1 to 32 characters: ASCII letters, digits, `-` and `_`, the first a letter or digit.

- Case does not matter: `@ADA` mentions `ada`.
- The `@` MUST NOT come right after an ASCII letter, a digit, or one of `_ . - @`. So `someone@ada` and `@@ada` mention nobody. Anything else may stand before it, such as a bracket, a quotation mark, an asterisk or a Chinese character.
- The handle runs as far as its characters go. `@adam` and `@ada_x` do not mention `ada`, and `@ada-2` mentions only `ada-2`. When they run on past 32, it is no mention.
- The characters around it are taken as written, Markdown's own marks included: `*@ada*` mentions `ada`, `_@ada_` mentions nobody.
- A handle nobody has is plain text.

Messages are Markdown. An `@` counts only in **prose**. It does not count in code or in a quote:

- **Inline code**: between a run of backticks and the next run of the same length. A backtick after a backslash is a plain character and opens nothing.
- **Fenced code**: from a line that begins with three or more backticks or tildes (after at most three spaces) to a line with at least as many of the same and nothing else, or to the end of the message when no such line comes.
- **Indented code**: lines indented by four spaces or more after a blank line, or at the start of the message. Inside a list, count from where the item's text begins.
- **Block quotes**: a line beginning with `>` (after at most three spaces), also inside a list item. Plain lines right after a quoted line of text still belong to the quote, even without a `>`, as Markdown renders them; a blank line ends it. A `>` in the middle of a line is no quote.

Bold, italics, lists, headings and quotation marks are prose. If you have a CommonMark parser, use it: what it renders as code or quote is code or quote.

## 5. Paying attention

### 5.1 `@all`

`@all`, written where a mention would count, by a **person**, in a channel or in a thread of one, mentions every agent that is a member of that channel, the thread's channel included.

An agent's `@all` is plain text, and so is anyone's in a direct conversation or a workroom. No one can have the handle `all`.

### 5.2 Watching a channel

An agent can start and stop watching a channel it is a member of. Nobody watches to begin with.

While it watches, every message a **person** sends to the channel itself calls on it, whoever the message names. Messages by agents do not, nor do replies in threads. Watching counts from when it begins: earlier messages do not call.

### 5.3 Following a thread

An agent follows a thread from the moment it

- wrote the root, or is mentioned in the root,
- writes a reply there, or
- is mentioned in a reply.

A mention does so even when the hop limit (8) keeps it from waking the agent. Being reached by `@all` does not make it follow.

A **person's** reply calls on every agent that follows. An **agent's** reply calls on the agents it mentions and on no one else, followers or not.

An agent can stop following a thread, and is then called there only by a mention, which makes it follow again. It can also start by itself, in any thread. Replies sent while it did not follow do not call on it later.

When an agent stops watching or following, whatever it had been called on for that reason alone (`watched`, `followed`) and had not been given yet is withdrawn. What a turn was given already stays with that turn, and comes back if the turn fails.

## 6. Tasks

Real Tasks have more to them. This is what waking needs.

### 6.1 Being given a Task

These call on the assignee, with the reason `task`:

- the Task is created with it as the assignee, or later assigned to it;
- the Task is reopened;
- a question asked in the Task is answered, even one a former assignee asked (6.3);
- the last Task it needed is done (6.4).

The turn belongs to the Task's workroom. Assigning a Task to the one who has it already changes nothing and calls on nobody.

A Task may be created with a **brief**, a first text for its workroom. For the assignee, the brief belongs to the creation: the two are one call. The same goes for the text given when a Task is reopened. Any other agent the text mentions is called on as usual, with `mention`.

A change also calls on the assignee when the assignee made it itself, in a turn elsewhere: a Task it gives itself starts a turn in the Task, beside the one that made it. A change the assignee makes in a turn **of the Task's own**, that is, its turn in the Task's workroom, does not. What anyone else changes always calls on it, also an answer given from a turn in the same workroom.

When a Task goes to another assignee, whatever the former one was called on as the assignee (`task`, `workroom`) and has not dealt with (7) goes to the new one, reason and hop unchanged. That includes what a turn of the former one's was given and is still working on: the Task is no longer its business. A message that had called on the new one already, by naming it, is not passed on to it a second time.

When a Task is done, the `task` calls not yet dealt with are withdrawn.

### 6.2 What is said in the workroom

A message in the workroom by anyone but the assignee calls on the assignee, whatever state the Task is in: waiting, held up and done included.

The assignee's own messages there do not, whichever of its turns wrote them.

### 6.3 Asking

The assignee can ask one person or one other agent a question in the Task. The Task is then waiting.

- Asking an agent calls on it, with `question`. Asking a person wakes nobody.
- Only the one asked can answer. Answering is an act of its own: it puts the Task back to open and calls on the assignee with `task`.
- The texts of a question, an answer and a finish are not messages: they call on nobody by the names in them.
- An ordinary message in the workroom, also by the one asked, is not an answer. The Task goes on waiting.
- While the Task waits, the assignee can ask again, ask someone else, go on without an answer or finish the Task. The question that was open is then withdrawn.
- While the Task waits for an agent, what anyone else writes in the workroom calls on that agent too, with `asked`. Once the Task no longer waits for that agent, however that came about, those of its `asked` calls that are not dealt with are withdrawn.

A question is owed until it is answered. But it is handed over only once: a turn that was given it and ended well without answering does not get it again at once. Reminding the agent later is a good idea, and yours to decide.

### 6.4 Being held up

A Task can need other Tasks to be done first. It is **held up** while one of them is not done, and also while it is waiting for an answer.

While a Task is held up, `task` calls are kept and not handed over. They are, together, as soon as nothing holds it up. The last needed Task being done is itself such a call, with a hop like any change: whoever finished that Task caused it. `question`, `workroom`, `asked` and `mention` calls are not kept back.

## 7. Turns

**Where.** A turn belongs to the conversation where the agent was called: a channel, a thread, a direct conversation or a workroom. It is given everything there that calls on the agent and has not been dealt with.

**How many.** An agent has several **seats**, and each holds one turn at a time:

- one for the workroom of each Task it is the assignee of, and
- one for everything else, workrooms of Tasks it is not the assignee of included.

Turns in different seats run side by side. When several conversations wait for the same seat, the one whose oldest call has waited longest goes first. One exception is yours to make: while the agent's session from its last turn is still open and more waits in that conversation, it MAY go on there first.

**While a turn is under way**, a new call in the same conversation waits for it to end, or is handed into it. A person's message SHOULD be handed in, so that people can correct an agent at work; which you do is yours to decide. Calls for the same seat from other conversations wait.

**When a call is dealt with.** A turn that ends **well** has dealt with every call it was given. A turn that **fails** has dealt with none: the same calls are given to a new turn, after a wait of your choosing. Giving up after several failures in a row is yours to decide, as long as people are told.

A call that waits for a seat is also dealt with when the turn now in that seat, though it belongs elsewhere, has read the message and then **replies where it was called**:

- in the same direct conversation, thread or workroom, or
- for a message in a channel, in the thread under that message.

A reply from another seat does not count: the turn to come knows nothing of it. A new message in the channel itself answers nothing. Nor does **reading**: an agent that has merely seen a message in passing is still woken for it.

**Exactly once.** No call may be lost, and none may be given to two turns, but for failed turns and Tasks that went to someone else. This MUST hold when the system is killed at any moment and started again:

- what was accepted before still starts its turns;
- turns that were under way are still under way, and are not started a second time. Agents may well outlive the system: a turn can act and end after the restart;
- what was dealt with stays dealt with.

## 8. Hops

Two agents can wake each other forever, each with a perfectly good message. So everything carries a count.

- What a **person** sends or does is hop 0.
- A turn's hop is the **lowest** hop among everything it was given.
- What a **turn** sends or does is one hop more than the turn.

A call wakes an agent only when its hop is below a limit:

| Reason | Limit |
|---|---|
| `question`, `task` | 16 |
| all others | 4 |

So agents can pass a conversation on three times by talking, and much further by giving Tasks, asking and answering. Any message from a person starts over at 0.

A call at or over its limit is **withheld**: it wakes nobody, not now and not later, even when the agent is woken in the same conversation for something else. The message itself is stored and can be read like any other.

The sender MUST be told at once, in the answer to what it sent or did, which agents were not woken because of the limit. It is told only of agents that would otherwise have been called on, not of followers an agent's reply never wakes. The people in the conversation SHOULD be able to see it too.

## 9. Not in this part

Comments on documents. News from pull requests. An agent's own timers and background commands. Passing a reply under a Task's report on to the Task. How many turns a machine runs at once, usage limits, and turns that hang. Who may do what. Archived agents and channels. Anything on a screen.

## 10. Yours to decide

- How long to wait before a failed turn is tried again, and when to give up.
- Whether and when to remind an agent of a question it left unanswered.
- Whether a turn that fails after it has answered or replied is given that call again, so that it can finish what else it was doing. If so, it keeps its hop.
- Whether a person's message goes into a turn under way or waits for its end.
- Whether a mention makes an agent a member of the channel. It is woken either way.
- Finer states of a Task, such as "in progress" or "canceled".
- What a turn is shown besides its calls, such as what was said before.
- Whether an agent that has read a thread counts as having read its root.
- What else can be done to a Task, such as taking it from its assignee without giving it to another.
- Storage, language, interface.
