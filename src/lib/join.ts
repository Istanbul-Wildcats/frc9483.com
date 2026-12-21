/** Google redirects a form that stopped taking answers to /closedform. If Google can't be reached, count it as open. */
export async function formClosed(url: string) {
  try {
    const res = await fetch(url, { next: { revalidate: 300 }, signal: AbortSignal.timeout(5000) })
    return new URL(res.url).pathname.endsWith('/closedform')
  } catch {
    return false
  }
}
