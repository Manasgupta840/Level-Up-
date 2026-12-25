## Explanation

A join combines rows from two tables.

### Cross join

Pairs every row of one table with every row of the other. With m and n rows, the result has m × n rows.

```sql
SELECT * FROM Item CROSS JOIN Cat;
```

Writing `FROM Item, Cat` without a condition does the same.

### Inner join

Keeps only the pairs that satisfy the condition.

```sql
SELECT i.name, c.cname
FROM Item i JOIN Cat c ON i.cat = c.cid;
```

Think of it as a cross join followed by a filter. `JOIN` alone means `INNER JOIN`.

- **Equijoin:** the condition uses `=`.
- **Non-equi join:** it uses something else, such as `<` or `BETWEEN`.
- **NATURAL JOIN:** matches **all** columns with the same name and shows each once.
- **`USING (col)`:** matches only the columns you list.

### Self join

A table joined with itself. Two aliases are needed, so that each copy has its own name. It suits data where rows refer to other rows, such as employees and their managers.

```sql
SELECT e.name, m.name AS manager
FROM Staff e JOIN Staff m ON e.mgr = m.id;
```

### Counting rows with repeated values

Each matching pair makes one row. For each value, multiply how often it appears on the left by how often it appears on the right, then add up.

If the left column has 5, 5, 7 and the right has 5, 7, 7, the join has 2 × 1 + 1 × 2 = 4 rows.

## Worked example

```data
Item(id, name, cat, price)     Cat(cid, cname)
1  Pen    1     10             1  Study
2  Book   1     50             2  Home
3  Lamp   2     90             3  Garden
4  Rug    2     90
5  Vase   NULL  40
```

**1. How many rows does the cross join give?** 5 × 3 = **15**.

**2. How many rows does the inner join on `cat = cid` give?** Pen, Book, Lamp and Rug each match one category. Vase has NULL, which matches nothing. Garden has no items. **Answer: 4.**

**3. What does this return?**

```sql
SELECT a.name, b.name
FROM Item a JOIN Item b
  ON a.price = b.price AND a.id < b.id;
```

It looks for pairs of different items with the same price. Only Lamp and Rug share a price. `a.id < b.id` keeps the pair once and stops an item from matching itself. **Answer: one row, Lamp and Rug.**

## Common exam traps

- **NULL never matches in a join,** not even another NULL.
- **Repeated values multiply.** A join can have more rows than either table.
- **`a.id <> b.id` gives each pair twice.** Use `<` to get it once.
- **NATURAL JOIN is risky.** If both tables have a column called `name`, it is matched too.
- **In an employee and manager join,** the top manager has no manager, so an inner join leaves that person out.
- **Check which alias is which.** Selecting `m.name` gives the manager and `e.name` gives the employee.

## Quick revision points

- Cross join: m × n rows.
- Inner join: only matching rows.
- Self join: one table, two aliases.
- Equijoin uses `=`.
- NATURAL JOIN uses all columns with the same name.
- NULL matches nothing.
- Rows = sum of (left count × right count) for each value.
