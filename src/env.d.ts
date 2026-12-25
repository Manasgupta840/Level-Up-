declare module 'virtual:question-counts' {
  const counts: Record<string, Record<'easy' | 'medium' | 'hard', number>>
  export default counts
}
declare module 'virtual:study' {
  /** By topic id, then sub-topic id. `minutes` is missing until the article is written. */
  const study: Record<string, Record<string, { ids: Record<'easy' | 'medium' | 'hard', string[]>; minutes?: number }>>
  export default study
}
declare module '@fontsource-variable/*'
