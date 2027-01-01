import '@fontsource-variable/atkinson-hyperlegible-next'
import '@fontsource-variable/atkinson-hyperlegible-mono'
import './index.css'
import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router'
import { AccountProvider } from './lib/account'
import { Layout } from './components/Layout'
import { examInAddress, exams } from './lib/data'
import { aiEnabled } from './lib/firebaseConfig'
import { Account } from './pages/Account'
import { Ai } from './pages/Ai'
import { Analytics } from './pages/Analytics'
import { Exams, ExamsLayout } from './pages/Exams'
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

/** Everything inside one exam. Links leave out the exam's own part of the address, because the router adds it. */
function ExamSite({ base }: { base: string }) {
  return (
    <AccountProvider>
    <BrowserRouter basename={base}>
      <ScrollToTop />
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="sign-in" element={<SignIn />} />
          <Route path="study" element={<Study />} />
          <Route path="study/:topicId" element={<StudyTopic />} />
          <Route path="study/:topicId/:detailId" element={<StudyTopic />} />
          {aiEnabled && <Route path="ai" element={<Ai />} />}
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
  )
}

/** The pages outside any exam. */
function Start() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route element={<ExamsLayout />}>
          <Route index element={<Exams />} />
          <Route path="privacy" element={<Privacy />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

const { pathname, search, hash } = location
if (!examInAddress && !/^\/(privacy\/?)?$/.test(pathname)) {
  // Links from before there were several exams, such as /algorithms/easy.
  location.replace(`/${exams[0].examId}${pathname}${search}${hash}`)
} else {
  createRoot(document.getElementById('root')!).render(<StrictMode>{examInAddress ? <ExamSite base={`/${examInAddress.examId}`} /> : <Start />}</StrictMode>)
}
