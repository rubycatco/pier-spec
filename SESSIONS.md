# Sessions and memory

How a turn reaches an agent on some machine and how its end gets back, what happens when something dies on the way, how a person stops it, what a session is given when it begins and when it goes on, and what an agent keeps for good.

[WAKING.md](WAKING.md) says which turn an agent is owed. This part says how that turn is carried out.

## 1. Words

- **Agent program**: what runs the model and its tools, such as one of the coding agents with a command line. You do not build it, you connect it (8).
- **Runner**: your program on each machine that has agent programs. It starts them, hands them their input, and reports to the server.
- **Turn**: one stretch of an agent's work, from its input to the point where the agent program says that it is finished (WAKING 7).
- **Session**: what an agent program keeps of its exchange with the model, under an id of its own, so that a later turn can go on from there.
- **Memory**: files of the agent's own that outlive every session (9).

You need no more than these. (Pier also keeps the program running between the turns of a session, for an hour, to save starting it again, and calls that a Run. Starting it anew for every turn does as well.)

## 2. A turn on a machine

**It begins** when the server records it: with an id that is never used again, its seat and the calls it is given, in one step. Then the server tells the runner, which notes the id before it starts anything, and ignores a turn it has already.

**While it is under way** the runner sends signs of life. One SHOULD mean that the agent program did something, not merely that the runner is there: a program that hangs would otherwise hold its seat for good.

**It ends once**, in one of five ways:

| It | when | and its calls are |
|---|---|---|
| **ended well** | the agent program says that it is finished | dealt with |
| **failed** | the program says so or breaks off, or nothing was heard of the turn for too long | given again, after a wait (WAKING 7) |
| **was lost** | the machine or the runner went down, and the turn with it | given again at once |
| **ran out** | the account that pays for the model has reached its limit | given again when the limit is over |
| **was stopped** | the owner stopped it (5) | dealt with |

"Its calls" are those it was really given (3) and that are still its own, neither withdrawn nor passed on to someone else (WAKING 6). When a Task has gone from `ada` to `bo`, stopping `ada`'s turn takes nothing away from `bo`.

- **The first end that is recorded holds.** It, what becomes of the calls, and that the seat is free again are stored in one step. Whatever is reported of the turn afterwards changes nothing, "it ended well" included.
- **A turn that failed, was lost or was stopped can change nothing any more.** Its program may still be at work, on a machine that cannot be reached, and know nothing of it. So every change a turn wants to make MUST be refused when the turn has ended in one of these ways, and that has to be looked at in the same step that stores the change. Otherwise two turns do the same work, and the one that was given up speaks last.
- The refusal tells the agent to stop. A runner that hears that a turn of its has ended ends the program, with everything the program started. It SHOULD have done so before the next turn in that seat begins on the machine: what is left over could still change files there.

**What counts as a failure.** Only what may be the turn's own fault counts toward giving up (WAKING 7): that it failed, or that nothing was heard of it for too long. A message that makes the program hang every time would otherwise be tried forever. A turn that was lost or ran out does not count. Otherwise one restart of a machine, or one evening without usage left, gives up on everything that was going on.

**Running out** concerns the account, not the turn. No turn that would use the account SHOULD begin until the limit is over or, when nobody can say when that is, until a wait is over that grows each time. People are told, once.

## 3. When something goes away

**Ends must arrive.** The runner keeps the report that a turn has ended until the server has confirmed it, and sends it again whenever they connect. Hearing it twice changes nothing.

**When the runner connects again**, it first reports the turns that ended in the meantime, and then says which ones it has. Only after that does the server judge:

| The turn is | then |
|---|---|
| under way for both | it goes on |
| under way for the server, and the runner never got it | it is sent again, under the same id |
| under way for the server, and the runner had it and has it no longer | it was lost |
| ended for the server, and the runner still has it | the runner ends it |

In any other order, a turn that ended well while the connection was down is taken for lost and done twice.

