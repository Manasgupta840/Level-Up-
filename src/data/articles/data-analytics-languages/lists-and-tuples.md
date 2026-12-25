## Explanation

Lists and tuples are ordered sequences. Both can hold mixed types and repeated values, and both start at index 0.

| | List | Tuple |
| Written as | `[1, 2]` | `(1, 2)` |
| Can change? | Yes (mutable) | No (immutable) |
| One item | `[5]` | `(5,)` |
| Can be a dictionary key? | No | Yes, if all its items can |

The comma makes a tuple, not the brackets. `(5)` is just the number 5.

### Common list methods

| Method | What it does |
| `append(x)` | Adds x as one item |
| `extend(seq)` | Adds every item of seq |
| `insert(i, x)` | Puts x at position i |
| `remove(x)` | Removes the first x |
| `pop(i)` | Removes and returns item i, the last by default |
| `sort()` | Sorts the list itself and returns `None` |

`sorted(a)` returns a new sorted list and leaves a unchanged.

### List comprehension

`[x * x for x in range(6) if x % 2]` reads as: take each x, keep it if the condition is true, and store x * x.

### Names, copies and nesting

`b = a` does not copy a list. Both names refer to the same one.

- **Shallow copy:** `a[:]`, `list(a)` or `a.copy()`. The outer list is new, but inner lists are shared.
- **Deep copy:** `copy.deepcopy(a)`. Everything is new.

### Unpacking

`a, *b, c = [1, 2, 3, 4]` gives a = 1, b = [2, 3] and c = 4. The starred name always gets a list.

## Worked example

```python
a = [1, [2, 3], 4]
b = a
c = a[:]
b.append(5)
c[1].append(9)
c[0] = 100
print(a, len(c))
```

1. b is another name for a, so `b.append(5)` changes a. It is now [1, [2, 3], 4, 5].
2. c is a shallow copy, made before that append. It has 3 items.
3. The inner list is shared, so `c[1].append(9)` is seen in a too.
4. `c[0] = 100` replaces an item in the outer list of c only.

**Output:** `[1, [2, 3, 9], 4, 5] 3`

## Common exam traps

- **`print(a.sort())` prints None.** Sort first, then print a.
- **`append([5, 6])` adds one item,** which is a list. `extend([5, 6])` adds two.
- **`[[0] * 2] * 3` repeats the same inner list three times.** Changing one row changes all. Use a comprehension instead.
- **A tuple can contain a list,** and that inner list can still change.
- **Do not remove items while looping over the same list.** The loop skips some of them.
- **Changing a tuple item gives a TypeError.**

## Quick revision points

- List: mutable. Tuple: immutable.
- `(5,)` is a tuple, `(5)` is an int.
- append adds one item, extend adds many.
- sort() changes the list and returns None.
- `b = a` makes no copy.
- Shallow copies share inner lists.
- The starred name in unpacking is a list.
