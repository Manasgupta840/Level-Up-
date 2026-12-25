## Explanation

Warehouses use **dimensional models**, which have two kinds of table.

| | Fact table | Dimension table |
| Holds | Measures and foreign keys | Descriptions |
| Example | Quantity, amount | Product name, brand, category |
| Shape | Many rows, few columns | Fewer rows, many columns |

The primary key of a fact table is usually a combination of its foreign keys.

### Schemas

- **Star:** one fact table in the centre, with dimension tables around it. Few joins, simple and fast.
- **Snowflake:** dimensions are normalised into further tables. Less repetition, more joins.
- **Fact constellation (galaxy):** several fact tables share dimensions.

### Kimball's four design steps

1. Choose the business process.
2. **Declare the grain.**
3. Choose the dimensions.
4. Choose the facts.

### Kinds of measure

| Kind | Can be added over | Example |
| Additive | All dimensions | Sales amount |
| Semi-additive | Some, but not time | Account balance, stock level |
| Non-additive | None | Ratio, percentage, price per unit |

### Special dimensions

| Name | Meaning |
| Conformed | Shared with the same meaning by several facts or marts |
| Degenerate | A key in the fact table without its own table, such as an invoice number |
| Role-playing | One table used in several roles, such as order date and ship date |
| Junk | Small flags collected in one table |

A **factless fact table** has no measures. It only records that something happened, such as attendance.

### Slowly changing dimensions (SCD)

| Type | On a change | History |
| 1 | Overwrite the old value | None |
| 2 | Add a new row with a new surrogate key | Full |
| 3 | Keep the previous value in another column | Only the last value |

## Worked example

**Part 1.** Client C7 (Meena) lives in Pune and moves to Delhi on 1 July 2026. Show each SCD type.

```data
Type 1   key 11   C7   Delhi

Type 2   key 11   C7   Pune    from 2024-01-01   to 2026-06-30
         key 58   C7   Delhi   from 2026-07-01   current

Type 3   key 11   C7   city Delhi   previous_city Pune
```

She traded ₹5,000 in May and ₹8,000 in August. Sales by city are then:

| Type | Pune | Delhi |
| 1 | 0 | 13,000 |
| 2 | 5,000 | 8,000 |

Only Type 2 gives the correct history, since the May trade points to key 11 and the August trade to key 58.

**Part 2.** How many rows can a fact table have at the grain product, shop and day, with 200 products, 10 shops and 365 days? 200 × 10 × 365 = **7,30,000**.

**Part 3.** An account has balances of 100, 100 and 130 on three days. The sum of 330 means nothing. Use the **average, 110**, or the closing balance, 130. Adding balances of **different accounts on the same day** is fine.

## Common exam traps

- **Star is denormalised, snowflake is normalised.** Star needs fewer joins.
- **Type 2 needs a surrogate key,** because the customer number appears in several rows.
- **Balance is semi-additive.** Do not add it over time.
- **Grain comes before dimensions and facts.**
- **Degenerate and junk dimensions differ.** Degenerate has no table. Junk is a table of flags.
- **Averages of averages are usually wrong.** Store the sum and the count.

## Quick revision points

- Fact: measures and keys. Dimension: descriptions.
- Star, snowflake, galaxy.
- Date is found in almost every warehouse.
- Process, grain, dimensions, facts.
- SCD 1 overwrites, 2 adds a row, 3 adds a column.
- Conformed dimension: shared.
- Factless fact table: events without measures.
- Additive, semi-additive, non-additive.
