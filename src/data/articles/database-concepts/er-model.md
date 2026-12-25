## Explanation

The entity-relationship (ER) model is used to plan a database before creating tables. It shows the things we store data about and how they are connected.

### Building blocks

| Item | Symbol | Example |
| Entity set | Rectangle | Student |
| Weak entity set | Double rectangle | Dependent |
| Relationship set | Diamond | Enrols |
| Identifying relationship | Double diamond | Dependent of |
| Attribute | Ellipse | name |
| Key attribute | Ellipse, name underlined | roll |
| Multivalued attribute | Double ellipse | phone |
| Derived attribute | Dashed ellipse | age |
| Total participation | Double line | every loan has a customer |

### Kinds of attributes

- **Simple or composite:** a composite attribute has parts, such as address with street, city and PIN.
- **Single-valued or multivalued:** a person can have many phone numbers.
- **Stored or derived:** age can be worked out from date of birth, so it need not be stored.

### Relationships

The **degree** of a relationship is the number of entity types in it: unary, binary or ternary. In a unary or **recursive** relationship, one entity type appears in two roles, such as an employee who manages other employees.

**Cardinality ratio** says how many partners an entity can have: 1:1, 1:N or M:N. **Participation** says whether it must have one. Total participation means every entity takes part. Partial means some may not.

### Weak entities

A weak entity has no key of its own. It has a **partial key** and depends on an owner entity. It always participates totally in its identifying relationship.

### Extended ER

- **Specialisation:** split an entity into subgroups, top down.
- **Generalisation:** combine similar entities into one, bottom up.
- **Aggregation:** treat a relationship and its entities as one unit, so that it can take part in another relationship.

### Turning an ER diagram into tables

| ER item | Tables |
| Strong entity | One table |
| Weak entity | One table. Key = owner's key + partial key |
| Multivalued attribute | One extra table: entity's key + the value |
| Composite attribute | Its simple parts become columns |
| M:N relationship | One extra table with both keys |
| 1:N relationship | No extra table. Put the key of the "1" side in the "N" side |
| 1:1 relationship | No extra table. A foreign key on one side, preferably the total side |

If a 1:1 relationship is total on both sides, both entities and the relationship can be merged into one table.

## Worked example

A hospital has these requirements:

- `Doctor` has a multivalued attribute `qualification`.
- `Ward` to `Patient` is one-to-many.
- `Doctor` treats `Patient` is many-to-many.
- `Dependent` is a weak entity owned by `Doctor`.

What is the minimum number of tables?

1. Strong entities: Doctor, Ward and Patient give 3 tables.
2. The multivalued attribute gives `Doctor_Qualification`, making 4.
3. The 1:N relationship needs no table. Add `ward_no` to Patient.
4. The M:N relationship gives `Treats(doctor_id, patient_id)`, making 5.
5. The weak entity gives `Dependent(doctor_id, dependent_name, ...)`, making 6.

**Answer: 6 tables.** The identifying relationship needs no table of its own, because the owner's key is already inside `Dependent`.

## Common exam traps

- **1:N does not need a new table** when the minimum is asked. Only M:N always does.
- **The foreign key goes on the "many" side.** Placing it on the "one" side would need many values in one column.
- **Double shapes mean different things.** A double ellipse is multivalued, a double rectangle is weak, and a double line is total participation.
- **Many-to-one from A to B:** in a separate relationship table, the key is the key of A, because each A appears at most once.
- **A partial key is not a key.** It identifies a weak entity only within one owner.

## Quick revision points

- Rectangle = entity, diamond = relationship, ellipse = attribute.
- Key attribute is underlined. Derived attribute is dashed.
- Weak entity key = owner's primary key + partial key.
- M:N gives an extra table with both keys.
- 1:N puts the "1" side's key in the "N" side.
- Each multivalued attribute gives an extra table.
- Specialisation is top down, generalisation is bottom up.
- Aggregation lets a relationship take part in another relationship.
