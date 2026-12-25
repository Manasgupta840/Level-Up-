## Explanation

Set operators combine the results of two queries, one above the other. Joins combine them side by side.

| Operator | Returns | Duplicates |
| UNION | Rows in A or B | Removed |
| UNION ALL | All rows of A, then all of B | Kept |
| INTERSECT | Rows in both | Removed |
| EXCEPT | Rows in A but not in B | Removed |

Oracle has traditionally used `MINUS` for `EXCEPT`.

### Rules

- Both queries need the **same number of columns**, with compatible types. Names need not match, and the result uses the names from the first query.
- `ORDER BY` goes once, at the very end, and sorts the whole result.
- For these operators, two NULLs count as the same value. This differs from `=`.
- `UNION ALL` is usually faster than `UNION`, because it does not look for duplicates.

### Order of evaluation

In standard SQL, `INTERSECT` is done before `UNION` and `EXCEPT`. Those two have equal rank and run from top to bottom. Brackets make the order clear.

### Sizes

If A and B have a and b **distinct** rows, and c rows are in both:

- UNION has a + b − c rows
- INTERSECT has c rows
- A EXCEPT B has a − c rows

## Worked example

```data
Item.cat:  1, 1, 2, 2, NULL
Cat.cid:   1, 2, 3
```

| Query | Working | Rows |
| `SELECT cat FROM Item UNION SELECT cid FROM Cat` | 1, 2, NULL, 3 | 4 |
| `SELECT cat FROM Item UNION ALL SELECT cid FROM Cat` | 5 + 3 | 8 |
| `SELECT cat FROM Item INTERSECT SELECT cid FROM Cat` | 1, 2 | 2 |
| `SELECT cid FROM Cat EXCEPT SELECT cat FROM Item` | 3 | 1 |

**A mixed example:**

```sql
SELECT 5 AS n UNION ALL SELECT 5
UNION SELECT 6
UNION ALL SELECT 6;
```

1. The first `UNION ALL` gives 5, 5.
2. `UNION SELECT 6` removes duplicates from everything so far, giving 5, 6.
3. The last `UNION ALL` adds 6 and keeps it, giving 5, 6, 6.

**Answer: 3 rows.**

## Common exam traps

- **UNION also removes duplicates inside one query,** not only between the two.
- **The last operator decides.** A UNION at the end cleans up earlier duplicates. A UNION ALL at the end can add new ones.
- **EXCEPT is not symmetric.** A EXCEPT B and B EXCEPT A usually differ.
- **EXCEPT is safe with NULL,** while `NOT IN` with a NULL in the list returns nothing.
- **A different number of columns is an error.** SQL does not fill the gap with NULL.
- **ORDER BY in the first query** is an error in most databases.

## Quick revision points

- UNION removes duplicates, UNION ALL keeps them.
- INTERSECT = common rows, EXCEPT = in the first only.
- Oracle: MINUS.
- Same number of columns, compatible types.
- One ORDER BY, at the end.
- INTERSECT is evaluated first.
- Rows in exactly one of A and B: (A UNION B) EXCEPT (A INTERSECT B).
