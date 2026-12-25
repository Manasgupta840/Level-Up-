## Explanation

### Choosing a chart

| You want to show | Use |
| Comparison between categories | Bar chart |
| Change over time | Line chart |
| Distribution of one number | Histogram |
| Relationship between two numbers | Scatter plot |
| Median, spread and outliers | Box plot |
| Parts of a whole, few parts | Pie chart |
| Values in a grid, such as correlations | Heat map |

A **histogram** groups numbers into ranges called bins, and its bars touch. A **bar chart** shows separate categories, with gaps between the bars.

### Reading a box plot

- The box goes from the first quartile (Q1) to the third (Q3).
- The line inside is the **median**, not the mean.
- The height of the box is the interquartile range: IQR = Q3 − Q1.
- Points below Q1 − 1.5 × IQR or above Q3 + 1.5 × IQR are usually drawn as outliers.

### Python

**matplotlib** is the basic library. pandas and seaborn draw with it.

| Function | Chart |
| `plt.plot(x, y)` | Line |
| `plt.bar(x, y)` | Bar |
| `plt.barh(x, y)` | Horizontal bar |
| `plt.hist(x)` | Histogram |
| `plt.scatter(x, y)` | Scatter |
| `plt.boxplot(x)` | Box plot |
| `plt.pie(x)` | Pie |

`plt.xlabel`, `plt.ylabel` and `plt.title` add text. `plt.legend()` shows labels, and `plt.show()` displays the chart.

### R

Base R has `plot()`, `hist()`, `barplot()` and `boxplot()`. The popular package **ggplot2** builds a chart in layers:

```r
ggplot(df, aes(x = age, y = income)) + geom_point()
```

`aes()` links columns to visual features such as position, colour and size. `geom_point`, `geom_bar`, `geom_line` and `geom_histogram` choose the kind of chart.

## Worked example

The marks of 9 students are 35, 50, 52, 55, 58, 60, 62, 65 and 95. What does a box plot show? Take quartiles by position, so that Q1 is the 3rd value and Q3 is the 7th.

1. The median is the 5th value: **58**.
2. Q1 = 52 and Q3 = 62, so IQR = 10.
3. The lower limit is 52 − 15 = 37. The upper limit is 62 + 15 = 77.
4. 35 is below 37, and 95 is above 77. **Both are outliers.**
5. The whiskers end at the furthest points inside the limits: 50 and 65.

**Which chart fits each need?**

- Marks of all students, to see their spread: histogram or box plot.
- Study hours against marks: scatter plot.
- Average marks of five schools: bar chart.
- Average marks over ten years: line chart.

## Common exam traps

- **A histogram is not a bar chart.** One shows ranges of a number, the other shows categories.
- **The line in a box plot is the median.**
- **`plt.plot` draws lines.** Use `plt.scatter` for separate points.
- **A scatter plot shows a relationship, not a cause.**
- **A bar chart axis that does not start at 0** exaggerates differences.
- **Pie charts with many slices are hard to read.** Use bars.

## Quick revision points

- Bar: categories. Histogram: distribution. Line: time.
- Scatter: two numeric variables.
- Box plot: median, quartiles, outliers.
- IQR = Q3 − Q1. Outliers lie beyond 1.5 × IQR.
- Python: matplotlib, with seaborn built on it.
- R: ggplot2.
- aes() maps variables to visual features.
