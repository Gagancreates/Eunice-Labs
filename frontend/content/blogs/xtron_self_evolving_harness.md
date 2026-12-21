# Xtron: Building a Self-Evolving Coding Harness

![Xtron so far: 53% cheaper on the biggest session, and 4 fixes the harness proposed and trialed on its own](/blog-images/xtron-summary.svg "mobile:/blog-images/xtron-summary.mobile.svg")

What if your coding agent got a little better every time you used it? Not by fine-tuning the model, just by learning from its own logs: noticing where it keeps wasting tokens in *your* repo and quietly fixing that.

That's the idea behind **Xtron**, a self-evolving coding harness I'm building. It's still a work in progress. For the first three weeks I used it as my daily coding agent, and this post is an honest look at the results so far: the self-evolving part hasn't proven anything yet, and the one thing that clearly worked was a boring rule I added by hand.

## Why build this at all?

If you use coding agents every day, you know the bill adds up fast. And a lot of that spend *feels* wasteful. The agent `cat`s a 2,000-line file to read ten lines. It runs `git show` and pulls in a giant diff. It makes the same mistake in the same repo, session after session.

So the question was simple: **can a harness learn these repo-specific habits on its own and fix them, without touching the model?**

There's research pointing this way. Work on self-evolving agents and harness engineering shows that the setup *around* a model (prompts, tools, memory, how context is managed) matters almost as much as the model itself. I wanted to test that on my own work, with my own money.

## The setup

