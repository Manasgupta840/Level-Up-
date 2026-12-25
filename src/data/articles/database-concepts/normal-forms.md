## Explanation

Normalisation splits tables to reduce redundancy and avoid insertion, deletion and update anomalies. Each normal form adds a stricter rule.

Two terms come up often. A **prime** attribute is part of some candidate key. A **non-prime** attribute is in none.

### First normal form (1NF)

Every value is atomic: no lists and no repeating groups. A column holding "98200, 98300" as two phone numbers breaks 1NF.

### Second normal form (2NF)

In 1NF, and no non-prime attribute depends on **only a part** of a candidate key. Such a dependency is called **partial**. If every candidate key has one attribute, a 1NF table is already in 2NF.

### Third normal form (3NF)

In 2NF, and no non-prime attribute depends **transitively** on a key, meaning through another non-key attribute.

A quick test: for every non-trivial X → A, either

- X is a super key, or
- A is a prime attribute.

### Boyce-Codd normal form (BCNF)

For every non-trivial X → Y, X must be a super key. There is no exception for prime attributes, so BCNF is stricter than 3NF.

### Fourth normal form (4NF)

Deals with **multivalued dependencies**, written X ↠ Y. If an employee's skills and languages are independent facts, storing both in one table forces every combination to be stored. Put them in two tables. In 4NF, the left side of every non-trivial multivalued dependency is a super key.

### Comparing 3NF and BCNF

| | 3NF | BCNF |
| Lossless decomposition always possible | Yes | Yes |
| Dependencies always preserved | Yes | No |
| Redundancy | May remain | None from functional dependencies |

**Denormalisation** is adding some redundancy back on purpose, to make reading faster.

## Worked example

`Sales(order_id, product_id, qty, customer_id, city, product_name)` has these dependencies:

- (order_id, product_id) → qty
- order_id → customer_id
- customer_id → city
- product_id → product_name

**Step 1: find the key.** The closure of (order_id, product_id) is every attribute, so it is the only candidate key.

**Step 2: which form is it in?** `customer_id` depends on `order_id` alone, which is only part of the key. That is a partial dependency, so the table is in 1NF but not in 2NF.

**Step 3: make it 2NF.** Move the partial dependencies out:

- `OrderItem(order_id, product_id, qty)`
- `Orders(order_id, customer_id, city)`
- `Product(product_id, product_name)`

**Step 4: make it 3NF.** In `Orders`, order_id → customer_id → city is transitive. Split it:

- `Orders(order_id, customer_id)`
- `Customer(customer_id, city)`

**Result: four tables.** In each one, the left side of every dependency is a key, so they are also in BCNF.

## Common exam traps

- **Find all candidate keys first.** Most wrong answers come from missing one and calling a prime attribute non-prime.
- **Partial dependency is about non-prime attributes.** A prime attribute depending on part of a key does not break 2NF.
- **If all attributes are prime, the table is at least in 3NF.** It may still fail BCNF.
- **A table with two attributes is always in BCNF.**
- **BCNF may lose dependencies.** The decomposition can always be lossless, but not always dependency preserving.
- **The highest form is decided by the worst dependency.** One violation is enough.

## Quick revision points

- 1NF: atomic values.
- 2NF: no partial dependency of non-prime attributes.
- 3NF: no transitive dependency. X is a super key or A is prime.
- BCNF: every determinant is a super key.
- 4NF: no non-trivial multivalued dependency unless its left side is a super key.
- Order: 1NF, 2NF, 3NF, BCNF, 4NF, from loose to strict.
- Single-attribute keys only: 1NF means 2NF.
- 3NF can always be lossless and dependency preserving.
