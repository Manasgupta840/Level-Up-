// Reads and checks every question file and study article. Used by `npm run validate` and by the Vite build,
// so a broken file can never be published.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
export const QUESTIONS_DIR = path.join(ROOT, 'src/data/questions')
export const ARTICLES_DIR = path.join(ROOT, 'src/data/articles')
export const EXAMS_DIR = path.join(ROOT, 'src/data/exams')
export const LEVELS = ['easy', 'medium', 'hard']
const FIELDS = ['id', 'detail', 'question', 'image', 'imageAlt', 'options', 'answer', 'solution', 'solutionImage', 'solutionImageAlt', 'tables', 'sample']
/** Every article has these parts, in this order. */
const PARTS = ['Explanation', 'Worked example', 'Common exam traps', 'Quick revision points']
/** Addresses the site uses itself, so no topic or exam may have them. */
const PAGES = ['sign-in', 'study', 'ai', 'mock-test', 'saved', 'progress', 'analytics', 'leaderboard', 'account', 'privacy']
const WORDS_PER_MINUTE = 160

export function loadQuestions() {
  const errors = []
  const files = []
  const exams = fs.readdirSync(EXAMS_DIR).filter((f) => f.endsWith('.json')).map((f) => {
    const exam = JSON.parse(fs.readFileSync(path.join(EXAMS_DIR, f), 'utf8'))
    if (`${exam.examId}.json` !== f) errors.push(`${f}: the file name must be the examId`)
    return exam
  })
  // Answers and notes are stored by topic id only, so two exams must never share one.
  const topics = exams.flatMap((e) => e.topics.map((t) => ({ ...t, exam: e.examId, options: e.options })))
  const names = [...PAGES, ...exams.map((e) => e.examId), ...topics.map((t) => t.id)]
  for (const name of new Set(names.filter((n, i) => names.indexOf(n) !== i))) errors.push(`exams: "${name}" is used more than once as a topic id, exam id or page address`)
  const ids = new Set()
  const counts = {}
  /** For each sub-topic: its question ids by level, and the reading time once it has an article. */
  const study = {}
  for (const t of topics) {
    counts[t.id] = { easy: 0, medium: 0, hard: 0 }
    study[t.id] = {}
    for (const d of t.details) {
      if (!/^[a-z0-9-]{1,60}$/.test(d.id ?? '')) errors.push(`${t.exam}.json: "${d.name}" needs an id made of small letters, digits and hyphens`)
      if (study[t.id][d.id]) errors.push(`${t.exam}.json: sub-topic id "${d.id}" is used twice in ${t.id}`)
      study[t.id][d.id] = { ids: { easy: [], medium: [], hard: [] } }
    }
  }

  for (const dir of fs.readdirSync(QUESTIONS_DIR, { withFileTypes: true })) {
    if (!dir.isDirectory()) continue
    const topic = topics.find((t) => t.id === dir.name)
    if (!topic) {
      errors.push(`${dir.name}/: no topic with this id in src/data/exams`)
      continue
    }
    for (const file of fs.readdirSync(path.join(QUESTIONS_DIR, dir.name))) {
      if (file.startsWith('.')) continue
      const label = `${dir.name}/${file}`
      const level = file.replace(/\.json$/, '')
      if (!file.endsWith('.json') || !LEVELS.includes(level)) {
        errors.push(`${label}: expected easy.json, medium.json or hard.json`)
        continue
      }
      const full = path.join(QUESTIONS_DIR, dir.name, file)
      files.push(full)
      let list
      try {
        list = JSON.parse(fs.readFileSync(full, 'utf8'))
      } catch (e) {
        errors.push(`${label}: invalid JSON (${e.message})`)
        continue
      }
      if (!Array.isArray(list)) {
        errors.push(`${label}: must be a list of questions`)
        continue
      }
      list.forEach((q, i) => {
        const at = `${label} #${i + 1}${q?.id ? ` (${q.id})` : ''}`
        const bad = (m) => errors.push(`${at}: ${m}`)
        if (!q || typeof q !== 'object') return bad('not a question')
        for (const k of Object.keys(q)) if (!FIELDS.includes(k)) bad(`unknown field "${k}"`)
        if (!q.id) bad('missing id')
        else if (ids.has(q.id)) bad('duplicate id')
        else ids.add(q.id)
        for (const k of ['question', 'solution']) if (typeof q[k] !== 'string' || !q[k].trim()) bad(`missing ${k}`)
        const detail = topic.details.find((d) => d.name === q.detail)
        if (detail) study[topic.id][detail.id].ids[level].push(q.id)
        else if (q.detail) bad(`detail "${q.detail}" is not in the syllabus for this topic`)
        if (q.tables && !topic.tables) bad('uses "tables", but the topic has none in src/data/exams')
        if (!Array.isArray(q.options) || q.options.length < 2) bad('needs at least 2 options')
        else {
          q.options.forEach((o, n) => {
            if (!o?.text?.trim() && !o?.image) bad(`option ${n + 1} is empty`)
          })
          if (!q.sample && q.options.length !== topic.options) bad(`needs ${topic.options} options in this exam`)
          if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length) bad('answer must be the position of an option, starting at 0')
        }
        for (const img of [q.image, q.solutionImage, ...(q.options ?? []).map((o) => o?.image)]) {
          if (img && !(img.startsWith('/images/') && fs.existsSync(path.join(ROOT, 'public', img)))) bad(`image not found: ${img}`)
        }
      })
      counts[topic.id][level] = list.length
    }
  }
  readArticles(study, errors, files)
  return { errors, files, counts, study }
}

