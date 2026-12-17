---
title: Things I'd never have built without AI
description: Why I started a series about side projects built with free-tier AI agents, and the workflow behind all of them.
date: 2026-10-20
series: Things I'd never have built without AI
volume: 0
---

I'm starting a series about projects I would probably never have built on my own. Not because they're hard, but because days are 24 hours long, I'm not 18 anymore and I can't sleep four hours a night and code until dawn. Also, let's be honest: I'm decent at this, not a genius.

I've always learned a new language by building something with it. I was never the read-the-docs, read-the-book type. Pick a goal, start typing, fix what breaks.

This time it isn't a language. It's what people call agentic AI (I hope that's the right term, I'm not exactly on top of the hype cycle). The context is almost always the same:

- I have an idea and no time to build it, but I can afford to wait five or six hours for the usage limits to reset;
- I don't want to pay for a subscription (I cheated a bit here, more below);
- I don't open the IDE and I don't write or read a line of code. I say "do this" and the agent does it. If it doesn't work, I get annoyed.

## The workflow

Roughly the same every time:

1. **Gemini:** "I want to build this. How would you do it? Research it and give me some leads."
2. **ChatGPT:** "I want to build this. A friend told me this. What do you think?"
3. **Claude:** "I want to build this. Some friends told me this and this. Take the best of each and write a Markdown brief for a coding agent."
4. **gemini-cli:** "Hi, I have a lovely Markdown file for you."

After each round I push to GitHub, sometimes ask Claude for a quick review, wait out the limits when I have to, and hand gemini-cli the next instructions together with Claude's notes.

All of it at zero cost. Well, almost: buying a Pixel came with a free year of Gemini AI Pro, and it would have been rude not to use it.

## The series

- [Reverse-engineering a robot vacuum to drop the cloud](/writing/tuya-vacuum-local/)
- [ChibaTunnel: testing my own SDK by building a dVPN client](/writing/chibatunnel/)
- [Netmap: patching a home network I wired badly](/writing/netmap/)
- [Teaching a Vinted scanner to judge mini PCs](/writing/vinted-scanner/)

I said I doubted there would be a third volume. There are four now. Never say never.
