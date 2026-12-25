## Explanation

### Four steps

1. **Identification:** you say who you are, such as a user name.
2. **Authentication:** you prove it, such as with a password.
3. **Authorisation:** the system decides what you may do.
4. **Accounting:** your actions are recorded.

### Authentication factors

| Factor | Examples |
| Something you know | Password, PIN |
| Something you have | Phone, smart card, hardware token |
| Something you are | Fingerprint, face, iris |

**Multi-factor authentication (MFA)** uses at least two **different** factors.

**Single sign-on (SSO)** lets you log in once and use several applications. It is convenient, but if the one account is stolen, everything it opens is at risk.

### Common protocols

| Protocol | Use |
| Kerberos | SSO inside a network, based on tickets |
| SAML | SSO between organisations, based on XML |
| OAuth 2.0 | Letting an app use your data without your password (authorisation) |
| OpenID Connect | Login, built on OAuth 2.0 |
| RADIUS, TACACS+ | Central login for network access and devices |

### Access control models

| Model | Who decides |
| Discretionary (DAC) | The owner of the resource |
| Mandatory (MAC) | The system, using labels such as Secret |
| Role-based (RBAC) | The user's role in the organisation |
| Attribute-based (ABAC) | Rules on user, resource, time, place |

In RBAC, permissions are given to roles, and users are given roles. When someone changes jobs, only the role changes.

### Biometrics

- **FAR** (false acceptance rate): impostors who are let in.
- **FRR** (false rejection rate): real users who are refused.
- **CER** or **EER:** the point where FAR equals FRR. A lower value means a more accurate system.

A stricter setting lowers FAR and raises FRR.

## Worked example

**Part 1.** Is this multi-factor?

| Login | Factors | MFA? |
| Password and PIN | Know, know | No |
| Smart card and PIN | Have, know | Yes |
| Fingerprint and face | Are, are | No |
| Password and code from a phone app | Know, have | Yes |

**Part 2.** A fingerprint system is tested with 2000 attempts by real users and 1000 by impostors. 60 real users are refused and 5 impostors are let in.

1. FRR = 60 ÷ 2000 = **3%**.
2. FAR = 5 ÷ 1000 = **0.5%**.
3. FAR is lower than FRR, so the setting is stricter than the equal error point. That suits a server room, where letting in an impostor is worse than asking someone to try again.

**Part 3.** An office has 200 clerks who need the same 15 permissions. Without roles, 200 × 15 = 3000 separate grants are needed. With one role, there are 15 permissions for the role and 200 role assignments: **215** in all.

## Common exam traps

- **Two passwords are not two factors.** The factors must be of different kinds.
- **Authentication comes before authorisation.** The first asks who, the second asks what.
- **OAuth is about authorisation.** OpenID Connect adds login.
- **A false acceptance is the more dangerous error for security.** A false rejection is a nuisance.
- **In MAC, even the owner cannot change the rules.**
- **MAC has two meanings.** In networks, it is an address or a message code.

## Quick revision points

- Factors: know, have, are.
- MFA needs different factors.
- SSO: one login, many applications.
- RBAC: permissions → roles → users.
- DAC: owner decides. MAC: labels decide.
- FAR: wrong person let in. FRR: right person refused.
- CER: FAR = FRR, and lower is better.
- Kerberos uses tickets.
