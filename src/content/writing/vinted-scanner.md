---
title: Teaching a Vinted scanner to judge mini PCs
description: Hunting a second Proxmox node on Vinted, and a fork of VintedScanner that scores every listing, tracks the market and prices the upgrades.
date: 2026-12-18
series: Things I'd never have built without AI
volume: 4
repo: https://github.com/Tkd-Alex/VintedScanner-Hardware-Enricher
linkedin: https://www.linkedin.com/feed/update/urn:li:activity:7539619186462068736/
cover: /images/writing/vinted-valuemap.webp
---

About three years ago I started moving to self-hosting. Most of my main services now run at home: Immich, Plex, Nextcloud and so on. The hardware is a small BMAX Mini B4 Plus, bought before hardware became a luxury, running Proxmox with those services, a few side projects ([Netmap](/writing/netmap/), for one) and a VM I often use remotely. Its RDP is exposed through Guacamole, behind a Cloudflare tunnel with 2FA.

The problem, if you can call it one, is that the VM often pushes the BMAX's Intel N100 hard. That slows the other services down and makes remote sessions disappointing. Hence the urge to buy new hardware, maybe to put at my parents' place, and build a second Proxmox node for the heavy work.

The shortlist narrowed quickly to the usual suspects: Lenovo ThinkCentre Tiny, Dell OptiPlex Micro, HP EliteDesk and ProDesk Mini. The second-hand market has held up over the last two years, prices are still reasonable, and Vinted has become the place where you find anything.

## Too slow by hand

Step one, besides researching suitable hardware, was something to notify me when new listings appeared. I'd built something like that years ago, but Vinted changed its API since and my project stopped working.

I found [VintedScanner](https://github.com/drego85/VintedScanner): updated two months earlier, only 18 commits, but it worked well. You define queries by keywords, price range and category, and it alerts you on Telegram whenever a new item matches, with a cron job every 60 minutes.

The slow part was me. New listing, open the link, read the description, look up the CPU. Slow.

## The Hardware Enricher

So I forked it and added a hardware enricher: something that recognises the CPU automatically and scores the machine on generation, cores and threads, RAM, SSD and price. The alert went from "new item online" to a verdict on whether to buy, with value for money taken into account.

The score is 0 to 100 and explainable. By default it weighs CPU 40, price 25, RAM 10, storage 10 and platform 15:

```python
hardware_score_weights = {"cpu": 40, "price": 25, "ram": 10, "storage": 10, "platform": 15}
hardware_reference_cpus = ["n100", "i512500t"]  # where I am, where I want to be
```

The CPU part comes from PassMark ratings, 70% multithread and 30% single-thread, measured against the i7-12700T, so an "i7" label or a newer generation doesn't win by itself. The alert compares the CPU with my current N100 and with the i5-12500T I'm aiming for.

![Diagram: Vinted searches run every hour, the enricher scores each listing with PassMark ratings and sends a Telegram verdict, while listings and part hunts build a market history in SQLite that prices upgrades and feeds the dashboard](/images/writing/vinted-scanner.svg)

The original scanner kept seen listing IDs in a text file. With the enricher the history moved to SQLite, which let me build a record of the market and tell whether a price was fair or inflated.

## Hunting for upgrades

Then I added RAM, CPU and SSD hunts. A mini PC may have a poor CPU or little RAM but sell for next to nothing. Why not price the upgrade? Knowing the market history, the scanner also looks for the parts and tells me what the finished build would cost. A ThinkCentre with 8 GB and an i3 for 80 euros might be a great buy once you add another 8 GB and a better CPU from Vinted at known prices: 160 euros for exactly the machine you want. (The prices here are only examples.)

Another feature from the hunt: donor laptops. Widen the search to broken PCs sold cheap and harvest their parts. A used 1 TB SSD costs around 70 to 90 euros today; a broken PC with the same disk for 80 could be a bargain. Again, indicative prices.

Of course it needed a dashboard, in Vinted's colours, to browse the database history and do the evaluations. On the day I'm writing this it has seen 619 mini PCs since 3 November, and a 32 GB node costs a median of €290:

![The dashboard overview: 619 mini PCs alerted since 3 November, the median price of a 32 GB node, and today's price per gigabyte of RAM and SSD](/images/writing/vinted-overview.webp)

The value map plots every listing's CPU performance against the cost of a 16 GB build. Up and to the left is better; the orange dot is the one deal nothing else beats on both price and speed:

![Value map: PassMark multithread score against 16 GB build cost, with the N100 and i5-12500T as reference lines](/images/writing/vinted-valuemap.webp)

And because a fair price depends on the model, every platform gets its own price spread, and the scanner tracks how fast each one sells:

![Asking prices by platform, one dot per listing, with the median marked](/images/writing/vinted-platforms.webp)

![How fast each model sells: still for sale, sold and removed, with the median days until gone](/images/writing/vinted-sell.webp)

In the end I did find my mini PC: a Dell OptiPlex 7090. Now I'm hunting for RAM.
