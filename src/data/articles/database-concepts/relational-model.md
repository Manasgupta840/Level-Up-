## Explanation

### Why use a DBMS

A file system stores data in separate files, and each program must know their layout. The same fact is often stored in several files, so copies start to disagree. A database management system (DBMS) keeps shared data in one managed place. This brings:

- less redundancy and inconsistency
- control over who can see or change data
- safe use by many people at once
- recovery after a crash

The DBMS also stores data about the data, such as table names, column types and constraints. This is **metadata**, and it is kept in the **data dictionary** or system catalog.

### The relational model

E. F. Codd proposed the relational model in 1970. Data is held in relations, which we see as tables.

| Formal term | Everyday term |
| Relation | Table |
| Tuple | Row |
| Attribute | Column |
| Domain | Set of allowed values for a column |
| Degree | Number of columns |
| Cardinality | Number of rows |

The **schema** is the design, such as `Student(roll, name, city)`. It changes rarely. The **instance** is the data present at one moment. It changes with every insert, update or delete.

A relation has these properties:

- Every value is atomic, meaning a single value.
- No two tuples are the same, because a relation is a set.
- The order of tuples has no meaning.
- NULL means unknown or not applicable. It is not zero and not an empty string.

### Three levels and data independence

| Level | What it describes |
| External | What one group of users sees (views) |
| Conceptual | The whole logical design: tables, columns, constraints |
| Internal | How data is physically stored: files, blocks, indexes |

Mappings between the levels give data independence.

- **Physical data independence:** change storage, such as adding an index, without changing the conceptual schema. It comes from the conceptual to internal mapping.
- **Logical data independence:** change the conceptual schema, such as adding a column, without changing views or programs. It comes from the external to conceptual mapping.

Logical independence is harder to achieve, because programs depend directly on the logical structure.

### Who does what

The **database administrator (DBA)** defines the schema, grants access, plans backups and watches performance.

## Worked example

`Shirt(size, colour)` has 2 possible sizes and 3 possible colours. The table now has 5 rows.

1. **What is the degree?** There are 2 columns, so the degree is 2.
2. **What is the greatest possible cardinality?** Every tuple is one size with one colour, so there are 2 × 3 = 6 different tuples. Duplicates are not allowed, so 6 is the limit.
3. **How many different instances are possible?** Each of the 6 tuples is either present or absent. That gives 2^{6} = 64 instances, including the empty one.
4. **One new row is inserted and two are deleted. What changes?** The cardinality becomes 5 + 1 − 2 = 4. The degree stays 2.

## Common exam traps

- **Degree and cardinality get swapped.** Degree counts columns. Cardinality counts rows.
- **Inserting rows never changes the degree.** Only adding or dropping a column does.
- **SQL tables are not perfect relations.** An SQL table without a key can hold duplicate rows. A relation cannot.
- **Independence is named after the level that changes.** A change to the internal level tests physical independence. A change to the conceptual level tests logical independence.
- **Counting instances needs a power of 2.** The product of domain sizes gives the number of possible tuples, not the number of instances.

## Quick revision points

- Relation = table, tuple = row, attribute = column, domain = allowed values.
- Degree = columns, cardinality = rows.
- Schema = design, instance = data at one moment.
- Three levels: external, conceptual, internal.
- Physical independence: storage changes, logical design does not.
- Logical independence: logical design changes, programs do not. It is harder.
- Greatest number of tuples = product of domain sizes. Number of instances = 2^{product}.
- Codd's information rule: all information is represented as values in tables.
