## Explanation

Complexity tells us how the time or memory of an algorithm grows as the input size n grows. We ignore constant factors and smaller terms.

### Notations

| Notation | Meaning |
| O(g) | Upper bound: grows no faster than g |
| Ω(g) | Lower bound: grows at least as fast as g |
| Θ(g) | Tight bound: both together |

For example, 3n^{2} + 10n is Θ(n^{2}). It is also O(n^{3}), since that is a true but loose upper bound.

These notations are not the same as best, worst and average case. A case says **which input** we look at. A notation describes **how the time grows** for it.

### Order of growth

1 < log n < √n < n < n log n < n^{2} < n^{3} < 2^{n} < n!

### Loops

| Loop | Time |
| `i = i + 1` up to n | O(n) |
| `i = i * 2` up to n | O(log n) |
| Two nested loops, each up to n | O(n^{2}) |
| Inner loop up to i | O(n^{2}), as the total is about n^{2}/2 |
| Outer halves i, inner runs i times | O(n), as n + n/2 + n/4 + ... < 2n |

One loop after another: add. One inside another: multiply, if the inner count does not depend on the outer loop.

### Recurrences: master theorem

For T(n) = aT(n/b) + n^{d}, compare d with c = log_{b} a.

- d < c: Θ(n^{c})
- d = c: Θ(n^{d} log n)
- d > c: Θ(n^{d})

## Worked example

**1. Solve T(n) = 3T(n/2) + n.** Here a = 3, b = 2 and d = 1. c = log_{2} 3 ≈ 1.58. Since d < c, the answer is **Θ(n^{1.58})**.

**2. Solve T(n) = 2T(n/2) + n^{2}.** c = log_{2} 2 = 1 and d = 2. Since d > c, the answer is **Θ(n^{2})**.

**3. What is the time of this code?**

```c
for (i = 1; i <= n; i = i * 2)
    for (j = 1; j <= n; j++)
        sum++;
```

The outer loop runs about log_{2} n times. The inner loop runs n times for each. The total is **O(n log n)**.

**4. An O(n^{2}) program takes 2 seconds for n = 1000. How long for n = 10,000?** n is 10 times larger, so the time is 10^{2} = 100 times larger: about **200 seconds**.

## Common exam traps

- **Nested loops are not always O(n^{2}).** Check how each variable changes.
- **2^{n+1} is O(2^{n}),** because it is only 2 times larger. But 2^{2n} is not, because it is 4^{n}.
- **The base of a logarithm does not matter** inside O, since changing it only multiplies by a constant.
- **O(n) is not always faster than O(n^{2})** for small n. Constants matter there.
- **T(n) = T(n − 1) + n is O(n^{2}),** not O(n log n).

## Quick revision points

- O: upper bound. Ω: lower bound. Θ: tight bound.
- Drop constants and smaller terms.
- Doubling or halving loops: log n.
- T(n) = T(n/2) + 1: O(log n).
- T(n) = 2T(n/2) + n: O(n log n).
- T(n) = 4T(n/2) + n: O(n^{2}).
- T(n) = T(n − 1) + 1: O(n).
- log n < n < n log n < n^{2} < 2^{n} < n!
