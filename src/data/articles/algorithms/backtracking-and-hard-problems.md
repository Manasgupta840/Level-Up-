## Explanation

### Backtracking

Backtracking builds an answer step by step. As soon as a partial answer cannot lead to a solution, it undoes the last step and tries another choice. This is a depth-first search of all possibilities that skips the hopeless ones, which is called **pruning**.

Typical problems: N-Queens, Sudoku, subset sum, graph colouring, Hamiltonian cycle.

**Branch and bound** is similar, but it looks for the **best** answer. It drops a branch when its bound shows that it cannot beat the best answer so far.

### Classes of problems

| Class | Meaning |
| P | Can be solved in polynomial time |
| NP | A proposed answer can be checked in polynomial time |
| NP-hard | At least as hard as every problem in NP |
| NP-complete | Both in NP and NP-hard |

Every problem in P is also in NP. Whether P = NP is still unknown. If anyone found a polynomial-time algorithm for one NP-complete problem, all problems in NP would have one.

NP stands for "nondeterministic polynomial", **not** "not polynomial".

### Easy and hard pairs

| Known polynomial algorithm | None known |
| Shortest path | Longest simple path |
| Euler circuit (each edge once) | Hamiltonian cycle (each vertex once) |
| Minimum spanning tree | Travelling salesman |
| 2-SAT | 3-SAT |
| 2-colouring | 3-colouring |
| Fractional knapsack | 0/1 knapsack |

For hard problems, people use approximation, heuristics or exact search on small inputs.

## Worked example

**Part 1.** Place 4 queens on a 4 × 4 board, one in each row, so that none attacks another. Write the column used in each row.

1. Row 1 in column 1. Row 2 can use column 3 or 4.
2. With column 3, row 3 has no safe column. Go back.
3. With column 4, row 3 can use column 2, but then row 4 has none. Go back to row 1.
4. Row 1 in column 2. Row 2 must use column 4, row 3 column 1, and row 4 column 3. All are safe.

**A solution is 2, 4, 1, 3.** Its mirror image 3, 1, 4, 2 is the only other one.

**Part 2.** Which numbers from {3, 5, 6, 7} add up to 15?

1. 3 + 5 + 6 = 14. Adding 7 is too much. Undo the 6.
2. 3 + 5 + 7 = 15. **Found: 3, 5 and 7.**

If the numbers are sorted, a branch can stop as soon as the sum passes the target.

## Common exam traps

- **NP does not mean "cannot be solved quickly".** P is inside NP.
- **NP-hard problems need not be in NP.** Some cannot even be checked quickly.
- **0/1 knapsack has an O(nW) solution, yet it is NP-hard.** W can be huge compared with the size of the input.
- **Euler and Hamilton are easy to mix up.** Euler is about edges, Hamilton is about vertices.
- **Backtracking is still exponential at worst.** Pruning helps, but gives no guarantee.

## Quick revision points

- Backtracking: try, check, undo.
- N-Queens and Sudoku are typical examples.
- Branch and bound: for best answers.
- P: solved in polynomial time.
- NP: checked in polynomial time.
- NP-complete = in NP + NP-hard.
- Travelling salesman: no known polynomial algorithm.
- P = NP is an open question.
