## Explanation

Loading writes the prepared data into the warehouse tables. It is the last step of ETL.

### Types

| Type | What it does | When |
| Initial (full) load | Loads all historical data | Once, at the start |
| Incremental load | Adds only new and changed data | Regularly, such as every night |
| Full refresh | Empties a table and loads it again | Small tables, or after a serious error |

Changes can arrive in **batches** or in a continuous **stream**. Streaming gives fresher data, but is more complex.

### Order of loading

Load **dimensions before facts**. A fact row holds the surrogate keys of its dimension rows, so these must already exist.

### Late data

- **Fact arrives before its dimension row** (an early-arriving fact): insert a **placeholder** dimension row, such as "Unknown customer", load the fact, and update the placeholder later.
- **Fact arrives late:** find the version of the dimension row that was valid on the date of the event.

### Making loads fast and safe

- Use the database's **bulk load** tool, not single inserts.
- For a very large load, drop indexes first and rebuild them afterwards.
- **Partition** large tables by date, so that a month can be added or removed quickly.
- Use an **upsert** (`MERGE`): update the row if it exists, otherwise insert it.
- Make the load **idempotent**: running it twice gives the same result as running it once.
- Afterwards, **reconcile**: compare row counts and totals with the source.

## Worked example

The customer dimension has two rows:

```data
key  customer_id  name
1    C10          Asha
2    C11          Ravi
```

Tonight's sales file has three rows:

```data
sale_id  customer_id  amount
S1       C10          500
S2       C12          800
S3       C11          300
```

1. Look up each customer. C10 has key 1 and C11 has key 2. **C12 is not there.**
2. Insert a placeholder: key 3, C12, name "Unknown".
3. Load the facts with keys (S1, 1, 500), (S2, 3, 800) and (S3, 2, 300).
4. Reconcile: 3 rows and a total of 1600 in both the file and the warehouse.
5. Tomorrow the customer system sends C12 = Meena. Update row 3. **The fact row does not change,** because it points to key 3.

**What if the job is run again by mistake?** A plain insert would load S1 to S3 twice, and the total would be 3200. A `MERGE` on sale_id finds that the rows exist and adds nothing. The total stays 1600.

## Common exam traps

- **Rejecting the fact row loses sales.** The usual answer is a placeholder row.
- **Load dimensions first, then facts.**
- **Initial load happens once.** A full refresh can be repeated.
- **Indexes speed up queries but slow down loading.**
- **A load without errors is not proof that all data arrived.** Check counts and totals.

## Quick revision points

- Loading: writing into the warehouse tables.
- Initial load: all history, once.
- Incremental load: only changes.
- Dimensions before facts.
- Missing dimension row: use a placeholder and update it later.
- Upsert: update or insert.
- Idempotent: safe to run again.
- Reconcile counts and totals.
