## Explanation

### Dictionaries

A dictionary stores **key: value** pairs. Keys are unique. Looking up a key takes about the same time however large the dictionary is, on average.

Keys must be **hashable**, which in practice means unchanging: numbers, strings, and tuples of such values. Lists, sets and dictionaries cannot be keys.

| Operation | Meaning |
| `d[k]` | Value of k, or KeyError if missing |
| `d.get(k, x)` | Value of k, or x if missing (None by default) |
| `d[k] = v` | Adds or replaces |
| `d.pop(k)` | Removes k and returns its value |
| `d.keys()`, `d.values()`, `d.items()` | Keys, values, pairs |
| `k in d` | Tests keys, not values |

Dictionaries keep the order in which keys were first added. A loop over a dictionary gives its keys.

To count things: `d[w] = d.get(w, 0) + 1`.

### Sets

A set holds unique items in no fixed order. `{}` is an empty **dictionary**, so an empty set is `set()`.

| Operator | Meaning |
| `A & B` | In both |
| `A - B` | In A but not in B |
| `A ^ B` | In exactly one |
| `A <= B` | A is a subset of B |
| `A < B` | A is a subset and not equal |

The union, meaning items in either set, is written with a vertical bar or as `A.union(B)`.

`remove(x)` raises a KeyError if x is missing. `discard(x)` does nothing.

## Worked example

```python
marks = {"asha": 70, "ravi": 55, "john": 82}
marks["ravi"] = 60
marks["meena"] = marks.get("meena", 40) + 5
best = sorted(marks, key=marks.get, reverse=True)
passed = {n for n in marks if marks[n] >= 60}
print(best, len(passed), sorted(passed - {"asha", "tara"}))
```

1. The value for ravi is replaced by 60. Its position does not change.
2. meena is not there, so `get` gives 40, and 45 is stored.
3. `sorted` goes through the keys and orders them by value, highest first.
4. Three people have 60 or more: asha, ravi and john.
5. Removing asha leaves john and ravi. tara was never there, which is fine.

**Output:** `['john', 'asha', 'ravi', 'meena'] 3 ['john', 'ravi']`

## Common exam traps

- **1, 1.0 and True are the same key.** The first key is kept, with the latest value.
- **A repeated key keeps the last value.**
- **`{}` is not a set.**
- **Adding or removing keys during a loop** over the dictionary raises a RuntimeError.
- **`copy()` is shallow.** A list stored as a value is shared by both dictionaries.
- **`<` on sets means proper subset,** not smaller size.

## Quick revision points

- Dictionary: unique keys, any values.
- Keys must be hashable, such as strings, numbers and tuples.
- get() avoids a KeyError.
- items() gives pairs.
- Dictionaries keep insertion order.
- Set: unique items, no order.
- Empty set: `set()`.
- discard() is safe, remove() may fail.
