## Explanation

The body of every loop is between `do` and `done`.

### for

```bash
for i in 1 2 3; do echo -n "$i "; done
for i in {2..8..3}; do echo -n "$i "; done
for ((i = 0; i < 3; i++)); do echo -n "$i "; done
```

**Output:** `1 2 3 2 5 8 0 1 2`

The list can also be files, as in `for f in *.txt`, or the output of a command, as in `$(seq 1 5)`.

### while and until

| Loop | Runs as long as the condition is |
| `while` | True |
| `until` | False |

Both check the condition **before** each round, so the body may never run.

### Reading a file line by line

```bash
printf 'one\ntwo\n' > list.txt
while read -r line; do
    echo "got $line"
done < list.txt
```

**Output:** `got one got two`

With `done < file`, the loop runs in the current shell, so its variables are kept. With `cat file` and a pipe, bash runs the loop in a subshell, and they are lost.

### Leaving early

| Command | Effect |
| `break` | Leaves the loop |
| `continue` | Goes to the next round |
| `break 2`, `continue 2` | The same for the second loop outward |

An endless loop is written `while true; do ... done`.

## Worked example

**Part 1.** Reverse the digits of a number and add them.

```bash
n=4072
rev=0
sum=0
while [ $n -gt 0 ]; do
    d=$((n % 10))
    rev=$((rev * 10 + d))
    sum=$((sum + d))
    n=$((n / 10))
done
echo $rev $sum $n
```

| n before | d | rev | sum |
| 4072 | 2 | 2 | 2 |
| 407 | 7 | 27 | 9 |
| 40 | 0 | 270 | 9 |
| 4 | 4 | 2704 | 13 |

**Output:** `2704 13 0`

**Part 2.** Follow `break` and `continue` in nested loops.

```bash
for i in 1 2 3 4; do
    for j in a b c; do
        [ $i -eq 2 ] && continue 2
        [ $j = b ] && break
        [ $i -eq 4 ] && break 2
        echo -n "$i$j "
    done
done
echo end
```

1. i = 1: prints 1a. At b, the inner loop ends.
2. i = 2: `continue 2` goes straight to i = 3.
3. i = 3: prints 3a, then stops at b.
4. i = 4: `break 2` leaves both loops at j = a.

**Output:** `1a 3a end`

## Common exam traps

- **until is the opposite of while.** It stops when the condition becomes true.
- **After a C-style loop, the variable has passed the limit.** After `i <= 10` with steps of 3 from 1, i is 13.
- **`{1..$n}` does not work in bash.** Use `seq` or `(( ))`.
- **Forgetting to change the counter makes an endless loop.**
- **`for f in *.txt` with no match runs once,** with the text `*.txt` itself.
- **break leaves only the innermost loop** unless a number is given.

## Quick revision points

- Body: do ... done.
- for: a list, a range or a counter.
- while: as long as true. until: as long as false.
- break leaves, continue skips.
- break 2 leaves two loops.
- Read a file: `while read -r line; do ... done < file`.
- A loop after a pipe loses its variables in bash.
