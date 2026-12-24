// Reads and checks every question file. Used by `npm run validate` and by the Vite build,
// so a broken question file can never be published.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
export const QUESTIONS_DIR = path.join(ROOT, 'src/data/questions')
export const LEVELS = ['easy', 'medium', 'hard']
const FIELDS = ['id', 'detail', 'question', 'image', 'imageAlt', 'options', 'answer', 'solution', 'solutionImage', 'solutionImageAlt', 'tables', 'sample']

export function loadQuestions() {
  const { topics } = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/syllabus.json'), 'utf8'))
  const errors = []
  const files = []
  const ids = new Set()
  const counts = {}
  for (const t of topics) counts[t.id] = { easy: 0, medium: 0, hard: 0 }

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
        if (q.detail && !topic.details.includes(q.detail)) bad(`detail "${q.detail}" is not in the syllabus for this topic`)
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
  return { errors, files, counts }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { errors, counts } = loadQuestions()
  if (errors.length) {
    console.error(`${errors.length} problem(s) found:\n` + errors.map((e) => `  - ${e}`).join('\n'))
    process.exit(1)
  }
  console.table(counts)
  console.log('All questions are valid.')
}
