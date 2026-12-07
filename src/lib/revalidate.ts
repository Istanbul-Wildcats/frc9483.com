import { revalidatePath } from 'next/cache'
import type { CollectionConfig, GlobalConfig } from 'payload'

/** Rebuilds the cached pages. A no-op outside Next (e.g. the seed script). */
export const revalidateSite = () => {
  try {
    revalidatePath('/', 'layout')
  } catch {
    /* not running inside Next */
  }
}

// Called inside the save request on purpose: revalidatePath only queues the path, and Next applies the
// queue when the request ends. Deferring it (setTimeout) could run after the request had ended and
// the change would never reach the site. (Admin saves hanging was not caused by this: they kept timing
// out after it was deferred.)
const hook = () => revalidateSite()

/** Any content change in the admin refreshes the site immediately; there is no timed refresh. */
export const withRevalidation = <T extends CollectionConfig>(c: T): T => ({
  ...c,
  hooks: {
    ...c.hooks,
    afterChange: [...(c.hooks?.afterChange ?? []), hook],
    afterDelete: [...(c.hooks?.afterDelete ?? []), hook],
  },
})

export const withGlobalRevalidation = <T extends GlobalConfig>(g: T): T => ({
  ...g,
  hooks: { ...g.hooks, afterChange: [...(g.hooks?.afterChange ?? []), hook] },
})
