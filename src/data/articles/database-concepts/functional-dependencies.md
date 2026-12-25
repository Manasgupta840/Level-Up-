## Explanation

### What a functional dependency says

X → Y means: whenever two tuples have the same X value, they also have the same Y value. We say X determines Y. For example, `roll → name`.

It is a rule about all possible data. One table of data can **disprove** a dependency, but it can never prove one.

A dependency is **trivial** when Y is a subset of X, such as AB → A.

### Rules for finding more dependencies

| Rule | Meaning |
| Reflexivity | If Y ⊆ X, then X → Y |
| Augmentation | If X → Y, then XZ → YZ |
| Transitivity | If X → Y and Y → Z, then X → Z |
| Union | If X → Y and X → Z, then X → YZ |
| Decomposition | If X → YZ, then X → Y and X → Z |
| Pseudotransitivity | If X → Y and WY → Z, then WX → Z |

The first three are **Armstrong's axioms**. The others follow from them.

### Closure

The closure X^{+} is every attribute that X determines. Start with X. Whenever the left side of a dependency is already inside, add its right side. Stop when nothing changes.

- X is a **super key** if X^{+} contains all attributes.
- X → Y follows from the given set if Y is inside X^{+}.
- Two sets F and G are **equivalent** if each one implies every dependency of the other.

An attribute that is part of any candidate key is **prime**. The others are non-prime.

### Minimal cover

1. Split right sides, so that each has one attribute.
2. Remove attributes from left sides when they are not needed.
3. Remove dependencies that follow from the rest.

### Why tables are decomposed

Storing unrelated facts together causes anomalies:

- **Insertion:** a new fact cannot be stored without another one.
- **Deletion:** removing one fact loses another.
- **Update:** the same fact must be changed in many rows.

A good decomposition has two properties:

- **Lossless join:** joining the parts gives back exactly the original table. For two parts, the common attributes must be a super key of at least one part.
- **Dependency preserving:** every original dependency can be checked without a join.

## Worked example

**Part 1.** R(A, B, C, D, E) has AB → C, C → D and D → B. Find all candidate keys.

1. A and E never appear on a right side. Nothing determines them, so every key contains both.
2. AE^{+} = {A, E}. This is not enough.
3. Add B: AB → C, then C → D. ABE^{+} is everything.
4. Add C instead: C → D, then D → B. ACE^{+} is everything.
5. Add D instead: D → B, then AB → C. ADE^{+} is everything.

**Candidate keys: ABE, ACE and ADE.** Every attribute is prime.

**Part 2.** Find a minimal cover of { A → BC, B → C, AB → D }.

1. Split: A → B, A → C, B → C, AB → D.
2. In AB → D, B is not needed, because A already gives B. It becomes A → D.
3. A → C follows from A → B and B → C, so remove it.

**Minimal cover: { A → B, B → C, A → D }.**

## Common exam traps

- **Start with attributes that never appear on a right side.** They are in every candidate key.
- **Do not stop at the first key.** Replace parts of it with attributes that determine them, and test again.
- **X → Y does not mean Y → X.**
- **AB → C does not give A → C.** Only right sides can be split freely.
- **Lossless and dependency preserving are separate.** A decomposition can have one without the other.
- **Repeated X values are fine.** X → Y fails only when the same X appears with different Y values.

## Quick revision points

- X → Y: same X, same Y.
- Armstrong's axioms: reflexivity, augmentation, transitivity.
- X is a super key when X^{+} has all attributes.
- A candidate key is a super key with nothing extra.
- Prime attribute = part of some candidate key.
- Lossless for two parts: common attributes form a super key of one part.
- Minimal cover: split right sides, trim left sides, remove repeats.
