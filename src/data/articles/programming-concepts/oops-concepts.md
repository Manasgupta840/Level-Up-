## Explanation

Object-oriented programming (OOP) builds a program from objects, which hold data together with the functions that work on it.

### The four pillars

| Pillar | Meaning | Example |
| Encapsulation | Keep data and its functions in one unit, and control access | `private` fields with methods |
| Abstraction | Show what something does, hide how | An interface or abstract class |
| Inheritance | Build a new class from an existing one | `Car` from `Vehicle` |
| Polymorphism | One name, many behaviours | `draw()` for each shape |

Polymorphism has two kinds:

- **Compile time:** method overloading, and operator overloading in C++.
- **Run time:** method overriding.

### Relationships

- **Inheritance ("is a"):** a car is a vehicle.
- **Association ("uses"):** a teacher teaches a student.
- **Aggregation ("has a", weak):** a department has teachers, who continue to exist without it.
- **Composition ("has a", strong):** a house has rooms, which are destroyed with it.

Good design aims for **high cohesion** (each class does one clear job) and **low coupling** (classes depend little on each other).

### Abstract classes and interfaces in Java

| | Abstract class | Interface |
| Methods with a body | Yes | Only `default`, `static` or `private` ones |
| Constructors | Yes | No |
| Fields | Any kind | `public static final` only |
| How many can a class use? | Extends one | Implements many |

Neither can be used to create an object directly. If two interfaces give the same `default` method, the class must override it, or it does not compile.

### SOLID principles

- **S**ingle responsibility: one reason to change.
- **O**pen/closed: open for extension, closed for modification.
- **L**iskov substitution: a subclass object must work wherever the parent is expected.
- **I**nterface segregation: many small interfaces are better than one large one.
- **D**ependency inversion: depend on abstractions, not on details.

## Worked example

```java
interface Shape {
    double area();
    default String info() { return "area " + area(); }
}
class Square implements Shape {
    private double side;
    Square(double side) { this.side = side; }
    public double area() { return side * side; }
}
class Rect implements Shape {
    private double w, h;
    Rect(double w, double h) { this.w = w; this.h = h; }
    public double area() { return w * h; }
    public String info() { return "rect " + area(); }
}
// inside main()
Shape[] list = { new Square(3), new Rect(2, 5) };
for (Shape s : list) System.out.print(s.info() + " ");
```

1. **Encapsulation:** the sides are private.
2. **Abstraction:** the loop knows only `Shape`, not how areas are found.
3. **Polymorphism:** `Square` uses the default `info()`, which calls its own `area()`. `Rect` uses its overridden version.

**Output:** `area 9.0 rect 10.0`

## Common exam traps

- **Encapsulation is not the same as abstraction.** Encapsulation bundles and protects data. Abstraction hides complexity.
- **An abstract class can have a constructor** and ordinary methods. It may even have no abstract method in Java.
- **`==` on Java objects compares references.** `equals()` compares contents, if the class defines it.
- **An overriding method cannot throw broader checked exceptions** or have weaker access.
- **C++ is not purely object-oriented,** since code can exist without classes.
- **These C++ operators cannot be overloaded:** `::`, `.`, `.*`, `?:` and `sizeof`.

## Quick revision points

- Four pillars: encapsulation, abstraction, inheritance, polymorphism.
- Overloading: compile time. Overriding: run time.
- Composition: the parts die with the whole. Aggregation: they do not.
- High cohesion, low coupling.
- Interface fields are public, static and final.
- A pointer to a C++ abstract class is allowed, an object is not.
- Liskov: a subclass must be able to stand in for its parent.
