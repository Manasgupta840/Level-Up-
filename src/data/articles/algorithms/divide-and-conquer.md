## Explanation

This method has three steps:

1. **Divide** the problem into smaller problems of the same kind.
2. **Conquer** them by recursion. Very small ones are solved directly.
3. **Combine** the results.

### Examples

| Algorithm | Recurrence | Time |
| Binary search | T(n) = T(n/2) + 1 | O(log n) |
| Merge sort | T(n) = 2T(n/2) + n | O(n log n) |
| Quick sort, average | T(n) = 2T(n/2) + n | O(n log n) |
| Quick sort, worst | T(n) = T(n − 1) + n | O(n^{2}) |
| Maximum and minimum | T(n) = 2T(n/2) + 2 | O(n) |
| Karatsuba multiplication | T(n) = 3T(n/2) + n | O(n^{1.58}) |
| Strassen's matrices | T(n) = 7T(n/2) + n^{2} | O(n^{2.81}) |

The simple way to multiply two matrices by halves uses 8 multiplications and gives O(n^{3}). Strassen uses only **7**, at the price of more additions.

In merge sort, the real work is in combining. In quick sort, it is in dividing.

### Compared with other methods

| Method | Subproblems |
| Divide and conquer | Independent, each solved once |
| Dynamic programming | Overlapping, answers are stored |
| Greedy | One choice at a time, only one subproblem remains |

## Worked example

Find both the maximum and minimum of 8, 3, 14, 6, 11, 2, 9, 5 with few comparisons.

1. **Divide** into pairs: (8, 3), (14, 6), (11, 2), (9, 5).
2. **Conquer:** one comparison in each pair gives a larger and a smaller value. That is 4 comparisons.
3. **Combine** two pairs: compare the larger values (8 and 14) and the smaller ones (3 and 6). That is 2 comparisons and gives 14 and 3. The other two pairs also need 2 and give 11 and 2.
4. **Combine** the halves: compare 14 with 11, and 3 with 2. That is 2 more.

The maximum is 14 and the minimum is 2, after 4 + 4 + 2 = **10 comparisons**.

When n is a power of 2, the formula is 3n/2 − 2, which gives 12 − 2 = 10. Finding the maximum and the minimum separately takes 2(n − 1) = 14.

## Common exam traps

- **Binary search makes only one recursive call,** not two. That is why it is O(log n).
- **Quick sort can be O(n^{2}),** if the split is always very uneven.
- **Splitting alone does not make it faster.** The gain depends on the number of subproblems and the cost of combining.
- **Simple recursive Fibonacci is a poor use of this method,** because its subproblems overlap.

## Quick revision points

- Steps: divide, conquer, combine.
- Subproblems are independent.
- Binary search, merge sort, quick sort, Strassen.
- Strassen: 7 multiplications, O(n^{2.81}).
- Merge sort works when combining, quick sort when dividing.
- Overlapping subproblems: use dynamic programming instead.
- Max and min together: 3n/2 − 2 comparisons.
