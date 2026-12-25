## Explanation

A network audit checks a network's devices, settings, traffic and rules against policy and good practice. It answers three questions: what is on the network, is it set up safely, and does it follow the rules?

### Steps

1. **Plan:** agree on scope, time and written permission.
2. **Discover:** list all devices and compare them with the official inventory.
3. **Review:** check network diagrams, firewall rules, device settings and accounts.
4. **Test:** scan for open ports, missing patches and weak passwords.
5. **Analyse:** rate each finding by risk.
6. **Report:** give findings, evidence and advice.
7. **Follow up:** check that problems were fixed.

### What to look at

| Area | Typical questions |
| Inventory | Are there unknown devices? |
| Firewall | Are there unused or too open rules? Is the last rule default deny? |
| Devices | Are default passwords changed and updates installed? |
| Remote access | Is a VPN with multi-factor login used? |
| Wi-Fi | Is WPA2 or WPA3 used, and are guests separate? |
| Logs | Are they complete, protected and reviewed? |

### Rogue devices

A **rogue access point** is a wireless access point that nobody approved. It can open the internal network to outsiders. An **evil twin** is different: an attacker's access point that copies the name of a real one to trick users.

### Protecting logs

An attacker with control of a server can change its logs. So send logs at once to a **separate, write-protected server**. Keep all clocks the same with **NTP**, so that events from different devices can be put in order.

### Useful tools

| Tool | Use |
| Nmap | Finding hosts and open ports |
| Wireshark | Capturing and reading packets |
| Nessus, OpenVAS | Scanning for vulnerabilities |
| SIEM | Collecting and linking logs |

A **vulnerability scan** finds possible weaknesses. A **penetration test** goes further and tries to use them.

## Worked example

An auditor compares the inventory with a network scan.

```data
Inventory                 Scan result
10.1.1.1   router         10.1.1.1   ports 22, 23
10.1.1.10  file server    10.1.1.10  port 445
10.1.1.20  web server     10.1.1.20  ports 80, 443, 3306
10.1.1.30  backup server  10.1.1.77  port 80, wireless access point
```

**Findings:**

1. **10.1.1.77 is not in the inventory.** It is a rogue access point. High risk: find it and disconnect it.
2. **The router accepts Telnet on port 23,** which sends passwords in clear text. High risk: turn it off and keep SSH on port 22.
3. **The web server shows its database on port 3306.** High risk: allow only the application to reach it.
4. **10.1.1.30 did not answer.** It may be switched off, or it may block scans. Check, because backups may not be running.

Each finding should name the evidence, the risk and the action needed.

## Common exam traps

- **Get permission first.** Scanning without it may be illegal, and it can disturb systems.
- **A device that does not answer is also a finding.**
- **Logs kept only on the audited server are weak evidence.** They could have been changed.
- **A scan shows one moment.** A regular audit is still needed.
- **A rogue access point can be set up by a well-meaning employee.** It is still a serious risk.

## Quick revision points

- Network audit: devices, settings, rules, compliance.
- Start with scope and permission.
- Compare the scan with the inventory.
- Rogue access point: not approved.
- Send logs to a separate, write-protected server.
- NTP keeps clocks the same.
- Scan finds weaknesses, penetration test uses them.
