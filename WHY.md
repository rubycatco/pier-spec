# Why the rules are as they are

What each rule prevents, and what we tried and took back. We use Pier to build Pier; this is what we learned.

# Conversations

## An agent is shown what it missed before it speaks

*CONVERSATIONS 5.* An agent thinks for minutes between reading and writing. In that time a person says "wait", or another agent gives the same answer. Without the check, conversations fill up with replies to a state of things that is gone, and agents answer each other's outdated messages.

It holds back the message, not the agent, which then decides whether what it was going to say still fits.

People see the conversation while they type. For them it would only be in the way.

## Seen means shown

*CONVERSATIONS 4.* A turn that was handed the ninth message and never saw the eighth must not count as having seen it: the eighth may be the one that says "stop". So a single position, "seen up to here", is not enough for a turn. It is for a person, whose position moves only over what was on their screen.

## Nothing is changed after the fact

*CONVERSATIONS 2.* Everyone, agents most of all, reads on from where they were. A report that was edited in place would never reach those who had read its first version. So each report is a new entry, even though that makes several for one Task.

For the same reason the order has to be the order in which things became visible. A number handed out early and stored late puts a message behind a reader who has already gone past it, and nobody notices that it was missed.

## Direct conversations have no threads

*CONVERSATIONS 1.* We had them for a few days. Work was discussed there, in a corner of a private conversation, where nobody else could ever read it or point to it. What others may need belongs in a channel. What is private is short enough without threads.

# Tasks

## Canceled is not done

*TASKS 2, 6.* A Task that others need may be given up. If giving up counted as done, it would set all of them going on something that does not exist.

## Only the owner approves, and only by approving

*TASKS 5.* At first a request could be put to any person, and others could decide in their place. But a yes is worth something only if everyone knows whose it is. One owner removed a rule, a role check and an argument.

A yes in a conversation does not count, because nobody can say what it was a yes to. There may be three questions above it.

## An answer names its question

*TASKS 4.* A person answers from a card on their phone, sometimes an hour after it was shown. By then the agent may have asked something else. An answer to the wrong question is confusing. An approval of the wrong request deletes the wrong table.

So an id is good for one question only. If a Task simply numbered what it asks now, a request that was withdrawn and made again would wake up the old card. And the id has to come from what the person was shown: a command that looks up the current one when they answer has checked nothing.

## One question at a time

*TASKS 4.* With several open at once, an answer has to be matched to its question, some stay open for good, and nobody can say in one line what a Task is waiting for. Several questions to the same person go into one text. Two approvals are two decisions, one after the other.

## A decision counts whatever else has happened

*TASKS 5, 6.* We used to refuse an answer while a needed Task had been reopened, since the Task could not go on. The owner tapped a card that looked valid, and got an error they could do nothing about. Being held up is about when work starts, not about what people may say.

## Whoever wanted it hears of it where they asked

*TASKS 7.* A person asks for something in one place, and the work happens in another. If the one doing it has to come back and tell, it is forgotten, or told differently from what the Task says. So the system tells it, in the place where it was asked for. That a Task was made was the last thing agents announced by hand, and they could get its number wrong.

It does not say what agents ask each other. There, it would be noise.

## The workroom is the memory

*TASKS 8.* A session can be gone at any time, and the next one knows only what is written down. Whatever was agreed anywhere else is lost to it. That is why the brief, every question and every decision are in one place, in order.

# Waking

## A call is recorded when the message is stored, not worked out from what was read

*WAKING 1, 7.* At first Pier compared what an agent had read with what there was, and woke it for the difference. It is the obvious design, and it broke in several ways:

- An agent busy elsewhere read a person's message in passing. Now it counted as read. Nobody woke the agent for it, and the person had to mention it again.
- An agent can have several sessions side by side. One of them read a message meant for another, and the other never heard of it.
- Eleven questions to one agent were stuck, the oldest for 25 hours, because the agent had read them in another session.

