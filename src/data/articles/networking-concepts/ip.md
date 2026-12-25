## Explanation

IP delivers packets between hosts. It is **connectionless** and gives no guarantee of delivery. IPv4 addresses have 32 bits and IPv6 addresses have 128.

### Address classes

| Class | First number | Default mask | Use |
| A | 1 to 126 | /8 | Very large networks |
| B | 128 to 191 | /16 | Medium networks |
| C | 192 to 223 | /24 | Small networks |
| D | 224 to 239 | None | Multicast |
| E | 240 to 255 | None | Reserved |

Special ranges:

- **Private:** 10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16
- **Loopback:** 127.0.0.0/8, usually 127.0.0.1
- **Automatic when DHCP fails:** 169.254.0.0/16

### Subnetting

In a /n network, 32 − n bits are for hosts.

- Usable hosts = 2^{32 − n} − 2, because the network and broadcast addresses are kept.
- **Block size** = 256 − the mask's last changing number. Networks start at multiples of it.
- Network address: all host bits 0. Broadcast address: all host bits 1.

| Prefix | Last number of mask | Block size | Usable hosts |
| /25 | 128 | 128 | 126 |
| /26 | 192 | 64 | 62 |
| /27 | 224 | 32 | 30 |
| /28 | 240 | 16 | 14 |
| /29 | 248 | 8 | 6 |
| /30 | 252 | 4 | 2 |

**VLSM** uses different subnet sizes. Give the largest one first. **Supernetting** joins neighbouring networks into one shorter prefix.

### The IPv4 header

It is 20 to 60 bytes long. **TTL** falls by 1 at each router, and the packet is dropped at 0. For fragments, the **offset** is counted in units of **8 bytes**.

### IPv6

Leading zeros in each group can be dropped, and **one** run of zero groups becomes `::`. The base header is a fixed 40 bytes and has no checksum. Routers do not fragment, and there is no broadcast.

### Helpers

**DHCP** gives addresses automatically. **NAT** translates private addresses to public ones.

## Worked example

**Part 1.** Host 172.20.45.200 has the mask 255.255.255.240.

1. Block size = 256 − 240 = 16.
2. Multiples of 16 around 200 are 192 and 208.
3. The network is **172.20.45.192**, the broadcast is **172.20.45.207**, and hosts are .193 to .206.

**Part 2.** Host 10.8.37.5/20. The mask is 255.255.240.0, so the block size is 16 in the third number. 37 lies between 32 and 48. The network is **10.8.32.0** and the broadcast is **10.8.47.255**.

**Part 3.** A 3000-byte packet with a 20-byte header crosses a link with an MTU of 1000.

1. Data = 2980 bytes. Each fragment can hold up to 980, but this must be a multiple of 8, so 976.
2. Three full fragments carry 2928 bytes. 52 bytes are left.
3. There are **4 fragments**. The last offset is 2928 ÷ 8 = **366**.

**Part 4.** Combine 192.168.8.0/24 to 192.168.11.0/24. These are 4 networks, so take 2 bits away: **192.168.8.0/22**.

## Common exam traps

- **Subtract 2 for usable hosts.** 30 hosts fit in /27, but 31 do not.
- **Two hosts can share a network under one mask and not under another.** Compare network addresses, not how close the numbers look.
- **172.16 to 172.31 are private,** not all of 172.
- **Offsets are divided by 8.**
- **`::` may appear only once** in an IPv6 address.
- **Zeros at the end of a group cannot be dropped.** 0db0 becomes db0, not db.

## Quick revision points

- IPv4: 32 bits. IPv6: 128 bits.
- Hosts in /n: 2^{32 − n} − 2.
- Block size = 256 − mask number.
- Private: 10/8, 172.16/12, 192.168/16.
- Class D is multicast. 127.0.0.1 is loopback.
- TTL stops endless loops.
- DHCP assigns, NAT translates.
- IPv6 base header has no checksum.
