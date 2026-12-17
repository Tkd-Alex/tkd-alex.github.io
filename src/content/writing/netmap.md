---
title: "Netmap: patching a home network I wired badly"
description: Smart-home gadgets bought on impulse, a router in the worst spot of the flat, and a dashboard that finally tells me who is connected to what.
date: 2026-11-16
series: Things I'd never have built without AI
volume: 3
repo: https://github.com/Tkd-Alex/netmap
linkedin: https://www.linkedin.com/posts/aalessandromaggio_vol3-progetti-fatti-dalleai-che-probabilmente-share-7528180963521040384-wOg1
cover: /images/writing/netmap-dashboard.webp
---

"Your network, at a glance", as ChatGPT named it. "I'll patch it up", as I'd call it.

A disclaimer first. Most of the problems below would have gone away with:

- a proper DHCP setup with reserved addresses;
- better hardware (no budget);
- a router in a sensible place.

If you don't care about the story, skip to [how it works](#how-it-works).

## Who, what and why

A year before buying the flat I had already started collecting smart-home bits, because they were on sale or because the monkey in me took over. Shelly, Sonoff, Philips air purifiers, a few cheap Tuya devices, Zigbee and Wi-Fi: quite a pile. One small detail: IoT Wi-Fi mostly runs on 2.4 GHz, the same spectrum Zigbee uses. Not always a happy marriage, as I found out the hard way.

Once the walls were painted and the flat was livable, chaos began. I plugged in basically everything without paying attention to IPs, MAC addresses and friends. One goal only: get everything working as fast as possible. The network had one main SSID on 2.4 and 5 GHz with band steering (Smart Connect, in TP-Link speak), plus a separate SSID for IoT devices on 2.4 GHz. Which, to be precise, is nonsense: same subnet, just a different name.

Meanwhile I bought a Reolink PoE camera, because "in my own home I do as I please, RJ45 sockets everywhere". Spoiler: not quite. My desk is wired, but its uplink reaches it over Wi-Fi through a TP-Link RE700X with EasyMesh. First patch: a GL.iNet GL-SFT1200 Opal from Vinted, about 30 euros, connected to the Archer AX55's Wi-Fi, its RJ45 ports feeding the camera. We had turned a camera built for a cable into a Wi-Fi camera, so to speak.

The flat isn't big, yet the problems started. Kitchen devices dropped out, the Echo Dot was constantly offline, and the Shelly on the shutters reported an RSSI between −81 and −90 dBm. Terrible. I set Uptime Kuma to watch it and it confirmed the suspicion: the kitchen signal was awful. And the router is a few metres away as the crow flies. Mounting it high up, a few centimetres from the ceiling, by the front door and right next to the Zigbee dongle, may not have been my best idea.

I thought about another TP-Link unit with EasyMesh, since the kitchen has a LAN socket. Too bad TP-Link only extends the main network, not the IoT one.

The Opal is dual-band, so, second patch: AX55 → 5 GHz Wi-Fi → Opal → RJ45 plus 2.4 GHz Wi-Fi for the IoT devices. It works. Kitchen devices started preferring the Opal and its much steadier signal. So much that other devices jumped on it too, and I had to turn its transmit power down (bless OpenWrt).

## So where does Netmap come in?

In the middle of all this I realised I had a lot of devices on the network and no longer knew who they were, where they were, and above all which access point they were on. IPs change, and that doesn't bother me much. MAC addresses say very little. What I was missing was the basic question: are you on my network, are you OK, which access point are you on, and how strong is the signal?

So, Netmap: map the network, give every MAC address a label and tags for its type and room, and show RSSI, access point, disconnections and frequent roaming between APs. Development ran across several chats, alternating ChatGPT and Claude, always on the free tiers with all their limits. Files piling up, v0, v1, v2, alpha, beta: the usual mess.

## How it works

![Diagram: the TP-Link router feeds Home Assistant, which Netmap queries through /api/template; the GL.iNet Opal is read over SSH; Netmap stores history in SQLite, serves a dashboard and keeps Uptime Kuma monitors in sync](/images/writing/netmap.svg)

Three pieces of information: the list of devices (MAC and IP), the access point each one is on (BSSID and the AP's MAC) and the signal strength (RSSI). The sources are my two access points.

For the TP-Link the plan was [TP-Link-Archer-C6U](https://github.com/AlexandrErohin/TP-Link-Archer-C6U). Alas, the router allows one logged-in user at a time, and, sick as I am, that slot is already taken by [Home Assistant](https://github.com/AlexandrErohin/home-assistant-tplink-router). So Netmap reads the router through Home Assistant instead, posting a Jinja template to its `/api/template` endpoint that returns every device tracker as JSON, trimmed to the fields it needs:

```python
HA_TEMPLATE = (
    "{% set ns = namespace(r=[]) %}{% for s in states.device_tracker %}{% set a = s.attributes %}"
    "{% set ns.r = ns.r + [dict(state=s.state, attributes=dict(mac=a.get('mac'), mac_address=a.get('mac_address'),"
    " ip=a.get('ip'), ip_address=a.get('ip_address'), friendly_name=a.get('friendly_name'),"
    " host_name=a.get('host_name'), hostname=a.get('hostname'), connection=a.get('connection'),"
    " band=a.get('band'), ap_name=a.get('ap_name'), signal=a.get('signal'), tx_rate=a.get('tx_rate'),"
    " rx_rate=a.get('rx_rate'), ssid=a.get('ssid'), source_type=a.get('source_type')))] %}"
    "{% endfor %}{{ ns.r | tojson }}")
```

OpenWrt has no dedicated API, but SSH is enough. Netmap runs one batch of commands per poll and parses each section:

```python
sections = [("AP", f"iwinfo {ap} info"), ("ASSOC", f"iwinfo {ap} assoclist"),
            ("HOSTAPD", f"ubus call hostapd.{ap} get_clients 2>/dev/null"),
            ("STA", f"iwinfo {sta} info"), ("MAC", f"cat /sys/class/net/{sta}/address"),
            ("NEIGH", "ip neigh show; ...")]
```

Then: poll every few seconds, store everything in SQLite, and build a dashboard that finally shows who is connected to what, how strong the signal is and how it behaves over time.

The cherry on top is Uptime Kuma. Whenever a device changes IP, Netmap notices and updates its Kuma monitor, using the MAC address as the identifier. It picks the check by device type: a JSON query on `Shelly.GetStatus` with `wifi.rssi > -70` for Shellys, TCP port 1080 for Echo devices, a ping for everything else. It never deletes monitors and only touches the ones it created.

The repository was curated entirely by my AI cousin. I gave it the pile of files, had it rebuild the chronological order, and put together a sort of roadmap from the files and the chats, which by then had turned into commits.

![The Netmap dashboard: connected devices, the topology by access point and the full device table, here with demo data](/images/writing/netmap-dashboard.webp)

## The end

I have my dashboard, quite a nice one, and above all a network that seems a lot more stable. The fact remains that if I hadn't bought random devices for years and had simply put the router somewhere sensible, I'd have saved a fair amount of money. Next step: move DHCP to Pi-hole and manage the addresses properly. Because evidently I still haven't learned my lesson.
