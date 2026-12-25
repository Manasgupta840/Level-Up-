## Explanation

Security belongs in **every phase** of development. Fixing a problem in the design is far cheaper than after release.

| Phase | Security work |
| Requirements | State security needs |
| Design | Threat modelling, such as STRIDE |
| Coding | Secure coding, code review, SAST |
| Testing | DAST, fuzzing, penetration testing |
| Operation | Patches, monitoring |

**STRIDE** stands for spoofing, tampering, repudiation, information disclosure, denial of service and elevation of privilege.

### Common weaknesses

| Weakness | Cause | Main defence |
| SQL injection | Input becomes part of a query | Prepared statements with bound parameters |
| Cross-site scripting (XSS) | Input is shown as code in a page | Output encoding |
| CSRF | A logged-in browser is made to send a request | Anti-CSRF tokens, SameSite cookies |
| Buffer overflow | Writing past the end of memory | Bounds checks, safe languages |
| Race condition | Something changes between check and use | Do both in one step |

**Stored** XSS is saved on the server and hits everyone who opens the page. **Reflected** XSS comes back from a link the victim clicks. **DOM-based** XSS happens inside the browser's own script.

### Testing

- **White box** testing knows the code, **black box** does not, and **grey box** knows a part.
- **SAST** reads source code without running it. **DAST** tests the running application from outside.
- **Fuzzing** sends random or malformed input to find crashes.
- **Regression testing** checks that old features still work after a change.
- **Penetration testing** is an authorised simulated attack.

### OWASP Top 10:2025

1. Broken access control
2. Security misconfiguration
3. Software supply chain failures
4. Cryptographic failures
5. Injection
6. Insecure design
7. Authentication failures
8. Software or data integrity failures
9. Security logging and alerting failures
10. Mishandling of exceptional conditions

Numbers 3 and 10 are the new categories. Number 3 widens the older "vulnerable and outdated components". Server-side request forgery, a separate entry in 2021, is now part of number 1.

## Worked example

A search page builds this query by joining text:

```sql
SELECT name FROM products WHERE hidden = 0 AND id = <input>
```

**What does the input `5 OR 1=1` do?** The query becomes:

```sql
SELECT name FROM products WHERE hidden = 0 AND id = 5 OR 1=1
```

`AND` is done before `OR`, so the condition reads (hidden = 0 AND id = 5) OR (1 = 1). It is always true. **All products are shown, even hidden ones.**

**The fix** is to keep code and data apart:

```java
PreparedStatement p = con.prepareStatement(
    "SELECT name FROM products WHERE hidden = 0 AND id = ?");
p.setInt(1, id);
```

The query is fixed before the value arrives, so the input can never become SQL. As a second layer, check that the input is a number, and give the database account few rights.

## Common exam traps

- **Input validation helps, but prepared statements are the main defence** against SQL injection.
- **XSS attacks the user's browser. SQL injection attacks the database.**
- **CSRF uses the victim's login.** It does not need to steal the password.
- **SAST does not run the program. DAST does.**
- **Passwords should be hashed with a salt,** not encrypted.
- **Penetration testing needs written permission.** Without it, it is an attack.

## Quick revision points

- Security in every phase of development.
- SQL injection: use prepared statements.
- XSS: encode output.
- CSRF: use tokens.
- STRIDE: threat modelling at design time.
- SAST: source code. DAST: running application.
- Fuzzing: malformed input.
- OWASP 2025 number 1: broken access control.
