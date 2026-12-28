import '@fontsource-variable/atkinson-hyperlegible-next'
import '@fontsource-variable/atkinson-hyperlegible-mono'
import './index.css'
import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router'
import { AccountProvider } from './lib/account'
import { Layout } from './components/Layout'
import { Account } from './pages/Account'
import { Analytics } from './pages/Analytics'
import { Home } from './pages/Home'
import { Leaderboard } from './pages/Leaderboard'
import { MockPaper } from './pages/MockPaper'
import { MockTest } from './pages/MockTest'
import { NotFound } from './pages/NotFound'
import { Practice } from './pages/Practice'
import { Privacy } from './pages/Privacy'
import { Progress } from './pages/Progress'
import { Saved } from './pages/Saved'
import { SignIn } from './pages/SignIn'
import { Study } from './pages/Study'
import { StudyTopic } from './pages/StudyTopic'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    // Braces matter: newer browsers return a promise here, which React would treat as a cleanup.
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])
  return null
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AccountProvider>
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="sign-in" element={<SignIn />} />
          <Route path="study" element={<Study />} />
          <Route path="study/:topicId" element={<StudyTopic />} />
          <Route path="study/:topicId/:detailId" element={<StudyTopic />} />
          <Route path="mock-test" element={<MockTest />} />
          <Route path="mock-test/:mockId" element={<MockPaper />} />
          <Route path="saved" element={<Saved />} />
          <Route path="progress" element={<Progress />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="leaderboard" element={<Leaderboard />} />
          <Route path="account" element={<Account />} />
          <Route path="privacy" element={<Privacy />} />
          <Route path=":topicId" element={<Practice />} />
          <Route path=":topicId/:level" element={<Practice />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
    </AccountProvider>
  </StrictMode>,
)
