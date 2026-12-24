import { Link } from 'react-router'

export function NotFound() {
  return (
    <>
      <h1 className="text-3xl font-bold">This page does not exist</h1>
      <p className="mt-2 text-muted">The link may be old or mistyped.</p>
      <Link to="/" className="mt-5 inline-flex min-h-11 items-center rounded-md bg-brand px-5 font-semibold text-on-brand">See all topics</Link>
    </>
  )
}
