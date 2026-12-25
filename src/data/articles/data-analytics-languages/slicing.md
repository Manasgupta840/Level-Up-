## Explanation

A slice takes part of a sequence: `s[start:stop:step]`. It works on strings, lists and tuples.

- **start** is included. **stop** is not.
- The default step is 1.
- A slice makes a new object. The original does not change.

### Positions

```data
 P    Y    T    H    O    N
 0    1    2    3    4    5
-6   -5   -4   -3   -2   -1
```

| Slice of "PYTHON" | Result |
| `s[1:4]` | YTH |
| `s[:2]` | PY |
| `s[2:]` | THON |
| `s[-2:]` | ON |
| `s[::2]` | PTO |
| `s[::-1]` | NOHTYP |

With step 1, the slice `s[a:b]` has b − a items, if both positions are inside the sequence.

### Negative step

The slice then goes from right to left, so start should be to the right of stop. Left out, start is the last item and stop is just past the first.

### Slices never go out of range

`s[2:100]` stops at the end, and `s[10:]` gives an empty result. A single index is different: `s[10]` raises an IndexError.

### Changing a list with a slice

`a[1:3] = [9]` replaces two items with one, so the list becomes shorter. `del a[1:3]` removes the items. Strings and tuples do not allow this.

## Worked example

```python
a = [10, 20, 30, 40, 50, 60]
print(a[-4:-1], a[4:0:-2], a[3:1])
a[1:4] = [7, 8]
print(a, len(a))
```

1. `a[-4:-1]` runs from index 2 up to, but not including, index 5: [30, 40, 50].
2. `a[4:0:-2]` starts at index 4 and moves back by 2: index 4, then 2. Index 0 is the stop and is left out. The result is [50, 30].
3. `a[3:1]` moves forward from 3 but must stop at 1, so it is empty.
4. The assignment replaces three items (20, 30, 40) with two.

**Output:** `[30, 40, 50] [50, 30] [] [10, 7, 8, 50, 60] 5`

## Common exam traps

- **The stop position is never included.** `a[1:4]` gives items 1, 2 and 3.
- **A negative step needs start to be greater than stop.** Otherwise the result is empty.
- **A slice does not raise an IndexError,** but a single index can.
- **`a[1:2] = [9]` and `a[1] = [9]` differ.** The first puts in 9. The second puts in the list [9].
- **`a[-1]` is the last item,** so `a[:-1]` is everything except the last.

## Quick revision points

- `s[start:stop:step]`, with stop left out.
- -1 is the last item.
- `s[::-1]` reverses.
- `s[:n]` is the first n items, `s[-n:]` is the last n.
- Slices outside the range give what exists.
- `a[:]` is a shallow copy.
- Assigning to a slice can change a list's length.
