import { fromHtmlIsomorphic } from 'hast-util-from-html-isomorphic'

// X returns an HTML blockquote. Extract data only, never render its markup or widget script.
function parsePost(id, payload) {
  const match = /^https:\/\/(?:x|twitter)\.com\/(\w+)\/status\/(\d+)$/.exec(payload?.url)
  if (match?.[2] !== id || !payload.author_name?.trim() || typeof payload.html !== 'string') {
    throw new Error('Invalid X post metadata')
  }

  const tree = fromHtmlIsomorphic(payload.html, { fragment: true })
  const quote = tree.children.find((node) => node.tagName === 'blockquote')
  const body = quote?.children.find((node) => node.tagName === 'p')
  const timestamp = quote?.children.find((node) => node.tagName === 'a')
  const date = timestamp?.children[0]?.value
  if (!body || !date || timestamp.properties.href?.split('?')[0] !== payload.url) {
    throw new Error('Missing X post body or timestamp')
  }

  const parts = body.children.map((node) => {
    if (node.type === 'text') return node.value
    if (node.tagName === 'br') return '\n'
    if (node.tagName === 'a' && node.children.length === 1 && node.children[0].type === 'text') {
      const text = node.children[0].value
      const href = node.properties.href
      return URL.canParse(href) && new URL(href).protocol === 'https:' ? { text, href } : text
    }
    throw new Error('Unexpected X post markup')
  })
  if (!parts.some((part) => typeof part !== 'string' || part.trim())) {
    throw new Error('Empty X post')
  }

  return {
    url: payload.url,
    author: payload.author_name,
    handle: match[1],
    date,
    lang: body.properties.lang,
    parts,
  }
}

export async function fetchXPost(id, request = fetch) {
  if (!/^\d{1,20}$/.test(id)) throw new Error('Invalid X post ID')
  const endpoint = new URL('https://publish.x.com/oembed')
  endpoint.search = new URLSearchParams({
    url: `https://x.com/i/status/${id}`,
    omit_script: 'true',
    dnt: 'true',
  }).toString()
  const response = await request(endpoint, {
    signal: AbortSignal.timeout(8000),
    next: { revalidate: 86400 },
  })
  if (!response.ok) throw new Error(`X oEmbed returned HTTP ${response.status}`)
  return parsePost(id, await response.json())
}
