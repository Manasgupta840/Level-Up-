## Explanation

A greedy algorithm makes the choice that looks best **now** and never changes it. It is simple and fast, but it gives the best answer only for some problems. Those problems have:

- **Greedy choice property:** a best overall answer can be reached by locally best choices.
- **Optimal substructure:** a best answer contains best answers to smaller parts.

### Where greedy works

| Problem | Greedy rule |
| Activity selection | Earliest finish time first |
| Fractional knapsack | Highest value per unit of weight first |
| Huffman coding | Join the two smallest frequencies |
| Job sequencing with deadlines | Highest profit first, in the latest free slot |
| Minimum spanning tree | Cheapest safe edge |
| Dijkstra's shortest path | Nearest unfinished vertex |

### Where greedy can fail

- **0/1 knapsack,** where an item cannot be divided
- **Coin change** with unusual coin values
- **Travelling salesman**, when always going to the nearest city

### Huffman coding

It gives short codes to common letters, for lossless compression. No code is the start of another one (a **prefix code**), so the text can be decoded without separators. The total number of bits equals the sum of all the joined values.

## Worked example

**Part 1. Fractional knapsack.** The capacity is 10.

| Item | Weight | Value | Value per unit |
| P | 4 | 40 | 10 |
| Q | 5 | 45 | 9 |
| R | 6 | 42 | 7 |

Take all of P (4) and all of Q (5). One unit of space is left, so take 1/6 of R, worth 7. The total is 40 + 45 + 7 = **92**. If items could not be divided, the best would be P and Q, worth 85.

**Part 2. Activity selection.** Times are (1,3), (2,5), (4,6), (5,9), (6,8) and (8,10). Sort by finish time: (1,3), (2,5), (4,6), (6,8), (5,9), (8,10).

Take (1,3). Skip (2,5). Take (4,6). Take (6,8), which starts just as the last one ends. Skip (5,9). Take (8,10). **Answer: 4 activities.**

**Part 3. Huffman.** Frequencies are a: 4, b: 6, c: 10, d: 20.

1. Join 4 and 6 → 10.
2. Join 10 and 10 → 20.
3. Join 20 and 20 → 40.

Total bits: 10 + 20 + 40 = **70**. Check: d has 1 bit, c has 2, and a and b have 3 each, giving 20 + 20 + 12 + 18 = 70.

## Common exam traps

- **Activity selection uses the finish time,** not the start time or the length.
- **Knapsack uses value per weight,** not value alone.
- **Fractional and 0/1 knapsack give different answers.** Greedy is right only for the fractional one.
- **Greedy coin change can use too many coins.** With 1, 5 and 6, it makes 10 as 6 + 1 + 1 + 1 + 1, although 5 + 5 is better.
- **Huffman codes are not unique,** but the total number of bits is.

## Quick revision points

- Greedy: best choice now, never undone.
- Works for fractional knapsack, not for 0/1.
- Activities: earliest finish first.
- Huffman: join the two smallest, lossless.
- Huffman bits = sum of the joined values.
- Jobs: highest profit in the latest free slot.
- Kruskal, Prim and Dijkstra are greedy.
