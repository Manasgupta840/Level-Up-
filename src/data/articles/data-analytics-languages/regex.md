## Explanation

A regular expression describes a pattern of text. Python uses the `re` module.

### Building blocks

| Pattern | Matches |
| `.` | Any character except a new line |
| `\d`, `\w`, `\s` | A digit, a word character, a space character |
| `\D`, `\W`, `\S` | The opposite of each |
| `[abc]`, `[a-z]` | One character from the set |
| `[^abc]` | One character not in the set |
| `^`, `$` | Start and end of the text |
| `\b` | Edge of a word |

A word character is a letter, a digit or an underscore.

### How many times

| Quantifier | Times |
| `*` | 0 or more |
| `+` | 1 or more |
| `?` | 0 or 1 |
| `{3}` | Exactly 3 |
| `{2,4}` | From 2 to 4 |

Quantifiers are **greedy**: they take as much as possible. Adding `?`, as in `.*?`, makes them take as little as possible.

### Functions

| Function | Returns |
| `re.match(p, s)` | A match only at the start |
| `re.search(p, s)` | The first match anywhere |
| `re.fullmatch(p, s)` | A match only if the whole text fits |
| `re.findall(p, s)` | A list of all matches |
| `re.sub(p, r, s)` | The text with matches replaced |
| `re.split(p, s)` | A list of the parts between matches |

`match`, `search` and `fullmatch` return None if nothing fits.

### Groups

Round brackets capture part of a match. `m.group(0)` is the whole match and `m.group(1)` is the first group. If the pattern has groups, `findall` returns the groups instead of the whole match. `(?:...)` groups without capturing.

## Worked example

```python
import re
s = "ID-204, ID-7 and XID-31"
print(re.findall(r"ID-\d+", s))
print(re.findall(r"\bID-(\d+)", s))
print(re.sub(r"\d", "#", s))
print(re.match(r"\d+", s))
```

1. The first pattern finds "ID-" followed by digits anywhere, even inside XID-31.
2. In the second, `\b` needs a word edge before ID, so XID is left out. The group makes `findall` return only the digits.
3. Each single digit is replaced, so 204 becomes three signs.
4. The text does not start with a digit, so `match` gives None.

**Output:** `['ID-204', 'ID-7', 'ID-31'] ['204', '7'] ID-###, ID-# and XID-## None`

**A pattern for a vehicle number like MH12AB1234:** `^[A-Z]{2}\d{2}[A-Z]{2}\d{4}$`. Without `^` and `$`, longer text that only contains such a number would also pass a search.

## Common exam traps

- **match checks only the start.** search looks everywhere.
- **`*` can match nothing at all.** Use `+` when at least one is needed.
- **`^` has two meanings:** start of text outside square brackets, and "not" as the first sign inside them.
- **Matches do not overlap.** `aa` is found once in "aaa".
- **A dot must be escaped** as `\.` to mean a real full stop.
- **An optional group that did not match** appears as an empty string in findall.

## Quick revision points

- `\d` digit, `\w` word character, `\s` space.
- `*` 0 or more, `+` 1 or more, `?` 0 or 1.
- Greedy by default, `?` makes it lazy.
- `^` start, `$` end, `\b` word edge.
- match: start only. search: first anywhere.
- findall returns groups if there are any.
- Write patterns as raw strings.
