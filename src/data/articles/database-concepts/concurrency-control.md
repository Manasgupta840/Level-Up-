## Explanation

Concurrency control keeps results correct when many transactions run at the same time.

### Locks

- **Shared lock (S):** for reading. Many transactions can hold it together.
- **Exclusive lock (X):** for writing. Nobody else can hold any lock on the item.

### Two-phase locking (2PL)

A transaction has a **growing** phase, when it only takes locks, and a **shrinking** phase, when it only releases them. After its first unlock, it can never lock again.

| Version | Extra rule | Benefit |
| Basic | None | Conflict serialisable |
| Strict | Keep exclusive locks until commit or abort | Also no cascading rollback |
| Rigorous | Keep all locks until commit or abort | Also serialised in commit order |
| Conservative | Take all locks before starting | Also no deadlock |

Basic, strict and rigorous 2PL can all deadlock.

### Deadlock

Deadlock means transactions wait for each other in a circle. It is **detected** by a cycle in a **wait-for graph**, and one transaction is then rolled back as the victim.

It can be **prevented** with timestamps. A smaller timestamp means an older transaction.

| Situation | Wait-die | Wound-wait |
| Older asks for an item held by younger | Older waits | Younger is rolled back |
| Younger asks for an item held by older | Younger is rolled back | Younger waits |

In both schemes, only the **younger** transaction is ever rolled back.

### Timestamp ordering

Each item X stores read-TS(X) and write-TS(X), the largest timestamps that have read and written it. When T asks:

- **Read X:** if TS(T) < write-TS(X), reject it and roll back T. Otherwise allow it.
- **Write X:** if TS(T) < read-TS(X) or TS(T) < write-TS(X), reject it and roll back T. Otherwise allow it.

Nobody waits, so there is no deadlock.

**Thomas' write rule** changes one case. If TS(T) < write-TS(X) but TS(T) is not less than read-TS(X), the write is simply **ignored**, and T continues.

### Other methods

- **Optimistic (validation):** read, then validate, then write. It works well when conflicts are rare.
- **Multiversion (MVCC):** keeps old versions of rows. Readers do not block writers, and writers do not block readers.
- **Multiple granularity:** locks on a database, table, page or row. Intention locks (IS, IX, SIX) on a higher level show that locks are held below it.

| | IS | IX | S | SIX | X |
| IS | Yes | Yes | Yes | Yes | No |
| IX | Yes | Yes | No | No | No |
| S | Yes | No | Yes | No | No |
| SIX | Yes | No | No | No | No |
| X | No | No | No | No | No |

### SQL isolation levels

| Level | Dirty read | Unrepeatable read | Phantom |
| READ UNCOMMITTED | Possible | Possible | Possible |
| READ COMMITTED | Prevented | Possible | Possible |
| REPEATABLE READ | Prevented | Prevented | Possible |
| SERIALIZABLE | Prevented | Prevented | Prevented |

This is the SQL standard. Some products prevent more than it requires.

## Worked example

Timestamps are T1 = 10, T2 = 20 and T3 = 15. At first, all read and write timestamps are 0. Use basic timestamp ordering.

```schedule
r2(X)  w1(X)  w2(Y)  w3(Y)
```

1. **r2(X):** 20 is not less than write-TS(X) = 0, so it is allowed. Now read-TS(X) = 20.
2. **w1(X):** 10 < read-TS(X) = 20. A younger transaction has already read X, so the write is too late. **T1 is rolled back.**
3. **w2(Y):** allowed. Now write-TS(Y) = 20.
4. **w3(Y):** 15 < write-TS(Y) = 20, so it is rejected and **T3 is rolled back**.

**With Thomas' write rule,** step 4 changes. No younger transaction has read Y, since read-TS(Y) = 0. T3's value would have been overwritten by T2 anyway, so the write is ignored and T3 continues. Step 2 does not change, because there the problem is a read.

## Common exam traps

- **2PL does not prevent deadlock.** Only the conservative version does.
- **In 2PL, count lock and unlock steps.** Any lock after the first unlock breaks the rule.
- **Smaller timestamp = older.** Many mistakes in wait-die questions come from reversing this.
- **The name describes the one that is asking.** In wait-die, an older requester waits and a younger one dies.
- **Thomas' rule ignores only outdated writes.** If a younger transaction has already read the item, T is still rolled back.
- **IS and IX are compatible,** because the real conflict is checked at the lower level.

## Quick revision points

- S with S is compatible. X is compatible with nothing.
- 2PL: growing, then shrinking. It gives conflict serialisability.
- Strict 2PL: exclusive locks held until the end.
- Conservative 2PL: no deadlock.
- Wait-for graph with a cycle = deadlock.
- Wait-die and wound-wait both roll back the younger one.
- Timestamp ordering: no deadlock, but more rollbacks.
- Optimistic phases: read, validate, write.
- READ COMMITTED is the lowest level that stops dirty reads.
