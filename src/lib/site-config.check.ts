// Run: pnpm tsx src/lib/site-config.check.ts
import assert from 'node:assert/strict'

import { mapMedia, merge, pick, type F } from './site-config'

const fields: F[] = [
  { name: 'slug', type: 'text' },
  { name: 'title', type: 'text', localized: true },
  { name: 'image', type: 'upload', relationTo: 'media' },
  { name: 'pair', type: 'upload', relationTo: 'media', hasMany: true },
  { name: 'body', type: 'richText', localized: true },
  { name: 'seo', type: 'group', flattenedFields: [{ name: 'description', type: 'text', localized: true }, { name: 'noIndex', type: 'checkbox' }] },
  { name: 'rows', type: 'array', flattenedFields: [{ name: 'label', type: 'text', localized: true }, { name: 'year', type: 'text' }] },
]
const tr = { slug: 'a', title: 'Merhaba', image: 7, pair: [1, 2], seo: { description: 'd-tr', noIndex: false }, rows: [{ id: 'r1', label: 'bir', year: '2026' }] }
const en = { slug: 'a', title: 'Hello', image: 7, pair: [1, 2], seo: { description: null, noIndex: false }, rows: [{ id: 'r1', label: 'one', year: '2026' }] }

const merged = merge(fields, { tr, en }, ['tr', 'en'])
assert.deepEqual(merged.title, { tr: 'Merhaba', en: 'Hello' })
assert.deepEqual(merged.seo.description, { tr: 'd-tr' }) // empty English is left out, not copied
assert.deepEqual(merged.rows[0], { id: 'r1', label: { tr: 'bir', en: 'one' }, year: '2026' })
assert.deepEqual(pick(fields, merged, 'en').rows, [{ id: 'r1', label: 'one', year: '2026' }])
assert.equal(pick(fields, merged, 'en').seo.description, undefined)
assert.deepEqual(pick(fields, merged, 'en', true).rows, [{ id: 'r1', label: 'one' }]) // later locales: texts only
assert.deepEqual(pick(fields, { slug: 'a', title: { tr: 'x' } }, 'en', true), {}) // no English at all: skipped
assert.deepEqual(pick(fields, merged, 'tr'), tr)

const doc = { image: 7, pair: [1, 2], body: { tr: { root: { children: [{ type: 'upload', relationTo: 'media', value: 3 }] } } } }
mapMedia(fields, doc as never, (m) => `f${m}.png`)
assert.deepEqual([doc.image, doc.pair], ['f7.png', ['f1.png', 'f2.png']])
assert.equal(doc.body.tr.root.children[0].value, 'f3.png')
console.log('site-config: ok')
