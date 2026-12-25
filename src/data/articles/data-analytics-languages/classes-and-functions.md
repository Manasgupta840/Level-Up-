## Explanation

### Functions

`def` defines a function. Without a `return`, it gives back `None`.

| In the definition | Meaning |
| `b=2` | Default value |
| `*args` | Extra positional arguments, as a tuple |
| `**kwargs` | Extra named arguments, as a dictionary |

A **lambda** is a small function with a single expression: `lambda x: x * 2`. `map` applies a function to each item, and `filter` keeps items for which it is true.

### Which variable is meant?

Python looks in this order: **L**ocal, **E**nclosing function, **G**lobal, **B**uilt-in. If a function assigns to a name anywhere, that name is local in the whole function, unless you write `global` or `nonlocal`.

### Generators and decorators

- A function with `yield` is a **generator**. It gives values one at a time and saves memory.
- A **decorator** takes a function and returns a new one. `@deco` above `def g` means `g = deco(g)`.

### Classes

```python
class Account:
    bank = "LU"                  # class attribute, shared
    def __init__(self, owner):   # runs when an object is made
        self.owner = owner       # instance attribute
```

`self` is the current object. Assigning `obj.bank = "X"` makes a new attribute on that object and hides the shared one.

### Inheritance

`class Child(Parent):` inherits. `super().method()` calls the parent's version. With many parents, Python follows the **method resolution order**: for `class D(B, C)`, it looks in D, then B, then C, then their shared parent.

## Worked example

```python
class Shape:
    count = 0
    def __init__(self, name):
        self.name = name
        Shape.count += 1
    def text(self):
        return self.name
class Box(Shape):
    def __init__(self, side):
        super().__init__("box")
        self.side = side
    def text(self):
        return super().text() + str(self.side)
def total(first, *rest, scale=1):
    return (first + sum(rest)) * scale
a, b = Box(2), Shape("dot")
a.count = 10
print(a.text(), b.text(), a.count, b.count, total(1, 2, 3, scale=2))
```

1. Making a Box runs the parent's `__init__` through `super()`, so the shared count becomes 1. The second object makes it 2.
2. `a.count = 10` creates an attribute on a only. b still sees the shared 2.
3. `a.text()` joins the parent's text with the side: box2.
4. In `total`, first is 1 and rest is (2, 3), so (1 + 5) × 2 = 12.

**Output:** `box2 dot 10 2 12`

## Common exam traps

- **A default list is made once,** when the function is defined. Every call that uses the default shares it. Use `None` instead.
- **Reading a name before assigning it in the same function** raises an UnboundLocalError.
- **Lambdas made in a loop see the last value** of the loop variable, because they read it when called.
- **A `finally` block runs before the function really returns.**
- **Forgetting `self`** as the first parameter causes a TypeError when the method is called.

## Quick revision points

- No return means None.
- `*args` is a tuple, `**kwargs` is a dictionary.
- Name lookup: local, enclosing, global, built-in.
- `yield` makes a generator.
- `__init__` sets up a new object.
- Class attributes are shared. Instance attributes are not.
- super() reaches the parent.
- With many parents, the left one is searched first.
