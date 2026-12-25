## Explanation

### Devices and layers

| Device | Layer | What it does |
| Repeater | 1 | Regenerates a signal |
| Hub | 1 | Repeats data to all other ports |
| Bridge, switch | 2 | Forwards frames by MAC address |
| Router | 3 | Forwards packets by IP address |
| Gateway | Up to 7 | Translates between different protocols |

A **modem** converts digital signals to analog and back. The **default gateway** of a PC is the router it uses to reach other networks.

### How a switch works

It **learns** the source MAC address and port of each frame. If the destination is known, it sends the frame to that port only. If it is unknown or a broadcast, it **floods** the frame to all ports except the one it came from.

- **Store and forward:** receives the whole frame and checks it for errors.
- **Cut through:** starts forwarding once the destination address is read. Faster, but it can pass on damaged frames.

Loops between switches would make broadcasts circle forever. **Spanning Tree Protocol (STP)** blocks some links to prevent this.

### Domains

| Device | Collision domains | Broadcast domains |
| Hub | One for all ports | One |
| Switch | One for each port | One, unless VLANs are used |
| Router | One for each port | One for each port |

### Routing

A router chooses the route with the **longest matching prefix**. `0.0.0.0/0` is the default route, used when nothing else fits.

| Protocol | Type | Notes |
| RIP | Distance vector | Counts hops. 15 is the limit, 16 means unreachable |
| OSPF | Link state | Uses Dijkstra's algorithm and cost |
| BGP | Path vector | Between autonomous systems |

- In **distance vector** routing, a router shares its whole table with neighbours. It can suffer from **count to infinity**. Split horizon and route poisoning help.
- In **link state** routing, each router tells everyone about its own links and builds a map.

If two protocols offer the same route, a Cisco router prefers the lower **administrative distance**: connected 0, static 1, OSPF 110, RIP 120.

## Worked example

**Part 1.** A router has these routes. Where does a packet for 10.1.6.20 go?

```data
10.0.0.0/8      via R1
10.1.0.0/16     via R2
10.1.4.0/22     via R3
10.1.6.128/25   via R4
0.0.0.0/0       via R5
```

1. /8 and /16 match.
2. 10.1.4.0/22 covers 10.1.4.0 to 10.1.7.255, so it matches.
3. 10.1.6.128/25 covers .128 to .255 only, so it does not match.
4. The longest match is /22. **It goes via R3.**

**Part 2.** A router has 3 interfaces. The first goes to a switch with 6 PCs, the second to a hub with 4 PCs, and the third to one server. Count the domains.

- Switch side: 6 PC ports and 1 router port = 7 collision domains.
- Hub side: everything shares 1.
- Server link: 1.

**Answer: 9 collision domains and 3 broadcast domains.**

**Part 3.** Router X has neighbours A (cost 3) and B (cost 1). A reports a distance of 4 to D, and B reports 8. Through A it is 7, through B it is 9. **X uses 7 via A.**

## Common exam traps

- **The longest prefix wins,** not the first route or the lowest cost.
- **Administrative distance compares protocols. Metric compares routes inside one protocol.**
- **Count the link between switch and router** as a collision domain.
- **A switch does not split broadcast domains** without VLANs.
- **A gateway and a default gateway differ.** The first translates protocols. The second is normally just a router.

## Quick revision points

- Hub 1, switch 2, router 3.
- Switch: MAC addresses. Router: IP addresses.
- Unknown destination: the switch floods.
- STP prevents loops.
- Routers separate broadcast domains.
- RIP: distance vector, 15 hops.
- OSPF: link state. BGP: between autonomous systems.
- Longest prefix match decides the route.
