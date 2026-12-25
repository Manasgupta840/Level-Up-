## Explanation

The same data can be stored in two shapes.

```data
Wide                    Long
id  math  art           id  subject  marks
1   70    80            1   math     70
2   60    90            2   math     60
                        1   art      80
                        2   art      90
```

- **Wide:** one column for each measured thing. Easy for people to read.
- **Long (tidy):** one row for each measurement. Easier to group and plot.

### pandas methods

| Method | What it does |
| `melt()` | Wide to long |
| `pivot()` | Long to wide. Fails if an index and column pair is repeated |
| `pivot_table()` | Long to wide. Combines repeated pairs, using the mean by default |
| `stack()` | Moves column labels into the row index |
| `unstack()` | Moves a row index level into columns |
| `df.T` | Swaps rows and columns |

`melt(id_vars="id")` keeps the id column and turns every other column into rows. If there are r rows and m melted columns, the result has **r × m rows**. By default, the new columns are named `variable` and `value`.

In `pivot_table(index=, columns=, values=, aggfunc=)`, pairs that do not occur become NaN. `fill_value=0` replaces them.

### Joining tables

`pd.concat([a, b])` adds rows. `pd.concat([a, b], axis=1)` adds columns.

### R

The tidyr package has `pivot_longer()` and `pivot_wider()`. The older reshape2 package has `melt()` and `dcast()`.

## Worked example

```python
import pandas as pd
df = pd.DataFrame({"id": [1, 2, 3], "math": [70, 60, 50],
                   "art": [80, 90, 40]})
long = df.melt(id_vars="id", var_name="subject", value_name="marks")
print(long.shape, long["subject"].tolist()[:4])
sales = pd.DataFrame({"shop": ["A", "A", "B"], "month": [1, 1, 2],
                      "amt": [10, 30, 50]})
t = sales.pivot_table(index="shop", columns="month", values="amt",
                      aggfunc="sum", fill_value=0)
print(t.values.tolist())
```

1. Three rows and two melted columns give 3 × 2 = 6 rows. The columns are id, subject and marks.
2. `melt` finishes one column before the next, so three rows of math come first.
3. Shop A has two rows for month 1. `pivot_table` adds them: 40.
4. Shop A has nothing in month 2, and shop B has nothing in month 1. Both become 0.

**Output:** `(6, 3) ['math', 'math', 'math', 'art'] [[40, 0], [0, 50]]`

`pivot()` would raise a ValueError here, because the pair (A, 1) appears twice.

## Common exam traps

- **pivot_table uses the mean, not the sum,** unless you say otherwise.
- **pivot fails on repeated pairs.** pivot_table does not.
- **Columns in id_vars are not melted.** Do not count them when working out the number of rows.
- **stack makes the table longer, unstack makes it wider.**
- **`concat` with `axis=1` matches row labels,** so different labels give NaN.

## Quick revision points

- melt: wide to long.
- pivot and pivot_table: long to wide.
- Rows after melt = rows × melted columns.
- pivot_table combines repeats, with the mean by default.
- stack: columns to rows. unstack: rows to columns.
- concat axis 0 adds rows, axis 1 adds columns.
- R tidyr: pivot_longer and pivot_wider.