Xtron is an extension for [Pi](https://github.com/earendil-works/pi), a minimal open-source coding agent. It changes the setup around the model, never the model, and never its own code.

- **One developer (me), mostly one repo** ([rowboat](https://github.com/rowboatlabs/rowboat)), **one model** (Claude Opus 5.5).
- **16 Xtron sessions** from Dec 1 to Dec 21, costing **\$85.72** at API prices.
- I also imported **55 older Claude Code sessions**, so the learner had more history to mine.

Here's the loop it runs between sessions:

![The Xtron learning loop: log, spot, propose, trial, decide](/blog-images/xtron-loop.svg "mobile:/blog-images/xtron-loop.mobile.svg")

Think of it like A/B testing, but for your agent's habits. Xtron finds a struggle that keeps showing up (say, huge `cat` outputs), proposes a small fix (trim them), then turns the fix **on** in some sessions and **off** in others. If the "on" sessions are clearly cheaper, the fix stays. If not, it's dropped.

Sounds reasonable, right? Let's see what happened.

## Where the money actually went

Before looking at the learner, look at the bill. Across all 16 sessions:

![Cost breakdown: re-reading cached chat is 48% of the cost](/blog-images/xtron-cost-breakdown.svg "mobile:/blog-images/xtron-cost-breakdown.mobile.svg")

Notice something? **Almost half the money went on re-reading the chat.**

Here's why. An LLM has no memory between turns. Every time the agent takes a step, the *entire* conversation so far is sent back to the model. Caching makes that cheaper, but not free. So a chat at 50k tokens is cheap per turn, and a chat at 300k tokens is expensive per turn, even if the agent is doing the exact same kind of work.

> Think of it like a meeting where, before anyone speaks, someone reads out the full minutes of the meeting so far. The first five minutes are fine. By hour three, most of the time is the reading.

Two long sessions alone made up 63% of the total (\$32.49 and \$20.86). My older Claude Code history showed the same pattern: about 85% of the cost was storing and re-reading the chat.

**Long sessions are the cost.** Keep that in mind for the next section.

## What the learner tried

Every fix Xtron proposed was about trimming long command output:

| Fix | Sessions on / off | Result | Final state |
|---|---|---|---|
| Trim `sed` output | 5 / 5 | 34% worse, possibly chance | Dropped |
| Trim `cat` output | 4 / 6 | 35% better, likely chance | Never proven |
| Trim `git show` output | 1 / 1 | Too little data | Dropped |
| Trim `grep` output | 0 / 0 | Never ran | Proposed on the last day |

That `cat` number looks great, but it isn't real. Earlier in the trial it was around 4% per session. It jumped only because one huge session happened to land in the "off" group. A gap that size shows up by pure chance about 28% of the time.

But the bigger problem isn't noise. It's **scale**:

![The learner trimmed about 65 thousand tokens while about 200 million were re-read](/blog-images/xtron-scale.svg "mobile:/blog-images/xtron-scale.mobile.svg")

All the trimming together removed about **65k tokens**. In the same three weeks, the model re-read about **200M tokens** of cached chat. The learner was carefully optimizing something roughly 3,000 times smaller than the real cost.

And even if it had been looking at the right thing, the trial design was too slow for one person. Each fix needs 5 to 10 sessions where its specific struggle shows up, both on *and* off. At my pace, that's weeks per fix, with session costs ranging from \$0.06 to \$32 drowning out any small effect.

## What worked: shortening long chats

After reading the logs myself, I added one fixed rule. **Once a chat passes 200k tokens, the older part is replaced with a summary, and the most recent ~20k tokens are kept as they are.**

Plain Pi does something similar, but only when the model's window is nearly full, around 984k tokens on Opus 5.5. By then you've already paid to re-read hundreds of thousands of tokens on every turn.

Before switching it on, I replayed all 16 past sessions at different limits to pick a number:

![Estimated cost by shortening limit, with 200k giving \$67 to \$77](/blog-images/xtron-threshold.svg "mobile:/blog-images/xtron-threshold.mobile.svg")

Why not just go as low as possible? Because every shortening has a cost too. The summary itself costs money, and after it the model often has to re-read files it had already seen. Go too low (100k) and it fires so often that it can cost *more* than never shortening at all. 200k was the sweet spot: a big saving, with only 10 to 12 shortenings across all 16 sessions.

Then it ran for real, in my biggest session: a 3-hour UI redesign, 340 turns and 369 tool calls, which got merged.

![Context size over the session with and without shortening](/blog-images/xtron-context.svg "mobile:/blog-images/xtron-context.mobile.svg")

- It shortened **4 times**, each time from about 200–214k tokens down to about 45k. The summaries cost \$1.88 in total.
- **The session cost \$20.86.** Replaying it without shortening gives about **\$44.46**, with the chat growing to about 730k tokens. That's roughly **53% saved**.
- After each shortening, the agent carried on with the same task.

It wasn't perfect, though. **There was likely one case of lost context.** After the first shortening, the agent built the real page from the app's own components instead of matching the prototype we'd agreed on earlier. Fixing that took 41 turns and about \$2.89. I can't prove the shortening caused it, but it's exactly the kind of thing you'd expect to go missing from a summary.

## Limitations

I want to be clear about what this does and doesn't show.

- **It's tiny.** One person, one main repo, one model, 16 sessions.
- **Shortening ran in only one real session**, and the 53% is a replay estimate, not a side-by-side run.
- **I didn't measure the quality of the work**, only cost.
- **I never ran the planned head-to-head against plain Pi**, so I can't claim Xtron beats plain Pi.

## What I've learned so far

**1. Measure where the tokens go before optimizing.** For agent coding, the cost is re-reading long chats, not big tool outputs. I'd have saved three weeks by looking at the cost breakdown on day one.

**2. Self-improvement needs a lot of data.** On/off trials across one person's sessions are too slow and too noisy to prove small fixes. This probably works at team or org scale, where the same struggle shows up hundreds of times a week.

**3. A learner only finds what it's built to look for.** Mine was built to spot noisy commands, so it never noticed that chat length was the real cost. The search space you give a self-evolving system *is* the ceiling.

**4. Shortening chats at around 200k tokens is a cheap win worth trying.** Just watch for the agent forgetting decisions you made earlier in the session.

## Wrapping up

Xtron is still a work in progress. I still think a harness that evolves from its own logs is the right idea, but this first round taught me where to point it: at chat length and context, not at noisy commands. For now, at the scale of one developer, a simple rule informed by actually reading the logs beat the learner by a mile.

The code is open source at [github.com/Gagancreates/xtron](https://github.com/Gagancreates/xtron) if you want to try the chat shortening yourself or follow along as the learner evolves.
