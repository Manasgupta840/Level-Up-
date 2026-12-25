## Explanation

**ETL** means Extract, Transform, Load. Extraction is the first step: reading data from the source systems, such as databases, files and web services.

### Full and incremental

| | Full extraction | Incremental extraction |
| Reads | All rows, every time | Only what changed since the last run |
| Speed | Slow for large tables | Fast |
| Load on the source | High | Low |
| Difficulty | Simple | Must find the changes |

### Finding the changes

**Change data capture (CDC)** means identifying inserts, updates and deletes in the source.

| Method | How it works | Finds deletes? |
| Timestamp | Rows with a change time after the last run | No, a deleted row is gone |
| Log-based | Reads the database's transaction log | Yes |
| Trigger | A trigger records each change | Yes |
| Snapshot comparison | Compares today's copy with yesterday's | Yes |

Log-based CDC puts the least load on the source tables. Triggers slow down every write. A **soft delete**, where a row is only marked as deleted, lets the timestamp method see it.

### Push and pull

In **pull**, the ETL tool asks the source for data. In **push**, the source sends it.

### Good practice

- Extract when the source is not busy, or use a copy of the database.
- Store the raw data in a **staging area** first, so that a later failure does not need a new extraction.
- Record the time and number of rows of each run.

## Worked example

The last extraction ran at 10:00 on 5 March. This is the source table now:

```data
id   name    city     changed_at
1    Asha    Pune     1 March 09:00
2    Ravi    Delhi    5 March 14:20
4    Meena   Surat    6 March 08:15
```

At the last run, the table had rows 1, 2 and 3. Ravi's city was then Mumbai. Row 3 has since been deleted.

**Timestamp method:** take rows with `changed_at` after 5 March 10:00.

- Row 2 (updated) and row 4 (new) are found.
- **Row 3 is missed.** The warehouse still shows it as a client.

**Snapshot comparison:**

| id | Yesterday | Today | Change |
| 1 | Asha, Pune | Asha, Pune | None |
| 2 | Ravi, Mumbai | Ravi, Delhi | Update |
| 3 | John, Agra | Missing | Delete |
| 4 | Missing | Meena, Surat | Insert |

All changes are found, but both copies must be read in full. Log-based CDC would find the same three changes without that cost. It would also catch a row that was changed twice, with both changes.

## Common exam traps

- **The timestamp method misses physical deletes.** This is a favourite question.
- **It works only if every change updates the timestamp.**
- **Snapshots show only the final state.** Changes in between are lost.
- **Extraction does not clean the data.** That is part of transformation.
- **Incremental extraction still needs one full extraction at the start.**

## Quick revision points

- ETL: Extract, Transform, Load.
- Extraction reads from the sources.
- Full: everything. Incremental: only changes.
- CDC finds inserts, updates and deletes.
- Timestamps miss deleted rows.
- Log-based CDC: complete, with little load on the source.
- Keep raw data in a staging area.
