## Explanation

Control statements decide which lines run, and how many times.

### Choosing

- **if / else:** an `else` belongs to the nearest unmatched `if`, whatever the indentation says. Use braces to avoid this "dangling else" problem.
- **switch:** jumps to the matching `case`. Without `break`, it **falls through** into the next cases. `default` runs when nothing matches, and it can be written anywhere.

In C and C++, any non-zero value is true, so `if (x = 1)` compiles and is always true. In Java, a condition must be a `boolean`, so the same line is a compile-time error.

### Loops

| Loop | Tests the condition | Smallest number of runs |
| `for` | Before the body | 0 |
| `while` | Before the body | 0 |
| `do-while` | After the body | 1 |

`for (init; test; update)` runs init once, then test, body and update in turn. When the loop ends, the variable already has the value that made the test fail.

### Jumping

- `break` leaves the innermost loop or switch only.
- `continue` skips the rest of the body. In a `while` or `do-while` it goes to the test. In a `for` it goes to the update.
- Java has **labels**, so `break outer;` and `continue outer;` can act on an outer loop.

### Short-circuit evaluation

In `a && b`, b is not evaluated if a is false. In `a || b`, b is not evaluated if a is true. Any `++` in the skipped part does not happen.

### Counting how often a loop runs

- `for (i = 1; i <= n; i++)`: n times
- inner loop from i to n inside that loop: n(n + 1) ÷ 2 times in total
- `for (i = 1; i <= n; i *= 2)`: ⌊log_{2} n⌋ + 1 times

## Worked example

```c
int i, s = 0;
for (i = 1; i <= 10; i++) {
    if (i % 2 == 0) continue;
    if (i > 7) break;
    s += i;
}
printf("%d %d", i, s);
```

1. Even values are skipped by `continue`, which still runs `i++`.
2. For i = 1, 3, 5 and 7 the sum grows to 1 + 3 + 5 + 7 = 16.
3. i = 8 is even, so it is skipped before the second test.
4. At i = 9, `break` leaves the loop. The update does not run again, so i stays 9.

**Output:** `9 16`

A second one, with fall-through:

```c
int x = 3;
switch (x) {
    default: printf("D");
    case 1:  printf("A"); break;
    case 2:  printf("B");
}
```

No case matches 3, so control goes to `default`. There is no `break` there, so it falls into `case 1`.

**Output:** `DA`

## Common exam traps

- **A semicolon after `for (...)` is an empty body.** The next line then runs once, after the loop.
- **`while (i-- > 0)` compares first, then decreases.** Inside the body, i is already one less.
- **An unsigned variable is never negative.** `for (unsigned i = 3; i >= 0; i--)` never ends.
- **`&&` has higher priority than `||`.**
- **Comparing `float` with 0.1 may fail.** 0.1 is a `double`, and the rounded values differ.
- **`continue` in a while loop** can skip the line that changes the counter and cause an endless loop.

## Quick revision points

- do-while runs at least once.
- else pairs with the nearest if.
- No break in a switch: fall-through.
- break and continue act on the innermost loop.
- After `for (i = 0; i < n; i++)` ends normally, i is n.
- && and || skip the right side when they can.
- Doubling loops run about log_{2} n times.
