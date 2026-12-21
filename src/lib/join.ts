/** Google redirects a form that stopped taking answers to /closedform. If Google can't be reached, count it as open. */
export async function formClosed(url: string) {
  try {
    // only Google Forms can report "closed": never make the server request any other address
    const { protocol, hostname } = new URL(url)
    if (protocol !== 'https:' || !['forms.gle', 'docs.google.com'].includes(hostname)) return false
    const res = await fetch(url, { next: { revalidate: 300 }, signal: AbortSignal.timeout(5000) })
    return new URL(res.url).pathname.endsWith('/closedform')
  } catch {
    return false
  }
}
