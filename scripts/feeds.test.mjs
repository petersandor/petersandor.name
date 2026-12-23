import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempDisposableSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'
import siteMetadata from '../data/siteMetadata.js'
import { generateFeeds, writeFeeds } from './feeds.mjs'

const older = { slug: 'first', title: 'R&D', tags: ['News', 'R&D'], date: '2024-01-01' }
const newer = { slug: 'second', title: 'New', tags: ['news'], date: '2025-01-01' }
const draft = { ...newer, slug: 'private', draft: true, tags: ['News', 'Draft only'] }

test('RSS includes only published posts, newest first, in both global and shared tag feeds', () => {
  const feeds = new Map(generateFeeds(siteMetadata, [older, draft, newer]))
  assert.equal(feeds.size, 3)
  for (const page of ['feed.xml', 'tags/news/feed.xml']) {
    const xml = feeds.get(page)
    assert.ok(xml.includes(`href="${siteMetadata.siteUrl}/${page}"`))
    assert.match(xml, /blog\/second<\/guid>[\s\S]*blog\/first<\/guid>/)
    assert.match(xml, /<lastBuildDate>Wed, 01 Jan 2025 00:00:00 GMT<\/lastBuildDate>/)
    assert.match(xml, /<title>R&amp;D<\/title>/)
    assert.match(xml, /<category>R&amp;D<\/category>/)
    assert.doesNotMatch(xml, /private|undefined/)
  }
  assert.equal(feeds.has('tags/draft-only/feed.xml'), false)
})

test('there is no feed for an empty or draft-only collection', () => {
  assert.deepEqual([...generateFeeds(siteMetadata, [])], [])
  assert.deepEqual([...generateFeeds(siteMetadata, [draft])], [])
})

test('successive builds retire only obsolete blog feeds and preserve other files', (t) => {
  const output = mkdtempDisposableSync(join(process.cwd(), '.rss-test-'))
  t.after(() => output.remove())
  const path = (page) => join(output.path, page)
  const seasonal = { ...older, tags: ['News', 'Seasonal'] }
  writeFeeds(siteMetadata, [seasonal, newer], output.path)
  assert.ok(existsSync(path('tags/seasonal/feed.xml')))
  writeFileSync(path('tags/seasonal/image.png'), 'keep')
  mkdirSync(path('tags/custom'))
  writeFileSync(path('tags/custom/feed.xml'), '<rss>custom</rss>')

  writeFeeds(siteMetadata, [{ ...seasonal, draft: true }, newer], output.path)
  assert.equal(existsSync(path('tags/seasonal/feed.xml')), false)
  for (const page of ['feed.xml', 'tags/news/feed.xml']) {
    const xml = readFileSync(path(page), 'utf8')
    assert.match(xml, /blog\/second<\/guid>/)
    assert.doesNotMatch(xml, /blog\/first<\/guid>/)
  }

  writeFeeds(siteMetadata, [], output.path)
  assert.equal(existsSync(path('feed.xml')), false)
  assert.equal(existsSync(path('tags/news/feed.xml')), false)
  assert.equal(readFileSync(path('tags/seasonal/image.png'), 'utf8'), 'keep')
  assert.equal(readFileSync(path('tags/custom/feed.xml'), 'utf8'), '<rss>custom</rss>')
})
