## Explanation

**Binding** means linking a name to something: a type, a memory address or the code of a function.

| | Static (early) binding | Dynamic (late) binding |
| When | At compile time | At run time |
| Decided by | Type of the pointer or reference | Real type of the object |
| Speed | Faster | Slightly slower |
| Examples | Overloading, normal C++ functions | Overriding with virtual functions |

### C++

Member functions use static binding unless they are marked `virtual`. A virtual call is bound late only when it is made through a **pointer or reference**. Passing an object by value to a base parameter copies only its base part. This is called **object slicing**.

A class with virtual functions usually has a **vtable**, a table of the addresses of its virtual functions. Each object holds a hidden pointer to it, called the vptr. This adds the size of one pointer to each object, however many virtual functions there are.

### Java

Ordinary instance methods are bound dynamically. These use static binding:

- `static` methods
- `private` methods
- `final` methods, since they cannot be overridden
- **fields**, which are never overridden, only hidden
- the choice between **overloads**, made from the declared types

### Types and storage

- C, C++ and Java bind a variable's type at compile time. Python binds it at run time.
- Static and global variables are bound to memory before `main` starts. Local variables are bound when their block is entered. Heap objects are bound when they are created.

## Worked example

```java
class P {
    int v = 1;
    static void s() { System.out.print("Ps "); }
    void m() { System.out.print("Pm "); }
}
class C extends P {
    int v = 2;
    static void s() { System.out.print("Cs "); }
    void m() { System.out.print("Cm "); }
}
// inside main()
P p = new C();
System.out.print(p.v + " ");
p.s();
p.m();
```

The declared type of p is `P`. The real object is a `C`.

1. `p.v` is a field, so the declared type decides: 1.
2. `p.s()` is static, so the declared type decides: Ps.
3. `p.m()` is an ordinary method, so the real object decides: Cm.

**Output:** `1 Ps Cm`

## Common exam traps

- **Forgetting `virtual` in C++** means the pointer's type decides, not the object's.
- **Default arguments are bound statically.** A virtual call can run the derived function with the base class's default value.
- **Calling a virtual function in a C++ constructor** runs the version of the class being constructed. In Java, the overridden version runs, even though the subclass's fields are not ready.
- **Overloading is chosen first, at compile time.** Only then does overriding pick the version at run time.
- **Two virtual functions do not need two vptrs.** With single inheritance there is one per object.

## Quick revision points

- Early binding: compile time. Late binding: run time.
- C++ needs `virtual` and a pointer or reference.
- Java: instance methods are late bound.
- Java static, private and final methods, and all fields, are early bound.
- vtable: one per class. vptr: one per object.
- Overloading is static, overriding is dynamic.
- Static scoping looks at the surrounding code. Dynamic scoping looks at the callers.
