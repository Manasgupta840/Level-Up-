## Explanation

A **class** is a blueprint. An **object** is an instance made from it, with its own copy of the instance variables.

### Access levels

| | Same class | Same package (Java) | Subclass | Everyone |
| `private` | Yes | No | No | No |
| No modifier (Java) | Yes | Yes | Only in the same package | No |
| `protected` | Yes | Yes | Yes | No |
| `public` | Yes | Yes | Yes | Yes |

In C++, members of a `class` are private by default and those of a `struct` are public. That, with the matching default for inheritance, is the only real difference between them.

### Static members

A `static` variable belongs to the class, and all objects share it. A static method has no `this`, so it cannot use instance members directly. In C++, an ordinary static data member must also be **defined** outside the class, or the linker reports an error.

### Special C++ features

- **`this`** points to the current object.
- A **`const` member function** cannot change the object's ordinary members.
- A **`friend`** function is not a member, but can use private members.

### Java objects

- Objects live on the heap. Variables hold references to them.
- Order for each class: static blocks run once when the class is first used. For every object, instance blocks run, then the constructor.
- An object can be garbage collected when nothing reachable refers to it.
- String literals share one object in the string pool. `new String("a")` always makes a new one.
- `final` on a reference means it cannot point to another object. The object itself can still change.

### Size of an object

Member functions add nothing. The compiler adds **padding**, so that each member starts at a suitable address. An empty C++ class normally has size 1, so that every object has its own address.

## Worked example

```c++
class Ticket {
    static int made;
    int id;
public:
    Ticket() { id = ++made; }
    int getId() const { return id; }
    static int total() { return made; }
};
int Ticket::made = 0;
// inside main()
Ticket a, b;
Ticket c = a;
Ticket d;
cout << a.getId() << b.getId() << c.getId() << d.getId()
     << " " << Ticket::total();
```

1. a and b run the constructor, so their ids are 1 and 2.
2. c is a copy of a. The **copy constructor** runs, not `Ticket()`, so its id is 1 and the counter does not change.
3. d gets id 3.
4. The counter is 3, although there are four objects.

**Output:** `1213 3`

**Padding example:** a struct with `char`, `int`, `char`, where int takes 4 bytes. The first char is followed by 3 bytes of padding, then 4 bytes of int, then the last char with 3 more bytes. The total is 12. Writing the int first gives 4 + 1 + 1 + 2 = 8.

## Common exam traps

- **Copying does not run the ordinary constructor.**
- **The default copy of a raw pointer is shallow.** Both objects point to the same memory, which may be freed twice.
- **`"a" + "b"` is joined at compile time,** so it is the pooled literal. Joining a variable at run time makes a new object.
- **Setting a variable to null does not delete the object** if another reference exists.
- **A friend is not a member,** so it has no `this`.

## Quick revision points

- Class = blueprint, object = instance.
- C++: class members are private by default, struct members public.
- Java with no modifier: same package only.
- static: one copy shared by all objects.
- Static methods have no `this`.
- A static data member in C++ needs a definition outside the class.
- Java objects are on the heap, and a reference field starts as null.
- Order in Java: static block once, then instance block and constructor for each object.
