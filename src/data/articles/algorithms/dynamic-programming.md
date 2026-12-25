## Explanation

Dynamic programming (DP) solves a problem from smaller ones and **stores each result**, so that nothing is worked out twice. It fits problems with:

- **Overlapping subproblems:** the same smaller problem appears many times.
- **Optimal substructure:** a best answer is built from best answers to smaller problems.

### Two styles

| | Memoisation | Tabulation |
| Direction | Top down | Bottom up |
| Uses | Recursion with a store | Loops that fill a table |
| Solves | Only what is needed | Usually every subproblem |

### Well-known problems

| Problem | Time |
| Fibonacci | O(n) |
| Longest common subsequence (LCS) | O(mn) |
| 0/1 knapsack, n items, capacity W | O(nW) |
| Matrix chain multiplication | O(n^{3}) |
| Floyd-Warshall | O(V^{3}) |
| Coin change, n coins, amount A | O(nA) |

O(nW) is called **pseudo-polynomial**, because W is a value and not the size of the input.

### Rules used

**LCS:** if the last letters are equal, add 1 to the answer without both of them. Otherwise take the larger of the two answers found by leaving out one last letter.

**0/1 knapsack:** for each item, take the better of leaving it out, or taking it and filling the remaining capacity.

**Matrix chain:** multiplying p × q by q × r costs p × q × r. Only the order of brackets changes the cost, not the result.

## Worked example

**Part 1. LCS of "AGCAT" and "GAC".** A subsequence keeps the order but may skip letters.

| | G | A | C |
| A | 0 | 1 | 1 |
| G | 1 | 1 | 1 |
| C | 1 | 1 | 2 |
| A | 1 | 2 | 2 |
| T | 1 | 2 | 2 |

The answer is the last cell: length **2**. "GA", "GC" and "AC" all fit.

**Part 2. 0/1 knapsack.** The capacity is 5. Items (weight, value) are (2, 3), (3, 4) and (4, 5).

- Items 1 and 2 weigh 5 and are worth 7.
- Item 3 alone is worth 5, and nothing else fits with it.

**Answer: 7.**

**Part 3. Matrix chain.** A is 5 × 10, B is 10 × 4 and C is 4 × 20.

- (AB)C: 5 × 10 × 4 + 5 × 4 × 20 = 200 + 400 = **600**
- A(BC): 10 × 4 × 20 + 5 × 10 × 20 = 800 + 1000 = 1800

**The smallest cost is 600.**

## Common exam traps

- **A subsequence may have gaps. A substring may not.**
- **DP is not the same as divide and conquer.** There, the subproblems do not overlap.
- **Memoisation still uses recursion,** so it can still overflow the stack.
- **In matrix chain, do not change the order of the matrices,** only the brackets.
- **DP does not fit every problem.** Without optimal substructure, stored answers cannot be combined.

## Quick revision points

- DP = overlapping subproblems + optimal substructure.
- Memoisation: top down. Tabulation: bottom up.
- Fibonacci: exponential becomes O(n).
- LCS: O(mn).
- 0/1 knapsack: O(nW).
- Matrix chain: O(n^{3}).
- p × q by q × r costs pqr.
- Floyd-Warshall is DP.
