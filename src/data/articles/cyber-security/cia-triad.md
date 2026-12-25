## Explanation

Information security has three main goals, together called the **CIA triad**.

| Goal | Meaning | Typical controls | Typical attacks |
| Confidentiality | Only authorised people can read the data | Encryption, access control | Sniffing, data theft |
| Integrity | Data is correct and not changed without permission | Hashing, digital signatures | Tampering |
| Availability | Systems work when they are needed | Backups, spare servers, load balancing | Denial of service |

### Related goals

- **Authentication:** proving who someone is.
- **Authorisation:** deciding what they may do.
- **Accountability:** being able to trace actions to a person, using logs.
- **Non-repudiation:** a person cannot later deny an action. Digital signatures give this.

### Security models

| Model | Protects | Rules |
| Bell-LaPadula | Confidentiality | No read up, no write down |
| Biba | Integrity | No read down, no write up |
| Clark-Wilson | Integrity in business | Changes only through approved programs, with duties separated |
| Brewer-Nash (Chinese wall) | Conflicts of interest | Seeing one client's data blocks access to its competitors |

In Bell-LaPadula, a user with Secret clearance cannot read Top Secret files, and cannot write to a Public file, because secrets could leak into it.

### Measuring availability

Availability = uptime ÷ total time. It can also be written as MTBF ÷ (MTBF + MTTR), where MTBF is the average time between failures and MTTR is the average time to repair.

Independent parts that **must all work** (in series) multiply their availabilities. With **spare copies** (in parallel), multiply the chances of failure instead.

## Worked example

**Part 1.** Which goal is broken?

| Event | Goal |
| A laptop with unencrypted client data is stolen and read | Confidentiality |
| A trader's order is changed from 100 to 1000 on its way | Integrity |
| A flood of traffic takes the trading site offline | Availability |
| Ransomware encrypts the only copy of the records | Availability |
| An investor denies having placed an order | Non-repudiation |

If the ransomware group also copies the records, confidentiality is broken too.

**Part 2.** A service promises 99.95% availability. How much downtime is allowed in a 30-day month?

1. 30 days = 30 × 24 × 60 = 43,200 minutes.
2. Allowed downtime = 0.05% of 43,200 = **21.6 minutes**.

**Part 3.** A web server and a database are each available 99% of the time, and both are needed. The service is available 0.99 × 0.99 = **98.01%** of the time. With two web servers, where one is enough, the web part alone reaches 1 − 0.01 × 0.01 = **99.99%**.

## Common exam traps

- **Encryption alone does not guarantee integrity.** An attacker may change encrypted data without being able to read it.
- **Backups are mainly for availability,** not confidentiality.
- **Bell-LaPadula and Biba are opposites.** BLP is "no read up", Biba is "no read down".
- **In this triad, A stands for availability,** not authentication or authorisation.
- **A hash alone does not give non-repudiation.** A digital signature does.

## Quick revision points

- CIA: confidentiality, integrity, availability.
- Encryption → confidentiality.
- Hashing → integrity.
- Redundancy and backups → availability.
- DoS attacks availability.
- Non-repudiation: cannot deny it later.
- Bell-LaPadula: confidentiality. Biba: integrity.
- Availability = uptime ÷ total time.
