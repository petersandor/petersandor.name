import assert from 'node:assert/strict'
import { once } from 'node:events'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { slug } from 'github-slugger'
import { fromHtmlIsomorphic } from 'hast-util-from-html-isomorphic'
import siteMetadata from '../data/siteMetadata.js'

function* elements(node) {
  if (node.type === 'element') yield node
  for (const child of node.children ?? []) yield* elements(child)
}

async function smoke(origin) {
  async function get(path, status = 200) {
    const url = new URL(path, origin)
    assert.equal(url.origin, new URL(origin).origin)
    const response = await fetch(url, {
      redirect: 'manual',
      signal: AbortSignal.timeout(15000),
    })
    console.log(`GET ${path} → ${response.status}`)
    assert.equal(response.status, status, path)
    if (path === '/') {
      assert.equal(response.headers.get('x-content-type-options'), 'nosniff')
      const policy = response.headers.get('content-security-policy') ?? ''
      assert.match(policy, /default-src 'self'/)
      assert.doesNotMatch(policy, /'unsafe-eval'/)
    }
    return response.text()
  }

  const posts = JSON.parse(await get('/search.json'))
  assert.ok(
    posts.some(({ path }) => path === 'blog/2025-in-review'),
    'Missing 2025 review'
  )
  assert.ok(!posts.some(({ draft }) => draft), 'Search contains a draft')

  const sitemap = await get('/sitemap.xml')
  const robots = await get('/robots.txt')
  assert.ok(robots.includes(`Sitemap: ${siteMetadata.siteUrl}/sitemap.xml`))

  // Walk the published index independently of the sitemap so missing entries fail the test.
  const tags = new Map()
  for (const post of posts) {
    for (const tag of new Set(post.tags.map((name) => slug(name)))) {
      if (!tags.has(tag)) tags.set(tag, [])
      tags.get(tag).push(post)
    }
  }

  async function checkPage(path, { canonical = path, feed = '/feed.xml' } = {}) {
    const html = await get(path)
    const nodes = [...elements(fromHtmlIsomorphic(html))]
    const root = nodes.find(({ tagName }) => tagName === 'html')?.properties
    if (root?.className?.includes('scroll-smooth')) {
      assert.equal(root.dataScrollBehavior, 'smooth', `Missing Next.js scroll marker at ${path}`)
    }
    const links = nodes.filter((node) => node.tagName === 'link').map((node) => node.properties)
    const site = siteMetadata.siteUrl
    const canonicalUrl = new URL(canonical, site).href
    assert.deepEqual(
      links
        .filter((link) => link.rel?.includes('canonical'))
        .map((link) => new URL(link.href, site).href),
      [canonicalUrl],
      `Canonical URL at ${path}`
    )
    assert.deepEqual(
      links.filter((link) => link.type === 'application/rss+xml').map((link) => link.href),
      [site + feed],
      `RSS link at ${path}`
    )
    assert.ok(
      sitemap.includes(`<loc>${site}${path}</loc>`) || path === '/blog/page/1',
      `Sitemap omits ${path}`
    )
    assert.ok(
      nodes.some(({ tagName }) => tagName === 'h1'),
      `No heading at ${path}`
    )
    assert.ok(
      nodes.some(({ properties: p }) => p.name === 'description' && p.content?.trim()),
      `No description at ${path}`
    )
    const ids = new Set(nodes.map(({ properties }) => properties.id).filter(Boolean))
    for (const { properties } of nodes) {
      const { href } = properties
      if (href?.startsWith('#') && href.length > 1) {
        assert.ok(ids.has(decodeURIComponent(href.slice(1))), `Broken link at ${path}${href}`)
      }
    }
    return { html, nodes, ids }
  }

  async function checkFeed(path, entries) {
    const xml = await get(path)
    const guids = Array.from(xml.matchAll(/<guid>([^<]+)<\/guid>/g), (match) => match[1])
    assert.deepEqual(
      guids,
      entries.map((entry) => `${siteMetadata.siteUrl}/${entry.path}`),
      path
    )
  }

  assert.match((await checkPage('/')).html, /<article/)
  assert.ok((await checkPage('/about')).html.includes(siteMetadata.author))
  assert.match((await checkPage('/projects')).html, /Unified Key Orchestrator/)
  const index = await checkPage('/tags')
  await checkPage('/blog')
  const listing = []
  for (let page = 1; page <= posts.length; page++) {
    const path = `/blog/page/${page}`
    const { nodes } = await checkPage(path, { canonical: page === 1 ? '/blog' : path })
    for (const article of nodes.filter(({ tagName }) => tagName === 'article')) {
      const link = [...elements(article)].find(({ tagName }) => tagName === 'a')
      listing.push(link?.properties.href)
    }
    const next = nodes.find(({ properties }) => properties.rel?.includes('next'))
    if (!next) break
    assert.equal(next.properties.href, `/blog/page/${page + 1}`)
  }
  assert.deepEqual(
    listing,
    posts.map(({ path }) => `/${path}`),
    'Blog page order'
  )

  await checkFeed('/feed.xml', posts)
  for (const [tag, entries] of tags) {
    const path = `/tags/${encodeURIComponent(tag)}`
    const feed = `${path}/feed.xml`
    assert.ok(index.html.includes(`href="${path}"`), path)
    const { html } = await checkPage(path, { feed })
    for (const entry of entries) assert.ok(html.includes(`href="/${entry.path}"`), path)
    await checkFeed(feed, entries)
  }

  for (const post of posts) {
    const path = `/${post.path}`
    const { html, nodes, ids } = await checkPage(path, { canonical: post.canonicalUrl || path })
    for (const { url } of post.toc) assert.ok(ids.has(url.slice(1)), `Missing ${path}${url}`)
    const json = nodes.find(({ properties }) => properties.type === 'application/ld+json')
    const data = JSON.parse(json.children[0].value)
    assert.ok(Date.parse(data.dateModified) >= Date.parse(data.datePublished), path)
    assert.ok(data.description, path)
    assert.doesNotMatch(html, /Tweet not found/)
    const embeds = nodes.filter(({ properties }) => properties.dataXPost)
    if (post.slug === 'new-blog-new-stack') assert.equal(embeds.length, 2)
    if (post.slug === '2025-in-review') assert.equal(embeds.length, 1)
    for (const embed of embeds) {
      const id = embed.properties.dataXPost
      const children = [...elements(embed)]
      const links = children
        .filter((node) => node.tagName === 'a')
        .map((node) => node.properties.href)
      const body = children.find((node) => node.tagName === 'p')
      if (!body) {
        assert.deepEqual(links, [`https://x.com/i/status/${id}`])
        const message = `X post ${id} at ${path} rendered as a link only`
        if (process.env.REQUIRE_X_EMBEDS === '1') assert.fail(message)
        console.warn(message)
        continue
      }
      assert.ok(
        body.children.some((node) => node.value?.trim() || node.tagName === 'a'),
        id
      )
      assert.ok(
        links.some((href) => href.endsWith(`/status/${id}`)),
        id
      )
    }
    const code = nodes.filter(({ tagName }) => tagName === 'pre')
    const buttons = nodes.filter(({ properties }) => properties.ariaLabel === 'Copy code')
    assert.equal(buttons.length, code.length, `Missing copy control at ${path}`)
    if (post.slug === 'es2015-es6-features') assert.ok(code.length > 0)
    if (post.slug === 'asus-vivobook-x15') assert.match(html, /<details>[\s\S]*?<table>/)
    if (post.slug === 'new-blog-new-stack') assert.match(html, /<canvas/)
    const year = /^(\d{4})-in-review$/.exec(post.slug)?.[1]
    if (['2023', '2024', '2025'].includes(year)) {
      const file = new URL(`../data/github-calendar/github-activity-${year}.json`, import.meta.url)
      const snapshot = JSON.parse(readFileSync(file, 'utf8'))
      const days = nodes.filter(({ properties }) => properties.dataDate)
      assert.deepEqual(
        days.map(({ properties }) => [properties.dataDate, Number(properties.dataLevel)]),
        snapshot.contributions.map(({ date, level }) => [date, level]),
        `Calendar mismatch at ${path}`
      )
      assert.ok(html.includes(`${snapshot.total[year]} contributions in ${year}`), path)
    }
  }

  await get('/api/newsletter', 405)
  await get('/blog/page/0', 404)
  await get('/blog/page/2junk', 404)
  await get('/tags/nonexistent-smoke-test-tag', 404)
  await get('/blog/nonexistent-smoke-test-post', 404)
}

async function smokeLocalBuild() {
  process.env.NODE_ENV = 'production'
  const { default: next } = await import('next')
  const app = next({ dev: false })
  await app.prepare()
  const server = createServer(app.getRequestHandler())
  try {
    server.listen(0, '127.0.0.1')
    await once(server, 'listening')
    await smoke(`http://127.0.0.1:${server.address().port}`)
  } finally {
    server.close()
    await app.close()
  }
}

const preview = process.argv[2]
try {
  if (preview) await smoke(preview)
  else await smokeLocalBuild()
} catch (error) {
  // Next's local server logs uncaught exceptions without setting a failing exit status.
  console.error(error)
  process.exitCode = 1
}
