## Explanation

### Comparison of algorithms

| Algorithm | Best | Average | Worst | Extra space | Stable |
| Bubble | n | n^{2} | n^{2} | 1 | Yes |
| Selection | n^{2} | n^{2} | n^{2} | 1 | No |
| Insertion | n | n^{2} | n^{2} | 1 | Yes |
| Merge | n log n | n log n | n log n | n | Yes |
| Quick | n log n | n log n | n^{2} | log n | No |
| Heap | n log n | n log n | n log n | 1 | No |
| Counting | n + k | n + k | n + k | n + k | Yes |

Bubble sort reaches O(n) at best only if it stops when a pass makes no swap. For counting sort, k is the range of values.

A sort is **stable** if equal elements keep their original order. It is **in place** if it needs only a little extra memory.

### How they work

- **Bubble:** swap neighbours that are out of order. After each pass, the largest remaining element is at the end.
- **Selection:** find the smallest remaining element and swap it into place. It makes at most n − 1 swaps.
- **Insertion:** insert each element into the sorted part on its left. Best for small or almost sorted data.
- **Merge:** split in half, sort both halves, merge them.
- **Quick:** choose a pivot, put smaller elements on its left and larger ones on its right, then sort each side.
- **Heap:** build a max heap in O(n), then move the root to the end again and again.
- **Counting and radix:** do not compare elements with each other.

### Limits

Any sort based on comparisons needs at least ⌈log_{2}(n!)⌉ comparisons in the worst case, which is Ω(n log n).

The number of swaps in bubble sort equals the number of **inversions**: pairs that are in the wrong order.

## Worked example

Start each time from 6, 2, 9, 4, 3 and sort in ascending order.

**First pass of bubble sort**

1. 6 and 2: swap → 2 6 9 4 3
2. 6 and 9: fine
3. 9 and 4: swap → 2 6 4 9 3
4. 9 and 3: swap → **2 6 4 3 9**

**Two passes of selection sort**

1. The smallest is 2. Swap it with 6 → 2 6 9 4 3
2. The smallest of the rest is 3. Swap it with 6 → **2 3 9 4 6**

**Total swaps of bubble sort:** count the inversions. 6 comes before 2, 4 and 3, which is 3. 9 comes before 4 and 3, which is 2. 4 comes before 3, which is 1. The total is **6 swaps**.

**Lower limit for 4 elements:** 4! = 24 and log_{2} 24 ≈ 4.58, so at least **5 comparisons** are needed in the worst case.

## Common exam traps

- **Quick sort's worst case is O(n^{2}),** for example with sorted data and the first or last element as pivot.
- **An uneven split is still good.** A fixed ratio such as 9 : 1 gives O(n log n).
- **Selection sort always makes the same number of comparisons,** even on sorted data.
- **Merge sort needs O(n) extra memory** for arrays.
- **Building a heap is O(n),** not O(n log n).
- **"After one pass" depends on the algorithm.** Bubble fixes the end, selection fixes the start.

## Quick revision points

- Stable: bubble, insertion, merge, counting.
- Not stable: selection, quick, heap.
- Always O(n log n): merge and heap.
- Almost sorted data: insertion sort.
- Fewest swaps: selection sort.
- Quick and merge use divide and conquer.
- Bubble swaps = number of inversions.
- Comparison sorts cannot beat n log n in the worst case.
