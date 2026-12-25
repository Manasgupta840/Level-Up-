## Explanation

A tree with n nodes has n − 1 edges and no cycles.

### Binary trees

With h levels, a binary tree has at most 2^{h} − 1 nodes, and level i has at most 2^{i − 1}.

In a **full** binary tree, every node has 0 or 2 children, so leaves = internal nodes + 1.

The number of different binary search trees with n distinct keys is the Catalan number: 1, 2, 5, 14, 42 for n = 1 to 5.

### Binary search tree (BST)

Left keys are smaller than the node, right keys are larger. Search, insert and delete take O(h). That is O(log n) when balanced, but O(n) if keys arrive in sorted order.

### AVL tree

A BST that keeps itself balanced. At every node, the heights of the two sides differ by at most 1.

| Case | Shape | Repair |
| LL | Left child's left side is too tall | Right rotation |
| RR | Right child's right side | Left rotation |
| LR | Left child's right side | Left, then right rotation |
| RL | Right child's left side | Right, then left rotation |

The fewest nodes for height h: N(h) = N(h − 1) + N(h − 2) + 1, with N(1) = 1 and N(2) = 2.

### Heap

A complete binary tree stored in an array. In a **max heap**, each parent is at least as large as its children, so the root is the largest.

With the root at index 1, the children of i are at 2i and 2i + 1, and the parent is at ⌊i/2⌋.

| Operation | Time |
| Read the maximum | O(1) |
| Insert | O(log n) |
| Remove the maximum | O(log n) |
| Build from n elements | O(n) |

- **Insert:** put the new element at the end and move it up.
- **Remove:** move the last element to the root and move it down, always swapping with the **larger** child.

## Worked example

**Part 1.** Build a max heap from 3, 9, 2, 1, 7, 5 with the bottom-up method. The last parent is at position 3.

1. Position 3 holds 2, and its child is 5. Swap → 3 9 5 1 7 2
2. Position 2 holds 9. Its children 1 and 7 are smaller. No change.
3. Position 1 holds 3. The larger child is 9. Swap → 9 3 5 1 7 2
4. 3 is now at position 2, and its larger child is 7. Swap → **9 7 5 1 3 2**

**Part 2.** Remove the maximum. The last element, 2, goes to the root → 2 7 5 1 3. Swap with 7, then with 3 → **7 3 5 1 2**.

**Part 3.** Insert 30, 10, 20 into an empty AVL tree. 20 goes to the right of 10, which is on the left of 30. This is the LR case. After a left and then a right rotation, **20 is the root**, with children 10 and 30.

**Part 4.** Fewest nodes in an AVL tree of height 5: 1, 2, 4, 7, **12**.

## Common exam traps

- **A heap is not sorted.** Only the root is certain to be the largest.
- **Building bottom up can give a different heap from inserting one by one.** Follow the method named.
- **Check how height is counted.** Some books start at 0 for a single node.
- **Root at index 0 changes the formulas:** children are at 2i + 1 and 2i + 2.
- **Full and complete are different.** Full is about 0 or 2 children. Complete is about filling levels from the left.

## Quick revision points

- n nodes: n − 1 edges.
- h levels: at most 2^{h} − 1 nodes.
- Full binary tree: leaves = internal + 1.
- BST: O(log n) balanced, O(n) at worst.
- AVL balance factor: −1, 0 or 1.
- Heap children: 2i and 2i + 1.
- Build heap: O(n). Heap sort: O(n log n).
- BSTs with n keys: 1, 2, 5, 14, 42.
