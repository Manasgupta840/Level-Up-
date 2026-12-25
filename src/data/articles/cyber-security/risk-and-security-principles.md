## Explanation

### Key words

| Term | Meaning |
| Asset | Something of value, such as data |
| Threat | Something that could cause harm |
| Vulnerability | A weakness that can be exploited |
| Risk | The chance and effect of a threat using a weakness |
| Control | A measure that lowers risk |
| Residual risk | What remains after controls |

### Four ways to treat risk

- **Avoid:** stop the risky activity.
- **Reduce (mitigate):** add controls.
- **Transfer:** pass the cost on, for example by insurance.
- **Accept:** live with it, by a management decision.

### Measuring risk in money

- SLE (single loss expectancy) = asset value × exposure factor
- ARO = expected number of times each year
- ALE (annualised loss expectancy) = SLE × ARO

A control is worth buying if it lowers the ALE by more than it costs each year.

### Types of control

| By purpose | Example |
| Preventive | Locked door, firewall |
| Detective | CCTV recording, intrusion detection |
| Corrective | Restoring from a backup |
| Deterrent | Warning sign |
| Compensating | Extra review when duties cannot be split |

By nature, controls are **administrative** (policies, training), **technical** (encryption) or **physical** (guards).

### Principles

- **Least privilege:** only the access needed for the job.
- **Need to know:** only the information needed for the task.
- **Segregation of duties:** no one person controls a whole sensitive process.
- **Defence in depth:** many layers, so one failure is not enough.
- **Fail secure:** if a control breaks, access stays closed.
- **Zero trust:** no user or device is trusted by default, even inside the network. Always verify.

### Continuity

**RPO** (recovery point objective) is how much recent data may be lost, measured in time. **RTO** (recovery time objective) is how quickly service must return.

## Worked example

**Part 1.** A data centre is worth ₹80,00,000. A fire would destroy 40% of it and is expected once in 20 years. A sprinkler system costs ₹50,000 a year and would cut the damage to 10%. Is it worth it?

1. SLE = 80,00,000 × 0.40 = ₹32,00,000.
2. ARO = 1 ÷ 20 = 0.05.
3. ALE before = 32,00,000 × 0.05 = **₹1,60,000**.
4. New SLE = 80,00,000 × 0.10 = ₹8,00,000, so ALE after = **₹40,000**.
5. Saving = 1,60,000 − 40,000 = ₹1,20,000 a year, which is more than the cost of ₹50,000.

**Yes. The net benefit is ₹70,000 a year.**

**Part 2.** Backups run at 6 am, 2 pm and 10 pm. The server fails at 1 pm and works again at 4 pm.

- Data lost: changes since 6 am, which is **7 hours**. An RPO of 8 hours is met.
- Time without service: **3 hours**. An RTO of 2 hours is not met.

## Common exam traps

- **RPO looks back at data. RTO looks forward to recovery.**
- **"Once in 10 years" means ARO = 0.1,** not 10.
- **Insurance transfers the cost,** not the responsibility.
- **A threat is not a vulnerability.** A thief is a threat, and an unlocked door is a vulnerability.
- **CCTV can be deterrent and detective.** A recording mainly detects.
- **Residual risk is never exactly zero.**

## Quick revision points

- Risk = threat using a vulnerability, with its impact.
- Avoid, reduce, transfer, accept.
- SLE = value × exposure factor. ALE = SLE × ARO.
- Least privilege: minimum access.
- Segregation of duties: nobody does it all.
- Defence in depth: many layers.
- RPO: data loss. RTO: time to recover.
- Zero trust: always verify.
