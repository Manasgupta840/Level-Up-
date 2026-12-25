## Explanation

### Transaction commands (TCL)

| Command | What it does |
| COMMIT | Makes all changes of the transaction permanent |
| ROLLBACK | Undoes all changes since the last commit |
| SAVEPOINT s | Marks a point inside the transaction |
| ROLLBACK TO s | Undoes only the changes after that point |

After `ROLLBACK TO s`, the transaction is still open. You must still commit or roll back what came before.

Many databases start in **autocommit** mode, where each statement is committed by itself. In Oracle and MySQL, a DDL statement such as `CREATE TABLE` also commits the open transaction.

### Permission commands (DCL)

```sql
GRANT SELECT, UPDATE ON Item TO asha;
GRANT SELECT ON Item TO ravi WITH GRANT OPTION;
REVOKE UPDATE ON Item FROM asha;
```

- **Privileges** include `SELECT`, `INSERT`, `UPDATE`, `DELETE`, `REFERENCES` and `EXECUTE`.
- **`WITH GRANT OPTION`** lets the user pass the privilege on to others.
- **`TO PUBLIC`** gives it to everyone.
- **Roles** group privileges. Grant a privilege to a role, then the role to users.

When a privilege is taken back:

- `CASCADE` also removes it from everyone who received it through that user.
- `RESTRICT` refuses if others depend on it.

A user keeps a privilege that also came from someone else.

## Worked example

**Part 1.** The table starts empty and autocommit is off. Which rows exist at the end?

```transaction
INSERT row 1
COMMIT
INSERT row 2
SAVEPOINT a
INSERT row 3
ROLLBACK TO a
INSERT row 4
COMMIT
```

1. Row 1 is committed and is safe.
2. Row 2 is inserted, then savepoint a is set.
3. Row 3 is undone by `ROLLBACK TO a`. Row 2 came before the savepoint, so it stays.
4. Row 4 is inserted, and the commit saves rows 2 and 4.

**Answer: rows 1, 2 and 4.**

**Part 2.** The owner grants SELECT to Asha and to Meena, both WITH GRANT OPTION. Both of them grant it to Ravi. The owner then revokes it from Asha with CASCADE. Can Ravi still read the table?

**Yes.** Asha loses the privilege, and so does the grant she made. Ravi still holds the one from Meena.

## Common exam traps

- **ROLLBACK TO a savepoint does not end the transaction.** Work before the savepoint is neither saved nor lost yet.
- **ROLLBACK cannot undo a commit.**
- **DDL can commit without warning.** In Oracle, an insert followed by `CREATE TABLE` can no longer be rolled back.
- **GRANT and REVOKE are DCL.** COMMIT and ROLLBACK are TCL.
- **Giving a privilege does not include passing it on.** That needs WITH GRANT OPTION.

## Quick revision points

- TCL: COMMIT, ROLLBACK, SAVEPOINT.
- DCL: GRANT, REVOKE.
- COMMIT makes changes permanent.
- ROLLBACK TO s undoes only what came after s.
- WITH GRANT OPTION lets a user pass on a privilege.
- REVOKE ... CASCADE removes passed-on grants too.
- Roles make permissions easier to manage.
