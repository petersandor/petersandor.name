import assert from 'node:assert/strict'
import test from 'node:test'
import { fetchXPost } from '../lib/xPost.mjs'

const id = '1921577911196254589'
const url = `https://x.com/example/status/${id}`
function fixture(body) {
  return {
    url,
    author_name: 'Example',
    html: `<blockquote class="twitter-tweet"><p lang="en" dir="ltr">${body}</p>
      &mdash; Example (@example) <a href="${url}?ref_src=twsrc%5Etfw">May 11, 2025</a></blockquote>`,
  }
}

test('X oEmbed keeps the exact ID, attribution, breaks, entities and HTTPS links', async () => {
  const post = await fetchXPost(id, async (endpoint, options) => {
    assert.equal(endpoint.origin + endpoint.pathname, 'https://publish.x.com/oembed')
    assert.equal(endpoint.searchParams.get('url'), `https://x.com/i/status/${id}`)
    assert.equal(endpoint.searchParams.get('omit_script'), 'true')
    assert.equal(endpoint.searchParams.get('dnt'), 'true')
    assert.ok(options.signal instanceof AbortSignal)
    return Response.json(
      fixture('One &amp; two<br><br>&#39;three&#39; <a href="https://t.co/example">link</a>')
    )
  })

  assert.deepEqual(post, {
    url,
    author: 'Example',
    handle: 'example',
    date: 'May 11, 2025',
    lang: 'en',
    parts: ['One & two', '\n', '\n', "'three' ", { href: 'https://t.co/example', text: 'link' }],
  })
})

test('X oEmbed discards unsupported links and attributes and rejects unexpected markup', async () => {
  const post = await fetchXPost(id, async () =>
    Response.json(fixture('<a href="mailto:test@example.org" title="ignored">Example</a>'))
  )
  assert.deepEqual(post.parts, ['Example'])
  for (const body of ['', '<em>unexpected</em>']) {
    await assert.rejects(
      fetchXPost(id, async () => Response.json(fixture(body))),
      /X post/
    )
  }
})

test('X oEmbed reports unavailable posts, mismatched IDs and missing timestamps for fallback', async () => {
  await assert.rejects(
    fetchXPost('not-an-id', async () => assert.fail()),
    /Invalid X post ID/
  )
  for (const status of [403, 404, 503]) {
    await assert.rejects(
      fetchXPost(id, async () => new Response(null, { status })),
      new RegExp(`HTTP ${status}`)
    )
  }
  await assert.rejects(
    fetchXPost('1234', async () => Response.json(fixture('Hello'))),
    /metadata/
  )
  await assert.rejects(
    fetchXPost(id, async () =>
      Response.json({ ...fixture('Hello'), html: '<blockquote><p>Hello</p></blockquote>' })
    ),
    /timestamp/
  )
})
