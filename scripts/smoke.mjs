import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createServer } from 'node:http'
import siteMetadata from '../data/siteMetadata.js'

async function smoke(origin) {
  async function get(path, status = 200) {
    const response = await fetch(new URL(path, origin), {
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

  const post = '/blog/2025-in-review'
  const url = siteMetadata.siteUrl + post
  const pages = {
    '/': '<article',
    '/about': siteMetadata.author,
    '/projects': 'Unified Key Orchestrator',
    '/blog': 'href="/blog/page/2"',
    '/blog/page/2': '<article',
    [post]: 'GitHub activity',
    '/blog/es2015-es6-features': '<pre',
    '/tags': 'href="/tags/2025"',
    '/tags/2025': `href="${post}"`,
    '/feed.xml': `<link>${url}</link>`,
    '/tags/2025/feed.xml': `<link>${url}</link>`,
    '/sitemap.xml': `<loc>${url}</loc>`,
    '/robots.txt': `Sitemap: ${siteMetadata.siteUrl}/sitemap.xml`,
  }
  for (const [path, content] of Object.entries(pages)) {
    assert.ok((await get(path)).includes(content), `${path} is missing ${content}`)
  }

  const posts = JSON.parse(await get('/search.json'))
  assert.ok(
    posts.some(({ path }) => `/${path}` === post),
    `Search is missing ${post}`
  )
  assert.ok(!posts.some(({ draft }) => draft), 'Search contains a draft')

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
if (preview) await smoke(preview)
else await smokeLocalBuild()
