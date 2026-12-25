## Explanation

SQL commands are grouped by what they act on.

| Group | Commands | Acts on |
| DDL (definition) | CREATE, ALTER, DROP, TRUNCATE | The structure of tables |
| DML (manipulation) | INSERT, UPDATE, DELETE | The rows inside tables |
| DCL (control) | GRANT, REVOKE | Permissions |
| TCL (transactions) | COMMIT, ROLLBACK, SAVEPOINT | Transactions |

### Changing rows

```sql
INSERT INTO Cat (cid, cname) VALUES (4, 'Toys');
INSERT INTO OldItem SELECT * FROM Item WHERE price < 20;
UPDATE Item SET price = price + 10 WHERE cat = 1;
DELETE FROM Item WHERE price < 20;
```

Name the columns in an `INSERT`. It then keeps working if someone adds a nullable column later.

In an `UPDATE`, every expression on the right uses the **old** values of the row. So `SET a = b, b = a` swaps the two columns in standard SQL. MySQL is an exception, because it applies the changes from left to right.

Without a `WHERE` clause, `UPDATE` and `DELETE` affect every row.

### Changing the table

```sql
ALTER TABLE Item ADD COLUMN stock INT DEFAULT 5;
ALTER TABLE Item ALTER COLUMN name SET DATA TYPE VARCHAR(80);
ALTER TABLE Item DROP COLUMN stock;
```

The words vary by product. Oracle and MySQL use `MODIFY` to change a column's type.

### DELETE, TRUNCATE and DROP

| | DELETE | TRUNCATE | DROP |
| Group | DML | DDL | DDL |
| Removes | Chosen rows, or all | All rows | Rows and the table itself |
| WHERE allowed | Yes | No | No |
| Speed on a big table | Slower, row by row | Fast | Fast |
| Table remains | Yes | Yes | No |

In Oracle and MySQL, DDL commits automatically, so `TRUNCATE` cannot be rolled back there. SQL Server and PostgreSQL can roll it back inside a transaction. A table that is referenced by a foreign key usually cannot be truncated without a special option such as `CASCADE`.

## Worked example

```data
Item(id, name, cat, price)
1  Pen    1     10
2  Book   1     50
3  Lamp   2     90
4  Rug    2     90
5  Vase   NULL  40
```

What does the last query return?

```sql
UPDATE Item SET price = price + 10 WHERE cat = 1;
DELETE FROM Item WHERE price < (SELECT AVG(price) FROM Item);
SELECT COUNT(*), SUM(price) FROM Item;
```

1. The `UPDATE` changes Pen to 20 and Book to 60.
2. The prices are now 20, 60, 90, 90 and 40. Their average is 300 ÷ 5 = 60.
3. The `DELETE` removes prices below 60, which are Pen (20) and Vase (40). Book stays, because 60 is not less than 60.
4. Three rows remain, with prices 60, 90 and 90.

**Answer: 3 and 240.** The average is worked out once, before any row is deleted.

## Common exam traps

- **`= NULL` never matches.** `UPDATE Item SET cat = 3 WHERE cat = NULL` changes nothing. Use `IS NULL`.
- **DELETE keeps the table,** even when it removes every row. DROP does not.
- **TRUNCATE is DDL,** although it removes data.
- **A DEFAULT applies only when the column is left out.** Writing NULL yourself stores NULL.
- **CASE in an UPDATE picks one branch per row.** A row changed by the first branch is not tested again.

## Quick revision points

- DDL: CREATE, ALTER, DROP, TRUNCATE.
- DML: INSERT, UPDATE, DELETE.
- DELETE can use WHERE. TRUNCATE cannot.
- ALTER changes structure. UPDATE changes values.
- UPDATE reads old values on the right side.
- Copy rows with INSERT INTO ... SELECT.
- No WHERE means all rows.
