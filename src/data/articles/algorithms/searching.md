## Explanation

### Linear search

Check the elements one by one. The data may be in any order.

- Best case: 1 comparison, when the element is first.
- Worst case: n comparisons, when it is last or missing.
- Average for a successful search: (n + 1) ÷ 2.

### Binary search

The data must be **sorted**, and we need direct access to any position, as in an array.

1. Look at the middle element.
2. If it is the key, stop.
3. If the key is smaller, continue in the left half. If larger, in the right half.
4. Stop when nothing is left.

Each step halves what is left. The largest number of elements compared is ⌊log_{2} n⌋ + 1.

| | Linear | Binary |
| Sorted data needed | No | Yes |
| Best | O(1) | O(1) |
| Average | O(n) | O(log n) |
| Worst | O(n) | O(log n) |
| Works on a linked list | Yes | Not efficiently |

### Which to choose

Sorting first costs O(n log n). For a single search in unsorted data, linear search is better. For many searches, sorting once and using binary search pays off.

### Related methods

- **Interpolation search** guesses the position from the value. It takes about O(log log n) on evenly spread data, but O(n) at worst.
- **Hashing** gives O(1) on average, but only for exact matches.

## Worked example

Find 40 in this sorted array, with positions starting at 0 and the middle rounded down.

```data
index  0  1  2   3   4   5   6   7   8   9   10
value  4  9  13  18  27  31  40  55  62  78  90
```

| Step | low | high | mid | Value | Decision |
| 1 | 0 | 10 | 5 | 31 | 40 is larger, go right |
| 2 | 6 | 10 | 8 | 62 | 40 is smaller, go left |
| 3 | 6 | 7 | 6 | 40 | Found |

**Three elements were compared.** The limit for 11 elements is ⌊log_{2} 11⌋ + 1 = 4.

**What about a key that is missing, such as 20?** The middle values are 31, then 13, then 18, then 27. After that low is greater than high, so the search stops after 4 comparisons.

## Common exam traps

- **Binary search on unsorted data can miss an element that is there.**
- **Move past the middle.** The new range starts at mid + 1 or ends at mid − 1.
- **Rounding changes the path.** Use the rule given in the question.
- **`(low + high) / 2` can overflow** for very large positions. `low + (high - low) / 2` is safer.
- **Doubling the data adds only one comparison** to binary search.

## Quick revision points

- Linear: any order, O(n).
- Binary: sorted data, O(log n).
- Binary worst case: ⌊log_{2} n⌋ + 1 elements compared.
- 1000 elements need at most 10. A million need at most 20.
- Average of a successful linear search: (n + 1) ÷ 2.
- One search in unsorted data: use linear search.
