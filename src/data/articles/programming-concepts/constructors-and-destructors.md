## Explanation

A **constructor** sets up a new object. It has the same name as the class and **no return type**. If you write no constructor, the compiler supplies a default one. Once you write any constructor, it no longer does.

### Kinds of constructor

- **Default:** can be called with no arguments.
- **Parameterised:** takes arguments. Several of them make constructor overloading.
- **Copy (C++):** `A(const A &)`. The parameter must be a reference, because passing by value would itself need a copy.
- **Private:** stops others from creating objects. It is used in the **Singleton** pattern.

`explicit` stops a one-argument C++ constructor from being used for automatic conversion.

### Copy or assign?

```c++
A b = a;   // new object: copy constructor
b = a;     // existing object: assignment operator
```

Passing an object by value also uses the copy constructor.

### Order of construction

1. Base class
2. Member objects, in the order they are **declared**
3. The constructor's own body

Destructors run in exactly the **reverse** order. Local objects are also destroyed in reverse order of creation.

In C++, `const` members, reference members, and members or bases without a default constructor must be set in the **initialiser list**. The list always runs in declaration order, whatever order you write.

### Destructors in C++

`~A()` takes no arguments, cannot be overloaded, and there is only one. When you delete a derived object through a base pointer, the base destructor must be **`virtual`**. Otherwise the behaviour is undefined, and the derived part is usually not cleaned up.

### Java

- `this(...)` calls another constructor of the same class. `super(...)` calls the parent's. In the classic rule, either must be the first statement.
- If you write neither, `super()` is added for you.
- Java has no destructors. Garbage collection frees memory.

## Worked example

```c++
class Part {
    char n;
public:
    Part(char c) : n(c) { cout << n << " "; }
    ~Part() { cout << "~" << n << " "; }
};
class Base {
public:
    Base() { cout << "Base "; }
    virtual ~Base() { cout << "~Base "; }
};
class Car : public Base {
    Part x, y;
public:
    Car() : y('y'), x('x') { cout << "Car "; }
    ~Car() { cout << "~Car "; }
};
// inside main()
Base *p = new Car;
delete p;
```

1. The base class comes first: Base.
2. Members follow in declaration order, x then y, although the list names y first.
3. Then the body prints Car.
4. The destructor is virtual, so the delete runs everything in reverse.

**Output:** `Base x y Car ~Car ~y ~x ~Base`

## Common exam traps

- **A "constructor" with a return type is an ordinary method.** `void A()` in class A never runs by itself.
- **`A a();` declares a function in C++.** It does not create an object. Write `A a;`.
- **`A *p;` creates no object,** only a pointer.
- **Members use declaration order.** If `a` is declared before `b`, then `a(b + 1)` reads b before it has a value.
- **A Java parent's constructor that calls an overridden method** runs the child's version before the child's fields are set, so they show 0 or null.
- **Only one parent constructor runs.** With `this(...)`, the other constructor makes the call to `super`.

## Quick revision points

- Same name as the class, no return type.
- Writing any constructor removes the free default one.
- Copy constructor takes a reference.
- New object: copy constructor. Existing object: assignment.
- Order: base, members, body. Destruction is the reverse.
- const and reference members need the initialiser list.
- Make the base destructor virtual for polymorphic delete.
- Private constructor: Singleton.
