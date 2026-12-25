## Explanation

| Algorithm | Finds | Negative edges? | Time |
| BFS | One source, unweighted graph | Not applicable | O(V + E) |
| Dijkstra | One source | No | O((V + E) log V) with a binary heap |
| Bellman-Ford | One source | Yes | O(VE) |
| Floyd-Warshall | All pairs | Yes | O(V^{3}) |

### Dijkstra

1. Set the source to 0 and all others to infinity.
2. Take the unfinished vertex with the smallest distance and finish it.
3. For each neighbour, check whether going through this vertex is shorter. This is called **relaxing** the edge.
4. Repeat until all are finished.

It is greedy. It assumes that a finished vertex can never get a shorter path later, which is only true when no edge is negative.

### Bellman-Ford

Relax **every** edge, V − 1 times. That is enough, because a shortest path has at most V − 1 edges. If one more round still improves a distance, there is a **negative cycle**, and no shortest path exists for the vertices it affects.

### Floyd-Warshall

This is dynamic programming. For each vertex k in turn, ask whether passing through k helps:

d[i][j] = min(d[i][j], d[i][k] + d[k][j])

The loop over k must be the **outermost**.

## Worked example

**Part 1.** Use Dijkstra from A.

```data
Undirected: A-B 2, A-C 7, B-C 3, B-D 8, C-D 1, C-E 9, D-E 4
```

| Finished | A | B | C | D | E |
| A | 0 | 2 | 7 | ∞ | ∞ |
| B | 0 | 2 | 5 | 10 | ∞ |
| C | 0 | 2 | 5 | 6 | 14 |
| D | 0 | 2 | 5 | 6 | 10 |
| E | 0 | 2 | 5 | 6 | 10 |

The order is A, B, C, D, E. The shortest distance to E is **10**, along A → B → C → D → E, although this path has the most edges.

**Part 2.** Why negative edges break Dijkstra.

```data
Directed: S→A 4, S→B 5, B→A -3, A→T 3
```

1. S gives A = 4 and B = 5.
2. A is finished with 4, and T becomes 7.
3. B is next. B → A would give 2, but A is already finished.
4. Dijkstra reports T = **7**. The true path S → B → A → T costs 5 − 3 + 3 = **5**.

Bellman-Ford gives the correct 5.

## Common exam traps

- **Dijkstra may be wrong with negative edges,** even without a negative cycle.
- **Fewest edges is not the same as smallest weight.**
- **In Dijkstra, choose the smallest total distance from the source,** not the smallest next edge.
- **Adding a constant to all edges does not repair negative ones.** It can change which path is shortest.
- **Bellman-Ford needs V − 1 rounds,** and one more to detect a negative cycle.

## Quick revision points

- Dijkstra: one source, no negative edges, greedy.
- Bellman-Ford: negative edges allowed, V − 1 rounds.
- Floyd-Warshall: all pairs, O(V^{3}), dynamic programming.
- Unweighted graph: BFS.
- Relaxing: test whether a route through a vertex is shorter.
- Extra improvement after V − 1 rounds: negative cycle.
