## Explanation

**Actual parameters** (arguments) are the values in the call. **Formal parameters** are the variables in the function definition.

| Method | What the function gets | Can it change the caller's variable? |
| Call by value | A copy | No |
| Call by reference | Another name for the same variable | Yes |
| Call by value-result | A copy, written back at the end | Yes, when it returns |
| Call by name | The expression itself, evaluated each time it is used | Yes |

### C

C always passes by value. To change a caller's variable, pass its **address** and use a pointer. The pointer itself is still a copy.

An array argument becomes a pointer to its first element. Changes to elements are seen by the caller, and `sizeof` inside the function gives the size of a pointer.

### C++

- `int &x` is a reference, so the caller's variable changes.
- `const T &x` avoids copying a large object and prevents changes to it. It also accepts temporary values such as 5.
- `int &x` does not accept 5, because a constant is not a variable.

### Java

Java always passes by value. For objects, the value is a **copy of the reference**.

- Changing the object through it is seen by the caller.
- Making the parameter point to a new object is not.
- Strings never change, so `s = s + "x"` inside a method has no effect outside.

## Worked example

```c++
void f(int a, int &b, int *c) {
    a = a + 1;
    b = b + a;
    *c = b;
    c = &a;
    *c = 100;
}
// inside main()
int x = 1, y = 2, z = 3;
f(x, y, &z);
cout << x << " " << y << " " << z;
```

1. a is a copy of x. It becomes 2, and x stays 1.
2. b is y itself. y becomes 2 + 2 = 4.
3. `*c = b` writes 4 into z.
4. `c = &a` changes only the local pointer. The 100 goes into a, not into z.

**Output:** `1 4 4`

Now compare the methods on one example. Here x is a global variable with value 5, and the call is f(x).

```pseudocode
f(a) { a = a + 1; x = x + 10; }
```

- **By value:** a is separate, so x ends as 15.
- **By reference:** a is x, so 5 + 1 + 10 = 16.
- **By value-result:** a becomes 6 and x becomes 15. On return, 6 is copied into x, so it ends as 6.

## Common exam traps

- **Java does not have call by reference.** It passes a copy of the reference.
- **Moving a pointer inside a function** does not move the caller's pointer. That needs a pointer to a pointer.
- **Two references to the same variable** interfere. The swap trick with + and − gives 0 if both are the same variable.
- **`int a[10]` as a parameter is a pointer,** so the 10 is ignored.
- **In call by name, `A[i]` is worked out again each time,** so it can refer to a different element after i changes.

## Quick revision points

- C and Java: always by value.
- C++ reference: `int &x`.
- Arrays in C: the address of the first element is passed.
- `const T &`: no copy and no changes.
- Java: you can change the object, but not which object the caller refers to.
- Value-result copies back when the function returns.
- To change a pointer, pass its address.
