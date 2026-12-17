---
title: "ChibaTunnel: testing my own SDK by building a dVPN client"
description: I wrote Sentinel's JavaScript SDK years ago. To find out whether it was any good for building apps, I asked an AI to build one with it.
date: 2026-10-21
series: Things I'd never have built without AI
volume: 2
repo: https://github.com/Tkd-Alex/ChibaTunnel
---

The story here is less exciting than the robot vacuum, but bear with me.

Years ago I discovered [Sentinel](https://sentinel.co/). The idea is a network of decentralised VPNs: anyone can run a node, payments go through the blockchain, nobody keeps logs, you pay for what you use (per GB or per hour) and whoever hosts earns for what they offer.

For some absurd reason I got attached to the community and took part in several projects, until I was commissioned the [Sentinel JS SDK](https://github.com/sentinel-official/sentinel-js-sdk), a JavaScript SDK meant to make new apps easier to build. When the hub moved to v12, the SDK needed an upgrade. That upgrade slipped for personal reasons, and the only thing that got it done in the end was AI.

## Is the SDK actually good for building an app?

The AI helped me upgrade the SDK and it seemed to work. But was it really good enough to build an app on? Let's ask Claude.

The prompt was something like: "Here's this SDK. Build a client that opens a VPN connection through the Sentinel dVPN chain." It thought for a reasonable while and gave me a set of files. I unpacked them and had an Electron project that started, listed the nodes on chain, let me pay (Sentinel is so cheap that a gigabyte costs about a cent) and brought up a WireGuard connection.

I saw the potential. Prompt after prompt, ChibaTunnel was born:

- cross-platform: Windows, Linux and macOS;
- multilingual (Gemini did the translations anyway);
- connects to nodes all over the world over WireGuard or V2Ray, with more protocols added later.

Yes, the graphics, the logo and the [website](https://chibatunnel.xyz/) are AI too.

Sentinel later [featured it](https://x.com/SentinelP2P/status/2046729161755283742) as an example of what you can build on the network with AI coding tools, and it's listed among the [dVPN apps in Sentinel's docs](https://docs.sentinel.co/get-started/apps). For an SDK test, I'll take it.
