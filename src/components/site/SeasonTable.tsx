import type { Robot } from '@/payload-types'

type Labels = { title: string; event: string; rank: string; record: string; total: string; of: string; playoffs: string; won: string; lost: string }

type Events = NonNullable<Robot['events']>

/** Any event with numbers (rank or record) or playoff matches; an empty table stays hidden. */
export const hasStats = (events: Events) => events.some((e) => e.rank != null || e.wins || e.losses || e.ties || e.playoffs?.length)

/** Season results: one row per event (rank in field, W-L-T), plus the season total. */
export function SeasonTable({ events, labels }: { events: Events; labels: Labels }) {
  if (!hasStats(events)) return null
  const sum = (k: 'wins' | 'losses' | 'ties') => events.reduce((n, e) => n + (e[k] ?? 0), 0)
  const rec = (w: number, l: number, t: number) => `${w}-${l}-${t}`
  return (
    // playoffs sit in their own full-width row, so rank and record fit a phone without sideways scrolling
    <div>
      {/* same heading as the "Sezon ödülleri" column so the two columns line up */}
      <h2 className="sec-title mb-8">{labels.title}</h2>
      <table className="w-full border-collapse text-left">
      <caption className="sr-only">{labels.title}</caption>
      <thead>
        <tr className="border-b border-line-strong text-sm text-muted">
          <th scope="col" className="py-3 pr-4 text-left font-normal">{labels.event}</th>
          <th scope="col" className="whitespace-nowrap px-2 py-3 text-left font-normal sm:px-4">{labels.rank}</th>
          <th scope="col" className="whitespace-nowrap py-3 pl-4 text-right font-normal">{labels.record}</th>
        </tr>
      </thead>
      {events.map((e) => (
        <tbody key={e.id} className="border-b border-line">
          <tr className="align-top">
            <th scope="row" className="py-5 pr-2 text-left font-normal sm:pr-4">
              <span className="block text-[clamp(20px,2vw,26px)] leading-tight">{e.event}</span>
              {e.result && <span className="mono mt-1.5 block text-white">{e.result}</span>}
            </th>
            <td className="whitespace-nowrap px-2 py-5 text-[clamp(20px,2vw,26px)] tabular-nums leading-tight sm:px-4">
              {e.rank ?? '-'}
              {e.teams ? <span className="text-muted"> / {e.teams}</span> : null}
              {e.teams ? <span className="sr-only"> ({e.teams} {labels.of})</span> : null}
            </td>
            <td className="whitespace-nowrap py-5 pl-2 text-right text-[clamp(20px,2vw,26px)] tabular-nums leading-tight sm:pl-4">
              {rec(e.wins ?? 0, e.losses ?? 0, e.ties ?? 0)}
            </td>
          </tr>
          {e.playoffs?.length ? (
            <tr>
              <td colSpan={3} className="pb-5">
                <Playoffs matches={e.playoffs} labels={labels} />
              </td>
            </tr>
          ) : null}
        </tbody>
      ))}
      {events.length > 1 && (
        <tfoot>
          <tr>
            <th scope="row" colSpan={2} className="py-5 pr-4 text-left font-normal text-muted">{labels.total}</th>
            <td className="whitespace-nowrap py-5 pl-4 text-right text-[clamp(20px,2vw,26px)] tabular-nums text-white">
              {rec(sum('wins'), sum('losses'), sum('ties'))}
            </td>
          </tr>
        </tfoot>
      )}
      </table>
    </div>
  )
}

/** Playoff matches of one event, one quiet line each: round, opposing alliance, score and outcome. */
function Playoffs({ matches, labels }: { matches: NonNullable<Events[number]['playoffs']>; labels: Labels }) {
  return (
    <div className="mono">
      <span className="block text-soft">{labels.playoffs}</span>
      <ul className="mt-1 space-y-1">
        {matches.map((m) => {
          const won = m.scoreUs > m.scoreThem
          return (
            // two tracks: a long line-up wraps inside its own column and the score stays on the right
            <li key={m.id} className="grid grid-cols-[1fr_auto] gap-x-6">
              <span>
                {m.round} <span className="text-soft">{m.opponents}</span>
              </span>
              <span className="whitespace-nowrap tabular-nums">
                <span className={won ? 'text-white' : ''}>{m.scoreUs}-{m.scoreThem}</span> {won ? labels.won : labels.lost}
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
