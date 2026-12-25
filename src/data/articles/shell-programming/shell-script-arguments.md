## Explanation

Values written after a script's name are its **arguments**, also called positional parameters.

`./report.sh sales 2026` gives `$1` = sales and `$2` = 2026.

| Variable | Meaning |
| `$0` | Name of the script |
| `$1` to `$9` | First to ninth argument |
| `${10}` | Tenth argument. Braces are needed |
| `$#` | Number of arguments, without `$0` |
| `"$@"` | All arguments, each as its own word |
| `"$*"` | All arguments joined into one word |

Without quotes, `$@` and `$*` behave the same: both split again at spaces. So write `"$@"`.

### shift

`shift` removes the first argument and moves the others down. `$2` becomes `$1`, and `$#` falls by 1. `shift 2` removes two. `$0` does not change.

### set

`set -- a b c` replaces the arguments with a, b and c.

### Checking arguments

```bash
if [ $# -ne 2 ]; then
    echo "Usage: $0 file count" >&2
    exit 1
fi
```

`>&2` sends the message to standard error.

### Options

`getopts` reads options such as `-v` and `-n 5`:

```bash
while getopts "vn:" opt; do
    case $opt in
        v) verbose=1 ;;
        n) count=$OPTARG ;;
    esac
done
```

A colon after a letter means that the option needs a value, which is put in `OPTARG`.

## Worked example

The script is run with three arguments: `10 "red pen" 5`.

```bash
# run with: 10 "red pen" 5
echo "$# [$2]"
total=$(($1 * $3))
for a in "$@"; do echo -n "<$a>"; done
echo
for a in $@; do echo -n "<$a>"; done
echo
shift
echo "$1 $# $total"
```

1. There are 3 arguments, because the quotes keep "red pen" together.
2. total = 10 × 5 = 50.
3. `"$@"` keeps each argument whole, so the loop runs 3 times.
4. Without quotes, "red pen" is split, and the loop runs 4 times.
5. After `shift`, the first argument is red pen, and 2 are left. total does not change.

**Output:** `3 [red pen] <10><red pen><5> <10><red><pen><5> red pen 2 50`

## Common exam traps

- **`$10` means `$1` followed by 0.** Write `${10}`.
- **`$#` does not count the script name.**
- **`"$*"` runs a loop only once,** because it is a single word.
- **After `shift`, the old first argument is gone.** Save it first if you need it.
- **Inside a function, `$1` is the function's argument,** not the script's.
- **Quote arguments that may contain spaces:** `"$1"`.

## Quick revision points

- `$0`: script name. `$1`: first argument.
- `$#`: number of arguments.
- `"$@"`: separate words. `"$*"`: one word.
- `${10}` needs braces.
- shift moves arguments down by one.
- `set --` replaces the arguments.
- getopts reads options.
