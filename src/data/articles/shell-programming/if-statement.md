## Explanation

```bash
x=7
if [ $x -gt 10 ]; then
    echo big
elif [ $x -gt 5 ]; then
    echo medium
else
    echo small
fi
```

**Output:** `medium`

`if` runs a command and checks its exit status. `[` is really a command, also called `test`. That is why it needs **spaces** around its parts.

### Tests

| Integers | Meaning |
| `-eq`, `-ne` | Equal, not equal |
| `-gt`, `-ge` | Greater, greater or equal |
| `-lt`, `-le` | Less, less or equal |

| Strings | Meaning |
| `=`, `!=` | Equal, not equal |
| `-z "$s"` | Empty |
| `-n "$s"` | Not empty |

| Files | Meaning |
| `-e` | Exists |
| `-f`, `-d` | Is a regular file, is a directory |
| `-r`, `-w`, `-x` | You can read, write, execute it |
| `-s` | Exists and is not empty |

### Combining

- Between tests: `[ a ] && [ b ]`. For "or", use two vertical bars. `!` means not.
- In bash, `[[ ]]` allows `&&` inside, handles empty variables safely, and matches patterns: `[[ $f == *.txt ]]`.
- `(( ))` compares numbers with ordinary signs: `(( x > 5 ))`.

### case

```bash
day=sun
case $day in
    sat|sun) echo weekend ;;
    *)       echo weekday ;;
esac
```

**Output:** `weekend`

The first matching pattern is used. `;;` ends a branch, and `*` matches everything else.

## Worked example

```bash
a=12
b=7
name=""
[ $a -gt $b ] && echo "1 number: a is larger"
[[ $a < $b ]] && echo "2 text: a comes first"
if [ -z "$name" ]; then echo "3 empty"; fi
if [ -d /tmp ] && [ ! -f /tmp ]; then echo "4 directory"; fi
if grep -q root /etc/passwd; then echo "5 found"; fi
if (( a % 2 == 0 && b % 2 == 0 )); then echo "6 both"; else echo "6 not both"; fi
```

1. As numbers, 12 is greater than 7.
2. Inside `[[ ]]`, `<` compares **text**. The character 1 comes before 7, so "12" comes before "7".
3. name is empty, so `-z` is true.
4. /tmp is a directory and not a regular file.
5. `if` can test any command. `grep -q` prints nothing and succeeds if it finds the text.
6. 7 is odd, so the else part runs.

**Output:** `1 number: a is larger 2 text: a comes first 3 empty 4 directory 5 found 6 not both`

## Common exam traps

- **`[$x -eq 5]` fails.** Spaces are needed after `[` and before `]`.
- **`-eq` is for numbers, `=` is for text.**
- **`[ $a > $b ]` does not compare.** Inside single brackets, `>` sends output to a file.
- **Always quote variables in `[ ]`.** `[ -n $x ]` is true even when x is empty, because only `-n` is left.
- **`then` needs a new line or a semicolon before it.**
- **`if` ends with `fi`, `case` ends with `esac`.**

## Quick revision points

- if, then, elif, else, fi.
- Numbers: -eq -ne -gt -ge -lt -le.
- Text: = and !=, -z empty, -n not empty.
- Files: -f file, -d directory, -e exists.
- Spaces inside `[ ]`.
- case ... esac, with `;;` after each branch.
- `[[ ]]` is safer, but needs bash.
