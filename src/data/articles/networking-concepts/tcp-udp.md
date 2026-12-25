## Explanation

| | TCP | UDP |
| Connection | Yes, set up first | No |
| Reliable and in order | Yes | No |
| Flow and congestion control | Yes | No |
| Header | 20 to 60 bytes | 8 bytes |
| Used for | Web, email, file transfer | Live video, voice, DNS queries |

**Ports** have 16 bits: well-known 0 to 1023, registered 1024 to 49151, dynamic 49152 to 65535. A **socket address** is an IP address with a port.

### TCP connection

- **Opening, three-way handshake:** SYN → SYN-ACK → ACK.
- **Closing:** each side sends FIN and gets an ACK. RST ends a connection at once.

A **SYN flood** attack leaves many connections half open by never sending the last ACK.

### Numbers

TCP numbers **bytes**, not segments. The acknowledgement number is the **next byte expected**. SYN and FIN also use one number each.

### Flow and congestion control

- **Flow control** protects the receiver, using the window size it announces.
- **Congestion control** protects the network, using the congestion window (cwnd).

| Phase or event | What happens to cwnd |
| Slow start | Doubles each round trip, up to ssthresh |
| Congestion avoidance | Grows by 1 MSS each round trip |
| Timeout | ssthresh = cwnd/2, then cwnd = 1 |
| 3 duplicate ACKs (Reno) | The missing segment is sent at once, and cwnd falls to about half |

### Sliding window methods

With n-bit sequence numbers:

| Method | Largest sender window | After a loss, sends again |
| Stop-and-wait | 1 | That frame |
| Go-Back-N | 2^{n} − 1 | That frame and all after it |
| Selective repeat | 2^{n − 1} | Only the lost frame |

Utilisation of stop-and-wait = T ÷ (T + RTT), where T is the time to send one frame. With a window of W, it is W times that, up to 100%.

## Worked example

**Part 1.** A 2000-byte frame is sent at 4 Mbps with a round trip of 36 ms. What is the utilisation of stop-and-wait?

1. T = 16,000 bits ÷ 4,000,000 = 4 ms.
2. Utilisation = 4 ÷ (4 + 36) = **10%**.
3. A window of 5 frames would raise it to 50%, and 10 frames to 100%.

**Part 2.** ssthresh is 16 MSS, and cwnd starts at 1. What is cwnd after 6 round trips without loss?

Start 1 → 2 → 4 → 8 → 16 → 17 → 18. After reaching 16, it grows by 1. **Answer: 18 MSS.**

If a timeout happens now, ssthresh becomes 9 and cwnd becomes 1.

**Part 3.** A segment has sequence number 4200 and carries 300 bytes. The bytes are 4200 to 4499. **The ACK number is 4500.**

## Common exam traps

- **The ACK number is the next byte expected,** not the last one received.
- **Slow start is not slow.** It doubles each round trip.
- **Count round trips carefully.** cwnd "after 3 round trips" from 1 is 8.
- **UDP does have a checksum.** It detects errors, but does not repair them.
- **Convert bytes to bits** before dividing by the data rate.
- **Go-Back-N sends good frames again,** if they came after the lost one.

## Quick revision points

- TCP: reliable, connection first. UDP: fast, no connection.
- UDP header: 8 bytes. TCP: at least 20.
- Handshake: SYN, SYN-ACK, ACK.
- FIN closes, RST resets.
- Window size: flow control.
- Timeout: cwnd goes to 1.
- 3 duplicate ACKs: fast retransmit.
- Go-Back-N window: 2^{n} − 1.
