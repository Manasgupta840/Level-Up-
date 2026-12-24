# Level Up

Free topic-wise practice questions with solutions. React, Vite, TypeScript and Tailwind CSS. Signing in with Google is optional and saves progress with Firebase. See `docs/firebase-setup.md`.

```bash
npm install
npm run dev        # run on your computer
npm run validate   # check all question files
npm run build      # check and build into dist/
```

## Where things go

- `src/data/syllabus.json`: topics, marks and sub-topics ("details")
- `src/data/questions/<topic>/<easy|medium|hard>.json`: questions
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
- `detail` must match the syllabus text. Images are optional, and options can also have an `image`.
- Never change an `id` after publishing, because students' saved answers use it.
- Text can use `` `code` ``, code blocks with three backticks, `**bold**`, subscripts as `_{x}`, maths as `\( x^2 \)`, and tables whose lines start with `|`.
- Questions with `"sample": true` are placeholders to replace.

## Hosting on Cloudflare Pages

Build command `npm run build`, output folder `dist`.

## Accounts and progress

- `src/lib/store.ts`: progress in the browser. Works without an account.
- `src/lib/cloud.ts`: sign-in and syncing. Downloaded only when needed.
- `firestore.rules`: lets each student reach only their own progress. Publish it in Firebase after every change.
