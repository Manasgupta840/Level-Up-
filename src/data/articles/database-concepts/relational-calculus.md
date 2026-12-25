## Explanation

Relational calculus is **non-procedural**, or declarative. You describe the result you want, not the steps to get it. It is based on first-order predicate logic.

### Two forms

| | Tuple calculus (TRC) | Domain calculus (DRC) |
| A variable stands for | A whole tuple | One attribute value |
| Related language | SQL is partly based on it | Query By Example (QBE) |

The general forms are:

```tuplecalculus
TRC:  { t | P(t) }
DRC:  { <x, y> | P(x, y) }
```

Read the first as "all tuples t for which P(t) is true". These two queries both find employees who earn more than 50000:

```tuplecalculus
{ t | t ∈ Emp ∧ t.sal > 50000 }
{ <n, s> | <n, s> ∈ Emp ∧ s > 50000 }
```

### Quantifiers

- ∃ x (P(x)): there exists at least one x that makes P true.
- ∀ x (P(x)): P is true for every x.

A variable with a quantifier is **bound**. One without is **free**. In TRC, the variable to the left of the bar is the free one, and it carries the result.

### Rules to know

| Expression | Same as |
| P ⇒ Q | ¬P ∨ Q |
| ∀x (P(x)) | ¬∃x (¬P(x)) |
| ∃x (P(x)) | ¬∀x (¬P(x)) |
| ¬(P ∧ Q) | ¬P ∨ ¬Q |
| ¬(P ∨ Q) | ¬P ∧ ¬Q |

### Safe expressions

{ t | ¬(t ∈ Student) } asks for every possible tuple that is not a student. That could be infinite, so the expression is **unsafe**. A safe expression returns only values that come from the relations or constants in the query.

Basic relational algebra, safe TRC and safe DRC have the **same expressive power**. None of them can express recursion, such as all direct and indirect parts of a machine.

## Worked example

Find the names of customers who bought **every** product in the category Book.

```tuplecalculus
{ t | ∃ c ∈ Customer ( t.name = c.name ∧
      ∀ p ∈ Product ( p.category = 'Book' ⇒
        ∃ b ∈ Buys ( b.cid = c.cid ∧ b.pid = p.pid ) ) ) }
```

1. **∃ c ∈ Customer** picks a customer, whose name goes into the result.
2. **∀ p ∈ Product** checks every product.
3. **The implication** matters only for books. For any other product, the left side is false, so the whole implication is true.
4. **∃ b ∈ Buys** checks that this customer bought this book.

Here t is free. The variables c, p and b are bound.

**What if there are no books?** The left side is false for every product, so the condition is true for every customer. The query returns the names of **all** customers. This is called being vacuously true.

The ∀ can be replaced with ¬∃: "there is no book that this customer has not bought". SQL has no FOR ALL, so there this becomes a double `NOT EXISTS`.

## Common exam traps

- **∀ over an empty set is true.** ∃ over an empty set is false.
- **Use ⇒ with ∀, and ∧ with ∃.** Writing ∀ p (p.category = 'Book' ∧ ...) would demand that every product is a book.
- **P ⇒ Q is false only when P is true and Q is false.**
- **Tuple or domain?** In TRC variables are rows. In DRC they are single values.
- **"There exists a higher salary" does not find the highest.** It returns everyone except those with the highest salary.

## Quick revision points

- Algebra is procedural. Calculus is declarative.
- TRC form: { t | P(t) }, where t is the free variable.
- DRC variables range over domain values. QBE is based on DRC.
- ∀x P is the same as ¬∃x ¬P.
- P ⇒ Q is the same as ¬P ∨ Q.
- Unsafe expressions can give infinite results.
- Safe calculus and basic relational algebra are equally powerful.
