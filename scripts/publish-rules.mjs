// Publishes firestore.rules to Firebase. Run by .github/workflows/firestore-rules.yml.
// Uses Google's Rules API directly, so the key needs only the "Firebase Rules Admin" role and no package can read it.
import { createSign } from 'node:crypto'
import { readFileSync } from 'node:fs'

const API = 'https://firebaserules.googleapis.com/v1'
const TOKEN = 'https://oauth2.googleapis.com/token'
const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')
const project = JSON.parse(read('.firebaserc')).projects.default
const release = `projects/${project}/releases/cloud.firestore`
const rules = read('firestore.rules')

function readKey() {
  const text = process.env.FIREBASE_SERVICE_ACCOUNT
  if (!text) throw new Error('The secret FIREBASE_SERVICE_ACCOUNT is missing. See docs/firebase-setup.md.')
  let key
  try {
    key = JSON.parse(text)
  } catch {
    // The original error could print a part of the key.
    throw new Error('The secret FIREBASE_SERVICE_ACCOUNT is not valid JSON. Paste the whole key file.')
  }
  if (key.project_id !== project) throw new Error(`The key belongs to another project, not ${project}.`)
  return key
}

async function request(what, url, options) {
  const response = await fetch(url, options)
  const body = await response.json().catch(() => ({}))
  if (response.ok) return body
  throw new Error(`${what} failed (${response.status}): ${body.error?.message ?? body.error_description ?? 'no details'}`)
}

async function signIn(key) {
  const now = Math.floor(Date.now() / 1000)
  const encode = (o) => Buffer.from(JSON.stringify(o)).toString('base64url')
  const claim = `${encode({ alg: 'RS256', typ: 'JWT' })}.${encode({ iss: key.client_email, scope: 'https://www.googleapis.com/auth/firebase', aud: TOKEN, iat: now, exp: now + 600 })}`
  const signature = createSign('RSA-SHA256').update(claim).sign(key.private_key, 'base64url')
  const { access_token } = await request('Signing in', TOKEN, {
    method: 'POST',
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${claim}.${signature}` }),
  })
  return access_token
}

async function main() {
  const token = await signIn(readKey())
  const call = (what, path, method = 'GET', body) =>
    request(what, `${API}/${path}`, { method, headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: body && JSON.stringify(body) })
  const live = async () => {
    const { rulesetName } = await call('Reading the live release', release)
    return (await call('Reading the live rules', rulesetName)).source.files.map((f) => f.content).join('\n')
  }

  if ((await live()) === rules) return console.log(`The rules of ${project} are already up to date.`)
  const { name } = await call('Checking the new rules', `projects/${project}/rulesets`, 'POST', { source: { files: [{ name: 'firestore.rules', content: rules }] } })
  await call('Publishing', release, 'PATCH', { release: { name: release, rulesetName: name } })
  if ((await live()) !== rules) throw new Error('Firebase accepted the rules, but different ones are live. Check the Rules page in the console.')
  console.log(`Published firestore.rules to ${project}.`)
}

main().catch((e) => {
  console.error(e.message)
  process.exitCode = 1
})
