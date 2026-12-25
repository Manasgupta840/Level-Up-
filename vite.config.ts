import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, type Plugin } from 'vite'
import { ARTICLES_DIR, loadQuestions, QUESTIONS_DIR } from './scripts/questions.mjs'

// Provides question counts, and what each sub-topic has, without downloading every question.
function questionCounts(): Plugin {
  const names = ['virtual:question-counts', 'virtual:study']
  return {
    name: 'question-counts',
    resolveId: (source) => (names.includes(source) ? '\0' + source : undefined),
    load(source) {
      if (!names.includes(source.slice(1))) return
      const { errors, files, counts, study } = loadQuestions()
      if (errors.length) this.error('Question or article files have problems:\n' + errors.join('\n'))
      files.forEach((f) => this.addWatchFile(f))
      return `export default ${JSON.stringify(source.endsWith('study') ? study : counts)}`
    },
    configureServer(server) {
      const refresh = (file: string) => {
        if (!file.startsWith(QUESTIONS_DIR) && !file.startsWith(ARTICLES_DIR)) return
        for (const name of names) {
          const mod = server.moduleGraph.getModuleById('\0' + name)
          if (mod) server.moduleGraph.invalidateModule(mod)
        }
        server.ws.send({ type: 'full-reload' })
      }
      server.watcher.on('add', refresh).on('unlink', refresh)
    },
  }
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), questionCounts()],
  // The emulator server gets its own cache, so it can run next to the normal one.
  cacheDir: mode === 'emulator' ? 'node_modules/.vite-emulator' : undefined,
}))