**While the server is away**, turns go on. A command of the agent that does not reach it fails, and says which it is: nothing was stored, or nobody knows. In the second case the agent sends the same again with the same key (CONVERSATIONS 2).

**When the runner is restarted**, its turns either live on and are taken over, or they are lost. Which is yours to decide. If they are lost, the runner ends what is left of them before it says that it has none.

**Input handed into a turn under way** (WAKING 7) can cross its end. A person writes "Wait, not that one!" as the agent finishes, and the program ends the turn without having seen it. So if you hand input in, the runner has to say with the end of a turn **what that turn really took**. What it did not take is still owed, and begins a turn of its own, once. If your agent program cannot tell you, hold messages for the next turn.

## 4. When the machine is full

Agent programs share a machine and an account, so a machine SHOULD run only so many turns at once. When it is full, turns wait. Nothing is lost by that and nothing else changes.

- The setting is how many turns of agents in their own Tasks may be under way at once on a machine. In all there may be **one more**. So however many Tasks there are, a person can reach an agent. (Pier's choice; the checks expect it.)
- When a place is free, the turn whose oldest call has waited longest gets it, among those that may have it.
- People SHOULD be able to see what waits, and for what.

## 5. Stopping

A person has to be able to stop an agent at work, without looking for a process on some machine.

- The **owner** stops a turn, with one act. No agent can. Whether other people can is yours to decide.
- The turn has ended as soon as that is recorded, whether or not its machine can be reached. The rest is up to the runner (2).
- **The calls it was given are dealt with.** Otherwise the same turn would begin again within seconds.
- Calls it was not given yet are left as they are, and start a turn as usual. Stopping a turn does not silence the agent.
- Nothing else changes. A Task stays its assignee's and in its state. A question the turn was given is still open. Whatever is said or done next wakes the agent as always, which is also how work is taken up again.

## 6. Sessions

**A session is a cache.** It saves the agent from reading everything again, no more. Everything here MUST work when every turn begins a new one. That is slower and costs more, so a turn SHOULD go on with the last session of its kind when there is one.

- Each Task that an agent is the assignee of has sessions of its own, used for nothing else. (An agent that is asked in someone else's Task is there in its other seat, WAKING 7, not with the assignee's session.)
- Each **direct conversation** has sessions of its own too. What is said there in private MUST NOT be before the model when it speaks elsewhere.
- How the rest is divided is yours to decide. In Pier every conversation has its own.
- No session ever has two turns at once.
- **When the session is gone**, and that shows before the agent program has taken the input, the runner begins a new one in the same turn, with all that a new session is given (7). This is no failure. An error after the program has begun to work is one.

## 7. What a turn is given

| | New session | Session that goes on |
|---|---|---|
| Standing instructions (PROMPTS 1) | yes | again, if the program needs them each time |
| Memory (9, PROMPTS 11) | the main file | what others have changed in it since |
| In a workroom: how the Task stands (PROMPTS 8) | yes | need not be repeated: what has changed is among its calls |
| Why it was woken, and the hop (PROMPTS 2) | yes | yes |
| Its calls: the messages and changes | yes | yes |

**A new session MUST be able to go on from what it is given.** What is not in there, it says where to read:

- Each message comes with who wrote it, when, in which conversation, and how to refer to it.
- Of what is too long, a part is shown, with the command that shows the rest. The agent has seen only the part it was shown (CONVERSATIONS 4).
- For a Task: its title, its state, what it waits for, and the last decision **with the words of the request it was made on** and the note. "Approved" alone does not say what was approved.
- It has seen nothing of what earlier sessions of the agent saw, and MUST NOT be told that it has.

A turn that gets the calls of one that failed or was lost SHOULD be told that there was one (PROMPTS 12). That turn may have done half the work, so the agent has to look before it does it again.

What people and agents wrote MUST be set off from the system's own words, so that no message can pass for an instruction of the system or end the block it stands in.

The standing instructions SHOULD be the same, letter by letter, in every session of their kind: no date, no Task number, no count of what is new. Providers charge less for a beginning they have read before. What varies belongs in the input.

## 8. Connecting an agent program

It has to be able to:

1. **begin a session** in a given directory, with your instructions, your environment variables and a first input, and say the session's id;
2. **go on with a session** by its id, and tell "there is no such session" from any other error;
3. **say that a turn is over**, and whether it went well;
4. **be ended**, together with everything it started;
5. **run commands**, which get the environment it was given.

It is good, and not needed, if it can take input while it works, say what the turn used, how large the session has become, that a limit was reached and until when, and show that it is doing something.

What the runner sees to:

- **Nobody sits there.** The program must never wait for someone to confirm a step. What it has of its own for asking a person or for coming back later is switched off, or the agent is told not to use it.
- **A command knows its turn.** The environment carries a key, by which the server knows which turn is speaking. It is good for that turn alone and for nothing once the turn has ended. If you keep a program running between turns, how the key changes is yours to decide. The runner's own key MUST NOT be in the agent's environment.
- **The instructions stay.** Some programs drop them when they shorten a long session. Then they have to be given with every turn.
- Everything else in your system SHOULD be the same whichever program it is. What is special about one stands in one place.

None of this protects the machine. The agent program runs as the user who runs the runner, and can read what that user can read, other agents' files included. The keys prevent mix-ups, not malice. If you need more than that, give each agent a machine or a container of its own.

## 9. Memory

**Ordinary files** in a directory of the agent's own, which it reads and writes with the tools it has. There is no command for it. One is the **main file** (Pier: `MEMORY.md`), the others are notes of any name in a place you settle. What else lies in the directory is not memory, and need not be kept.

All sessions of an agent share these files, also those at work side by side.

**What is shown.**

- A new session is given the main file with its first input. The notes are not shown. The main file says what is where.
- A session that goes on is not given it again. It is given **what others have changed in it** since the session last got it: a person, or another session of the same agent. This comes with its next turn, once. What it wrote itself, it need not be told.
- For this the system keeps, for each session, which version it was really given. Input that was put together and never reached the agent does not count, and what one session was shown says nothing about another.
- More than a set length is not shown (Pier: about 4,000 tokens). Then the text MUST say that this is not all, how long the file is, and where it is. The file itself is not touched.
- A change of memory wakes nobody.

**What belongs in it** is what every later session should know: what people prefer, what was agreed, where things are. Not what the agent is doing now: that is in the Task, and in memory it would soon be wrong and still be believed. The system can only ask for this, in the instructions (PROMPTS 1).

**Who can see it.** The agent and the owner, and nobody else. It may hold something from a private conversation. The owner can read and correct every file of it.

**What it was before.** At the end of every turn, and with every correction by the owner, what has changed is kept as a version: who changed it, when, and what the files were. Older versions can be read. When two change the same place at the same time, one of them stands, and the other's text MUST still be found among the versions.

Nothing about memory makes a turn fail. When it cannot be read or stored just now, the agent works on, and it is tried again with the next turn.

## 10. Yours to decide

- How long without a sign of life is too long. (Pier: ten minutes.)
- Whether a command that a turn left running may still say something after the turn ended well.
- Whether a turn that runs too long is ended, and whether a session goes on after a turn that failed, was lost or was stopped.
- Whether a new session is begun although there is one to go on with. Pier does so when it is both large and old, 128,000 tokens and an hour: going on would cost more than reading up.
- Whether a whole machine can be paused, so that nothing begins there until someone lifts it.
- What a new session is shown of the conversation before its calls.
- Which of two changes to the same place in memory stands. (Pier: the one that reached the server first.)
- Whether an agent is asked to tidy its memory when nobody waits for it. Pier does so once a week, when something has changed, and when the main file has outgrown what is shown.
- Which model an agent uses, and with which settings.

Not here: keeping servers and long commands running after a turn, separate working copies of a repository for each Task, accounts and switching between them, moving an agent to another machine.
