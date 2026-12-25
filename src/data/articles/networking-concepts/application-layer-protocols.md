## Explanation

### Ports to remember

| Protocol | Port | Purpose |
| FTP | 21 control, 20 data | File transfer |
| SSH | 22 | Secure remote login |
| Telnet | 23 | Remote login without encryption |
| SMTP | 25 | Sending mail |
| DNS | 53 | Names to addresses |
| DHCP | 67 server, 68 client | Automatic addresses |
| HTTP | 80 | Web |
| POP3 | 110 | Downloading mail |
| IMAP | 143 | Reading mail kept on the server |
| HTTPS | 443 | Web with TLS |

### DNS

| Record | Maps |
| A, AAAA | Name to IPv4, name to IPv6 |
| CNAME | Alias to the real name |
| MX | Domain to its mail server |
| NS | Domain to its name server |
| PTR | Address to name |

In a **recursive** query, the server finds the full answer for you. In an **iterative** query, it replies with the next server to ask. DNS mostly uses UDP, and TCP for large answers and zone transfers.

### Email

SMTP **pushes** mail from the client to the server and between servers. POP3 usually downloads mail and removes it from the server. IMAP keeps it there, in step across devices. **MIME** allows pictures and attachments. SMTP commands include `HELO`, `MAIL FROM`, `RCPT TO` and `DATA`. A line with only a full stop ends the message.

### FTP

It uses **two connections**: control and data. In active mode, the server opens the data connection. In **passive** mode, the client opens it, which works better behind firewalls.

### HTTP

HTTP is **stateless**: each request stands alone. Cookies are used to remember a user.

| Code | Meaning |
| 200 | OK |
| 301, 302 | Moved permanently, moved for now |
| 304 | Not modified, use the cached copy |
| 400, 401, 403, 404 | Bad request, not signed in, forbidden, not found |
| 500, 503 | Server error, service unavailable |

- **GET** reads. **POST** submits data in the body. **PUT** replaces. **DELETE** removes.
- HTTP/1.1 keeps connections open by default. HTTP/2 sends many requests at once over one TCP connection. **HTTP/3 runs over QUIC**, which uses UDP.

## Worked example

A page has one HTML file and 3 small pictures on the same server. Ignore the time to send the files. How many round trips (RTT) are needed?

**Non-persistent, one at a time.** Each object needs 1 RTT to open the connection and 1 RTT for request and reply. There are 4 objects: 4 × 2 = **8 RTT**.

**Persistent, without pipelining.** One RTT opens the connection. Then each object takes 1 RTT: 1 + 4 = **5 RTT**.

**Persistent, with pipelining.** One RTT opens the connection, one fetches the HTML, and one fetches all 3 pictures together: **3 RTT**.

**The path of an email.** Asha writes to Ravi:

1. Asha's app sends it to her mail server with **SMTP**.
2. Her server asks **DNS** for the MX record of Ravi's domain.
3. Her server sends it to Ravi's server with **SMTP**.
4. Ravi's app reads it with **IMAP** or **POP3**.

## Common exam traps

- **SMTP sends, POP3 and IMAP receive.**
- **401 and 403 differ.** 401 means not authenticated. 403 means not allowed.
- **Port 20 is for FTP data in active mode only.**
- **MX gives a mail server's name,** which then needs its own address lookup.
- **Count the HTML file as an object** in round-trip questions.
- **GET puts data in the address,** so it must not carry passwords.

## Quick revision points

- HTTP 80, HTTPS 443, DNS 53, SMTP 25, SSH 22.
- FTP: 21 control, 20 data.
- POP3 110, IMAP 143.
- MX: mail server record.
- HTTP is stateless.
- 404 not found, 304 use the cache.
- Non-persistent HTTP: 2 RTT for each object.
- HTTP/3 uses QUIC over UDP.
