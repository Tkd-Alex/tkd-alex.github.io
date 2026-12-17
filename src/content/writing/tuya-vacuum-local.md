---
title: Reverse-engineering a robot vacuum to drop the cloud
description: A Philips HomeRun with a poor Home Assistant integration, a Tuya app in disguise, and a packet listener that turned into my first HACS integration.
date: 2026-06-20
series: Things I'd never have built without AI
volume: 1
repo: https://github.com/Tkd-Alex/tuya-vacuum-local
linkedin: https://www.linkedin.com/posts/aalessandromaggio_vol1-progetti-fatti-dalleai-che-probabilmente-share-7474038154354868224-EMhu
---

I recently bought a flat and set myself one rule for the smart home: as much automation as possible, as little cloud as possible.

Some time ago my partner was given a Philips HomeRun 3000 series robot vacuum (XU3100). Its official app, Philips HomeRun Robot, integrates badly with Home Assistant.

## The robot was a Tuya all along

I asked Gemini first. I don't remember the exact answer, something about Chinese hardware, and then the useful part: could I control the robot from the Tuya app? Tuya is the big Chinese smart-home platform. I tried, and there it was: everything I had in the Philips app, inside Tuya. That gave me a first Home Assistant integration.

I wasn't happy. Too much cloud in the middle. So I found [tuya-local](https://github.com/make-all/tuya-local), configured it, and learned that locally I could only read the robot's state (docked, charging, cleaning, brush power) and, at best, start and stop it. No bueno.

## Listening to the robot

This time I asked Claude. It thought, and thought, and made me wait a couple of hours, then proposed to reverse-engineer the protocol the robot speaks. What was I going to say? Go for it.

Days went by between full context windows and daily limits. Eventually it handed me a listener built on [tinytuya](https://github.com/jasonacox/tinytuya). I started it, started a cleaning from the app, and the terminal filled with lines like these:

```text
WAKE:  qgAGTQE7msoD8A== → AA 00 06 4D 01 3B 9A CA 03 F0   (cmd=0x4D)
SYNC:  qgACVwFYqgADVQEAVqoAAzkBADqqAAMTAQAUqgADUwEAVA== → bundle of cmd=0x57/0x55/0x39/0x13/0x53 short frames
```

The listener logged every frame that went through. My job was to keep notes: for each frame, what was happening and which cleaning settings I had just sent. Then I fed the whole log back to Claude, which mapped every frame and every combination: rooms and their order, suction power, mop water level, number of passes, the carpet boost flag. It wrote detailed documentation and, right away, a CLI to configure and start a cleaning entirely on the local network. Zero cloud. Bingo.

A few months later the notes got a proper rewrite, and they corrected my first reading. That "WAKE" frame is not a command at all: it's the robot's *report*. The real rule is simple once you see it: commands are even, reports are odd.

| Command | Report | Meaning |
| --- | --- | --- |
| `0x15` | `0x53` | query the current room selection |
| `0x4C` | `0x4D` | resume after a fault, session query |
| `0x50` | `0x51` | store per-room preferences |
| `0x52` | `0x53` | select rooms and start cleaning |
| `0x54` | `0x55` | zone cleaning |
| `0x56` | `0x57` | go-to and spot cleaning |

Cleaning a set of rooms is a single frame, one 12-byte block per room, in cleaning order:

```text
AA 00 LL 52 01 <n>  { <id> 05 00 02 00 <passes-1> <suction> <water> FF 00 FF 01 } × n  <chk>
```

The tail has to be `FF 00 FF 01`, exactly like the app sends it. With `00 00 FF 01` the robot forgets the selection after relocalising and goes straight back to the dock. That one took a while.

The whole path, from the first frame to the integration:

![Diagram: the Tuya app and the robot exchange commands and reports, a tinytuya listener logs every frame, Claude turns the log and my notes into protocol notes and a local CLI, gemini-cli turns those into a Home Assistant integration that talks to the robot locally](/images/writing/tuya-vacuum-local.svg)

## From a CLI to Home Assistant

But who cleans their home by opening a laptop and a terminal? gemini-cli, I choose you. I explained the situation, handed over Claude's documentation, and my first HACS integration was born. It wasn't smooth, we argued a fair bit, but now Home Assistant schedules the whole cleaning: which rooms, in what order, how hard.

Yes, grabbing a broom and a mop would probably have been quicker.

The full protocol notes, including the map format and the live map over Tuya P2P, are in [PROTOCOL.md](https://github.com/Tkd-Alex/tuya-vacuum-local/blob/main/PROTOCOL.md).
