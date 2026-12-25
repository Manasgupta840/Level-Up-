## Explanation

Data cleaning (also cleansing) finds and corrects errors before the data is used. Poor data leads to poor decisions.

### Common problems

| Problem | Example | Possible fix |
| Missing value | City is empty | Fill in, look up, or leave as unknown |
| Duplicate | Same client twice | Match and merge |
| Inconsistent | "Bombay" and "Mumbai" | Use one standard value |
| Invalid | Age is −5 | Reject or correct |
| Outlier | Salary 100 times too high | Check it, then decide |
| Wrong format | Phone number with letters | Reject or correct |

### Data profiling first

**Profiling** examines the source data before ETL: its structure, value ranges, patterns, missing values and unique values. It shows which cleaning rules are needed.

### Missing values

- Delete the row, if few are affected.
- **Impute:** fill in the mean, the median, the most common value, or a predicted value.
- Mark it as "Unknown".

The median is safer than the mean when there are outliers.

### Finding outliers

- **IQR rule:** below Q1 − 1.5 × IQR or above Q3 + 1.5 × IQR.
- **z-score:** often more than 3 standard deviations from the mean.

### Smoothing noisy data by binning

1. Sort the values.
2. Divide them into bins with an equal number of values (equal frequency) or an equal range (equal width).
3. Replace the values in each bin.

The replacement can be:

- **Bin means:** every value becomes the mean.
- **Bin medians:** every value becomes the median.
- **Bin boundaries:** each value becomes the nearer of the bin's smallest and largest value.

## Worked example

Smooth 6, 30, 9, 16, 14, 36, 15, 33, 21 using three bins of equal frequency.

1. Sort: 6, 9, 14, 15, 16, 21, 30, 33, 36.
2. Bins: (6, 9, 14), (15, 16, 21), (30, 33, 36).

| Bin | By means | By medians | By boundaries |
| 6, 9, 14 | 9.67 each | 9 each | 6, 6, 14 |
| 15, 16, 21 | 17.33 each | 16 each | 15, 15, 21 |
| 30, 33, 36 | 33 each | 33 each | 30, 30 or 36, 36 |

In the first bin, 9 is 3 away from 6 and 5 away from 14, so it becomes 6. In the last bin, 33 is exactly in the middle, so the rule for ties must be stated.

**Bins of equal width:** the range is 36 − 6 = 30, so each bin is 10 wide: 6 to 16, 16 to 26 and 26 to 36. If a value on an edge goes to the higher bin, the bins are (6, 9, 14, 15), (16, 21) and (30, 33, 36).

**Imputing:** incomes in thousands are 20, 22, 24, 26 and 208, and one is missing. The mean is 60, and the median is 24. The median is the better choice, as one outlier has pulled the mean up.

## Common exam traps

- **Sort before binning.** Skipping this is the most common mistake.
- **Equal frequency and equal width give different bins.**
- **An outlier is not always an error.** Check it before removing it.
- **Profiling finds problems. Cleaning fixes them.**
- **Two records for the same person may not be identical.** Matching must allow small differences in spelling.

## Quick revision points

- Cleaning: remove duplicates, correct errors, handle missing values.
- Profiling comes first.
- Imputation: filling in missing values.
- Outlier: far from the other values.
- IQR rule: 1.5 × IQR beyond the quartiles.
- Binning: sort, divide, replace.
- Smooth by means, medians or boundaries.
