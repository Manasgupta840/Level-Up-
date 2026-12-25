// Reads and checks every question file and study article. Used by `npm run validate` and by the Vite build,
// so a broken file can never be published.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
export const QUESTIONS_DIR = path.join(ROOT, 'src/data/questions')
export const ARTICLES_DIR = path.join(ROOT, 'src/data/articles')
export const LEVELS = ['easy', 'medium', 'hard']
const FIELDS = ['id', 'detail', 'question', 'image', 'imageAlt', 'options', 'answer', 'solution', 'solutionImage', 'solutionImageAlt', 'tables', 'sample']
/** Every article has these parts, in this order. */
const PARTS = ['Explanation', 'Worked example', 'Common exam traps', 'Quick revision points']
const WORDS_PER_MINUTE = 160

export function loadQuestions() {
  const { topics } = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/syllabus.json'), 'utf8'))
  const errors = []
  const files = []
  const ids = new Set()
  const counts = {}
  /** For each sub-topic: its question ids by level, and the reading time once it has an article. */
  const study = {}
  for (const t of topics) {
    counts[t.id] = { easy: 0, medium: 0, hard: 0 }
    study[t.id] = {}
    for (const d of t.details) {
      if (!/^[a-z0-9-]{1,60}$/.test(d.id ?? '')) errors.push(`syllabus.json: "${d.name}" needs an id made of small letters, digits and hyphens`)
      if (study[t.id][d.id]) errors.push(`syllabus.json: sub-topic id "${d.id}" is used twice in ${t.id}`)
      study[t.id][d.id] = { ids: { easy: [], medium: [], hard: [] } }
    }
  }

  for (const dir of fs.readdirSync(QUESTIONS_DIR, { withFileTypes: true })) {
    if (!dir.isDirectory()) continue
    const topic = topics.find((t) => t.id === dir.name)
    if (!topic) {
      errors.push(`${dir.name}/: no topic with this id in syllabus.json`)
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
        if (q.tables && !topic.tables) bad('uses "tables", but the topic has none in syllabus.json')
        if (!Array.isArray(q.options) || q.options.length < 2) bad('needs at least 2 options')
        else {
          q.options.forEach((o, n) => {
            if (!o?.text?.trim() && !o?.image) bad(`option ${n + 1} is empty`)
          })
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
        bad('no sub-topic with this id in syllabus.json')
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
