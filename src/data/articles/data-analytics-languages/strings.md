## Explanation

A Python string is an **immutable** sequence of characters. Methods never change it. They return a new string.

### Useful methods

| Method | Example | Result |
| `upper()`, `lower()` | `"Ab".upper()` | `AB` |
| `strip()` | `" x ".strip()` | `x` |
| `split(sep)` | `"a,b".split(",")` | `['a', 'b']` |
| `join(list)` | `"-".join(["a", "b"])` | `a-b` |
| `replace(a, b)` | `"data".replace("a", "o")` | `doto` |
| `find(x)` | `"data".find("t")` | `2` |
| `count(x)` | `"data".count("a")` | `2` |
| `startswith(x)` | `"data".startswith("da")` | `True` |

- `replace(a, b, 1)` changes only the first match.
- `find` returns −1 when nothing is found. `index` raises a ValueError.
- `split()` without a separator splits on any run of spaces and drops empty parts. `split(",")` keeps empty parts.

### Combining and formatting

- `"ab" + "cd"` joins and `"ab" * 2` repeats.
- An f-string puts values into text: `f"{name} has {n}"`. `f"{x:.2f}"` shows two decimal places.
- A string and a number cannot be added. Use `str(5)` or an f-string.

### Special characters

`"\n"` is a new line and `"\t"` is a tab. In a **raw string**, `r"\n"` is two ordinary characters. Raw strings are handy for regular expressions and Windows paths.

## Worked example

```python
s = "  Level Up, Now  "
t = s.strip().lower()
parts = t.split(",")
print(parts, len(t))
print("-".join(p.strip() for p in parts), t.find("up"), t.replace("l", "L", 1))
```

1. `strip` removes the outer spaces and `lower` makes small letters: "level up, now". It has 13 characters.
2. Splitting on the comma gives 'level up' and ' now'. The space after the comma stays.
3. Each part is stripped, then joined with a hyphen: level up-now.
4. "up" starts at index 6.
5. Only the first l is replaced.

**Output:** `['level up', ' now'] 13 level up-now 6 Level up, now`

## Common exam traps

- **`s[0] = "c"` raises a TypeError.** Build a new string instead.
- **`s.upper()` alone changes nothing.** Store the result: `s = s.upper()`.
- **join is called on the separator,** not on the list.
- **`"a b  c".split(" ")` has an empty part.** `split()` does not.
- **`"10" + "5"` is "105",** not 15.
- **strip works only at the ends,** not in the middle.

## Quick revision points

- Strings are immutable.
- Methods return new strings.
- split makes a list, join makes a string.
- replace can take a limit as a third value.
- find gives −1 if missing, index gives an error.
- f-strings put values into text.
- Raw strings ignore backslash codes.
