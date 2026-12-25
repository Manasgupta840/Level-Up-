## Explanation

### Symmetric and asymmetric

| | Symmetric | Asymmetric |
| Keys | One shared key | A public and private key pair |
| Speed | Fast | Slow |
| Main problem | Sharing the key safely | Heavy calculation |
| Examples | AES, 3DES, ChaCha20 | RSA, ECC, Diffie-Hellman |
| Keys for n people | n(n − 1) ÷ 2 | n pairs |

AES has a block of 128 bits and keys of 128, 192 or 256 bits. DES has a 56-bit key and is no longer safe.

### Which key to use

| Goal | Key used by the sender | Key used by the receiver |
| Confidentiality | Receiver's public key | Receiver's private key |
| Digital signature | Sender's private key | Sender's public key |

**Hybrid encryption**, as in TLS, uses public key methods to agree on a key, and then a fast symmetric cipher for the data.

### Hash functions

A hash turns any input into a fixed-size value. It is **one-way**, and it should be infeasible to find two inputs with the same hash. SHA-256 gives 256 bits. MD5 and SHA-1 are broken for this purpose.

For passwords, add a random **salt** and use a slow function, such as bcrypt or Argon2.

### Signature, MAC and certificate

- A **digital signature** is made from the hash of a message with the private key. It gives integrity, authentication and non-repudiation.
- An **HMAC** uses a shared secret key. It gives integrity and authentication, but not non-repudiation, since both sides could have made it.
- A **certificate** links a public key to an owner and is signed by a **certificate authority (CA)**.

### RSA

1. Choose primes p and q. n = p × q and φ = (p − 1)(q − 1).
2. Choose e with no common factor with φ.
3. Find d so that e × d leaves remainder 1 when divided by φ.
4. Encrypt: c = m^{e} mod n. Decrypt: m = c^{d} mod n.

### Diffie-Hellman

Two people agree on a shared secret over an open channel. By itself it does not prove who the other side is, so it can suffer a man-in-the-middle attack.

## Worked example

**Part 1. RSA with p = 5, q = 11 and e = 3.**

1. n = 55 and φ = 4 × 10 = 40.
2. We need 3 × d to leave 1 when divided by 40. 3 × 27 = 81 = 2 × 40 + 1, so **d = 27**.
3. Encrypt m = 8: 8^{3} = 512, and 512 mod 55 = **17**.
4. Decrypting, 17^{27} mod 55 gives 8 again.

**Part 2. Diffie-Hellman with p = 17 and g = 3.** A chooses 5 and B chooses 6.

1. A sends 3^{5} mod 17 = 243 mod 17 = 5.
2. B sends 3^{6} mod 17 = 729 mod 17 = 15.
3. A works out 15^{5} mod 17 = 2. B works out 5^{6} mod 17 = 2.

**The shared secret is 2.**

**Part 3.** 20 people who talk in pairs need 20 × 19 ÷ 2 = **190** symmetric keys, or only **20** key pairs.

## Common exam traps

- **Encrypt with the receiver's public key. Sign with your own private key.**
- **A signature does not hide the message.**
- **Hashing is not encryption.** There is no key and no way back.
- **Use φ, not n, to find d** in RSA.
- **A salt is not secret.** Its job is to make equal passwords give different hashes.
- **Diffie-Hellman exchanges keys.** It does not encrypt messages itself.

## Quick revision points

- Symmetric: one key, fast. Asymmetric: two keys, slow.
- AES keys: 128, 192, 256 bits.
- RSA, ECC and Diffie-Hellman are public key methods.
- Hash: one-way, fixed size.
- Signature: sender's private key.
- HMAC: no non-repudiation.
- CA signs certificates.
- Pairs of n people: n(n − 1) ÷ 2 symmetric keys.
