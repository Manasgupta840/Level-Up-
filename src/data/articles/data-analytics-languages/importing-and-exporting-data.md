## Explanation

### pandas functions

| Format | Read | Write |
| CSV | `pd.read_csv()` | `df.to_csv()` |
| Excel | `pd.read_excel()` | `df.to_excel()` |
| JSON | `pd.read_json()` | `df.to_json()` |
| SQL | `pd.read_sql()` | `df.to_sql()` |

Useful options of `read_csv`:

| Option | Use |
| `sep="\t"` | A separator other than a comma, here a tab |
| `header=None` | The file has no heading row |
| `names=[...]` | Give your own column names |
| `usecols=[...]` | Read only some columns |
| `index_col=0` | Use a column as row labels |
| `na_values=["-"]` | Treat this text as missing |
| `nrows=100` | Read only the first rows |
| `chunksize=100000` | Read a large file in parts |

Empty cells become `NaN`. In a column of whole numbers, that normally changes the type to `float64`.

`to_csv` also writes the row labels, unless you pass `index=False`.

### JSON

| Function | Direction |
| `json.dumps(obj)` | Object to text |
| `json.loads(text)` | Text to object |
| `json.dump(obj, f)`, `json.load(f)` | The same, with a file |

Going to JSON, `None` becomes `null`, `True` becomes `true`, tuples become lists, and dictionary keys become strings.

### pickle

`pickle` saves almost any Python object in a binary form that only Python reads. Never load a pickle from someone you do not trust, because loading can run harmful code.

### R

`read.csv()` reads a CSV file into a data frame, and `write.csv(df, "f.csv", row.names = FALSE)` saves one.

## Worked example

```python
import io, json
import pandas as pd
text = "name;qty\npen;5\nbook;\nlamp;-\n"
df = pd.read_csv(io.StringIO(text), sep=";", na_values=["-"])
print(df.shape, int(df["qty"].isna().sum()), df["qty"].dtype)
out = df.to_csv(index=False).splitlines()
print(len(out), out[1])
print(json.loads(json.dumps({1: (2, None)})))
```

1. The separator is a semicolon. The first line gives the headings, so there are 3 rows and 2 columns.
2. The empty cell and the hyphen both become NaN: 2 missing values.
3. NaN is a decimal value, so the column's type is float64.
4. The export has 4 lines, including the heading. 5 is written as 5.0.
5. After going to JSON and back, the key 1 is the text '1' and the tuple is a list.

**Output:** `(3, 2) 2 float64 4 pen,5.0 {'1': [2, None]}`

## Common exam traps

- **`dumps` and `loads` work with strings.** The versions without s work with files.
- **Forgetting `index=False`** adds an extra unnamed column to the file.
- **With the wrong separator, everything lands in one column.**
- **The heading row is not counted in `shape`.**
- **Loading a whole 20 GB file needs too much memory.** Read it in chunks.

## Quick revision points

- read_csv imports, to_csv exports.
- `sep="\t"` reads tab-separated files.
- `index=False` leaves out row labels.
- Empty cells become NaN.
- dumps: object to text. loads: text to object.
- JSON turns tuples into lists and keys into strings.
- pickle is unsafe with untrusted data.
- R: read.csv() and write.csv().
