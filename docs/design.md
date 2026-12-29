# Level Up design: Study, Leaderboard, AI, Analytics

Updated 29 December 2026.

| Part | Status |
|---|---|
| 1. Study: articles, practice and notes per sub-topic | Built, with 94 SEBI articles, 50 IB articles and a progress bar. The articles and the IB questions still need a review by a person |
| 2. Leaderboard | Built. It works once `firestore.rules` is published in Firebase |
| 3. AI | To be discussed next |
| 4. Analytics | Built. Study time syncs once `firestore.rules` is published in Firebase |
| Two exams: SEBI Grade A and IB ACIO | Built. The IB leaderboard works once the new `firestore.rules` is published |

Everything must fit the free plans: Cloudflare Pages for the site and Firebase Spark for accounts and data. Spark has no server code of ours, so all work happens in the student's browser, guarded by `firestore.rules`.

Firestore's free limits: 50,000 reads, 20,000 writes and 20,000 deletes a day, 1 GiB stored, 10 GiB downloaded a month, and 1 MiB per document.

## Several exams

The home address `/` asks which exam to open. Each exam then has its own part of the address, `/sebi-grade-a/...` or `/ib-acio/...`, and no page inside it shows anything from the other exam.

**How it works:** one exam per page load. `src/lib/data.ts` reads the exam from the address and gives every page only that exam's topics and pattern. Changing exam loads the site again. Addresses from before there were several exams go to SEBI Grade A.

| Data | How exams are kept apart |
|---|---|
| Answers, saved questions, notes, reading time | By topic id, which is unique across exams. Syncing brings every exam at once |
| "Continue" link | One place per exam |
| Study minutes per day | IB days are stored as `ib-acio/<day>`. SEBI days have no prefix, as before |
| Mock papers | An `exam` field. Papers without one belong to SEBI. Each exam has its own list, limits and running paper |
| Leaderboard | One document and one membership per exam. Signing out clears both, and deleting the account removes both entries |
| Account, theme and daily goal | Shared |

README explains how to add an exam.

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

- Each sub-topic has a permanent `id` in its exam file. Names can change without losing notes.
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

**Leaderboard page** (`/leaderboard`), one board per exam. A student joins each board separately.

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
- Each question counts once, on the day it was first checked. "Reset answers" does not change the board.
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

One Firestore document per exam, such as `leaderboards/sebi-grade-a`, holds a small entry per student: display name, all-time counts, and counts for each of the last 30 days. The browser works out the periods, sorting and ranks.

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

To add another exam, add its `examId` to the leaderboard rule.

Names are not checked for bad language. To remove one, delete that student's entry in `leaderboards/<exam id>` in the Firebase console.

## 3. AI (later)

Not designed yet. What Google's pages said on 25 December 2026:

- The Gemini API has a free tier for some models, and Firebase AI Logic can use it on the Spark plan.
- Limits are per project, so all students would share one allowance. The exact numbers are shown only in Google AI Studio.
- Google may use free-tier content to improve its products, and people may read it. Students must be told not to enter personal information.
- The terms require users to be 18 or older, and do not allow apps likely to be used by under-18s. They describe the API as for professional or business use, not consumer use. Users in the EEA, Switzerland and the UK need the paid tier.

Sources: [pricing](https://ai.google.dev/gemini-api/docs/pricing), [rate limits](https://ai.google.dev/gemini-api/docs/rate-limits), [terms](https://ai.google.dev/gemini-api/terms), [Firebase AI Logic pricing](https://firebase.google.com/docs/ai-logic/pricing), [Firestore quotas](https://firebase.google.com/docs/firestore/quotas).

## 4. Analytics

The Analytics page (`/analytics`) answers three questions: how ready am I, what am I forgetting, and what should I study next. Progress still shows what has been done.

### What counts

The first result of each question, and later ones at least a day apart. A quick "Try again" after reading the solution does not count. Answered mock questions count by the same rule, and blanks do not. An answer keeps its first (`f`, `ft`), previous (`p`, `pt`) and current result, so resetting a set for revision does not lose them. Older results in between are not kept.

### Formulas

| Result | How |
|---|---|
| Chance of a right answer | `g + (1 - g) / (1 + e^-(skill - difficulty))`. `g` is the chance of a lucky guess: 0.2 with SEBI's 5 options and 0.25 with IB's 4. Difficulty is -1, 0 or 1 for easy, medium or hard |
| Skill | The average that fits the answers (item response theory, EAP). A sub-topic starts from its topic, and a topic from the student, so a few lucky answers do not look strong |
| Exam score | For each topic: questions in the paper x the marks expected from one question: 2.5 x chance - 0.5 for SEBI, and 1.25 x chance - 0.25 for IB. The range holds about 80% of papers, including luck. Needs 30 answers in 3 topics |
| Score by week | The same estimate for each of the last 8 weeks, from only the results up to the end of that week. Weeks without enough answers stay empty |
| Recall | `(1 + 19/81 x days / memory)^-0.5`, the FSRS curve. Memory starts at 3 days, grows 2.5 times after each separate day with 60% or more right, and starts again after a bad day |
| Marks to gain | The sub-topic's share of the paper x (2.5 for SEBI, 1.25 for IB) x (chance when strong - chance now) |

Under 50% on a medium question is weak, 75% or more is strong, and a known sub-topic is due for revision when recall is under 90%. A weak one comes back 2 days after the last practice, at the top of the same list. The 2 days is our own choice. A sub-topic is never both there and in "What to study next". The Home page shows how many are due.

The difficulty steps, spreads, memory growth and limits are starting values, not measured from our students. On simulated students, the 80% range held 77% to 85% of papers. That tests the calculation, not real exam results.

### Study time

- Counted on article and practice pages while the page is visible and was used in the last 2 minutes. Time before this feature is unknown.
- Kept in the browser, and in one document, `users/{uid}/time/total`, when signed in. Only new seconds are sent and Firestore adds them, so two devices never overwrite each other.
- Sent after 2 minutes of new study with the next saved answer, or after 30 seconds when leaving the page. A problem here never holds answers back.
- If the connection breaks just after a save, those few minutes could be counted twice.

### Where the code is

| Part | File |
|---|---|
| Formulas, free of browser code | `src/lib/analytics.ts` |
| Timer, study time and daily goal | `src/lib/time.ts` |
| Syncing | `src/lib/cloud.ts` |
| Gathering results, for Analytics and Home | `src/lib/insights.ts` |
| Page and charts | `src/pages/Analytics.tsx`, `src/components/AnalyticsCharts.tsx` |

Sources: [3PL model](https://www.stata.com/manuals/irtirt3pl.pdf), [FSRS](https://expertium.github.io/Algorithm.html), [study techniques](https://www.aft.org/ae/fall2013/dunlosky).
