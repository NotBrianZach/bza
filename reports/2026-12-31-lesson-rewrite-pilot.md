# One lesson rewritten: conditional probability

A sample to judge, not on the site. The current version is `conditional-probability`
in `frontend/lib/concepts/ontology-chance.ts`.

---

## Conditional probability

You will be able to: work out a probability when you already know something;
follow two draws in a row; and tell whether one event affects another.

### 1. When you know something, count only the cases that are left

Thirty people are at a film night.

|             | Glasses | No glasses | Total |
|-------------|--------:|-----------:|------:|
| Students    |       6 |          4 |    10 |
| Not students|       6 |         14 |    20 |
| Total       |      12 |         18 |    30 |

You pick one person at random. The chance they wear glasses is 12/30 = 2/5.

Now someone tells you the person is a student. What is the chance now?

1. **Who could it still be?** Only the 10 students. The other 20 are out.
2. **How many of those wear glasses?** 6.
3. **Divide.** 6/10 = 3/5.

Knowing they are a student raised the chance from 2/5 to 3/5.

We write this P(glasses | student), and read the bar as "given". In general:

> P(A | B) = P(A and B) / P(B)

Here that is (6/30) / (10/30) = 6/10, the same answer.

**Watch out: the order matters.** P(student | glasses) starts from the 12 people
with glasses. 6 of them are students, so it is 6/12 = 1/2, not 3/5.

**Try it.** In a class of 25, 15 play a sport, 10 play an instrument and 6 do both.
You meet someone who plays an instrument. What is the chance they play a sport?

*If you answered 6/15:* that starts from the sports players. You were told they
play an instrument, so start from those 10. *Answer: 3/5.*

### 2. Two draws in a row: multiply along the path

A bag holds 5 red and 3 blue balls. You take one, keep it out, then take another.
What is the chance both are red?

1. **First ball red:** 5 of the 8, so 5/8.
2. **Second ball red, now that a red one is gone:** 4 of the 7 left, so 4/7.
3. **Both:** 5/8 × 4/7 = 20/56 = 5/14.

The second fraction is a conditional probability: the chance of red *given* that
the first was red.

What about one of each colour? That can happen two ways, so work out each and add:
red then blue is 5/8 × 3/7 = 15/56, blue then red is 3/8 × 5/7 = 15/56.
Together, 30/56 = 15/28.

**Try it.** A drawer has 10 batteries and 4 are dead. You take two. What is the
chance exactly one works?

*If you answered 4/15:* you counted one order only. The dead one can come first or
second. *Answer: 8/15.*

### 3. Does one event affect the other?

Two events are **independent** when knowing one leaves the chance of the other
unchanged: P(A | B) = P(A). The same test, written another way, is
P(A and B) = P(A) × P(B).

Roll one die. Let A be "even" and B be "5 or more".

1. P(A) = 3/6 = 1/2.
2. If it is 5 or more, it is 5 or 6, and one of those is even: P(A | B) = 1/2.
3. Unchanged, so they are independent.

**Watch out: "cannot both happen" is not independent.** If a roll is even, the
chance that it is odd drops from 1/2 to 0. Knowing one tells you a great deal.

**Try it.** Roll two dice. Does knowing the first die is a 6 change the chance that
the total is 8? Give the chance of a total of 8 once you know the first die is a 6.

*If you answered 5/36:* that is the chance before you know anything.
*Answer: 1/6, up from 5/36, so the two are not independent.*
