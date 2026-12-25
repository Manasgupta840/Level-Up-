## Explanation

A `SELECT` query describes the rows and columns you want.

```sql
SELECT DISTINCT cat, price * 2 AS doubled
FROM Item
WHERE price > 20
ORDER BY doubled DESC;
```

### Order of processing

A query is written in one order but processed in another:

1. `FROM` and joins
2. `WHERE`
3. `GROUP BY`
4. `HAVING`
5. `SELECT`
6. `ORDER BY`

This explains why a column alias made in `SELECT` works in `ORDER BY` but not in `WHERE`.

### Conditions

| Condition | Meaning |
| `BETWEEN a AND b` | From a to b, including both ends |
| `IN (a, b)` | Equal to any value in the list |
| `LIKE 'A%'` | Starts with A |
| `LIKE '_a%'` | Second letter is a |
| `IS NULL` | Value is missing |

In `LIKE`, `%` matches any number of characters, including none. `_` matches exactly one.

`NOT` is applied first, then `AND`, then `OR`. Use brackets to make the meaning clear.

### NULL and three-valued logic

NULL means unknown. Arithmetic with NULL gives NULL, and comparing with NULL gives UNKNOWN. `WHERE` keeps only rows whose condition is TRUE.

| Expression | Result |
| `UNKNOWN AND TRUE` | UNKNOWN |
| `UNKNOWN AND FALSE` | FALSE |
| `UNKNOWN OR TRUE` | TRUE |
| `UNKNOWN OR FALSE` | UNKNOWN |
| `NOT UNKNOWN` | UNKNOWN |

Two helpful functions:

- `COALESCE(a, b, c)` returns the first value that is not NULL.
- `NULLIF(a, b)` returns NULL when a equals b, otherwise a.

## Worked example

```data
Item(id, name, cat, price)
1  Pen    1     10
2  Book   1     50
3  Lamp   2     90
4  Rug    2     90
5  Vase   NULL  40
```

**Query 1**

```sql
SELECT name FROM Item
WHERE price > 30 AND cat = 1 OR cat = 2
ORDER BY price DESC, name;
```

1. `AND` comes first, so the condition means (price > 30 AND cat = 1) OR cat = 2.
2. Book matches the first part. Lamp and Rug match the second.
3. Sort by price from high to low. Lamp and Rug tie at 90, so their names decide.

**Answer: Lamp, Rug, Book.**

**Query 2**

```sql
SELECT COUNT(*) FROM Item WHERE cat <> 1;
```

Lamp and Rug match. For Vase, NULL <> 1 is UNKNOWN, so it is left out. **Answer: 2**, not 3.

## Common exam traps

- **NULL is not equal to NULL.** `NULL = NULL` is UNKNOWN.
- **`cat = 1 OR cat <> 1` does not return every row.** Rows with a NULL category are missing.
- **BETWEEN includes both ends,** and the smaller value must come first.
- **DISTINCT applies to the whole row,** not only the first column.
- **Two underscores and a percent sign,** as in `'__%'`, mean at least two characters.
- **Without ORDER BY, row order is not guaranteed.**

## Quick revision points

- Processing order: FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY.
- `%` = any number of characters, `_` = exactly one.
- ORDER BY is ascending unless DESC is written.
- Test missing values with IS NULL.
- Any arithmetic with NULL gives NULL.
- WHERE keeps only TRUE, never UNKNOWN.
- COALESCE gives the first non-NULL value.
