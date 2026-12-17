---
title: "ChibaTunnel: testing my own SDK by building a dVPN client"
description: I wrote Sentinel's JavaScript SDK years ago. To find out whether it was any good for building apps, I asked an AI to build one with it.
date: 2026-06-20
series: Things I'd never have built without AI
volume: 2
repo: https://github.com/Tkd-Alex/ChibaTunnel
linkedin: https://www.linkedin.com/posts/aalessandromaggio_vol2-progetti-fatti-dalleai-che-probabilmente-share-7474039337874120704-3Xa1
cover: /images/writing/chibatunnel-globe.webp
---

The story here is less exciting than the robot vacuum, but bear with me.

Years ago I discovered [Sentinel](https://sentinel.co/). The idea is a network of decentralised VPNs: anyone can run a node, payments go through the blockchain, nobody keeps logs, you pay for what you use (per GB or per hour) and whoever hosts earns for what they offer.

For some absurd reason I got attached to the community and took part in several projects, until I was commissioned the [Sentinel JS SDK](https://github.com/sentinel-official/sentinel-js-sdk), a JavaScript SDK meant to make new apps easier to build. When the hub moved to v12, the SDK needed an upgrade. That upgrade slipped for personal reasons, and the only thing that got it done in the end was AI.

## Is the SDK actually good for building an app?

The AI helped me upgrade the SDK and it seemed to work. But was it really good enough to build an app on? Let's ask Claude.

The prompt was something like: "Here's this SDK. Build a client that opens a VPN connection through the Sentinel dVPN chain." It thought for a reasonable while and gave me a set of files. I unpacked them and had an Electron project that started, listed the nodes on chain, let me pay (Sentinel is so cheap that a gigabyte costs about a cent) and brought up a WireGuard connection.

I saw the potential. Prompt after prompt, ChibaTunnel was born. The first release, v1.0.0, shipped on 10 April 2026. Four months and twelve releases later, v3.0.2 is out.

![ChibaTunnel's 3D globe of Sentinel nodes](/images/writing/chibatunnel-globe.webp)

## What it does

- **Runs everywhere**: Windows, Linux and macOS, built with Electron, React and TypeScript.
- **Speaks nine languages**, Arabic and Persian included, with the whole interface mirrored right to left. Gemini did the translations anyway.
- **Finds nodes**: a D3 globe of the network, plus a table you can filter by country, city, protocol, status and price, with bookmarks.
- **Pays the way you like**: per gigabyte or per hour on a single node, or through a subscription plan that gives you a pool of nodes.
- **Speaks six protocols**: WireGuard, V2Ray, OpenVPN, Xray, AmneziaWG and Hysteria2. When it added the last ones, Sentinel announced it would be the first dVPN app to support every protocol a node can offer.
- **Protects the connection**: kill switch, split tunnelling, DNS over HTTPS and a transparent mode that pushes all system traffic through V2Ray.
- **Keeps keys away from the interface**: mnemonics live only in Electron's main process, encrypted with the OS keychain (Keychain, DPAPI, libsecret), and never cross into the sandboxed renderer.

![The node list, filtered to active and healthy nodes](/images/writing/chibatunnel-nodes.webp)

Connecting is the same flow whether you pay as you go or use a plan:

![Diagram of the connection flow: pay per use or subscribe to a plan, then handshake with the node, generate the config and bring the tunnel up with WireGuard or V2Ray](/images/writing/chibatunnel-flow.svg)

![Choosing how to pay for a node](/images/writing/chibatunnel-connect.webp)

## The hard part: asking for root, once

The interesting problem wasn't the VPN. It was privileges. Bringing up a tunnel, changing routes and setting firewall rules needs admin rights, and every attempt to ask for them from Electron went wrong somewhere.

On Windows the first chain was Node → PowerShell, elevated through UAC → `tun2socks`. `tun2socks` inherited the pipe, Node waited for an end-of-file that never came, and the app froze. Switching from `exec` to `spawn` fixed the freeze. Adding `stdio: 'ignore'` to stop the pipe inheritance then broke UAC completely, because PowerShell needs a console to show the prompt. The repository keeps the whole saga, commit by commit.

The way out was a small privileged helper, installed once and running in the background:

![Diagram of the privileged helper: the Electron app talks JSON over TCP on localhost to chibatunnel-helper, which runs as SYSTEM or root and starts tun2socks, WireGuard and the kill-switch firewall rules](/images/writing/chibatunnel-helper.svg)

- **Windows**: a scheduled task running as `SYSTEM`. A real Windows service would need to answer the service manager within 30 seconds, which a packaged Node binary doesn't do.
- **Linux**: a `systemd` unit installed by the package. The AppImage copies the helper to `/tmp` first, because root can't read a FUSE mount owned by another user.
- **macOS**: a `LaunchDaemon`, installed with a single password prompt.

The app and the helper talk over TCP on `127.0.0.1:47391`, not a named pipe: a pipe created by `SYSTEM` refuses connections from a normal-integrity process. The messages are one JSON object per line:

```json
{ "command": "wg-up", "wgPath": "...", "configFile": "..." }
{ "command": "start-transparent", "socksPort": 10808, "serverIp": "1.2.3.4", "killSwitch": true }
{ "status": "ok", "pid": 4821 }
```

The kill switch is native on each system: Windows Firewall blocks everything except the VPN server, the tunnel, loopback and DHCP; Linux gets a dedicated `iptables` chain; macOS loads `pf` rules in memory only, so a crash can't leave you offline after a reboot.

## One click from the web

ChibaTunnel registers a `chibatun://` link. A node explorer can put a button on any node, and the app opens straight on the connection screen, already filled in:

```text
chibatun://connect?node=sentnode1...&type=hours&amount=24
```

Anything that isn't a `sentnode` address is ignored. On a cold start from a link, the app skips the full node list and loads only that node, then fetches the rest in the background.

## Was the SDK good enough?

Yes, the graphics, the logo and the [website](https://chibatunnel.xyz/) are AI too, and the README says plainly that the client code is too. I supervised. That was the point: if a model can build a working, cross-platform dVPN client on top of the SDK from its documentation, the SDK does its job.

Sentinel seemed to agree. It [featured ChibaTunnel](https://x.com/SentinelP2P/status/2046729161755283742) as an example of what you can build on the network with AI coding tools, calling me "the creator of Sentinel's JS SDK", and it's listed among the [dVPN apps in Sentinel's docs](https://docs.sentinel.co/get-started/apps). For an SDK test, I'll take it.
