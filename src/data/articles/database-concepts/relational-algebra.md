## Explanation

Relational algebra is a **procedural** query language: you state the steps. Each operation takes one or two relations and returns a relation, so steps can be combined. Results are sets, so **duplicates are removed**.

### Basic operations

| Operation | Symbol | What it does |
| Selection | σ | Keeps rows that satisfy a condition |
| Projection | π | Keeps chosen columns and removes duplicates |
| Union | ∪ | Rows in R or S or both |
| Set difference | − | Rows in R but not in S |
| Cartesian product | × | Every row of R with every row of S |
| Rename | ρ | Gives a relation or its attributes new names |

All others can be built from these. For example, R ∩ S = R − (R − S).

Union, intersection and difference need **union compatible** relations: the same number of attributes, with matching domains.

### Joins

- **Theta join:** a product followed by a selection on any condition.
- **Equijoin:** a theta join that uses only equality.
- **Natural join (⋈):** matches equal values in all common attributes and keeps one copy of each. With no common attribute, it becomes R × S.
- **Outer joins:** also keep unmatched rows, filled with NULL. Left keeps those of R, right those of S, and full keeps both.

### Division

R(A, B) ÷ S(B) returns the A values that are paired in R with **every** B value in S. Use it for questions with the word "all".

R ÷ S = π_{A}(R) − π_{A}((π_{A}(R) × S) − R)

### Size of results

R has m tuples and S has n tuples.

| Expression | Smallest | Largest |
| σ(R) | 0 | m |
| π(R), R not empty | 1 | m |
| R ∪ S | max(m, n) | m + n |
| R ∩ S | 0 | min(m, n) |
| R − S | 0 when m ≤ n, otherwise m − n | m |
| R × S | m × n | m × n |
| R ⋈ S | 0 | m × n |

The degree of R × S is the sum of the two degrees. If R has a NOT NULL foreign key that refers to the key of S, then R ⋈ S on that key has exactly m tuples.

### Useful rules

- σ_{p}(σ_{q}(R)) = σ_{p ∧ q}(R), and the order of selections does not matter.
- π_{X}(π_{Y}(R)) = π_{X}(R), when X is a subset of Y.

## Worked example

Which students are enrolled in **every** course?

```data
Enrol(student, course)     Course(course)
Asha   DB                  DB
Asha   OS                  OS
Ravi   DB
Meena  DB
Meena  OS
```

The answer is Enrol ÷ Course. Work it out with the formula:

1. All students: π_{student}(Enrol) = {Asha, Ravi, Meena}.
2. Every pair that should exist: multiply by Course, giving 6 pairs.
3. Missing pairs: subtract Enrol. Only (Ravi, OS) is left.
4. Students with something missing: project on student, giving {Ravi}.
5. Remove them from all students: {Asha, Meena}.

**Answer: Asha and Meena.**

The same "remove the losers" idea finds a maximum without an aggregate function. Join a relation with a renamed copy to find every value smaller than some other value, then subtract those from all values.

## Common exam traps

- **Projection removes duplicates.** SQL's `SELECT` does not, unless you write `DISTINCT`.
- **σ is not SQL's SELECT list.** Selection σ matches the `WHERE` clause. Projection π matches `SELECT DISTINCT`.
- **Intersection, join and division are not basic operations.** They can be derived.
- **Natural join uses every common attribute,** not only the one you have in mind.
- **Set difference is not symmetric.** R − S and S − R usually differ.
- **In outer joins, one row can match several rows.** Count the matches first, then add the unmatched rows.

## Quick revision points

- σ picks rows, π picks columns, ρ renames.
- Basic: σ, π, ∪, −, ×, ρ.
- R ∩ S = R − (R − S).
- Union has between max(m, n) and m + n tuples.
- Product: degrees add, cardinalities multiply.
- Natural join with no common attribute = Cartesian product.
- "For all" questions need division.
- Basic relational algebra cannot express recursion, such as all levels of an organisation chart.
