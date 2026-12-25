## Explanation

### IN

`IN` checks whether a value is in a list or in the result of a subquery.

```sql
SELECT name FROM Item
WHERE cat IN (SELECT cid FROM Cat WHERE cname = 'Home');
```

`x IN (1, 2)` means `x = 1 OR x = 2`.

### EXISTS

`EXISTS` checks only whether the subquery returns **at least one row**. The values do not matter, so `SELECT 1`, `SELECT *` and even `SELECT NULL` behave the same. It is normally used with a correlated subquery.

```sql
SELECT cname FROM Cat c
WHERE EXISTS (SELECT 1 FROM Item i WHERE i.cat = c.cid);
```

EXISTS can stop at the first match. Many databases now run IN and EXISTS in the same way, so choose the clearer one.

### NOT IN and NULL

`x NOT IN (1, 2, NULL)` means `x <> 1 AND x <> 2 AND x <> NULL`. The last part is UNKNOWN, so the whole condition can never be TRUE. **One NULL in the list makes NOT IN return no rows.**

`NOT EXISTS` does not have this problem, because it only asks whether a row was found.

### Matching all of several values

To find people who did **both** things, one row is not enough, because one row holds one value. These two queries work:

```sql
SELECT buyer FROM Buys WHERE item = 1
INTERSECT
SELECT buyer FROM Buys WHERE item = 2;

SELECT buyer FROM Buys WHERE item IN (1, 2)
GROUP BY buyer HAVING COUNT(DISTINCT item) = 2;
```

## Worked example

```data
Item(id, name, cat)      Cat(cid, cname)
1  Pen    1              1  Study
2  Book   1              2  Home
3  Lamp   2              3  Garden
4  Rug    2
5  Vase   NULL
```

Find categories without any item.

**Attempt 1**

```sql
SELECT cname FROM Cat WHERE cid NOT IN (SELECT cat FROM Item);
```

The list is 1, 1, 2, 2, NULL. For Garden, 3 <> NULL is UNKNOWN. **It returns no rows,** which is wrong.

**Attempt 2**

```sql
SELECT cname FROM Cat c
WHERE NOT EXISTS (SELECT 1 FROM Item i WHERE i.cat = c.cid);
```

For Garden, the subquery finds no row, so NOT EXISTS is TRUE. **It returns Garden.**

You could also repair attempt 1 by adding `WHERE cat IS NOT NULL` inside the subquery.

## Common exam traps

- **NOT IN with a NULL in the list returns nothing.** This is the most common trap here.
- **IN with a NULL in the list still works** for values that do match.
- **`EXISTS (SELECT NULL)` is TRUE,** because a row is returned.
- **`item = 1 AND item = 2` is never true** for one row.
- **EXISTS without a link to the outer query** gives the same answer for every row.

## Quick revision points

- IN compares values. EXISTS checks for rows.
- EXISTS is TRUE when there is at least one row.
- What EXISTS selects does not matter.
- NOT IN + NULL = no rows.
- NOT EXISTS is safe with NULL.
- "Both A and B": INTERSECT, or GROUP BY with COUNT(DISTINCT).
