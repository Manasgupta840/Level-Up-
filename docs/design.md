# Level Up design: Study, Leaderboard, AI

Updated 25 December 2026.

| Part | Status |
|---|---|
| 1. Study: articles, practice and notes per sub-topic | Built, with all 94 articles and a progress bar. The articles still need a review by a person |
| 2. Leaderboard | Built. It works once `firestore.rules` is published in Firebase |
| 3. AI | To be discussed next |

Everything must fit the free plans: Cloudflare Pages for the site and Firebase Spark for accounts and data. Spark has no server code of ours, so all work happens in the student's browser, guarded by `firestore.rules`.

Firestore's free limits: 50,000 reads, 20,000 writes and 20,000 deletes a day, 1 GiB stored, 10 GiB downloaded a month, and 1 MiB per document.

## 1. Study

### What the student sees

**Study page** (`/study`): a table that opens up under each main topic, with Read, Practice and Notes for every sub-topic.

**Sub-topic page** (`/study/<topic>/<sub-topic>`), with three sections:

- **Read:** the article, with a "Mark as read" button.
- **Practice:** this sub-topic's questions from all three levels together. Answers are the same ones used on the existing practice pages.
- **Notes:** one private note per sub-topic, saved automatically.

There are two levels only: topic, then sub-topic. Anything deeper is a heading inside the article. Questions link to their article with "Read this topic", but never during a mock test.

### Article format

Every article has these parts, in this order:

1. **Explanation:** the idea in simple words, under short headings.
2. **Worked example:** solved step by step.
3. **Common exam traps:** mistakes that cost marks.
4. **Quick revision points:** 5 to 10 lines to read before the exam.

Articles are original writing, never copied from books or websites. Each one is reviewed by a person before it is published.

### Where it is kept

| Data | Place |
|---|---|
| Articles | `src/data/articles/<topic>/<sub-topic>.md` in GitHub |
| Notes and read marks | The browser, and `users/{uid}/notes/{topic}__{sub-topic}` in Firestore when signed in |

### Rules it follows

- Each of the 94 sub-topics has a permanent `id` in `syllabus.json`. Names can change without losing notes.
- `scripts/questions.mjs` also checks articles, so a broken one stops the build.
- A note can have 10,000 characters and is sent a few seconds after typing stops. If two devices edit the same note, the latest edit wins.
- A guest's note is joined to the account's note at sign-in, so neither is lost.
- Notes are sent after answers, so a problem with a note never holds answers back.
- Only the owner can read or write a note. Deleting an account deletes its notes.

### Next

1. Try it and correct the article format.
2. A person who knows the subject reviews the 94 articles, starting with Programming Concepts (30 of 100 marks).

## 2. Leaderboard

### What the student sees

**Leaderboard page** (`/leaderboard`), one board per exam. SEBI Grade A is the first.

| Rank | Name | Solved | Correct | Incorrect | Accuracy |
|---|---|---|---|---|---|
| 1 | Asha | 240 | 198 | 42 | 83% |
| 2 | Ravi (you) | 260 | 190 | 70 | 73% |

- **Period:** last 7 days, last 30 days, or all time. Days follow Indian time.
- **Sort:** correct (default), solved or incorrect, by choosing the column. Ties go to the higher accuracy, and equal results share a rank.
- The first 100 students are shown. Students with no answers in the period are left out.
- The student's own row is always visible, even when it is far down.
- Guests are asked to sign in.

### Counting rules

- **Only the first attempt at each question counts.** The solution is shown after an answer is checked and "Try again" is allowed, so counting later attempts would let anyone reach 100%.
- Each question counts once, on the day it was first checked. "Start this level again" does not change the board.
- Answers given before this feature count with their current result, because the first attempt was not recorded.
- Mock tests do not count at first. They are kept only in the browser and are not synced.

Correct is the default sort because sorting by solved rewards quick guessing.

### Privacy

Today the privacy page promises that other students cannot see your progress. So:

- Joining is a choice. Nobody appears until they join and pick a display name of 2 to 24 characters that no one else on the board uses.
- Only the display name and daily counts are shared. Email, photo and individual answers are not.
- Leaving the board or deleting the account removes the entry.
- The privacy page is updated in the same release.

### How it works for free

One Firestore document per exam, `leaderboards/sebi-grade-a`, holds a small entry per student: display name, all-time counts, and counts for each of the last 30 days. The browser works out the periods, sorting and ranks.

| Option | Reads each time the board opens, with 200 students | Result |
|---|---|---|
| One document per student | 200 | About 250 openings use up the whole day's free reads |
| **One shared document per exam** | **1** | **Chosen** |

- Opening or reloading the page, or coming back to its tab, always fetches the current board. Nothing is reused, so a student who has just joined shows up straight away.
- Everyone who joined is listed. Students with no answers in the chosen period come last, without a rank.
- A student's entry is updated at most once every 2 minutes while they practise, or once a minute when they leave the page. Their own row is counted on their device, so they always see it up to date.
- A score is sent without the name, and the rules refuse an entry with no name. So a student who leaves on one device is not added again by another.
- Rules let a signed-in student change only their own entry, and limit its size and values.
- At a few hundred bytes per student, one document should hold well over 1,000 students. Beyond that it must be split.

### Known limit: cheating

Scores are counted in the browser, and the answers are in the site's public files. Someone technical could fake their own score, though not change anyone else's. This is fine for friendly motivation. Do not give prizes based on this board.

### Where the code is

| Part | File |
|---|---|
| Counting, ranking and name rules | `src/lib/board.ts` |
| First attempt (`f` and `ft` on each answer) | `src/lib/store.ts` |
| Sending and fetching | `src/lib/cloud.ts` |
| Page | `src/pages/Leaderboard.tsx` |
| Who can change what | `firestore.rules` |

To add another exam, give it its own `examId` in `syllabus.json` and add that id to the leaderboard rule.

Names are not checked for bad language. To remove one, delete that student's entry in `leaderboards/sebi-grade-a` in the Firebase console.

## 3. AI (later)

Not designed yet. What Google's pages said on 25 December 2026:

- The Gemini API has a free tier for some models, and Firebase AI Logic can use it on the Spark plan.
- Limits are per project, so all students would share one allowance. The exact numbers are shown only in Google AI Studio.
- Google may use free-tier content to improve its products, and people may read it. Students must be told not to enter personal information.
- The terms require users to be 18 or older, and do not allow apps likely to be used by under-18s. They describe the API as for professional or business use, not consumer use. Users in the EEA, Switzerland and the UK need the paid tier.

Sources: [pricing](https://ai.google.dev/gemini-api/docs/pricing), [rate limits](https://ai.google.dev/gemini-api/docs/rate-limits), [terms](https://ai.google.dev/gemini-api/terms), [Firebase AI Logic pricing](https://firebase.google.com/docs/ai-logic/pricing), [Firestore quotas](https://firebase.google.com/docs/firestore/quotas).
