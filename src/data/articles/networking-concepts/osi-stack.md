## Explanation

The OSI model from ISO divides networking into 7 layers. Each layer uses the services of the one below it.

| No. | Layer | Main job | Data unit | Examples |
| 7 | Application | Services for programs | Data | HTTP, SMTP, DNS |
| 6 | Presentation | Format, encryption, compression | Data | JPEG, character codes |
| 5 | Session | Dialogue control, synchronisation points | Data | RPC, NetBIOS |
| 4 | Transport | Process to process delivery | Segment | TCP, UDP |
| 3 | Network | Routing between networks | Packet | IP, ICMP |
| 2 | Data link | Delivery to the next node, error detection | Frame | Ethernet, PPP |
| 1 | Physical | Bits as signals | Bit | Cables, hubs |

One way to remember it from layer 1 up: **P**lease **D**o **N**ot **T**hrow **S**ausage **P**izza **A**way.

The original **TCP/IP model** has 4 layers: application (OSI 5 to 7), transport, internet, and network access (OSI 1 and 2).

### Encapsulation

Going down the layers, each one adds its header: data → segment → packet → frame → bits. The receiver removes them in reverse.

### Addresses

| Layer | Address | Identifies |
| Transport | Port, 16 bits | A process |
| Network | IP, 32 or 128 bits | A host in any network |
| Data link | MAC, 48 bits | An interface in the local network |

**ARP** finds the MAC address for an IPv4 address. **ICMP** carries error and test messages, and `ping` uses it.

Along a route, IP addresses stay the same (without NAT), but MAC addresses change at every router.

The data link layer has two IEEE 802 sublayers: **LLC** (upper) and **MAC** (lower).

### Errors

With minimum Hamming distance d, a code can detect up to d − 1 errors, or correct up to ⌊(d − 1)/2⌋. **CRC** divides the data by a generator using XOR and sends the remainder.

### Data rate

- **Nyquist** (no noise): 2 × bandwidth × log_{2}(levels)
- **Shannon** (with noise): bandwidth × log_{2}(1 + S/N)

## Worked example

**Part 1.** Find the CRC bits for data 1011 and generator 1101.

The generator has 4 bits, so add 3 zeros: 1011000. Wherever the leading bit is 1, XOR with 1101.

```data
1011000
1101000   XOR → 0110000
0110100   XOR → 0000100
```

1. The first 1 is in place 1. 1011000 XOR 1101000 = 0110000.
2. The next 1 is in place 2, so move the generator one place right. 0110000 XOR 0110100 = 0000100.
3. The only 1 left is within the last 3 bits, so stop. The remainder is 100.

**The CRC is 100, and 1011100 is sent.**

**Part 2.** A noiseless channel has a bandwidth of 3 kHz and 16 levels. The rate is 2 × 3000 × 4 = **24 kbps**.

**Part 3.** An application sends 500 bytes. TCP adds 20, IP adds 20 and Ethernet adds 18. The efficiency is 500 ÷ 558 ≈ **89.6%**.

## Common exam traps

- **Encryption is placed in the presentation layer** in OSI questions, although real protocols such as TLS do not fit one layer neatly.
- **ICMP belongs to the network layer,** although it is carried inside IP.
- **Both layers 2 and 4 do error and flow control.** Layer 2 works between neighbours, layer 4 from end to end.
- **S/N in Shannon's formula is a ratio.** Convert from decibels first: 30 dB is 1000.
- **The number of zeros added in CRC is the generator's length minus 1.**

## Quick revision points

- 7 layers: physical, data link, network, transport, session, presentation, application.
- Units: bits, frames, packets, segments, data.
- Network layer: routing. Transport: process to process.
- ARP: IP to MAC. ICMP: ping.
- IP stays, MAC changes at each router.
- Distance d: detect d − 1, correct ⌊(d − 1)/2⌋.
- Nyquist: 2B log_{2} L.
