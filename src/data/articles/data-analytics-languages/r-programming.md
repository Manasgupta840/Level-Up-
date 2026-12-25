## Explanation

R is a language for statistics. Values are usually assigned with `<-`, and positions start at **1**.

### Data structures

| Structure | Dimensions | Types inside |
| Vector `c(1, 2)` | 1 | One type |
| Matrix `matrix(1:6, nrow = 2)` | 2 | One type |
| Data frame `data.frame(...)` | 2 | One type in each column |
| List `list(1, "a")` | 1 | Any mix |
| Factor `factor(...)` | 1 | Categories with fixed levels |

A vector converts mixed values to the most flexible type: logical, then integer, then number, then text. So `c(1, "a", TRUE)` is all text.

### Vectors

- Operations work on each element: `c(1, 2) * 10` gives 10 20.
- A shorter vector is **recycled**, meaning repeated, to match the longer one.
- `x[2]` is the second element, and `x[-1]` is everything **except** the first.
- `x[x > 5]` keeps the elements that satisfy the condition.
- `%%` is the remainder and `%/%` is whole-number division.

### Missing values

`NA` means missing, and it spreads: `sum(c(1, NA))` is NA. Use `na.rm = TRUE` to ignore it, and `is.na(x)` to test for it.

### Matrices and data frames

- A matrix is filled **column by column**, unless `byrow = TRUE`.
- `m[1, 2]` is row 1, column 2. `m[1, ]` is the whole first row.
- `df$v` is the column v.

### Lists

`l["a"]` gives a smaller **list**. `l[["a"]]` or `l$a` gives the item itself.

### Applying functions

- `apply(m, 1, f)` works on rows, and `apply(m, 2, f)` on columns.
- `lapply` returns a list. `sapply` simplifies the result to a vector when it can.

`str(x)` shows the structure of an object, and `summary(x)` gives basic statistics.

## Worked example

```r
m <- matrix(1:6, nrow = 2)
x <- c(3, NA, 9, 12)
cat(m[2, 3], apply(m, 1, sum))
cat(mean(x, na.rm = TRUE), length(x[-2]))
cat(x[!is.na(x) & x > 5])
```

1. The matrix is filled by column: 1 and 2, then 3 and 4, then 5 and 6. Row 2, column 3 is 6.
2. Row 1 is 1, 3, 5 with sum 9. Row 2 is 2, 4, 6 with sum 12.
3. Without the NA, the mean is (3 + 9 + 12) ÷ 3 = 8.
4. `x[-2]` drops the second element and leaves 3.
5. The last line keeps 9 and 12.

**Answer:** the three lines print 6 9 12, then 8 3, then 9 12.

## Common exam traps

- **`x[-1]` does not mean the last element,** as it does in Python. It drops the first.
- **R counts from 1.**
- **`as.numeric()` on a factor gives level codes,** not the values you see. Convert to text first: `as.numeric(as.character(f))`.
- **`x == NA` is always NA.** Use `is.na(x)`.
- **`[ ]` on a list keeps it a list.** `[[ ]]` takes the item out.
- **In `apply`, 1 means rows and 2 means columns.**

## Quick revision points

- Assign with `<-`, build vectors with `c()`.
- Vectors and matrices hold one type, lists hold any.
- Data frame: columns can differ in type.
- NA is missing, and `na.rm = TRUE` skips it.
- Negative index removes elements.
- Matrices fill by column.
- Factor = categorical data.
- str() shows the structure.
