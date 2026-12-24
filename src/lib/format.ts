/** 30.5, or −1.5 with a proper minus sign. */
export const marksText = (n: number) => String(n).replace('-', '−')

export function duration(ms: number) {
  const s = Math.round(ms / 1000)
  return s < 60 ? `${s} sec` : `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60} sec` : ''}`
}
