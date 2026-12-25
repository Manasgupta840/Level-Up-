## Explanation

**Scope** is the part of the program where a name can be used. **Lifetime** is how long the variable exists in memory. They are different things.

### Kinds of scope

- **Block scope:** from the declaration to the closing brace.
- **Function parameters:** the whole function body.
- **File scope:** globals, from the declaration to the end of the file.
- **Class scope:** members of a class.

An inner variable with the same name **hides** the outer one. In C++, `::x` reaches the global x. In Java, `this.x` reaches the field.

### Storage classes in C

| Keyword | Lifetime | Starting value | Notes |
| `auto` | The block | Garbage | Default for local variables |
| `register` | The block | Garbage | `&` is not allowed on it in C |
| `static` (local) | Whole program | 0 | Keeps its value between calls |
| `static` (global) | Whole program | 0 | Visible only in its own file |
| `extern` | Whole program | 0 | Refers to a global defined elsewhere |

Global variables also start at 0. In C, the starting value of a `static` or global variable must be a constant expression, so a function call is not allowed there. C++ allows it.

### Java differences

- A local variable must be given a value before it is read, or the code does not compile.
- A local variable cannot be declared again in an inner block while the outer one is still in scope.
- Fields get default values: 0, `false` or `null`.

### Static and dynamic scoping

Most languages use **static (lexical) scoping**: a non-local name is looked up in the code that surrounds the function. Under **dynamic scoping**, it is looked up in the functions that called it.

## Worked example

```c
int x = 5;
int next(void) {
    static int x = 1;
    x *= 2;
    return x;
}
// inside main()
int y = x;
int x = 10;
next();
{
    int x = next();
    printf("%d ", x);
}
printf("%d %d", x, y);
```

1. `int y = x;` comes before the local x is declared, so it uses the global x. y is 5.
2. The local x is then 10 and hides the global one.
3. Inside `next`, the static x starts at 1 only once. The first call makes it 2.
4. The second call makes it 4. The block's own x is 4 and is printed.
5. After the block, x means the x of `main`, which is 10.

**Output:** `4 10 5`

## Common exam traps

- **A static local variable has a small scope but a long life.** It cannot be named outside the function, yet it keeps its value.
- **Never return the address of a local variable.** Its lifetime ends when the function returns. A `static` one is safe.
- **A variable declared in `for (int i ...)`** does not exist after the loop.
- **`static` has two meanings in C.** On a global it limits visibility. On a local it extends lifetime.
- **`extern int x;` inside a block** refers to the global x, even if a local x hides it outside that block.
- **Two `using namespace` lines** with the same name in both make that name ambiguous.

## Quick revision points

- Scope = where a name works. Lifetime = how long it exists.
- The innermost declaration wins.
- `::x` is the global x in C++.
- Globals and statics start at 0. Locals start with garbage in C.
- static on a global: this file only.
- extern: defined somewhere else.
- Java: no reading before a value is given, and no hiding of one local by another.
