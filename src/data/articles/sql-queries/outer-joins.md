## Explanation

An inner join drops rows with no match. An outer join keeps them and fills the missing side with NULL.

| Join | Keeps unmatched rows from |
| LEFT OUTER JOIN | The left table |
| RIGHT OUTER JOIN | The right table |
| FULL OUTER JOIN | Both tables |

The word `OUTER` is optional. `A RIGHT JOIN B` gives the same rows as `B LEFT JOIN A`.

### Counting rows

- LEFT = matching pairs + unmatched left rows
- RIGHT = matching pairs + unmatched right rows
- FULL = matching pairs + unmatched rows on both sides

If both join columns are primary keys, with m and n rows, a full join has at least max(m, n) rows and at most m + n.

### Finding rows without a match

```sql
SELECT c.cname
FROM Cat c LEFT JOIN Item i ON i.cat = c.cid
WHERE i.id IS NULL;
```

This is called an anti join. Test a column that is never NULL in real rows, such as the primary key.

### ON or WHERE?

- A condition in `ON` decides **what matches**. Every left row is still kept in a left join.
- A condition in `WHERE` filters **after** the join. A test on a right-table column removes the NULL rows, which often turns a left join into an inner join.

## Worked example

```data
Item(id, name, cat, price)     Cat(cid, cname)
1  Pen    1     10             1  Study
2  Book   1     50             2  Home
3  Lamp   2     90             3  Garden
4  Rug    2     90
5  Vase   NULL  40
```

There are 4 matching pairs. Vase is unmatched on the left and Garden is unmatched on the right.

1. **Item LEFT JOIN Cat:** 4 + 1 = **5 rows**.
2. **Item FULL OUTER JOIN Cat:** 4 + 1 + 1 = **6 rows**.
3. **Condition in ON:**

```sql
SELECT COUNT(*) FROM Item i
LEFT JOIN Cat c ON i.cat = c.cid AND c.cname = 'Home';
```

Only Lamp and Rug match. Pen, Book and Vase are still kept, with NULLs. **Answer: 5.**

4. **The same condition in WHERE:**

```sql
SELECT COUNT(*) FROM Item i
LEFT JOIN Cat c ON i.cat = c.cid
WHERE c.cname = 'Home';
```

The three rows without 'Home' are removed after the join. **Answer: 2.**

## Common exam traps

- **ON and WHERE are not the same in an outer join.** In an inner join, they give the same result.
- **`COUNT(*)` counts NULL-filled rows.** To count real matches, count a column from the other table, such as `COUNT(i.id)`. An empty category then shows 0.
- **NULL does not match NULL.** In a full join, each such row appears separately as unmatched.
- **A left join can have more rows than the left table,** if one row has several matches.
- **MySQL has no FULL OUTER JOIN.** There, combine a left join and a right join with UNION.

## Quick revision points

- Left join keeps all left rows.
- Full join keeps all rows of both tables.
- Missing values are filled with NULL.
- A RIGHT JOIN B = B LEFT JOIN A.
- LEFT JOIN + `IS NULL` finds rows without a match.
- Condition in ON: keeps the left rows.
- Condition on the right table in WHERE: removes them.
- Use COUNT(column) to get 0 for empty groups.
