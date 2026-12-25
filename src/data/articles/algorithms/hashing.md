## Explanation

A hash table stores each key at a slot worked out by a **hash function**, such as h(k) = k mod m, where m is the table size. Search, insert and delete take O(1) time on average and O(n) at worst.

A good hash function is quick and spreads keys evenly. For k mod m, choose m as a **prime** that is not close to a power of 2.

The **load factor** is α = number of keys ÷ number of slots.

### Collisions

A collision happens when two keys get the same slot. There are two main answers.

**Separate chaining:** each slot holds a list. The average list length is α, which can be above 1.

**Open addressing:** every key stays in the table itself, so α cannot be above 1. If a slot is taken, try others:

| Method | i-th try, i = 0, 1, 2, ... | Problem |
| Linear probing | (h + i) mod m | Primary clustering: long runs of full slots |
| Quadratic probing | (h + i^{2}) mod m | Secondary clustering |
| Double hashing | (h1 + i × h2) mod m | Little clustering |

In double hashing, h2 must never be 0.

With open addressing, an unsuccessful search needs about 1 ÷ (1 − α) tries on average, assuming ideal hashing. The table is therefore made larger, and all keys are **rehashed**, before it gets too full.

### Deleting

In open addressing, a deleted slot gets a special mark. If it were simply emptied, a later search could stop there too early and miss a key stored further on.

### What hashing cannot do well

It gives no order. Finding the smallest key, listing keys in order and range searches all need another structure, such as a balanced tree.

## Worked example

Insert 15, 22, 8, 3, 10 into a table of size 7 with h(k) = k mod 7.

**Linear probing**

1. 15 → slot 1.
2. 22 → 1 is taken → slot 2.
3. 8 → 1 and 2 are taken → slot 3.
4. 3 → 3 is taken → slot 4.
5. 10 → 3 and 4 are taken → slot 5.

```data
slot   0   1   2   3   4   5   6
key    -   15  22  8   3   10  -
```

Notice the cluster from 1 to 5. The next key goes to slot 6 if its hash value is 1, 2, 3, 4, 5 or 6. With all values equally likely, that chance is 6/7.

**Quadratic probing** puts 22 in slot 2. For 8, it tries 1, 2, then 1 + 4 = 5, so 8 is in slot 5. Then 3 goes to slot 3, and 10 tries 3, then slot 4.

**Double hashing with h2(k) = 5 − (k mod 5):** for 22, h2 = 3, so it goes to 1 + 3 = slot 4. For 8, h2 = 2, so it goes to 1 + 2 = slot 3.

## Common exam traps

- **Quadratic steps are added to the original h,** not to the last slot tried.
- **Remember to wrap around** with mod m at the end of the table.
- **Order of insertion matters** in open addressing.
- **Collisions come early.** With 365 slots, 23 random keys already have more than a 50% chance of one.
- **O(1) is the average, not a promise.** If all keys collide, a search is O(n).

## Quick revision points

- Load factor α = n ÷ m.
- Chaining: lists, α can be above 1.
- Open addressing: α is at most 1.
- Linear: h + i. Quadratic: h + i^{2}. Double: h1 + i × h2.
- Linear probing causes primary clustering.
- Mark deleted slots, do not empty them.
- Good m: a prime not near a power of 2.
- Hash tables do not keep order.
