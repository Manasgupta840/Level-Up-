## Explanation

A view is a **virtual table**: a stored query with a name. An ordinary view stores no data of its own. Each time you use it, the query runs on the base tables, so it always shows current data.

```sql
CREATE VIEW Costly AS
SELECT name, price FROM Item WHERE price >= 50;

SELECT * FROM Costly;
DROP VIEW Costly;
```

### Why views are used

- **Security:** show only some rows and columns, and give access to the view instead of the table.
- **Simplicity:** hide a long query behind a short name.
- **Independence:** keep programs working when the tables behind the view change.

A view can be built on another view.

### Updating through a view

A change through a view must lead to one clear change in a base table. A view is generally updatable when it:

- uses a single base table
- includes the key and all required columns
- has no aggregate, `GROUP BY`, `HAVING`, `DISTINCT` or set operator

`WITH CHECK OPTION` rejects an insert or update that would create a row the view itself could not show.

### Materialised views

| | Ordinary view | Materialised view |
| Stores the result | No | Yes |
| Data | Always current | As of the last refresh |
| Reading | Runs the query each time | Fast |
| Good for | Security and simplicity | Heavy reports and warehouses |

## Worked example

```data
Item(id, name, cat, price)
1  Pen    1     10
2  Book   1     50
3  Lamp   2     90
4  Rug    2     90
5  Vase   NULL  40
```

```sql
CREATE VIEW Costly AS SELECT id, name, price FROM Item WHERE price >= 50;
UPDATE Item SET price = 60 WHERE name = 'Vase';
SELECT COUNT(*) FROM Costly;
```

1. When the view is created, it would show Book, Lamp and Rug.
2. The update changes the base table. Vase now costs 60.
3. The view runs its query again when it is used, so it now includes Vase.

**Answer: 4.** With a materialised view that was not refreshed, the answer would be 3.

**What if the view had `WITH CHECK OPTION`?** Then this would be rejected, because the row would leave the view:

```sql
UPDATE Costly SET price = 20 WHERE name = 'Book';
```

Without the option, the update would work and Book would simply disappear from the view.

## Common exam traps

- **An ordinary view does not copy data.** It needs almost no storage.
- **Changing the base table changes what the view shows.**
- **Dropping the base table breaks the view.** The view does not keep the old rows.
- **You cannot update an average.** `UPDATE` on a column made by an aggregate fails.
- **CHECK OPTION applies to changes made through the view,** not to changes made directly to the table.

## Quick revision points

- View = stored query, a virtual table.
- Ordinary view: always current, no stored rows.
- Materialised view: stored rows, needs a refresh.
- Used for security, simplicity and independence.
- Updatable: one table, its key, no aggregates or grouping.
- WITH CHECK OPTION stops rows that the view cannot show.
