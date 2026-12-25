## Explanation

Data is stored on disk in **blocks**. Reading a block is slow, so cost is measured in block accesses.

### File organisation

| Type | How records are placed | Good for |
| Heap | Wherever there is space, usually the end | Fast inserts, reading everything |
| Sequential | Sorted on a search key | Range searches and reading in order |
| Hash | A hash function gives the bucket | Equality searches, not ranges |

### Blocking factor

The blocking factor is the number of records in a block. In **unspanned** organisation a record cannot cross blocks:

- blocking factor = ⌊block size ÷ record size⌋
- blocks in the file = ⌈records ÷ blocking factor⌉

For a file of b blocks, a linear search for a unique key reads about b ÷ 2 blocks on average. A binary search on a sorted file needs about ⌈log_{2} b⌉.

### Kinds of index

An index is a small sorted structure of entries, each with a key and a pointer.

| Index | File is ordered on it? | Field | Usual density |
| Primary | Yes | Key | Sparse |
| Clustering | Yes | Non-key | Sparse |
| Secondary | No | Key or non-key | Dense |

- A **dense** index has an entry for every search key value.
- A **sparse** index has entries for only some, usually one per block. It works only if the file is sorted on that key.

Records can be physically ordered in only one way, so a table has at most one primary or clustering index. It can have many secondary indexes.

A **multilevel index** is an index on an index. It is useful when the first index is itself many blocks long. Each level needs one block access.

### Hashing that grows

In **extendible hashing**, a directory of pointers leads to buckets. With global depth d, the directory has 2^{d} entries. When a bucket overflows:

- local depth less than global depth: only the bucket splits
- local depth equal to global depth: the directory doubles, and the bucket splits

### Bitmap index

It keeps one string of bits per distinct value. It suits columns with few distinct values, such as gender or status, in tables that are mostly read.

## Worked example

A file has 20,000 records of 200 bytes. The block size is 2048 bytes, unspanned. An index entry takes 16 bytes.

1. **Blocking factor:** ⌊2048 ÷ 200⌋ = 10 records per block.
2. **File size:** 20,000 ÷ 10 = 2000 blocks.
3. **Binary search on the sorted file:** ⌈log_{2} 2000⌉ = 11 accesses.
4. **Entries per index block:** 2048 ÷ 16 = 128.
5. **Primary index (sparse):** one entry per data block, so 2000 entries and ⌈2000 ÷ 128⌉ = 16 blocks. The search costs log_{2} 16 = 4, plus 1 for the data block, which is **5 accesses**.
6. **Secondary index on another key (dense):** one entry per record, so 20,000 entries and ⌈20,000 ÷ 128⌉ = 157 blocks. The search costs ⌈log_{2} 157⌉ = 8, plus 1, which is **9 accesses**.
7. **Make the secondary index multilevel:** 157 blocks need ⌈157 ÷ 128⌉ = 2 blocks above them, and those need 1 block. With 3 levels, a search costs 3 + 1 = **4 accesses**.

## Common exam traps

- **Sparse counts blocks, dense counts records.** Using the wrong one is the most common mistake in these sums.
- **Round the right way.** Blocking factor rounds down. Number of blocks rounds up.
- **Add 1 for the data block** when the question asks for the record and not only the index entry.
- **Primary index and primary key are different ideas.** A primary index needs the file to be ordered on that key.
- **Hashing does not help range queries.** Neighbouring keys land in unrelated buckets.
- **An index is not free.** It takes space and slows down inserts, updates and deletes.

## Quick revision points

- Heap for inserts, sequential for ranges, hash for equality.
- Blocking factor = ⌊block ÷ record⌋.
- Primary: ordered on a key. Clustering: ordered on a non-key. Secondary: not ordered on it.
- At most one primary or clustering index per table, many secondary.
- Sparse needs a sorted file.
- Single-level search = ⌈log_{2} index blocks⌉ + 1.
- Multilevel search = number of levels + 1.
- Extendible hashing directory has 2^{global depth} entries.
