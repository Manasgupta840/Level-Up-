## Explanation

An exception reports a problem at run time and moves control to code that can deal with it.

- `try` holds the risky code.
- `catch` handles an exception of a matching type.
- `throw` raises one.
- `finally` (Java only) runs whether or not there was an exception.

When an exception is thrown, the rest of the `try` block is skipped. Handlers are checked **from top to bottom**, and the first match is used. If none matches, the exception moves up to the calling function.

### Java's exception classes

| Class | Checked? | Examples |
| `Error` | No | `OutOfMemoryError`, `StackOverflowError` |
| `RuntimeException` | No | `ArithmeticException`, `NullPointerException`, `ArrayIndexOutOfBoundsException` |
| Other `Exception` classes | Yes | `IOException`, `SQLException` |

All of them come from `Throwable`. A **checked** exception must be caught or declared with `throws`.

- `throw` raises an exception. `throws` in a method header warns that one may come.
- A `try` needs at least one `catch` or a `finally`, unless it is a try-with-resources.
- **try-with-resources** closes anything that implements `AutoCloseable`.
- A `catch` for a parent class placed before one for its child does not compile.

### C++ differences

- Any type can be thrown, even an `int`.
- `catch (...)` catches everything and must come last.
- `throw;` inside a handler passes the same exception on.
- There is no `finally`. During **stack unwinding**, destructors of local objects run instead.
- An exception that nobody catches leads to `std::terminate()`.
- Handlers do not convert between number types. A thrown `char` does not match `catch (int)`, but a derived object matches a base class handler.

## Worked example

```java
static int f(int n) {
    try {
        System.out.print("T ");
        if (n == 0) throw new RuntimeException("zero");
        return 10 / n;
    } catch (ArithmeticException e) {
        System.out.print("A ");
        return -1;
    } finally {
        System.out.print("F ");
    }
}
// inside main()
System.out.print(f(5) + " ");
try {
    f(0);
    System.out.print("X ");
} catch (RuntimeException e) {
    System.out.print(e.getMessage());
}
```

1. f(5) prints T. The value 2 is ready to return, but `finally` runs first and prints F. Then 2 is printed.
2. f(0) prints T and throws a `RuntimeException`. That is a parent of `ArithmeticException`, so the handler does **not** match.
3. `finally` still runs and prints F. The exception then goes to the caller.
4. X is skipped, and the message is printed.

**Output:** `T F 2 T F zero`

A C++ example with stack unwinding:

```c++
class Log {
    int n;
public:
    Log(int k) : n(k) { cout << "+" << n << " "; }
    ~Log() { cout << "-" << n << " "; }
};
void g() { Log b(2); throw 1.5; }
// inside main()
try { Log a(1); g(); cout << "no "; }
catch (int) { cout << "int"; }
catch (...) { cout << "any"; }
```

Both objects are destroyed before the handler runs, the newest first. The thrown value is a `double`, so `int` does not match.

**Output:** `+1 +2 -2 -1 any`

## Common exam traps

- **A `return` in `finally` replaces the earlier one,** and it even swallows an exception.
- **Changing a variable in `finally` does not change a value already chosen to be returned.**
- **Only integers cause `ArithmeticException` when dividing by 0.** `5 / 0.0` gives Infinity.
- **If a C++ constructor throws, that object's destructor does not run,** because the object was never completed.
- **In C++, a base handler placed first takes derived exceptions too.** The compiler may only warn.
- **`System.exit()` prevents `finally` from running.**

## Quick revision points

- Throwable is the top class. Below it are Error and Exception.
- Checked: must be caught or declared. RuntimeException is unchecked.
- throw raises, throws declares.
- finally runs with or without an exception.
- Put child class handlers before parent ones.
- C++: `catch (...)` catches all, `throw;` rethrows.
- C++ has no finally. Destructors do the clean-up.
- Uncaught in C++: `std::terminate()`.
