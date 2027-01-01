# Level Up

Free topic-wise practice questions with solutions for SEBI Grade A (IT) and IB ACIO. The student picks an exam, and then every page shows only that exam. React, Vite, TypeScript and Tailwind CSS. Signing in with Google is optional and saves progress with Firebase. An optional AI study helper uses Google Gemini. See `docs/firebase-setup.md`.

```bash
npm install
npm run dev        # run on your computer
npm run validate   # check all question files
npm run build      # check and build into dist/
```

## Where things go

- `src/data/exams/<exam id>.json`: one file per exam, with its paper pattern, topics, marks and sub-topics ("details")
- `src/data/questions/<topic>/<easy|medium|hard>.json`: questions
- `src/data/articles/<topic>/<sub-topic id>.md`: study articles
- `public/images/<topic>/`: images, for example `medium-001.webp`

## A question

```json
{
  "id": "sql-queries-easy-001",
  "detail": "Select",
  "question": "Which clause filters rows?",
  "image": "/images/sql-queries/easy-001.webp",
  "imageAlt": "Short description of the image",
  "options": [{ "text": "`WHERE`" }, { "text": "`ORDER BY`" }],
  "answer": 0,
  "solution": "`WHERE` filters rows.",
  "solutionImage": "/images/sql-queries/easy-001-solution.webp"
}
```

- `answer` starts at 0, so 0 is A and 1 is B.
- The number of options must match `options` in the exam file: 5 for SEBI and 4 for IB.
- `detail` must match the sub-topic's `name` in the syllabus. A sub-topic's name can change, but **never change its `id`**, because students' notes and the article file use it. Images are optional, and options can also have an `image`.
- Never change an `id` after publishing, because students' saved answers use it.
- Text can use `` `code` ``, code blocks with three backticks, `**bold**`, subscripts as `_{x}`, superscripts as `^{x}`, maths as `\( x^2 \)`, and tables whose lines start with `|`.
- `"tables": true` shows the topic's shared `tables` from the exam file under the question, such as Emp and Dept in SQL.
- Questions with `"sample": true` are placeholders to replace.

## A study article

The file name is the sub-topic's `id`. A sub-topic without a file shows "Soon". Every article has these parts, in this order:

```text
## Explanation
## Worked example
## Common exam traps
## Quick revision points
```

- Articles can use the same marks as questions, plus `###` headings and lists starting with `- ` or `1. `.
- Leave a blank line between headings, paragraphs, lists and tables.
- Write originals. Do not copy from books or websites.
- `npm run validate` checks all of this except the last point.

## Mock tests

The `mock` part of each exam file sets its paper pattern, and `mock.source` is the note shown on the Mock test page.

- **SEBI Grade A:** questions, marks, minutes, penalty and cut-off follow SEBI's Phase I handouts for the IT stream (2022 and 2024).
- **IB ACIO:** they follow the 2025 recruitment notification, read from a copy on a coaching site. Check it against mha.gov.in and against each new notification. The notification does not state the number of options, so 4 is our choice.
- Neither body publishes an easy/medium/hard split, so `mix` is our own choice.
- `sections: true` keeps the questions of each topic together, as in the IB paper.

- Questions are shared out by topic marks. A topic joins once it has `minimumBank` questions. Until then, the other topics share its marks.
- `topic` sets the shorter paper on one topic. Its size and mix are our own choice, at the same time per question as the full paper.
- `src/lib/paper.ts` picks the questions, and `src/lib/mocks.ts` saves papers in the browser. They are not synced to accounts.

## Adding an exam

1. Add `src/data/exams/<exam id>.json`. Copy the shape of `ib-acio.json`. The file name is the exam's id and its part of the address, such as `/ib-acio`.
2. Add the file to the `exams` list in `src/lib/data.ts`. Keep SEBI Grade A first, because old links and results saved before there were several exams belong to the first one.
3. Give topics ids that no other exam uses. They also cannot be an exam id or a page name such as `study`.
4. Add questions and articles, then run `npm run validate`.
5. Add the exam's id to the leaderboard rule in `firestore.rules`. Its leaderboard works once the rule is published.

Never change an exam's id after publishing. Saved papers, study days and the leaderboard use it.

The IB Current Affairs questions cover January to December 2026. See `docs/ib-current-affairs.md` for sources and how to refresh them.

## Hosting on Cloudflare Pages

Build command `npm run build`, output folder `dist`.

## Accounts and progress

- `src/lib/store.ts`: answers and saved questions in the browser. Works without an account.
- `src/lib/study.ts`: notes and read marks in the browser.
- `src/lib/time.ts`: study time and the daily goal in the browser.
- `src/lib/insights.ts`: gathers the results that Analytics and Home use.
- `src/lib/analytics.ts`: the formulas behind the Analytics page, explained in `docs/design.md`.
- `src/lib/ai.ts`, `src/lib/aiContext.ts` and `src/lib/chat.ts`: the AI study helper. What it may send is explained in `docs/design.md`.
- `src/lib/cloud.ts`: sign-in and syncing. Downloaded only when needed.
- `firestore.rules`: lets each student reach only their own progress, notes and study time, and change only their own leaderboard entry. GitHub tests it and publishes it to Firebase when a change reaches `main`. See `docs/firebase-setup.md`.
