## Explanation

### Tree traversals

| Traversal | Order |
| Preorder | Root, left, right |
| Inorder | Left, root, right |
| Postorder | Left, right, root |
| Level order | Level by level, using a queue |

- Inorder of a binary search tree is in ascending order.
- Postorder of an expression tree gives the postfix form.
- To rebuild a unique binary tree you need **inorder** and one of preorder or postorder. For a BST, preorder alone is enough, because the inorder is simply the sorted keys.

### Graph basics

- Sum of degrees in an undirected graph = 2 × number of edges.
- A simple undirected graph with n vertices has at most n(n − 1) ÷ 2 edges.
- An **adjacency matrix** takes O(V^{2}) space. **Adjacency lists** take O(V + E), which is better for sparse graphs.

### BFS and DFS

| | BFS | DFS |
| Uses | Queue | Stack or recursion |
| Visits | Nearest vertices first | As deep as possible first |
| Time with lists | O(V + E) | O(V + E) |
| Good for | Shortest path in an unweighted graph | Cycles, topological order, components |

### Special results

- **Cycle:** a directed graph has a cycle exactly when DFS finds a **back edge**, which leads to an ancestor.
- **Topological order:** every edge goes from an earlier vertex to a later one. It exists only for a directed acyclic graph (DAG).
- **Bipartite:** the vertices can be split into two groups with every edge going between them. This is possible exactly when there is no cycle of odd length.

## Worked example

**Part 1.** Insert 45, 20, 60, 10, 35, 55, 30 into an empty BST.

```data
          45
        /    \
      20      60
     /  \    /
   10   35  55
        /
      30
```

- Preorder: 45 20 10 35 30 60 55
- Inorder: 10 20 30 35 45 55 60
- Postorder: 10 30 35 20 55 60 45

**Part 2.** Visit neighbours in alphabetical order, starting from A.

```data
Undirected edges: A-B, A-D, B-C, C-E, D-E, E-F
```

- **BFS:** A, then its neighbours B and D. B adds C, and D adds E. E adds F. The order is **A B D C E F**.
- **DFS:** A → B → C → E. From E, the first unvisited neighbour is D, then F. The order is **A B C E D F**.

**Part 3.** Rebuild a tree from preorder M K L P and inorder K L M P. M is the root. Left of M in the inorder is K L, and right is P. In the left part, K comes first in the preorder, so K is the root there, and L is on its right. The postorder is **L K P M**.

## Common exam traps

- **Preorder and postorder together do not fix the tree,** unless every node has 0 or 2 children.
- **In BFS, the whole queue order matters.** If B was added before D, then B's neighbours come before D's.
- **In DFS, go back only when there is no unvisited neighbour.**
- **A DAG can have many topological orders.** At each step, any vertex without remaining incoming edges can come next.
- **BFS gives shortest paths only when all edges count the same.**

## Quick revision points

- Pre: root first. In: root in the middle. Post: root last.
- Inorder of a BST is sorted.
- BFS: queue. DFS: stack.
- Both take O(V + E) with adjacency lists.
- Unweighted shortest path: BFS.
- Back edge = cycle in a directed graph.
- Topological order needs a DAG.
- Bipartite = no odd cycle.
