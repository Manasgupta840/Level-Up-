## Explanation

A function is a named block of code that takes parameters and may return a value.

### Declaration and definition

A **prototype** tells the compiler the function's name, return type and parameter types before it is used. The **definition** contains the body. In C before C23, `int f();` says nothing about the parameters, while `int f(void);` says there are none.

`main(int argc, char *argv[])` receives the command line. `argc` counts the program name too.

### Features by language

| Feature | C | C++ | Java |
| Overloading | No | Yes | Yes |
| Default arguments | No | Yes | No |
| Variable number of arguments | `<stdarg.h>` | Yes | `int... x` |
| Function pointers | Yes | Yes | No, uses lambdas |

- **Overloading:** same name, different parameter lists. A different return type alone is not enough.
- **Default arguments** are given from right to left. They are evaluated at each call that uses them.
- **`inline`** asks the compiler to replace a call with the function's body. It is only a request.

### Choosing an overload

The compiler looks for the closest match. In Java it tries, in order:

1. exact type or widening, such as `int` to `long`
2. boxing, such as `int` to `Integer`
3. variable arguments

In C++, an exact match is best, then a promotion such as `char` to `int`, then a conversion such as `int` to `double`. If two choices are equally good, the call is **ambiguous** and does not compile. A normal function is preferred to a template when both match equally well.

### Function pointers

```c
int (*fp)(int, int) = add;   /* pointer to a function */
int *g(int);                 /* function returning a pointer */
```

## Worked example

```c++
int area(int w, int h = 2) { return w * h; }
double area(double r) { return r * 10; }
// inside main()
cout << area(3) << " " << area(3, 4) << " " << area(1.5);
```

1. `area(3)` has an `int`. The first function matches exactly, using the default h = 2. The second would need a conversion. The result is 6.
2. `area(3, 4)` fits only the first function. The result is 12.
3. `area(1.5)` has a `double`. The second function matches exactly. The result is 15.

**Output:** `6 12 15`

Now a C example with a pointer to a function:

```c
int twice(int x) { return 2 * x; }
int square(int x) { return x * x; }
int apply(int (*op)(int), int v) { return op(op(v)); }
// inside main()
printf("%d %d", apply(twice, 3), apply(square, 3));
```

`apply` uses the function two times: 3 → 6 → 12, and 3 → 9 → 81.

**Output:** `12 81`

## Common exam traps

- **Brackets matter.** `int *f(int)` is a function that returns a pointer. `int (*f)(int)` is a pointer to a function.
- **`printf` returns the number of characters printed.** Nested calls print from the inside out.
- **Overloads cannot differ only in return type.**
- **A `char` goes to `int` before `double`,** because promotion is better than conversion.
- **In Java, `null` picks the more specific type,** so `String` is chosen over `Object`.
- **`void f(int &)` does not accept the value 5.** `const int &` does.

## Quick revision points

- Prototype: name, return type, parameter types.
- argc includes the program name.
- Default arguments are filled from the right.
- Overloading depends on parameters, not on return type.
- Java order: widening, boxing, varargs.
- C++ order: exact, promotion, conversion.
- inline is a request, not an order.
- C has neither overloading nor default arguments.
