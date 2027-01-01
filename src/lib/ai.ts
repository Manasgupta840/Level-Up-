/* Talks to Gemini through Firebase AI Logic. Loaded only when a signed-in student asks the AI something. */
import { getAI, getGenerativeModel, GoogleAIBackend, ThinkingLevel, type Content } from 'firebase/ai'
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from 'firebase/app-check'
import type { Request } from './aiContext'
import { app } from './cloud'
import { aiSiteKey, useEmulator } from './firebaseConfig'

/** Has a free plan. Gemini 3.8 Flash does too, but was too busy to answer free requests on 1 January 2027. Before changing this, check the models at https://firebase.google.com/docs/ai-logic/models */
const MODEL = 'gemini-3.5-flash-lite'
/** How long the AI may stay silent, before or during an answer. Firebase itself would wait 3 minutes, and not watch the rest at all. */
const PATIENCE = 30_000

let connected: ReturnType<typeof getAI> | undefined
function connect() {
  if (connected) return connected
  if (!aiSiteKey) throw Object.assign(new Error('The AI is not set up'), { code: 'not-set-up' })
  // On a developer's computer this prints a token to register in Firebase. See docs/firebase-setup.md.
  if (import.meta.env.DEV) (self as { FIREBASE_APPCHECK_DEBUG_TOKEN?: boolean }).FIREBASE_APPCHECK_DEBUG_TOKEN = true
  // Shows Google that requests come from this site. Each token works once, so none has to be renewed in the background.
  initializeAppCheck(app, { provider: new ReCaptchaEnterpriseProvider(aiSiteKey), isTokenAutoRefreshEnabled: false })
  return (connected = getAI(app, { backend: new GoogleAIBackend(), useLimitedUseAppCheckTokens: true }))
}

const say = (role: 'user' | 'model', text: string): Content => ({ role, parts: [{ type: 'text', text }] })

/** Gives the answer piece by piece. */
export async function* ask({ system, history, prompt }: Request, signal: AbortSignal): AsyncGenerator<string> {
  if (useEmulator) return yield* sample({ system, history, prompt }, signal)
  // Google advises little thinking for simple questions, because more makes answers slow or never arrive.
  const model = getGenerativeModel(connect(), { model: MODEL, systemInstruction: system, generationConfig: { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } })
  const contents = [
    ...history.flatMap((t) => [say('user', t.question), say('model', t.answer)]),
    say('user', prompt),
  ]
  const silence = new AbortController()
  const wait = () => setTimeout(() => silence.abort(), PATIENCE)
  let timer = wait()
  try {
    const { stream, response } = await model.generateContentStream({ contents }, { signal: AbortSignal.any([signal, silence.signal]) })
    response.catch(() => {}) // The same problem also arrives through the stream.
    for await (const piece of stream) {
      clearTimeout(timer)
      timer = wait()
      yield piece.text()
    }
    silence.signal.throwIfAborted()
  } catch (e) {
    throw silence.signal.aborted ? Object.assign(new Error('The AI was silent for too long'), { code: 'too-slow' }) : e
  } finally {
    clearTimeout(timer)
  }
}

export function problemFrom(e: unknown) {
  const { code = '', message = '', customErrorData } = e as { code?: string; message?: string; customErrorData?: { status?: number; response?: unknown } }
  const status = customErrorData?.status
  if (!navigator.onLine) return 'You are offline. Connect to the internet, then try again.'
  // Google also uses 429 when it is overloaded, which has nothing to do with our limit.
  if (code === 'too-slow' || message.includes('OVERLOADED') || status === 503 || status === 504) return 'The AI is taking too long. It may be busy. Try again in a moment.'
  if (status === 429) return 'The AI is at its limit, which all students share. Try again in a minute. If that does not help, today’s limit is used up and resets in the early afternoon, Indian time.'
  if (code.endsWith('not-set-up') || code.endsWith('api-not-enabled')) return 'The AI is not switched on yet. Follow docs/firebase-setup.md to set it up.'
  // App Check's own code arrives inside the message. A failed connection is explained at the end instead.
  const refused = message.includes('appCheck/') && !message.includes('appCheck/fetch-network-error')
  if (refused && import.meta.env.DEV) return 'App Check refused this computer. Add the debug token from the browser console to Firebase, then reload the page. See docs/firebase-setup.md.'
  if (status === 401 || status === 403 || refused) return 'Google did not accept the request. Reload the page, then try again. A strict ad or privacy blocker can also cause this.'
  if (code.endsWith('response-error') && customErrorData?.response) return 'The AI could not answer this. Try asking in a different way.'
  return 'The AI did not answer. Check your internet connection, then try again.'
}

/** Stands in for Gemini with the emulator. "test limit" and "test blocked" in a question show those problems. */
async function* sample(request: Request, signal: AbortSignal) {
  console.debug('AI request', request)
  const fail = (code: string, customErrorData: object) => Object.assign(new Error(code), { code, customErrorData })
  const question = request.prompt.split('\n').at(-1)!
  if (question.includes('test limit')) throw fail('fetch-error', { status: 429 })
  if (question.includes('test blocked')) throw fail('response-error', { response: {} })
  const name = request.system.match(/Best to study next, by marks to gain: (.+?) \(/)?.[1] ?? request.system.match(/marks: ([^;\n]+)/)![1]
  const text = `This is a **sample answer**, because the emulator has no AI. Start with **${name}**.\n\n# Steps\n1. Read the article.\n   * Note the \`key terms\`.\n2. Practise 10 questions.\n\n| Day | Task |\n|---|---|\n| 1 | Read |\n| 2 | Practise |\n\n\`\`\`SQL\nSELECT name FROM emp;\n\`\`\`\n\nThe area is \\[ \\pi r^2 \\]`
  for (const word of text.split(/(?<= )/)) {
    await new Promise((r) => setTimeout(r, 40))
    signal.throwIfAborted()
    yield word
  }
}
