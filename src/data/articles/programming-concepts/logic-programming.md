## Explanation

In logic programming, you state **what is true**, and the system finds the answers. A program is a set of facts and rules, and you run it by asking a query. Prolog is the best-known language.

```prolog
parent(ravi, asha).          % a fact
parent(asha, kiran).
grandparent(X, Z) :- parent(X, Y), parent(Y, Z).   % a rule
?- grandparent(ravi, W).     % a query
```

### Reading Prolog

| Symbol | Meaning |
| `:-` | if |
| `,` | and |
| `;` | or |
| `\+` | not provable |
| `_` | a value we do not need |
| `!` | cut: do not go back past this point |

Names that start with a **capital letter** or `_` are variables. Names in small letters are constants.

### How it finds answers

**Unification** makes two terms equal by giving values to variables. Prolog then tries clauses from top to bottom and goals from left to right. This is **depth-first search with backtracking**: if a goal fails, it returns to the last choice and tries the next one.

The **cut** `!` keeps the choices made so far and stops other clauses of the same predicate from being tried.

**Negation as failure:** `\+ G` succeeds when G cannot be proved. It means "not known", not "proved false".

### Numbers

- `=` only unifies. `X = 2 + 3` gives X the unsolved term `2+3`.
- `is` works out the right side. `X is 2 + 3` gives 5.
- `=:=` compares two worked-out values.

### Lists

`[H|T]` splits a list into its first element H and the rest T, which is always a list.

### Logic behind it

A **Horn clause** has at most one positive literal. **Resolution** combines two clauses: from (A ∨ B) and (¬A ∨ C) we get B ∨ C.

## Worked example

```prolog
total([], 0).
total([H|T], S) :- total(T, R), S is R + H.

?- total([4, 1, 7], S).
```

1. [4, 1, 7] does not match [], so the second clause is used with H = 4 and T = [1, 7].
2. It must first solve total([1, 7], R). That needs total([7], ...), which needs total([], ...).
3. The first clause gives total([], 0).
4. Coming back: 0 + 7 = 7, then 7 + 1 = 8, then 8 + 4 = 12.

**Answer: S = 12.**

**A cut example:**

```prolog
q(1).
q(2).
q(3) :- !.
q(4).
```

`?- q(X).` gives X = 1, X = 2 and X = 3. The cut in the third clause then stops the search, so 4 is never found.

## Common exam traps

- **`X is X + 1` never succeeds.** If X has a value, the two sides differ. If it has none, there is an error.
- **`=` does no arithmetic.**
- **The tail of a list is a list.** For [a, b], T is [b], not b.
- **Order matters.** Putting a recursive rule before its base case can cause an endless search.
- **`append(X, Y, L)` can run backwards.** It gives every way to split L, which is n + 1 ways for n elements.
- **A capital letter at the start makes a variable.** `Asha` is a variable, `asha` is a constant.

## Quick revision points

- Program = facts + rules. Run it with a query.
- `:-` is if, `,` is and.
- Variables start with a capital letter or `_`.
- Search: depth first, with backtracking.
- Unification matches terms.
- `is` calculates, `=` does not.
- `\+` is negation as failure.
- `!` stops backtracking.
- Horn clause: at most one positive literal.
