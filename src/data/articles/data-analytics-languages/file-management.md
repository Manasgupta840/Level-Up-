## Explanation

`open(name, mode)` opens a file.

| Mode | Meaning | If the file does not exist |
| `r` | Read (default) | FileNotFoundError |
| `w` | Write, and erase old content | It is created |
| `a` | Add at the end | It is created |
| `x` | Create and write | It is created, but an existing file gives FileExistsError |

Add `b` for binary data, such as `rb` for images. Add `+` for both reading and writing.

### Always use with

```python
with open("notes.txt", "w") as f:
    f.write("hello\n")
```

The file is closed automatically, even if an error happens inside the block.

### Reading

| Method | Returns |
| `read()` | The whole file as one string |
| `read(n)` | The next n characters |
| `readline()` | The next line |
| `readlines()` | A list of all lines |
| `for line in f` | One line at a time, best for large files |

Lines keep their `\n` at the end. Remove it with `strip()`.

### Position

A file remembers where you are. Reading moves the position forward, and at the end `read()` returns an empty string. `f.seek(0)` goes back to the start and `f.tell()` gives the position.

### Paths

On Windows, a backslash can start a special code such as `\n` or `\t`. Use a raw string, `r"C:\new\a.txt"`, or forward slashes. The `os` module has `os.path.exists`, `os.rename` and `os.remove`.

## Worked example

```python
with open("t.txt", "w") as f:
    n = f.write("ab\ncd\n")
with open("t.txt", "a") as f:
    f.write("ef")
with open("t.txt") as f:
    first = f.readline().strip()
    rest = f.read()
    again = f.read()
print(n, first, len(rest), len(again))
```

1. `write` returns the number of characters written: 2 + 1 + 2 + 1 = 6.
2. Mode `a` adds "ef" after the old content. The file holds "ab\ncd\nef".
3. `readline` takes the first line. `strip` removes its new line, leaving ab.
4. `read` returns the rest, "cd\nef", which has 5 characters.
5. The position is now at the end, so the next `read` gives an empty string.

**Output:** `6 ab 5 0`

## Common exam traps

- **`w` erases the file as soon as it is opened,** even if you write nothing.
- **`write` does not add a new line.** `print(..., file=f)` does.
- **`write` accepts only strings.** Convert numbers with `str()`.
- **A second `read()` returns nothing** unless you call `seek(0)`.
- **`\n` counts as one character.**

## Quick revision points

- r read, w write and erase, a append, x create only.
- `with` closes the file by itself.
- read: one string. readlines: a list.
- seek moves, tell reports the position.
- A missing file in r mode gives FileNotFoundError.
- Use raw strings for Windows paths.
- Loop over the file for large files.
