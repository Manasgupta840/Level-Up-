## Explanation

A data mart is a **smaller store for one subject or department**, such as sales or finance. It is easier to understand and faster to query than the whole warehouse.

| | Data warehouse | Data mart |
| Scope | Whole organisation | One department or subject |
| Subjects | Many | Usually one |
| Size | Large | Smaller |
| Time to build | Longer | Shorter |

### Types

| Type | Source of its data |
| Dependent | The central warehouse |
| Independent | Operational systems directly, without a warehouse |
| Hybrid | Both |

Independent marts are quick to build. But if every department makes its own, their definitions differ, and their figures do not agree.

### Two ways to build

| | Inmon | Kimball |
| Direction | Top-down | Bottom-up |
| First step | A central, normalised warehouse | Data marts for business processes |
| Marts | Dependent on the warehouse | Together they form the warehouse |
| First results | Later | Sooner |
| Model | Normalised (3NF) core | Star schemas |

Kimball's marts fit together because they share **conformed dimensions**: the same customer, product and date tables with the same meaning everywhere. The plan that shows which process uses which dimension is called the **bus matrix**.

### Benefits

- Faster queries, as there is less data.
- Simple structure for one group of users.
- Access can be limited to that department.

## Worked example

A broker has three operational systems: trading, client accounts and complaints. Two departments want marts.

**Design A.** Sales builds its mart from the trading system. Support builds its own from the complaints system. Both are **independent**. Sales counts a client as "active" after one trade in a year. Support counts anyone with an open account. The two marts report 40,000 and 65,000 active clients, and nobody knows which is right.

**Design B.** All three systems feed a central warehouse, where "active client" is defined once. Both marts take their data from it, so they are **dependent**. Their figures agree.

**Design C.** Sales builds a mart first, with a well-defined client dimension. Support builds the next one and **uses the same client dimension**. This is Kimball's bottom-up approach with a conformed dimension. The figures agree, and the first mart is ready early.

**Conclusion:** A is fast but unsafe. B gives the most control. C is a good choice when results are needed soon.

## Common exam traps

- **A data mart does not hold more subjects than the warehouse.**
- **Independent does not mean better.** It means there is no central warehouse behind it.
- **Inmon is top-down, Kimball is bottom-up.** This pair is often swapped in questions.
- **A mart is not simply "small".** Its focus on one subject matters more than its size.
- **Without conformed dimensions, results from different marts cannot be compared.**

## Quick revision points

- Data mart: one subject or department.
- Dependent: from the warehouse.
- Independent: directly from the sources.
- Hybrid: both.
- Inmon: top-down, normalised core.
- Kimball: bottom-up, star schemas.
- Conformed dimensions let marts work together.
