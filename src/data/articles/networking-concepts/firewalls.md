## Explanation

A firewall controls network traffic according to security rules. It usually stands between a trusted and an untrusted network.

### Types

| Type | Looks at | Notes |
| Packet filter (stateless) | IP addresses, ports, protocol | Fast. Each packet is judged alone |
| Stateful | The same, plus the state of connections | Allows replies to connections started inside |
| Circuit-level gateway | The TCP handshake and session | Does not read the content |
| Proxy (application gateway) | Content of one application | Makes requests on behalf of clients |
| Next-generation (NGFW) | Applications and users, with intrusion prevention | Deep packet inspection |
| Web application firewall (WAF) | HTTP requests | Stops SQL injection and cross-site scripting |

A **host-based** firewall is software on one computer. A **network-based** one protects a whole network.

### Rules

Rules are normally read **from top to bottom, and the first match is used**. The last rule should be **default deny**: whatever is not clearly allowed is blocked.

- **Ingress filtering** checks incoming traffic. Drop packets from outside that claim an internal source address, because they are **spoofed**.
- **Egress filtering** checks outgoing traffic. It can stop infected machines from sending data out.

### DMZ

A **demilitarised zone** is a separate network for public servers, such as web and mail servers. With two firewalls, it lies between the outer and the inner one. If a public server is broken into, the internal network is still protected.

### IDS and IPS

- An **intrusion detection system** watches a copy of the traffic and raises alerts.
- An **intrusion prevention system** sits in the path and can block.

### What a firewall cannot do

- stop an insider who copies files to a USB drive
- see traffic that does not pass through it
- read encrypted content, unless it decrypts it first

## Worked example

Rules are read from the top, and the first match is used.

```data
1. ALLOW  source 10.2.5.0/24   destination port 443
2. DENY   source 10.2.0.0/16   destination port 443
3. ALLOW  source 10.0.0.0/8    destination ports 80, 443
4. DENY   everything
```

| Packet | First match | Result |
| 10.2.5.9 to port 443 | Rule 1 | Allowed |
| 10.2.7.9 to port 443 | Rule 2 | Blocked |
| 10.2.7.9 to port 80 | Rule 3 | Allowed |
| 10.9.1.1 to port 443 | Rule 3 | Allowed |
| 10.2.5.9 to port 22 | Rule 4 | Blocked |

**What if rules 1 and 2 were swapped?** The wider DENY would match 10.2.5.9 first, and rule 1 would never be used. Put special rules above general ones.

**Letting web replies in.** Staff open HTTPS sites. A stateful firewall needs only one outgoing rule for TCP port 443, and it recognises the replies. A stateless one also needs an incoming rule that allows TCP from source port 443 to high ports, with the ACK flag set.

## Common exam traps

- **Order matters.** A later rule has no effect if an earlier one matches.
- **Check both the source and the port.** A rule for port 23 does not touch port 22.
- **An IDS only reports.** An IPS can block.
- **A WAF protects websites, not whole networks.** An ordinary packet filter cannot see SQL injection.
- **A firewall does not replace antivirus, updates or access control.**

## Quick revision points

- Packet filter: addresses, ports, protocol.
- Stateful: remembers connections.
- Proxy: acts for the client.
- WAF: protects web applications.
- Default deny: block what is not allowed.
- First matching rule wins.
- DMZ: zone for public servers.
- IDS alerts, IPS blocks.
- Block spoofed internal addresses from outside.
