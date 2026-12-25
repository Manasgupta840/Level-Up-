## Explanation

A transaction is a group of operations treated as one unit of work, such as moving money between two accounts.

### ACID properties

| Property | Meaning | Mainly ensured by |
| Atomicity | All operations happen, or none | Recovery system |
| Consistency | The database moves from one valid state to another | Constraints and correct programs |
| Isolation | Transactions do not see each other's unfinished work | Concurrency control |
| Durability | Committed changes survive a crash | Recovery system (logs) |

### States

A transaction is **active** while it runs. After its last statement it is **partially committed**. Once its changes are safely recorded, it is **committed**. If something goes wrong it becomes **failed**, is rolled back, and is then **aborted**.

### Problems when transactions overlap

- **Dirty read:** reading data written by a transaction that has not committed.
- **Unrepeatable read:** reading the same row twice and getting different values.
- **Phantom read:** repeating a query and finding extra or missing rows.
- **Lost update:** two transactions read a value and both write it, so one change disappears.

### Schedules

A schedule is the order in which operations run. In a **serial** schedule, transactions run one after another. With n transactions there are n! serial orders.

Transactions with m and n operations can be interleaved in (m + n)! ÷ (m! × n!) ways, including the serial ones.

Two operations **conflict** if they belong to different transactions, use the same item, and at least one is a write.

### Conflict serialisability

A schedule is conflict serialisable if swapping non-conflicting operations can turn it into a serial one. To test it, draw a **precedence graph**:

1. Make one node per transaction.
2. For each conflicting pair, draw an arrow from the one that acts first.
3. No cycle means conflict serialisable. Following the arrows gives the serial order.

**View serialisability** is wider. Every conflict serialisable schedule is also view serialisable. A schedule that is only view serialisable always has a **blind write**, which is a write without reading the item first.

### Recoverability

These rules matter when one transaction reads what another has written:

| Schedule | Rule |
| Recoverable | The reader commits after the writer commits |
| Cascadeless | Only committed data is read |
| Strict | Data written by an uncommitted transaction is neither read nor overwritten |

Every strict schedule is cascadeless, and every cascadeless schedule is recoverable.

## Worked example

Is this schedule conflict serialisable?

```schedule
r1(X)  r2(Y)  w2(X)  w3(Y)  r3(X)
```

1. **Item X:** r1(X) comes before w2(X), so T1 → T2. Then w2(X) comes before r3(X), so T2 → T3.
2. **Item Y:** r2(Y) comes before w3(Y), so T2 → T3.
3. r1(X) and r3(X) are both reads, so they do not conflict.
4. The arrows are T1 → T2 → T3. There is no cycle.

**Answer: yes. It is equivalent to the serial order T1, T2, T3.**

Now add commits. T3 read X from T2.

- If T3 commits **before** T2, the schedule is **not recoverable**. T2 could still abort after T3 has saved results based on its data.
- If T3 commits **after** T2, it is recoverable. It is still not cascadeless, because T3 read X before T2 committed. If T2 had aborted, T3 would have had to roll back too.

## Common exam traps

- **Two reads never conflict.** Neither do operations on different items, or in the same transaction.
- **Check every pair,** not only operations that are next to each other.
- **Serialisable and recoverable are separate questions.** A schedule can be one without the other.
- **Unrepeatable or phantom?** An existing row's value changed: unrepeatable. The set of rows changed: phantom.
- **Partially committed is not committed.** A failure at that point can still abort the transaction.
- **A cycle rules out conflict serialisability only.** With blind writes, the schedule may still be view serialisable.

## Quick revision points

- ACID: atomicity, consistency, isolation, durability.
- Conflict: different transactions, same item, at least one write.
- Precedence graph without a cycle = conflict serialisable.
- n transactions have n! serial schedules.
- Recoverable: the reader commits after the writer.
- Cascadeless: read only committed data.
- Strict ⊂ cascadeless ⊂ recoverable.
- Conflict serialisable ⊂ view serialisable.
