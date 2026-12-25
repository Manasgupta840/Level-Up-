## Explanation

A subquery is a query inside another query. It can appear in `WHERE`, `HAVING`, `FROM` or `SELECT`.

### Kinds of subquery

| Kind | Returns | Used with |
| Scalar | One row, one column | `=`, `<`, `>` |
| Multi-row | Many rows, one column | `IN`, `ANY`, `ALL` |
| Table | Many rows and columns | `FROM`, `EXISTS` |

If a subquery after `=` returns more than one row, most databases give an error while running. If it returns no row, its value is NULL.

### Correlated subqueries

An ordinary subquery can run on its own, once. A **correlated** subquery uses a column of the outer query, so in principle it runs again for each outer row.

```sql
SELECT name FROM Item i
WHERE price > (SELECT AVG(price) FROM Item WHERE cat = i.cat);
```

### ANY and ALL

| Condition | True when x is |
| `x > ALL (...)` | Greater than the maximum |
| `x < ALL (...)` | Less than the minimum |
| `x > ANY (...)` | Greater than the minimum |
| `x < ANY (...)` | Less than the maximum |
| `x = ANY (...)` | In the list, same as `IN` |
| `x <> ALL (...)` | Not in the list, same as `NOT IN` |

These meanings assume a non-empty result without NULLs. `SOME` is another word for `ANY`.

### The Nth highest value

A value is the Nth highest if exactly N − 1 different values are greater.

```sql
SELECT DISTINCT price FROM Item i
WHERE 1 = (SELECT COUNT(DISTINCT price) FROM Item WHERE price > i.price);
```

Here 1 gives the second highest price.

## Worked example

```data
Item(id, name, cat, price)
1  Pen    1     10
2  Book   1     50
3  Lamp   2     90
4  Rug    2     90
5  Vase   NULL  40
```

**1. Which items have the highest price?** `WHERE price = (SELECT MAX(price) FROM Item)` returns **Lamp and Rug**.

**2. What is the second highest price?** `SELECT MAX(price) FROM Item WHERE price < (SELECT MAX(price) FROM Item)` returns **50**.

**3. Which items cost more than the average of their own category?** Use the correlated query shown above.

1. Category 1 has an average of 30. Book (50) is above it.
2. Category 2 has an average of 90. Neither item is above it.
3. For Vase, `cat = NULL` matches nothing, so the average is NULL and the row is left out.

**Answer: Book.**

## Common exam traps

- **ALL with an empty result is TRUE.** ANY with an empty result is FALSE.
- **ANY means at least one,** not every one.
- **`> ALL` with a NULL in the list is never TRUE,** because one comparison is UNKNOWN.
- **The highest value can belong to several rows.** `= (SELECT MAX...)` returns all of them.
- **For the Nth highest, use N − 1** in the counting query.

## Quick revision points

- Scalar subquery: one row and one column.
- Correlated: uses a column from the outer query.
- `= ANY` is the same as IN.
- `<> ALL` is the same as NOT IN.
- `> ALL`: more than the maximum.
- `> ANY`: more than the minimum.
- More than one row after `=` causes an error.
