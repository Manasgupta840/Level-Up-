## Explanation

A pandas **DataFrame** is a table with labelled rows and columns. One column is a **Series**. The row labels are called the **index**.

### First look

| Code | Gives |
| `df.shape` | (rows, columns), without brackets after it |
| `df.head()` | First 5 rows |
| `df.info()` | Column types and non-missing counts |
| `df.describe()` | Count, mean, std, min, quartiles, max |

### Selecting

- `df["a"]` is a Series. `df[["a", "b"]]` is a DataFrame.
- `df.loc[rows, cols]` uses **labels**, and the end label is **included**.
- `df.iloc[rows, cols]` uses **positions**, and the end is **not** included.
- `df[(df.a > 1) & (df.b < 5)]` filters rows. Use `&` for and, `~` for not, and a vertical bar for or. Each condition needs its own brackets.

### Missing values

`isna()` finds them, `dropna()` removes rows with them, and `fillna(x)` replaces them. `sum`, `mean` and similar functions skip them.

### Grouping

| Code | Result |
| `df.groupby("g")["v"].sum()` | One value for each group |
| `df.groupby("g")["v"].transform("mean")` | One value for each original row |

### Combining

- `a.merge(b, on="k", how="left")` joins like SQL. `how` can be inner (default), left, right or outer.
- `pd.concat([a, b])` places tables one below the other. `axis=1` places them side by side.

### Axis

`axis=0` works down the rows and gives one result per column. `axis=1` works across and gives one per row.

## Worked example

```python
import pandas as pd
df = pd.DataFrame({"city": ["P", "Q", "P", "Q"],
                   "amt": [10, 40, None, 60]}, index=[1, 2, 3, 4])
print(df["amt"].mean() == 110 / 3, int(df["amt"].isna().sum()))
print(df.groupby("city")["amt"].mean().tolist())
print(len(df.loc[1:3]), len(df.iloc[1:3]))
rate = pd.DataFrame({"city": ["P", "R"], "r": [2, 3]})
print(len(df.merge(rate, on="city")), len(df.merge(rate, on="city", how="left")))
```

1. The mean skips the missing value: 110 ÷ 3. One value is missing.
2. City P has only 10 to average. City Q has 40 and 60, giving 50.
3. `loc[1:3]` takes labels 1, 2 and 3. `iloc[1:3]` takes positions 1 and 2.
4. The inner merge keeps the two P rows. The left merge keeps all four rows, with NaN for Q.

**Output:** `True 1 [10.0, 50.0] 3 2 2 4`

## Common exam traps

- **`and` does not work between conditions.** Use `&`, with brackets.
- **`loc` includes the end, `iloc` does not.**
- **Adding two Series matches labels, not positions.** Labels found in only one give NaN.
- **Repeated keys multiply rows in a merge,** as in SQL.
- **Most methods return a new table.** `df.dropna()` alone does not change df.
- **`axis=0` gives one result per column,** which often feels the wrong way round.

## Quick revision points

- DataFrame: a two-dimensional labelled table.
- shape gives (rows, columns).
- loc: labels. iloc: positions.
- groupby splits, applies and combines.
- transform keeps the original number of rows.
- merge joins on keys, concat stacks.
- Statistics skip NaN.
- describe() summarises numeric columns.
