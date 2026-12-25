## Explanation

Assign without spaces: `name=Ravi`. Read the value with a dollar sign: `$name` or `${name}`. Braces are needed when a letter, digit or underscore follows, as in `${f}file`.

### Quotes

| Quotes | Effect |
| Double `"$x"` | Variables are replaced, spaces are kept |
| Single `'$x'` | Everything is taken literally |
| `$(cmd)` | Replaced by the output of the command |

### Arithmetic

Values are text. Use `$(( ))` for whole-number arithmetic: `$((7 / 2))` is 3. `let y+=3` also calculates. But `x+=3` adds the character 3 to the text.

### Environment variables

`export x` passes a variable to child processes. A child gets a copy, and cannot change the parent's variable.

| Variable | Holds |
| `HOME` | Home directory |
| `PATH` | Directories searched for commands |
| `USER` | User name |
| `$$` | Process ID of the shell |
| `$?` | Exit status of the last command |

### Input

`read name` reads a line. `read a b` splits it, and the last variable gets the rest.

### Expansions

| Form | Result |
| `${#s}` | Length |
| `${s:2:3}` | 3 characters from position 2 |
| `${v:-d}` | d if v is empty or unset. v does not change |
| `${v:=d}` | The same, and also stores d in v |
| `${f#p}`, `${f##p}` | Removes the shortest or longest match from the start |
| `${f%p}`, `${f%%p}` | Removes the shortest or longest match from the end |

To remember: on a keyboard, `#` comes before `$`, and `%` after it. So `#` cuts the start and `%` cuts the end.

## Worked example

```bash
p="/data/logs/app.2026.log"
echo ${p##*/} ${p%/*}
file=${p##*/}
echo ${file%%.*} ${file#*.} ${#file}
n=4
n+=2
m=$((n + 1))
echo $n $m '$m' "${city:-none}"
```

1. `##*/` removes the longest match that ends in a slash, which leaves the file name.
2. `%/*` removes the shortest match from the last slash on, which leaves the directory.
3. `%%.*` cuts everything from the first dot: app. `#*.` cuts up to the first dot: 2026.log. The name has 12 characters.
4. `n+=2` joins text, so n is 42, and m is 43.
5. Single quotes print `$m` as it is. city is not set, so the default is shown.

**Output:** `app.2026.log /data/logs app 2026.log 12 42 43 $m none`

## Common exam traps

- **`x = 5` is an error.** The shell looks for a command named x.
- **`$a+$b` does not add.** It prints 5+3.
- **`$filename` is not `${file}name`.** An unknown variable gives empty text.
- **A subshell `( )` has its own copies.** Changes inside are lost.
- **In bash, each part of a pipe runs in a subshell.** A variable set in a `while` loop after a pipe is lost.
- **`$(( ))` has no decimals.** Use `bc` or awk for these.

## Quick revision points

- `name=value`, without spaces.
- Double quotes replace variables, single quotes do not.
- `$(cmd)` stores output.
- `$(( ))` does whole-number arithmetic.
- export: visible to child processes.
- `:-` gives a default, `:=` also stores it.
- `#` cuts the start, `%` cuts the end. Doubled means longest.
- `$$`: process ID.
