## Explanation

### Exit status

Every command ends with a number from 0 to 255. **0 means success**, and anything else means failure. `$?` holds the status of the last command.

| Status | Usual meaning |
| 0 | Success |
| 1 | General error |
| 2 | Wrong use of a command |
| 126 | Found, but cannot be run |
| 127 | Command not found |
| 128 + n | Ended by signal n |

`exit 1` ends the script with status 1.

### Joining commands

- `a && b` runs b only if a succeeds.
- `a || b` runs b only if a fails.

They are read from left to right with equal priority.

### Functions

```bash
greet() {
    local who=$1
    echo "Hi $who"
    return 0
}
greet Asha
```

**Output:** `Hi Asha`

- Arguments are `$1`, `$2` and `$#` **of the function**.
- `return` sets the exit status, from 0 to 255. Larger numbers wrap around: the status is the remainder after dividing by 256.
- To give back data, `echo` it and catch it with `$( )`.
- Variables are **global** unless marked `local`.

`return` leaves the function. `exit` ends the whole script.

A function must be defined before it is called.

## Worked example

```bash
count=10
is_even() { return $(($1 % 2)); }
double() { local n=$1; count=$((n * 2)); echo "$count"; }
is_even 6 && echo "6 is even"
is_even 7 || echo "7 is odd"
r=$(double 8)
echo $r $count
double 3
echo $count
big() { return 260; }
big
echo $? $?
```

1. For 6, the remainder is 0, which means success, so the part after `&&` runs.
2. For 7, the remainder is 1, which means failure, so the part after the two bars runs.
3. `$(double 8)` runs in a subshell. r gets 16, but the change to count is lost there, so count is still 10.
4. `double 3` runs in the current shell. It prints 6, and count is now 6.
5. 260 − 256 = 4. The second `$?` is on the same line, so it is also 4: both are replaced before echo runs.

**Output:** `6 is even 7 is odd 16 10 6 6 4 4`

## Common exam traps

- **0 is success.** This is the opposite of C, where 0 is false.
- **`$?` changes after every command.** Save it at once: `s=$?`.
- **`return` cannot give back text or large numbers.** Use echo.
- **`a && b || c` is not a true if-else.** If a succeeds and b fails, c runs as well.
- **`$(f)` runs in a subshell,** so the function's changes to variables are lost.
- **Without a return, the status is that of the function's last command.**

## Quick revision points

- `$?`: status of the last command.
- 0 = success, 1 to 255 = failure.
- 127: command not found.
- `return` leaves a function, `exit` ends the script.
- return 300 gives 44.
- Return data with echo and `$( )`.
- local: only inside the function.
- `&&` after success, two bars after failure.
