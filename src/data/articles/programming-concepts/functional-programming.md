## Explanation

Functional programming builds programs from functions and avoids changing data. Its theory comes from **lambda calculus**. Haskell is purely functional. Java, C++ and Python support the style along with others.

### Main ideas

| Idea | Meaning |
| Pure function | Same input always gives the same output, with no side effects |
| Immutability | Data is not changed after it is made |
| First-class functions | Functions can be stored, passed and returned like values |
| Higher-order function | Takes a function or returns one |
| Currying | A function of many arguments becomes a chain of functions with one each |
| Lazy evaluation | A value is worked out only when it is needed |
| Referential transparency | A call can be replaced by its result |

### Common operations

- **filter:** keep the elements that satisfy a condition.
- **map:** change each element.
- **reduce (fold):** combine all elements into one value.

`foldl` groups from the left: ((0 − 1) − 2) − 3. `foldr` groups from the right: 1 − (2 − (3 − 0)).

### Lambdas in Java

A lambda gives the body of a **functional interface**, which has exactly one abstract method.

| Interface | Takes | Returns |
| `Predicate<T>` | T | boolean |
| `Function<T, R>` | T | R |
| `Consumer<T>` | T | nothing |
| `Supplier<T>` | nothing | T |

Local variables used in a lambda must be **effectively final**, meaning never changed. Stream steps such as `filter` and `map` are lazy. They run only when a final step such as `reduce` or `collect` asks for a result.

### Lambdas in C++

`[x]` captures a copy when the lambda is made. `[&x]` captures the variable itself. A copy can be changed inside only if the lambda is marked `mutable`.

## Worked example

```java
int r = Stream.of(1, 2, 3, 4, 5, 6)
    .filter(x -> x % 3 != 0)
    .map(x -> x * 10)
    .reduce(0, (a, b) -> a + b);
Function<Integer, Integer> add1 = x -> x + 1;
Function<Integer, Integer> dbl = x -> x * 2;
System.out.print(r + " " + add1.andThen(dbl).apply(5)
    + " " + add1.compose(dbl).apply(5));
```

1. `filter` keeps 1, 2, 4 and 5.
2. `map` gives 10, 20, 40 and 50.
3. `reduce` adds them: 120.
4. `add1.andThen(dbl)` adds first, then doubles: (5 + 1) × 2 = 12.
5. `add1.compose(dbl)` doubles first, then adds: 5 × 2 + 1 = 11.

**Output:** `120 12 11`

**Lambda calculus:** (λx. x + 2) ((λy. y * y) 3). Work out the inner part first: 3 × 3 = 9. Then 9 + 2 = **11**.

## Common exam traps

- **andThen and compose run in opposite orders.**
- **A stream without a final step does nothing,** even if `filter` contains a print.
- **Changing a captured local variable in Java** is a compile-time error, even if the change comes after the lambda.
- **`[x]` keeps the old value** if x changes later. `[&x]` sees the new one.
- **A function that prints or reads a global variable is not pure.**
- **In Lisp, `car` is the first element and `cdr` is the rest of the list,** not the second element.

## Quick revision points

- Pure: same input, same output, no side effects.
- Higher-order: takes or returns a function.
- filter selects, map changes, reduce combines.
- Currying: one argument at a time.
- Functional interface: one abstract method.
- Predicate returns a boolean.
- f.andThen(g): f, then g. f.compose(g): g, then f.
- Haskell is purely functional and lazy.
