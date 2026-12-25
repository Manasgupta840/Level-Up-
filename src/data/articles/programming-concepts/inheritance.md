## Explanation

Inheritance lets a class (derived, child or subclass) reuse and extend another (base, parent or superclass). It models an "is a" relationship.

### Types

| Type | Shape |
| Single | A → B |
| Multilevel | A → B → C |
| Hierarchical | A → B and A → C |
| Multiple | A and B → C |
| Hybrid | A mix of these |

Java classes support all of these except multiple inheritance, and any hybrid that needs it. A class can still implement many interfaces. C++ supports all.

### Access in C++

| Base member | public inheritance | protected inheritance | private inheritance |
| public | public | protected | private |
| protected | protected | protected | private |
| private | Not accessible | Not accessible | Not accessible |

If nothing is written, `class D : B` is **private** inheritance and `struct D : B` is public. With private inheritance, outside code cannot treat a D as a B.

### Construction

Base constructors run before derived ones. With several bases, they run in the order written in the class header.

### The diamond problem

B and C both inherit from A, and D inherits from both. D then holds **two** copies of A, and `d.x` is ambiguous. **Virtual inheritance** (`class B : virtual public A`) leaves one shared copy. That copy is constructed first, by the **most derived** class.

### Java details

- `extends` for classes, `implements` for interfaces.
- Every class descends from `Object`.
- A `final` class cannot be extended.
- **Upcasting** (child to parent) is automatic and safe. **Downcasting** needs a cast, and throws `ClassCastException` if the object is not of that type. Check first with `instanceof`.
- Fields are hidden, not overridden. `super.x` reaches the parent's field.

## Worked example

```c++
class A { public: int x; A(int n) : x(n) { cout << "A" << n << " "; } };
class B : virtual public A { public: B() : A(1) { cout << "B "; } };
class C : virtual public A { public: C() : A(2) { cout << "C "; } };
class D : public C, public B { public: D() : A(3) { cout << "D "; } };
// inside main()
D d;
cout << d.x;
```

1. A is a virtual base, so there is one copy. The most derived class, D, constructs it with 3.
2. The calls `A(1)` and `A(2)` inside B and C are ignored here.
3. The header says `public C, public B`, so C comes before B.
4. D's own body runs last. `d.x` is not ambiguous, and it is 3.

**Output:** `A3 C B D 3`

Without `virtual`, A would be built twice. D could not call `A(3)` directly, and `d.x` would not compile.

## Common exam traps

- **Private members are inherited but not accessible.** They take space in the object, yet the derived class cannot name them.
- **The default for `class` is private inheritance.** Forgetting `public` breaks conversion to the base type.
- **Order of base constructors follows the header,** not the initialiser list.
- **A cast does not change the object.** Casting a real parent object to the child type fails at run time.
- **Interfaces give multiple inheritance of type** in Java, not of fields.

## Quick revision points

- Multilevel: a chain. Hierarchical: many children. Multiple: many parents.
- No multiple inheritance of classes in Java.
- protected: usable in the class and its children.
- Constructors: base first. Destructors: derived first.
- Diamond problem: solved by virtual base classes.
- The most derived class builds the virtual base.
- final class: cannot be extended.
- Root of all Java classes: Object.