function readArticles(study, errors, files) {
  if (!fs.existsSync(ARTICLES_DIR)) return
  for (const dir of fs.readdirSync(ARTICLES_DIR, { withFileTypes: true })) {
    if (!dir.isDirectory()) continue
    for (const file of fs.readdirSync(path.join(ARTICLES_DIR, dir.name))) {
      if (file.startsWith('.')) continue
      const bad = (m) => errors.push(`articles/${dir.name}/${file}: ${m}`)
      const entry = study[dir.name]?.[file.replace(/\.md$/, '')]
      if (!file.endsWith('.md') || !entry) {
        bad('no sub-topic with this id in src/data/exams')
        continue
      }
      const full = path.join(ARTICLES_DIR, dir.name, file)
      files.push(full)
      const text = fs.readFileSync(full, 'utf8')
      if ((text.match(/^```/gm) ?? []).length % 2) bad('a code block is not closed')
      const prose = text.replace(/^```[\s\S]*?^```/gm, '')
      const parts = [...prose.matchAll(/^## (.+)$/gm)].map((m) => m[1].trim())
      if (parts.join('|') !== PARTS.join('|')) bad(`needs exactly these "## " parts, in order: ${PARTS.join(', ')}`)
      if (/^(# |####|\* |> )/m.test(prose)) bad('uses a mark the site does not show. Use ##, ### and "- " only')
      // Without blank lines around them, headings, lists and tables would show as plain text.
      const kind = (l) => (!l.trim() ? '' : /^##/.test(l) ? 'heading' : /^- /.test(l) ? 'list' : /^\d+\. /.test(l) ? 'steps' : l.startsWith('|') ? 'table' : 'text')
      const lines = text.replace(/^```[\s\S]*?^```/gm, '').split('\n')
      lines.forEach((l, i) => {
        const [now, next] = [kind(l), kind(lines[i + 1] ?? '')]
        if (now && next && (now !== next || now === 'heading')) bad(`needs a blank line after "${l.slice(0, 40)}"`)
      })
      entry.minutes = Math.max(1, Math.round(text.split(/\s+/).length / WORDS_PER_MINUTE))
    }
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { errors, counts, study } = loadQuestions()
  if (errors.length) {
    console.error(`${errors.length} problem(s) found:\n` + errors.map((e) => `  - ${e}`).join('\n'))
    process.exit(1)
  }
  console.table(counts)
  const all = Object.values(study).flatMap((t) => Object.values(t))
  console.log(`All questions are valid. ${all.filter((d) => d.minutes).length} of ${all.length} sub-topics have an article.`)
}
