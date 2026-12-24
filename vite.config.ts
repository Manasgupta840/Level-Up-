import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, type Plugin } from 'vite'
import { loadQuestions, QUESTIONS_DIR } from './scripts/questions.mjs'

// Provides question counts to the home page without downloading every question.
function questionCounts(): Plugin {
  const id = '\0virtual:question-counts'
  return {
    name: 'question-counts',
    resolveId: (source) => (source === 'virtual:question-counts' ? id : undefined),
    load(source) {
      if (source !== id) return
      const { errors, files, counts } = loadQuestions()
      if (errors.length) this.error('Question files have problems:\n' + errors.join('\n'))
      files.forEach((f) => this.addWatchFile(f))
      return `export default ${JSON.stringify(counts)}`
    },
    configureServer(server) {
      const refresh = (file: string) => {
        if (!file.startsWith(QUESTIONS_DIR)) return
        const mod = server.moduleGraph.getModuleById(id)
        if (mod) server.moduleGraph.invalidateModule(mod)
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
