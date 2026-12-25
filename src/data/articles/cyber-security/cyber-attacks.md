## Explanation

### Malware

| Type | What makes it different |
| Virus | Attaches to a file, spreads when it is run |
| Worm | Spreads by itself over a network |
| Trojan horse | Looks useful, but hides harmful code |
| Ransomware | Encrypts files and demands money |
| Rootkit | Hides deep in the operating system |
| Keylogger | Records keys pressed |
| Logic bomb | Runs when a condition is met |
| Botnet | Many infected machines under one controller |

A **polymorphic** virus changes its appearance with each infection. A **metamorphic** one rewrites its own code.

### Tricking people (social engineering)

- **Phishing:** fake messages sent to many people.
- **Spear phishing:** aimed at one person or organisation. **Whaling** is aimed at senior leaders.
- **Smishing** uses SMS and **vishing** uses voice calls.
- **Pharming:** the correct address leads to a fake site, for example because DNS was poisoned.
- **Tailgating:** following someone through a secure door.
- **Pretexting:** inventing a story to get information. **Baiting:** leaving something tempting, such as a USB drive.

### Denial of service

A **DoS** attack overloads a system. A **DDoS** attack does it from many machines.

| Attack | Method |
| SYN flood | Leaves many TCP connections half open |
| Smurf | Pings to a broadcast address, with the victim as the false sender |
| DNS amplification | Small spoofed queries, large answers to the victim |

### Password attacks

| Attack | Method |
| Brute force | Try every combination |
| Dictionary | Try likely words |
| Password spraying | One common password on many accounts |
| Credential stuffing | Passwords leaked from another site |
| Rainbow table | Precomputed hashes. Salting defeats it |

### Attacks on communication

- **Man in the middle:** secretly between two parties, reading or changing messages.
- **Replay:** sending a captured valid message again. A nonce or timestamp stops it.
- **Zero-day:** uses a weakness for which no patch exists yet.

An **advanced persistent threat (APT)** is a skilled group that stays hidden in a network for a long time.

## Worked example

**Part 1.** Name the attack.

1. An SMS says your bank account is blocked and gives a link. → **Smishing**
2. A free game secretly opens a back door. → **Trojan horse**
3. Code deletes files 30 days after an employee leaves. → **Logic bomb**
4. The finance chief gets an email that seems to be from the chairperson and asks for a transfer. → **Whaling**
5. A program spreads through a network overnight, and nobody opened a file. → **Worm**

**Part 2.** How long does brute force take? A PIN has 6 digits, and an attacker can test 500 PINs each second.

1. There are 10^{6} = 1,000,000 PINs.
2. Worst case: 1,000,000 ÷ 500 = 2000 seconds, about **33 minutes**. The average is half of that.
3. A lock after 5 wrong tries leaves a chance of only 5 in 1,000,000.

**Part 3.** An open DNS server answers a 60-byte query with 3000 bytes. The attack is amplified 3000 ÷ 60 = **50 times**.

## Common exam traps

- **A virus needs a host file and usually some action by a user. A worm needs neither.**
- **A Trojan does not copy itself.**
- **Phishing needs you to follow a bait. Pharming works even if you type the right address.**
- **Password spraying avoids account locks,** because each account gets only a few tries.
- **DoS and DDoS differ in the number of sources.**
- **Encryption alone does not stop a replay,** since the message is sent again unchanged.

## Quick revision points

- Worm: spreads by itself.
- Trojan: disguised.
- Ransomware: encrypts and demands payment.
- Rootkit: hides itself.
- Spear phishing: a chosen target.
- Pharming: redirects from the correct address.
- Smurf: ping to broadcast with a false source.
- Zero-day: no patch yet.
