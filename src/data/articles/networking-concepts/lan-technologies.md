## Explanation

A local area network (LAN) covers a small area, such as an office.

| Standard | Technology |
| IEEE 802.3 | Ethernet |
| IEEE 802.5 | Token ring |
| IEEE 802.11 | Wi-Fi |
| IEEE 802.1Q | VLAN tags |

### Ethernet frame

| Field | Bytes |
| Destination MAC | 6 |
| Source MAC | 6 |
| Type or length | 2 |
| Data and padding | 46 to 1500 |
| Frame check (CRC) | 4 |

The whole frame is **64 to 1518 bytes**, without the preamble. If there are fewer than 46 bytes of data, padding is added.

### MAC addresses

A MAC address has 48 bits, written as 6 hexadecimal pairs. The first 3 bytes identify the maker. In the first byte, the lowest bit means multicast, and the second-lowest means locally administered. `FF:FF:FF:FF:FF:FF` is broadcast.

### CSMA/CD

Classic shared Ethernet works like this:

1. Listen. Send only if the line is free.
2. Keep listening while sending.
3. After a collision, stop, send a jam signal, and wait a random time.

The wait follows **binary exponential backoff**: after the n-th collision, choose a random number of slots from 0 to 2^{n} − 1, with n limited to 10.

A sender must still be sending when news of a collision comes back. So the smallest frame = 2 × propagation delay × data rate. Modern full-duplex switched links have no collisions and do not need CSMA/CD. Wi-Fi uses CSMA/CA, which **avoids** collisions.

### Token ring

A **token** travels around the ring, and only the station holding it may send. There are no collisions, and waiting time has a limit. An **active monitor** replaces a lost token and removes frames that nobody takes.

### Topologies

- **Bus:** one shared cable.
- **Star:** all devices join a central device.
- **Ring:** each device joins two neighbours.
- **Mesh:** every pair is linked, which needs n(n − 1) ÷ 2 cables.

### VLAN and ALOHA

A **VLAN** splits a switch into separate broadcast domains. **Pure ALOHA** reaches at most 18.4% throughput, and **slotted ALOHA** 36.8%.

## Worked example

**Part 1.** A CSMA/CD network runs at 100 Mbps, and the one-way propagation delay is 5 μs. What is the smallest frame?

1. The round trip takes 2 × 5 = 10 μs.
2. In that time, 100 × 10^{6} × 10 × 10^{−6} = 1000 bits are sent.
3. 1000 ÷ 8 = **125 bytes**.

**Part 2.** A station has just had its 2nd collision in a row. It chooses from 0, 1, 2 and 3, so the chance of 0 is **1/4**. If two stations both had their 2nd collision with each other, they choose the same number with a chance of 4/16 = 1/4.

**Part 3.** A program gives 30 bytes to Ethernet. The sender adds 46 − 30 = **16 bytes** of padding.

**Part 4.** A full mesh of 8 devices needs 8 × 7 ÷ 2 = **28 cables**.

## Common exam traps

- **CD means detection, CA means avoidance.** Ethernet uses the first, Wi-Fi the second.
- **Use the round trip,** not one way, for the smallest frame.
- **64 bytes includes the header and CRC.** The smallest data field is 46.
- **A VLAN separates broadcast domains.** Traffic between VLANs needs routing.
- **Token ring is better under heavy load.** Under light load, waiting for the token wastes time.

## Quick revision points

- 802.3 Ethernet, 802.5 token ring, 802.11 Wi-Fi.
- MAC address: 48 bits.
- Frame: 64 to 1518 bytes. Data: 46 to 1500.
- Smallest frame = 2 × delay × rate.
- Backoff after n collisions: 0 to 2^{n} − 1.
- Token ring: no collisions.
- 100BASE-TX: 100 Mbps, twisted pair.
- Slotted ALOHA: 36.8%, pure ALOHA: 18.4%.
