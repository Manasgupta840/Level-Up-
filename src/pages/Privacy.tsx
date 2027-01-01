import { useEffect } from 'react'

export function Privacy() {
  useEffect(() => {
    document.title = 'Privacy | Level Up'
  }, [])
  return (
    <div className="max-w-[70ch] space-y-3 [&_h2]:pt-4 [&_h2]:text-xl [&_h2]:font-bold">
      <h1 className="text-3xl font-bold">Privacy</h1>
      <h2>Without an account</h2>
      <p>Your answers, saved questions, notes, read marks, study time, daily goal and theme choice are kept only in your browser. We do not receive them.</p>
      <h2>With an account</h2>
      <p>When you sign in with Google, we receive your name, email address and profile picture link. We never receive your password. We also save which options you chose, whether they were right, the results of your first and most recent attempts at each question, which questions you saved for later, your study notes, which articles you marked as read, and when. We save how long you spend on each article and on practising each topic, how long you study each day, and your daily goal.</p>
      <p>We use this only to sign you in and show your progress, analytics and notes on your devices. We do not sell it or use it for advertising.</p>
      <p>Mock test papers and scores are the exception. They stay in the browser you took them in, even when you are signed in.</p>
      <h2>The leaderboard</h2>
      <p>You are not on the leaderboard unless you join it. If you join, every signed-in student can see the display name you choose, and how many questions you solved, right and wrong, in total and on each of the last 30 days. Your entry also has an account number that contains nothing about you. Your Google name, email address, picture and individual answers are not shared.</p>
      <p>You can change your display name or leave at any time on the leaderboard page. Leaving removes your name and scores from it.</p>
      <h2>The AI study helper</h2>
      <p>The AI is Google Gemini, and nothing is sent to it until you ask something. Each question is sent with the earlier questions and answers of that chat, a summary of your results, and the article, practice question or text you ask about. For a practice question, that includes the answer you checked. We do not put your name, email address or notes in it. Your sign-in goes with the request, so that Google Firebase can check it comes from a signed-in student.</p>
      <p>Google may use what is sent and the answers to improve its products, and people may read them. Do not enter personal information. We do not save your chats. They are gone when you reload the page or sign out.</p>
      <p>To stop misuse, Google reCAPTCHA checks the browser when you ask the AI something. The AI is only for people who are 18 or older, and not for people in the European Economic Area, Switzerland or the UK.</p>
      <p>The search links under an answer open Google or YouTube with the topic’s name. They get nothing from us unless you choose one.</p>
      <h2>Where it is kept</h2>
      <p>Accounts, progress, study time and notes are stored with Google Firebase, which processes them for us. Other students cannot see your progress, study time or notes, apart from what you share by joining the leaderboard.</p>
      <h2>Deleting your data</h2>
      <p>Sign in, open your account and choose “Delete my account”. This removes your account, your saved progress, your study time, your notes, your place on the leaderboard and the mock tests in this browser. To remove progress, study time and notes saved without an account, clear this site’s data in your browser.</p>
    </div>
  )
}
