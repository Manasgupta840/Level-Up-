## Explanation

An information systems audit evaluates whether systems **protect assets, keep data integrity and help the organisation reach its goals** efficiently.

An **internal** audit is done by the organisation's own staff, who should report to the audit committee. An **external** audit is done by an independent outside party. The key quality of any auditor is **independence**.

### Stages

1. Plan, based on risk.
2. Understand and evaluate the controls.
3. Test and collect evidence.
4. Report the findings.
5. Follow up.

In a **risk-based** audit, most effort goes to the areas with the highest risk.

### Audit risk

Audit risk = inherent risk × control risk × detection risk

| Risk | Meaning |
| Inherent | An error exists, assuming there are no controls |
| Control | The controls do not prevent or find it |
| Detection | The auditor's own tests do not find it |

The auditor can change only detection risk, by testing more or less.

### Two kinds of test

| | Compliance test | Substantive test |
| Question | Do the controls work? | Is the data correct? |
| Example | Were changes approved? | Recalculate interest |
| Sampling | Attribute: how often? | Variable: how much? |

If controls are strong, less substantive testing is needed.

### Tools and trails

- An **audit trail** records who did what and when.
- **CAATs** are computer-assisted audit techniques, such as audit software and test data.
- **Continuous auditing** checks transactions as they happen, for example with an embedded audit module.

### Standards

| Name | Subject |
| ISO/IEC 27001 | Requirements for an information security management system |
| ISO/IEC 27002 | Guidance on security controls |
| COBIT | Governance and management of IT |
| ITIL | Management of IT services |

## Worked example

**Part 1.** Inherent risk is 60% and control risk is 40%. The auditor accepts an audit risk of 6%. What detection risk can be planned?

1. 0.06 = 0.60 × 0.40 × detection risk.
2. Detection risk = 0.06 ÷ 0.24 = 0.25, which is **25%**.

If the controls turn out to be weaker, with a control risk of 80%, then detection risk must fall to 0.06 ÷ 0.48 = **12.5%**. The auditor has to test more.

**Part 2.** An auditor takes 50 program changes and finds that 4 had no approval.

- This is a **compliance test** using attribute sampling. The deviation rate is 4 ÷ 50 = 8%.
- If the tolerable rate is 5%, the auditor cannot rely on this control and does more substantive testing.

**Part 3.** One person writes programs and also moves them to the live system. The problem is **lack of segregation of duties**: unauthorised code could go live unseen. If the team is too small to split the work, a compensating control is an independent review of all changes.

## Common exam traps

- **Weak controls mean more substantive testing,** not less.
- **Detection risk is the only part the auditor controls.** Inherent and control risk are assessed.
- **ISO 27001 has requirements and can be certified.** ISO 27002 gives guidance.
- **No written procedures does not mean stop.** First find out and evaluate what people really do.
- **An auditor should not design or run the controls being audited.** That harms independence.
- **Attribute sampling counts yes or no. Variable sampling estimates amounts.**

## Quick revision points

- Audit: assets, integrity, goals.
- Most important quality: independence.
- Audit risk = inherent × control × detection.
- Compliance test: controls. Substantive test: data.
- Attribute → compliance. Variable → substantive.
- CAATs: computer-assisted audit techniques.
- ISO/IEC 27001: security management system.
- Audit trail: who, what, when.
