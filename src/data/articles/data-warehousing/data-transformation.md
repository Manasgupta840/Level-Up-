## Explanation

Transformation changes extracted data into the form that the warehouse needs.

### Common transformations

| Type | Example |
| Format change | "01-Jan-26" becomes 2026-01-01 |
| Decoding | "M", "1" and "Male" all become "Male" |
| Unit change | Dollars become rupees |
| Splitting or joining | Full name into first and last name |
| Deriving | Profit = sales − cost |
| Aggregating | Daily sales into monthly totals |
| Adding keys | Give each customer a surrogate key |

A **surrogate key** is a number made by the system with no business meaning. It protects the warehouse when source keys change or clash, and it allows many versions of the same customer. The original key from the source is called the **natural** or **business key**.

### Normalising numbers

This puts values with different ranges on a common scale.

| Method | Formula |
| Min-max to 0 and 1 | (v − min) ÷ (max − min) |
| Min-max to a and b | (v − min) ÷ (max − min) × (b − a) + a |
| z-score | (v − mean) ÷ standard deviation |
| Decimal scaling | v ÷ 10^{j}, with the smallest j that makes all sizes less than 1 |

This has nothing to do with the normal forms of a database.

### ETL and ELT

| | ETL | ELT |
| Order | Transform, then load | Load, then transform |
| Work done in | A separate ETL server | The target system |
| Fits | Classic warehouses | Cloud warehouses with much computing power |
| Raw data kept in the target | Usually not | Yes, so it can be transformed again |

## Worked example

**Part 1.** Values range from 15 to 95. Normalise 35.

- To the range 0 to 1: (35 − 15) ÷ (95 − 15) = 20 ÷ 80 = **0.25**.
- To the range 1 to 5: 0.25 × (5 − 1) + 1 = **2**.

**Part 2.** Marks have a mean of 70 and a standard deviation of 5. The z-score of 62 is (62 − 70) ÷ 5 = **−1.6**. The minus sign shows that it is below the mean.

**Part 3.** Values are −742, 58 and 391. The largest size is 742, so divide by 10^{3}: **−0.742, 0.058, 0.391**.

**Part 4.** Two sources describe the same person:

```data
Source A   id C17   R. Sharma      M   01-02-1990 (day first)   USD 500
Source B   id 9004  Ravi Sharma    1   1990/02/01               INR 20,000
```

After transformation, with 1 dollar taken as 80 rupees:

```data
key  source_ids   name         gender  birth_date  balance_inr
501  A:C17, B:9004  Ravi Sharma  Male    1990-02-01  60000
```

The key 501 is a surrogate key. The balance is 500 × 80 + 20,000 = **60,000**. Dates, codes and currency now follow one standard.

## Common exam traps

- **A z-score can be negative or more than 1.** Min-max values stay in the chosen range.
- **Min-max is sensitive to outliers.** One extreme value squeezes the others together.
- **A surrogate key is not the source's customer number.**
- **In ELT, transformation still happens,** only later and in the target.
- **Check whether a date is day first or month first.** 01-02 can mean two things.

## Quick revision points

- Transformation: formats, codes, units, derived values.
- Surrogate key: made by the system, no business meaning.
- Min-max: (v − min) ÷ (max − min).
- z-score: (v − mean) ÷ standard deviation.
- Decimal scaling: divide by a power of 10.
- ETL transforms before loading, ELT after.
- ELT suits powerful cloud systems.
