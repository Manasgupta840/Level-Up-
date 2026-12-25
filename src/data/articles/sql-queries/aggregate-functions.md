## Explanation

An aggregate function turns many rows into one value: `COUNT`, `SUM`, `AVG`, `MIN` and `MAX`. Functions such as `UPPER()` work on one row at a time, so they are not aggregates.

### How NULL is treated

| Expression | Counts or uses |
| `COUNT(*)` | All rows |
| `COUNT(col)` | Rows where col is not NULL |
| `COUNT(DISTINCT col)` | Different non-NULL values |
| `SUM`, `AVG`, `MIN`, `MAX` | Non-NULL values only |

If there are no rows, `COUNT` gives 0 and the others give NULL. Because `AVG(x)` ignores NULL, it equals `SUM(x) / COUNT(x)`, not `SUM(x) / COUNT(*)`.

### GROUP BY and HAVING

`GROUP BY` puts rows with the same value into one group, and each group gives one row. All NULLs go into one group.

```sql
SELECT cat, COUNT(*), SUM(price)
FROM Item
WHERE price > 5
GROUP BY cat
HAVING SUM(price) > 50;
```

- `WHERE` filters **rows** before grouping. It cannot contain an aggregate.
- `HAVING` filters **groups** after grouping.

Every column in `SELECT` must be inside an aggregate or listed in `GROUP BY`.

### Conditional counting

```sql
SELECT SUM(CASE WHEN price >= 50 THEN 1 ELSE 0 END) FROM Item;
```

### Subtotals

- `ROLLUP (a, b)` gives totals for (a, b), (a) and everything.
- `CUBE (a, b)` gives totals for (a, b), (a), (b) and everything.
- `GROUPING SETS` lets you list exactly the groupings you want.

## Worked example

```data
Item(id, name, cat, price)
1  Pen    1     10
2  Book   1     50
3  Lamp   2     90
4  Rug    2     90
5  Vase   NULL  40
```

**1. `SELECT COUNT(*), COUNT(cat), COUNT(DISTINCT cat) FROM Item`**

There are 5 rows, 4 have a category, and there are 2 different categories. **Answer: 5, 4, 2.**

**2. How many groups does `GROUP BY cat` make?** Categories 1, 2 and NULL. **Answer: 3.**

**3. What does this return?**

```sql
SELECT cat, SUM(price) FROM Item
WHERE price < 90
GROUP BY cat
HAVING COUNT(*) >= 2;
```

1. `WHERE` removes Lamp and Rug.
2. The groups are category 1 (Pen, Book) and NULL (Vase).
3. `HAVING` keeps groups with at least 2 rows, so only category 1 is left.
4. Its sum is 10 + 50 = 60.

**Answer: one row, 1 and 60.**

## Common exam traps

- **WHERE runs before HAVING.** Rows removed by WHERE never reach the group count.
- **COUNT(DISTINCT col) ignores NULL,** but GROUP BY makes a group for NULL.
- **No rows with GROUP BY gives no output.** Without GROUP BY, you still get one row.
- **`SELECT name, MAX(price)` is invalid** in standard SQL without GROUP BY. It does not return the name of the costliest item.
- **AVG of 10, NULL and 20 is 15,** not 10.

## Quick revision points

- COUNT(*) counts rows. COUNT(col) skips NULL.
- Other aggregates ignore NULL.
- On no rows: COUNT is 0, SUM is NULL.
- WHERE filters rows, HAVING filters groups.
- Plain columns in SELECT must be in GROUP BY.
- NULLs form one group.
- ROLLUP (a, b): (a, b), (a), grand total.
