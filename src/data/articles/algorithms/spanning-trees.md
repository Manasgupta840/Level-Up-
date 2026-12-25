## Explanation

A **spanning tree** of a connected graph includes all n vertices with exactly n − 1 edges and no cycle. A **minimum spanning tree (MST)** has the smallest total weight.

### Two greedy algorithms

| | Kruskal | Prim |
| Idea | Take the cheapest edge that makes no cycle | Grow one tree by its cheapest outgoing edge |
| While running | May be several separate trees | Always one tree |
| Helper | Union-find | Priority queue |
| Time | O(E log E), mainly for sorting | O(E log V) with a binary heap |
| Suits | Sparse graphs | Dense graphs |

Both give the same total weight.

### Facts about MSTs

- If all weights are different, the MST is **unique**. With equal weights there may be several, all with the same total.
- **Cut property:** split the vertices into two groups. The cheapest edge between them is in some MST.
- **Cycle property:** the strictly heaviest edge of a cycle is in no MST.
- Adding the same number to every weight does not change the MST. It can change shortest paths, because paths have different numbers of edges.
- A complete graph with n vertices has n^{n − 2} spanning trees (Cayley's formula).

An MST does not give shortest paths between vertices.

## Worked example

```data
A-B 3   A-C 5   B-C 4   B-D 6
C-D 2   C-E 7   D-E 5
```

**Kruskal.** Go through the edges from light to heavy.

1. C-D 2: take.
2. A-B 3: take.
3. B-C 4: take. It joins the two parts.
4. A-C 5: skip, it makes a cycle.
5. D-E 5: take. All 5 vertices are joined by 4 edges, so stop.

Total: 2 + 3 + 4 + 5 = **14**.

**Prim from A.**

1. From {A}: the cheapest is A-B 3.
2. From {A, B}: the choices are A-C 5, B-C 4 and B-D 6. Take B-C 4.
3. From {A, B, C}: take C-D 2.
4. From {A, B, C, D}: the choices are C-E 7 and D-E 5. Take D-E 5.

The total is again **14**, but the edges were chosen in a different order: 3, 4, 2, 5.

**How many spanning trees does a complete graph with 5 vertices have?** 5^{3} = **125**.

## Common exam traps

- **Kruskal goes by weight order. Prim must stay connected to its tree.** Prim cannot take C-D first when it starts from A.
- **Stop at n − 1 edges.**
- **The heaviest edge of the whole graph can still be in the MST,** if it is the only link to some vertex.
- **The heaviest edge of a cycle is out,** if it is strictly the heaviest.
- **Union-find is quick.** Sorting takes most of the time in Kruskal.

## Quick revision points

- Spanning tree: n vertices, n − 1 edges, no cycle.
- Kruskal: cheapest safe edge anywhere.
- Prim: cheapest edge leaving the tree.
- Both are greedy.
- Kruskal: O(E log E).
- Different weights: unique MST.
- Same amount added to all edges: same MST.
- Complete graph: n^{n − 2} spanning trees.
