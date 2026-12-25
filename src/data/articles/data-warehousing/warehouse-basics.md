## Explanation

A data warehouse is a central store of data from many sources, built for **analysis and decisions**, not for daily transactions.

### Inmon's four characteristics

Bill Inmon is called the father of data warehousing. In his definition, a warehouse is:

- **Subject-oriented:** arranged by subjects such as sales or customers.
- **Integrated:** data from all sources follows one format and one set of codes.
- **Time-variant:** it keeps history, and data is tied to dates.
- **Non-volatile:** data is loaded and read, but not normally changed.

### OLTP and OLAP

| | OLTP | OLAP |
| Purpose | Daily transactions | Analysis |
| Data | Current, detailed | Historical, often summarised |
| Queries | Short, many reads and writes | Long, mostly reads |
| Design | Highly normalised | Often denormalised |
| Users | Clerks, customers | Analysts, managers |

### Three-tier architecture

1. **Bottom:** the warehouse database, filled from the sources.
2. **Middle:** the OLAP server.
3. **Top:** tools for reports, queries and data mining.

Before loading, data waits in a **staging area**, where it is held and cleaned.

### Granularity

Granularity, or grain, is the **level of detail**. One row for each sale is a fine grain. One row for each month is a coarse grain. A fine grain answers more questions but needs more space.

### Related stores

| Store | What it holds |
| Operational data store (ODS) | Current, integrated data, updated often |
| Data mart | Data for one department |
| Data lake | Raw data of any kind. The schema is applied when reading |

A warehouse uses **schema on write**: the structure is fixed before data is loaded.

## Worked example

**Part 1.** A warehouse stores sales by product, shop and day. There are 80 products and 25 shops. How many fact rows are possible in a 30-day month, and how many with a monthly grain?

1. Daily: 80 × 25 × 30 = **60,000 rows**.
2. Monthly: 80 × 25 × 1 = **2,000 rows**.

The table is 30 times smaller, but questions about single days or weekends can no longer be answered. Detail that was not stored cannot be recovered.

**Part 2.** Which characteristic does each example show?

| Example | Characteristic |
| Amounts in dollars and rupees are all converted to rupees | Integrated |
| Sales from the last ten years are kept with their dates | Time-variant |
| Old sales rows are not edited after loading | Non-volatile |
| Data is arranged around customers, not around the billing program | Subject-oriented |

## Common exam traps

- **"Volatile" is not a characteristic.** The word is **non-volatile**.
- **An ODS is not a warehouse.** It holds current data and changes often.
- **A finer grain means more rows,** not fewer.
- **A data lake is schema on read. A warehouse is schema on write.**
- **The middle tier is the OLAP server,** not the reporting tool.

## Quick revision points

- Warehouse: for analysis and decisions.
- Inmon: subject-oriented, integrated, time-variant, non-volatile.
- OLTP: transactions, normalised. OLAP: analysis, often denormalised.
- Grain = level of detail.
- Staging area: hold and clean before loading.
- Tiers: warehouse database, OLAP server, front-end tools.
- Data lake: raw data, schema on read.
