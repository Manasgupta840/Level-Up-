## Explanation

### Overloading, overriding and hiding

| | Overloading | Overriding |
| Where | Usually the same class | Parent and child class |
| Parameters | Must differ | Must be the same |
| Return type | Can differ | Same, or a subclass of it |
| Decided | At compile time | At run time |

**Hiding** in C++ happens when a derived class declares a function with the same name. All base versions with that name are hidden, even those with other parameters. `using Base::f;` brings them back.

### Virtual functions in C++

- `virtual` allows overriding with late binding. Once virtual, a function stays virtual in all derived classes.
- `virtual void f() = 0;` is a **pure virtual** function. A class with at least one is **abstract**.
- A pure virtual function may still have a body, which derived classes can call as `Base::f()`.
- `override` asks the compiler to check that something is really being overridden. `final` forbids further overriding.
- Constructors and static functions cannot be virtual. Destructors can be.

To override, the name, the parameters and `const` must all match.

### Rules in Java

- All ordinary instance methods can be overridden.
- `final` methods cannot be. `private` ones are not visible to the child, so a method with the same name is simply a new one. `static` ones are hidden.
- Access cannot become weaker: a `public` method must stay `public`.
- `super.f()` calls the parent's version.
- `@Override` makes the compiler check your intention.

### Operator overloading in C++

```c++
Money operator+(const Money &o) const;
Counter &operator++();      // prefix  ++c
Counter operator++(int);    // postfix c++
```

The unused `int` marks the postfix form. Priority and number of operands cannot be changed, and at least one operand must be of a user-defined type.

## Worked example

```c++
class A {
public:
    void go() { step(); show(); }
    virtual void step() { cout << "As "; }
    void show() { cout << "Ah "; }
};
class B : public A {
public:
    void step() { cout << "Bs "; }
    void show() { cout << "Bh "; }
};
class C : public B {
public:
    void step() const { cout << "Cs "; }
};
// inside main()
B b;
C c;
A *p = &b;
p->go();
p = &c;
p->go();
b.show();
```

1. `go()` calls `step()`, which is virtual. For a B object, B's version runs: Bs.
2. `go()` calls `show()`, which is not virtual. Inside class A it always means A's version: Ah.
3. C's `step()` is `const`, so it does **not** override. A C object still uses B's version: Bs, then Ah.
4. `b.show()` is called on a B directly: Bh.

**Output:** `Bs Ah Bs Ah Bh`

## Common exam traps

- **Different parameters mean no overriding.** In C++ the base function becomes hidden instead.
- **A missing `const` breaks overriding.** Writing `override` turns this mistake into a compile-time error.
- **`virtual` continues down the chain,** even if the word is not repeated.
- **A private Java method is never overridden.** The parent keeps calling its own.
- **An overloaded operator can do anything.** Read its body. A `+` may multiply.
- **Friendship is not inherited,** not shared both ways, and not passed on to friends of friends.

## Quick revision points

- Overloading: different parameters. Overriding: same signature.
- Run-time polymorphism = overriding.
- `= 0` makes a function pure virtual and its class abstract.
- Constructors cannot be virtual. Destructors can.
- Java: final methods cannot be overridden.
- Access cannot be reduced when overriding.
- Postfix `++` takes a dummy int.
- `override` and `@Override` let the compiler catch mistakes.
