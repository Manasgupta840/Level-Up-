## Explanation

### Secure protocols

| Protocol | Protects | OSI layer |
| TLS | Web and other application traffic | Above transport |
| IPsec | IP packets | Network |
| SSH, SFTP | Remote login, file transfer | Application |
| WPA3 | Wi-Fi | Data link |
| DNSSEC | DNS answers, by digital signatures | Application |

SSH replaces Telnet, and SFTP replaces FTP. DNSSEC proves that an answer is genuine, but does not hide it. For Wi-Fi, from weakest to strongest: WEP, WPA, WPA2, WPA3.

### VPN and IPsec

A **VPN** makes an encrypted tunnel over a public network. IPsec has two protocols:

- **AH:** integrity and authentication, no encryption.
- **ESP:** encryption, and also integrity and authentication.

It has two modes. **Transport mode** protects only the payload of the packet. **Tunnel mode** protects the whole original packet and adds a new IP header, which is usual between two offices.

### TLS

The server proves its identity with a certificate, both sides agree on keys, and data is then encrypted. With **perfect forward secrecy**, each session has its own temporary key. Stealing the server's long-term key later does not reveal old sessions.

### Attacks

| Attack | Method |
| Sniffing | Reading packets on the network |
| IP spoofing | Using a false source address |
| ARP spoofing | False ARP replies, so traffic goes to the attacker |
| DNS poisoning | False DNS answers |
| Port scanning | Finding open ports and services |

In a SYN scan, an open port answers SYN-ACK and a closed port answers **RST**. No answer often means that a firewall drops the packet.

### Monitoring

- **IDS** raises alerts. **IPS** sits in the path and can block.
- **Signature-based** detection knows only recorded attacks. **Anomaly-based** detection looks for unusual behaviour, so it can find new attacks but gives more false alarms.
- A **honeypot** is a decoy to attract and study attackers.
- A **SIEM** collects logs from many devices, links events and raises alerts.
- **Segmentation** divides the network, so an attacker cannot move freely.

## Worked example

**Part 1.** An IDS looks at 10,000 events in a day. 50 are real attacks. It raises 140 alerts, and 45 of them are real attacks.

1. True positives: 45. False positives: 140 − 45 = **95**.
2. False negatives, the attacks it missed: 50 − 45 = **5**.
3. Share of alerts that are real: 45 ÷ 140 ≈ **32%**.
4. Share of attacks found: 45 ÷ 50 = **90%**.

The detection rate is good, but staff must check about two false alarms for each real one.

**Part 2.** Read this SYN scan.

```data
Port 22    SYN-ACK
Port 23    RST
Port 443   SYN-ACK
Port 3306  no answer
```

Ports 22 and 443 are open. Port 23 is closed. Port 3306 is probably filtered by a firewall.

**Part 3.** Two offices are joined over the Internet, and even the internal IP addresses must be hidden. Use IPsec with **ESP in tunnel mode**, because it encrypts the entire original packet.

## Common exam traps

- **AH does not encrypt.** Choose ESP for confidentiality.
- **A false negative is the more dangerous error.** The attack goes unseen.
- **DNSSEC does not encrypt DNS queries.**
- **SFTP and FTPS differ.** SFTP runs over SSH. FTPS is FTP with TLS.
- **A signature-based IDS cannot find a new attack** until it gets a signature for it.
- **SSL is the old name.** All its versions are outdated and TLS replaces them.

## Quick revision points

- TLS: web. IPsec: network layer.
- ESP encrypts, AH does not.
- Tunnel mode: whole packet with a new header.
- WPA3 is the strongest common Wi-Fi standard.
- IDS alerts, IPS blocks.
- False positive: alarm without an attack.
- Honeypot: decoy. SIEM: central logs.
- SYN scan: RST means closed.
