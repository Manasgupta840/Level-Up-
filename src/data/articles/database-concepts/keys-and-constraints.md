## Explanation

### Kinds of keys

| Key | Meaning |
| Super key | Any set of attributes that identifies a tuple uniquely |
| Candidate key | A minimal super key: remove any attribute and it stops being unique |
| Primary key | The candidate key chosen as the main identifier |
| Alternate key | A candidate key that was not chosen |
| Composite key | A key with two or more attributes |
| Foreign key | Attributes that refer to a key in the same or another table |

Every candidate key is a super key, but not every super key is a candidate key. A table has at most one primary key, though that key can have several columns.

### Integrity constraints

- **Domain constraint:** values must be of the right type and range. `CHECK (age BETWEEN 18 AND 60)` is an example.
- **Entity integrity:** no part of a primary key can be NULL.
- **Referential integrity:** a foreign key value must match an existing key value in the parent table, or be NULL if that is allowed.

`PRIMARY KEY` means unique and not null. `UNIQUE` stops repeated values but allows NULL. How many NULLs it allows depends on the database product.

### What can break referential integrity

| Operation | Parent table | Child table |
| Insert | Safe | Can break it |
| Delete | Can break it | Safe |
| Update of the key | Can break it | Can break it |

When a parent row is deleted, the foreign key's action decides what happens:

- `RESTRICT` or `NO ACTION`: the delete is refused if child rows exist.
- `CASCADE`: matching child rows are deleted too, and this can continue from child to child.
- `SET NULL`: the foreign key in the child rows becomes NULL.
- `SET DEFAULT`: it becomes the column's default value.

### Counting super keys

A super key is a candidate key plus any of the other attributes. For n attributes:

- One candidate key with k attributes: 2^{n − k} super keys.
- Two candidate keys: add the counts for each, then subtract the sets that contain both.

The greatest possible number of candidate keys is the number of ways to choose ⌊n/2⌋ attributes from n.

## Worked example

**Part 1.** R(A, B, C, D, E) has candidate keys AB and CD. How many super keys are there?

1. Sets that contain AB: the other 3 attributes are free, so 2^{3} = 8.
2. Sets that contain CD: also 2^{3} = 8.
3. Sets that contain both, meaning ABCD: only E is free, so 2^{1} = 2. These were counted twice.
4. Total: 8 + 8 − 2 = **14**.

**Part 2.** `mgr` is a foreign key to `id` with `ON DELETE CASCADE`. The row with id 2 is deleted.

```data
id   mgr
1    NULL
2    1
3    1
4    2
5    4
6    3
```

1. Row 2 is deleted.
2. Row 4 refers to 2, so it is deleted.
3. Row 5 refers to 4, so it is deleted.
4. Nobody refers to 5. Rows 1, 3 and 6 remain.

**Answer: 3 rows remain.**

## Common exam traps

- **Minimal does not mean smallest.** AB and C can both be candidate keys, although AB has more attributes.
- **A foreign key can repeat and can be NULL,** unless another constraint forbids it.
- **A foreign key can refer to a UNIQUE key,** not only to a primary key. It can also refer to its own table.
- **Deleting a child row is always safe** for that foreign key. Deleting a parent row may not be.
- **SET NULL on a NOT NULL column makes the delete fail.**
- **Follow a cascade to the end.** It does not stop after one step.

## Quick revision points

- Candidate key = minimal super key.
- Primary key = unique + not null, at most one per table.
- Alternate key = candidate key not chosen as primary.
- Entity integrity: no NULL in the primary key.
- Referential integrity: a foreign key matches a parent key or is NULL.
- Super keys from one key of k attributes: 2^{n − k}.
- With two keys: add both counts and subtract the overlap.
