## Explanation

B trees and B+ trees are balanced search trees made for disks. Each node fills one block and has many children, so the tree stays short. Fewer levels mean fewer disk reads.

Here, **order p** means the maximum number of children of a node. Some books define it differently, so check the question.

### Rules of a B tree of order p

- All leaves are at the same level.
- A node has at most p children and p − 1 keys.
- Every node except the root has at least ⌈p/2⌉ − 1 keys. If it is internal, it has at least ⌈p/2⌉ children.
- A root that is not a leaf has at least 2 children.
- Keys in a node are sorted.

### B tree and B+ tree

| | B tree | B+ tree |
| Record pointers | In all nodes | Only in leaves |
| Keys repeated? | No | Yes, some leaf keys also appear above |
| Leaves linked? | No | Yes |
| Range queries | Slower | Fast, by walking along the leaves |
| Search ends | At any level | Always at a leaf |

Internal nodes of a B+ tree hold no record pointers, so more keys fit in a block. The tree has a higher fan-out and is usually shorter. This is why most databases use B+ trees for indexes.

### Insertion

Add the key to the correct leaf. If the node becomes too full, split it:

- **B tree, and internal nodes of a B+ tree:** the middle key **moves** up to the parent.
- **Leaf of a B+ tree:** the separating key is **copied** up, and it stays in the leaf.

If the root splits, a new root is made and the tree grows by one level.

### Deletion

If a node has too few keys, it **borrows** a key from a sibling. If no sibling can spare one, it **merges** with a sibling. Merging can continue up the tree and reduce its height.

### Keys in a tree with h levels

- Most keys: p^{h} − 1.
- Fewest keys: 2 × ⌈p/2⌉^{h − 1} − 1.

These are for a B tree, with the root as level 1.

## Worked example

**Part 1.** Insert 8, 3, 12, 15, 20 into an empty B tree of order 3, which allows 2 keys per node.

1. Insert 8 and 3: one node, [3, 8].
2. Insert 12: [3, 8, 12] is too full. The middle key 8 moves up.
3. Insert 15: it goes to the right leaf, making [12, 15].
4. Insert 20: [12, 15, 20] is too full. The middle key 15 moves up.

```data
        [8, 15]
       /   |   \
    [3]  [12]  [20]
```

**Part 2.** A block is 1024 bytes, a key 8, a block pointer 8 and a record pointer 10. Find how much fits in each node.

1. **B tree node:** p block pointers, and p − 1 keys with record pointers. So 8p + (p − 1)(8 + 10) ≤ 1024, which gives 26p ≤ 1042 and **p = 40**.
2. **B+ tree internal node:** p block pointers and p − 1 keys. So 8p + 8(p − 1) ≤ 1024, which gives 16p ≤ 1032 and **p = 64**.
3. **B+ tree leaf:** n keys with record pointers, and one pointer to the next leaf. So 18n + 8 ≤ 1024, which gives **n = 56** keys.

The B+ tree's internal node has 64 children instead of 40. That is why it is shorter.

## Common exam traps

- **Children and keys differ by one.** Order 5 means at most 5 children but 4 keys.
- **The root is an exception.** It can have as few as 1 key and 2 children.
- **Moved or copied?** Only a B+ tree leaf split copies the key up.
- **Round down when fitting nodes in a block.** Part of a pointer cannot be stored.
- **Do not forget the next-leaf pointer** in a B+ tree leaf.
- **A B tree is not a binary tree.** B does not stand for binary.

## Quick revision points

- All leaves are at the same level, and search takes O(log n).
- At most p children and p − 1 keys.
- At least ⌈p/2⌉ children in internal nodes, except the root.
- B+ tree: record pointers only in leaves, and leaves are linked.
- B+ tree is better for ranges and has higher fan-out.
- Full node: split. Too few keys: borrow or merge.
- Most keys with h levels: p^{h} − 1.