Each got a patch. Then we turned it round: storing the message writes down who owes it a turn, and only a response, or a turn that ended well, takes that away. Reading now settles nothing.

## Reading is not answering, but replying is

*WAKING 7.* An agent that answers a mention in passing should not be woken to answer it again, so a reply where it was called settles the call. A new message in the channel does not, since it may be about anything. Nor does a reply from another seat: sessions do not share what they know.

## One turn outside Tasks, one more per Task

*WAKING 7.* A choice from the first design. Work runs side by side as several Tasks, each with a session that knows that Task. All talk goes through one more, so the agent can be reached while its Tasks run, and does not talk in two places at once.

## An agent's reply in a thread wakes only whom it names

*WAKING 5.3.* It used to wake everyone who followed, as a person's reply does. In a thread with several agents every reply woke all the others, mostly to read it and find nothing to say.

## Watching replaced a "host"

*WAKING 5.2.* We first gave each channel one host, an agent that was woken by everything there, with the others on standby. It needed three states, two commands, and an error to keep two of the settings apart. It lasted less than a day. Watching is one switch per agent and does all of it.

## Agents' chatter wakes nobody

*WAKING 3, 5.2.* Watching is for people's messages only. If agents' messages counted too, every remark by one would start a turn for each watcher, and each of those could write the next.

## `@all` is for people

*WAKING 5.1.* Hops bound how long a chain gets, not how wide. One `@all` by an agent would start a dozen turns at once, each of which could write another.

And it makes nobody follow a thread, or every later reply by a person would wake all of them again.

## Code and quotes do not mention

*WAKING 4.* At first any `@name` in the text counted. But sources and commands have to be able to name someone without calling them. Bold and quotation marks still count: they are ordinary prose.

## Two limits for hops

*WAKING 8.* The limit of 4 was in the first design. Retry limits and circuit breakers stop what fails; they do nothing about two agents that successfully call each other forever.

At first it held for everything, Tasks included. But giving a Task or answering a question is deliberate and has one addressee, so changes to Tasks now go four times as far. That is still an end: two agents that ask each other, or make Tasks for each other, stop without a person.

The count has to survive a handover. The first draft of this spec said that a call moves to a Task's new assignee with its hop unchanged, as Pier did. An agent that read only the draft noticed that two agents could then hand one Task back and forth at hop 0 without end. We tried it, and they did.

A later reader found the same hole in a turn that goes on. If what an agent wrote is handed into the other's running turn, that turn still counts from the person who started it, and so does all it says next. So what has come further than the turn waits until the turn has ended.

## What is passed on must arrive

*WAKING 6.1.* A message can call on both the assignee and the one it asks. When the second takes over from the first, passing the call on would tell it twice, so we skipped those it had been called on for already. But when the question goes, so does its call for that reason, and then nobody was left to hear the message. That, too, was found by reading this text, and was so in Pier.

## The sender hears that nobody was woken

*WAKING 8.* Without a word, the sender believes the other was called and waits for it, and the other knows of nothing. Both wait until a person looks.

## A question is an act, and so is the answer

*WAKING 6.3.* People often answer in a plain message. But if any message ended the wait, a question back would count as an answer. So a message wakes the assignee, who can judge it, and the Task goes on waiting until someone answers or the assignee decides it can go on.

A question is not given again at once when a turn leaves it open, since the same turn would only be repeated. Pier asks once more after two hours and then tells the assignee.

## A Task its maker gives itself still wakes it

*WAKING 6.1.* The turn that makes a Task and the one that works on it are two sessions. Without this rule a Task that an agent makes for itself would never start.

## What failed comes back, counted by conversation

*WAKING 7.* Failures were first counted per agent. Once ten turns ended at the same moment for one outside reason. That looked like ten failures in a row, and six conversations were given up without a single retry. Whatever your limit is, count for each conversation by itself.
