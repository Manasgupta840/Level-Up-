## Explanation

### Undirected graphs

A **connected component** is a largest possible group of vertices that can all reach each other. A vertex with no edges is a component by itself. A graph is connected if it has exactly one component.

To count components, start a BFS or DFS from any unvisited vertex, and repeat until all are visited. Each start is one component. The time is O(V + E). A **union-find** structure is another way, useful when edges arrive one at a time.

### Counting edges

For a simple undirected graph with n vertices and k components:

- With no cycles (a forest), it has exactly n − k edges.
- It always has at least n − k edges.
- It has at most (n − k)(n − k + 1) ÷ 2 edges, when one component holds all the extra vertices.

A graph with more than (n − 1)(n − 2) ÷ 2 edges must be connected. The largest graph that is not connected is a complete graph on n − 1 vertices with one vertex left alone.

### Directed graphs

In a **strongly connected component** (SCC), every vertex can reach every other along the arrows. A vertex that is on no cycle is an SCC by itself.

| Algorithm | Method |
| Kosaraju | Two DFS passes, one on the graph with all edges reversed |
| Tarjan | One DFS pass with a stack |

Both take O(V + E). If each SCC is shrunk to one point, the result is always a DAG.

### Weak points

- **Cut vertex (articulation point):** removing it increases the number of components.
- **Bridge:** an edge whose removal does the same.

## Worked example

**Part 1.** Vertices 1 to 9 with edges 1-2, 2-3, 1-3, 4-5 and 6-7. How many components?

{1, 2, 3}, {4, 5}, {6, 7}, {8} and {9}. **Answer: 5.** The edge 1-3 makes a cycle, so there is one edge more than n − k = 4.

**Part 2.** Find the strongly connected components.

```data
P→Q, Q→R, R→P, R→S, S→T, T→S, T→U
```

1. P → Q → R → P is a cycle, so {P, Q, R} is one.
2. From R we can reach S, but nothing leads back. S is not in the first group.
3. S → T → S is a cycle, so {S, T} is another.
4. U has no way out, so {U} is alone.

**Answer: 3 components.**

**Part 3.** How many edges make sure that any simple graph with 5 vertices is connected? The largest one that is not connected has 4 × 3 ÷ 2 = 6 edges. **Answer: 7.**

## Common exam traps

- **Do not forget isolated vertices.** They count as components even without edges.
- **"Can be connected" and "must be connected" differ.** n − 1 edges are enough to connect a graph, but do not guarantee it.
- **One-way reach is not enough for an SCC.** Both directions are needed.
- **Removing one edge adds at most one component.** Removing a vertex can add many.

## Quick revision points

- Component: all vertices can reach each other, and no more can be added.
- Forest with k components: n − k edges.
- Must be connected: more than (n − 1)(n − 2) ÷ 2 edges.
- Found with BFS, DFS or union-find.
- SCC: for directed graphs.
- Kosaraju: two DFS passes, one on the reversed graph.
- Tarjan: one DFS pass.
