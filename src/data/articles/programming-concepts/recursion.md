## Explanation

A function is recursive when it calls itself. It needs two parts:

- **Base case:** a simple case answered directly.
- **Recursive case:** a call on a smaller problem, which moves towards the base case.

Each call gets its own **stack frame** with its own parameters and local variables. Without a reachable base case, the frames pile up until the stack overflows.

### Kinds of recursion

| Kind | Meaning |
| Direct | A function calls itself |
| Indirect | A calls B, and B calls A |
| Tail | The recursive call is the very last action |
| Tree | More than one recursive call, as in Fibonacci |

A tail-recursive function can be turned into a loop, so a compiler may avoid using extra stack.

### Before or after the call

This decides the order of output.

- Work placed **before** the call happens on the way down.
- Work placed **after** the call happens on the way back, in reverse order.

### Costs to remember

| Problem | Recurrence | Result |
| Factorial | T(n) = T(n − 1) + 1 | O(n) |
| Halving, fast power | T(n) = T(n/2) + 1 | O(log n) |
| Tower of Hanoi | T(n) = 2T(n − 1) + 1 | 2^{n} − 1 moves |
| Simple Fibonacci | T(n) = T(n − 1) + T(n − 2) + 1 | Exponential time, O(n) stack |

A tree recursion uses stack only for the longest chain of open calls, not for every call made.

## Worked example

```c
void f(int n) {
    if (n == 0) return;
    printf("%d ", n);
    f(n / 2);
    printf("%d ", n % 2);
}
// inside main()
f(6);
```

Going down, each call prints n:

1. f(6) prints 6 and calls f(3).
2. f(3) prints 3 and calls f(1).
3. f(1) prints 1 and calls f(0), which returns at once.

Coming back, each call prints n % 2, starting with the last one:

4. f(1) prints 1, f(3) prints 1 and f(6) prints 0.

**Output:** `6 3 1 1 1 0`

The second half, 1 1 0, is 6 in binary. That is because printing after the call reverses the order of the remainders.

## Common exam traps

- **A `static` local variable is shared by all calls,** and it keeps its value after the function returns. Calling the function again continues from the old value.
- **`return n * f(n - 1)` is not tail recursion.** The multiplication happens after the call.
- **Draw the calls for tree recursion.** Finish the first call completely before starting the second.
- **Number of calls is not the answer.** Simple fib(5) returns 5 but makes 15 calls.
- **Calling `f(n / 2)` twice costs more than storing it once.** Twice gives O(n), once gives O(log n).
- **`f(n--)` passes the old value of n,** so the recursion never gets smaller.

## Quick revision points

- Every recursion needs a base case it can reach.
- Calls are kept on the stack.
- Print before the call: same order. Print after: reverse order.
- Tail call: nothing is left to do after it.
- Hanoi with n disks: 2^{n} − 1 moves.
- gcd(a, b) = gcd(b, a % b), with gcd(a, 0) = a.
- Simple Fibonacci: exponential time, O(n) stack.
