## Explanation

OLAP (Online Analytical Processing) lets people look at data from many angles. A **data cube** stores measures by dimensions: the edges are **dimensions**, and the cells hold **measures**.

### Operations

| Operation | What it does | Example |
| Roll-up | Less detail, or drops a dimension | City to state |
| Drill-down | More detail | Year to month |
| Slice | One value of one dimension | Year = 2026 |
| Dice | Conditions on two or more dimensions | City in (Pune, Delhi) and quarter in (Q1, Q2) |
| Pivot | Rotates the axes | Swaps rows and columns |

A **concept hierarchy** gives the levels, such as day → month → quarter → year.

### Kinds of OLAP server

| Type | Storage | Strength |
| MOLAP | Multidimensional arrays | Fast queries |
| ROLAP | Relational tables and SQL | Handles very large data |
| HOLAP | Details in ROLAP, summaries in MOLAP | A balance of both |

### Counting cuboids

A **cuboid** is the data grouped by one choice of dimensions.

- Without hierarchies, n dimensions give 2^{n} cuboids.
- With hierarchies of L levels each, multiply (L + 1) over all dimensions. The 1 is for "all".
- The **base cuboid** has the most detail. The **apex cuboid** is the single grand total.

### Kinds of measure

| Kind | Meaning | Examples |
| Distributive | Total can be found from the totals of parts | SUM, COUNT, MIN, MAX |
| Algebraic | From a few distributive values | AVG = SUM ÷ COUNT |
| Holistic | Needs all the data | MEDIAN |

### SQL

`GROUP BY CUBE(a, b)` gives subtotals for all combinations. `GROUP BY ROLLUP(a, b)` gives them only along the hierarchy: (a, b), (a) and the grand total.

**Sparsity** is the share of cells that are empty.

## Worked example

| City | Q1 | Q2 | Q3 | Q4 |
| Agra | 12 | 18 | 10 | 20 |
| Kochi | 25 | 15 | 30 | 10 |
| Patna | 8 | 12 | 16 | 14 |

1. **Slice** on Q2: 18, 15 and 12.
2. **Roll-up** over quarters for Kochi: 25 + 15 + 30 + 10 = **80**.
3. **Roll-up** over cities for Q3: 10 + 30 + 16 = **56**.
4. **Dice** with city in (Agra, Patna) and quarter in (Q1, Q4): 12 + 20 + 8 + 14 = **54**.
5. **Grand total**, the apex cuboid: 60 + 80 + 50 = **190**.

**Cuboids.** A cube has 5 dimensions without hierarchies: 2^{5} = **32**. Another has 3 dimensions with 3, 2 and 2 levels: 4 × 3 × 3 = **36**.

**Grouping sets.** For three columns, CUBE gives 2^{3} = **8** and ROLLUP gives 3 + 1 = **4**.

**Sparsity.** A cube of size 50 × 20 × 10 has 10,000 cells. If 800 are filled, 9,200 are empty: **92%**.

## Common exam traps

- **Slice uses one dimension, dice uses two or more.**
- **Roll-up goes to less detail, drill-down to more.**
- **Do not forget the 1 for "all"** when hierarchies are given.
- **The base cuboid is the most detailed,** and the apex the most summarised.
- **An average of averages can be wrong.** Keep SUM and COUNT.
- **MOLAP wastes space on sparse data,** unless it is compressed.

## Quick revision points

- Edges: dimensions. Cells: measures.
- Roll-up, drill-down, slice, dice, pivot.
- MOLAP: arrays. ROLAP: tables. HOLAP: both.
- Cuboids: 2^{n}, or the product of (levels + 1).
- Apex: grand total. Base: full detail.
- Median is holistic.
- CUBE: all combinations. ROLLUP: hierarchy only.
