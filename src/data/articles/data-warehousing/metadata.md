## Explanation

Metadata is **data about data**. The number 45,000 means little by itself. Metadata says that it is a monthly salary in rupees, loaded on 1 June from the payroll system.

### Types

| Type | Describes | Example | Mainly used by |
| Technical | Structure and processes | Tables, column types, load schedule, mappings | Developers, administrators |
| Business | Meaning | "Active client = traded in the last 12 months" | Analysts, managers |
| Operational | What happened when running | Load time, rows loaded, errors | Support staff |

Some books count operational metadata as a part of technical metadata.

### Why a warehouse needs it

- It is a **map**: users can find the data they need.
- It gives one agreed meaning for each term.
- It stores the **mappings** from source fields to warehouse fields, which ETL needs.
- It shows **data lineage**: where a figure came from and how it was changed on the way.
- It supports **impact analysis**: if a source column changes, which reports are affected?

Lineage looks back to the source. Impact analysis looks forward to the results.

### Where it is kept

A **metadata repository** stores it centrally. A **data dictionary** is the part that lists tables, columns, types and rules. A **data catalogue** helps people search for and understand data sets.

## Worked example

A report shows "Net sales, May: ₹12,40,000". A manager thinks it is too low. Use the metadata to check.

```data
Business     Net sales = gross sales - returns - discounts
Technical    fact_sales.net_amt, DECIMAL(12,2)
Mapping      net_amt = pos.amount - pos.refund - pos.discount
Operational  Last load 1 June 02:10, rows read 48,200, rows rejected 3,100
```

1. **Business metadata** gives the meaning. Returns and discounts are taken off, so the figure should be lower than gross sales.
2. **The mapping (technical)** shows the lineage. The value comes from three columns of the shop system.
3. **Operational metadata** shows the likely problem: 3,100 of 48,200 rows were rejected, which is about **6.4%**.

**Conclusion:** the definition and the formula are fine, but some sales are missing. The rejected rows must be corrected and loaded again. Without metadata, the manager could only guess.

## Common exam traps

- **Metadata is not a copy or summary of the data.** It describes it.
- **A definition of a term is business metadata.** A column type is technical metadata.
- **Lineage is not a backup or an audit trail of users.** It is the path of the data.
- **Metadata must be kept up to date.** Wrong metadata is worse than none.
- **A data dictionary is only one part** of a metadata repository.

## Quick revision points

- Metadata = data about data.
- Technical: tables, types, schedules, mappings.
- Business: meanings and definitions.
- Operational: load times, row counts, errors.
- Lineage: where a figure came from.
- Impact analysis: what a change will affect.
- Kept in a metadata repository.
