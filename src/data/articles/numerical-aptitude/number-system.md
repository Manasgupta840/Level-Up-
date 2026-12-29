## Explanation

A **factor** divides a number exactly. A **multiple** is what you get by multiplying it. A **prime** has exactly two factors, 1 and itself. 1 is not prime, and 2 is the only even prime.

### Divisibility tests

| Divisor | Test |
| 3 or 9 | Sum of digits is divisible by 3 or 9 |
| 4 | Last two digits are divisible by 4 |
| 8 | Last three digits are divisible by 8 |
| 11 | Difference of the sums of alternate digits is 0 or a multiple of 11 |

For 6, 12 or 15, test two factors that share no common factor, such as 3 and 4 for 12.

### HCF and LCM

- **HCF:** the largest number that divides all the given numbers. Take common primes with their lowest powers.
- **LCM:** the smallest number that all of them divide. Take all primes with their highest powers.
- For two numbers, HCF × LCM = product of the numbers.
- For fractions, HCF = HCF of numerators ÷ LCM of denominators, and LCM = LCM of numerators ÷ HCF of denominators.

### Unit digits and remainders

Unit digits of powers repeat in cycles. The cycle for 2, 3, 7 and 8 has length 4, for 4 and 9 it has length 2, and 0, 1, 5 and 6 never change.

The number of zeros at the end of n! is n ÷ 5 + n ÷ 25 + n ÷ 125 and so on, keeping only whole parts.

## Worked example

**Find the smallest number that leaves a remainder of 3 when divided by 8, 12 and 20, and is divisible by 9.**

1. 8 = 2^{3}, 12 = 2^{2} × 3 and 20 = 2^{2} × 5, so the LCM is 120.
2. The number has the form 120k + 3.
3. Its digits must add up to a multiple of 9. For k = 1, 123 gives 6. For k = 2, 243 gives 9.
4. The answer is **243**.

## Common exam traps

- **"Greatest number that divides"** asks for the HCF. "Ring together" or "smallest number divisible by" asks for the LCM.
- **HCF × LCM = product** works for two numbers only, not three.
- **Unequal remainders:** if each remainder is less than its divisor by the same amount, subtract that amount from the LCM.
- **Cycle position 0** means the last digit of the cycle, not the first.

## Quick revision points

- 1 is not prime, 2 is the only even prime.
- HCF uses lowest powers, LCM uses highest powers.
- HCF × LCM = a × b.
- Same remainder r: LCM + r.
- Unit digit: divide the power by 4 and use the remainder.
- Zeros in n!: count the fives.
