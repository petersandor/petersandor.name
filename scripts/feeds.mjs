import { globSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, sep } from 'node:path'
import { slug } from 'github-slugger'
import { escape } from 'pliny/utils/htmlEscaper.js'
import { sortPosts } from 'pliny/utils/contentlayer.js'

const generateRssItem = (config, post) => `
  <item>
    <guid>${config.siteUrl}/blog/${post.slug}</guid>
    <title>${escape(post.title)}</title>
    <link>${config.siteUrl}/blog/${post.slug}</link>
    ${post.summary ? `<description>${escape(post.summary)}</description>` : ''}
    <pubDate>${new Date(post.date).toUTCString()}</pubDate>
    <author>${config.email} (${escape(config.author)})</author>
    ${post.tags && post.tags.map((t) => `<category>${escape(t)}</category>`).join('')}
  </item>
`

const selfLink = (config, page) =>
  `<atom:link href="${config.siteUrl}/${page}" rel="self" type="application/rss+xml"/>`

const generateRss = (config, posts, page = 'feed.xml') => `
  <rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
    <channel>
      <title>${escape(config.title)}</title>
      <link>${config.siteUrl}/blog</link>
      <description>${escape(config.description)}</description>
      <language>${config.language}</language>
      <managingEditor>${config.email} (${escape(config.author)})</managingEditor>
      <webMaster>${config.email} (${escape(config.author)})</webMaster>
      <lastBuildDate>${new Date(posts[0].date).toUTCString()}</lastBuildDate>
      ${selfLink(config, page)}
      ${posts.map((post) => generateRssItem(config, post)).join('')}
    </channel>
  </rss>
`

export function* generateFeeds(config, blogs) {
  const posts = sortPosts(blogs.filter((post) => !post.draft))
  if (!posts.length) return

  yield ['feed.xml', generateRss(config, posts)]
  const tags = new Set(posts.flatMap((post) => post.tags.map((tag) => slug(tag))))
  for (const tag of tags) {
    if (!tag) continue
    const page = `tags/${tag}/feed.xml`
    const tagged = posts.filter((post) => post.tags.some((name) => slug(name) === tag))
    yield [page, generateRss(config, tagged, page)]
  }
}

export function writeFeeds(config, blogs, outputFolder) {
  const written = new Set()
  for (const [page, xml] of generateFeeds(config, blogs)) {
    const path = join(outputFolder, page)
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path, xml)
    written.add(page)
  }

  // A retired tag or an empty blog has no replacement file on incremental builds.
  const options = { cwd: outputFolder, withFileTypes: true }
  for (const entry of globSync(['feed.xml', 'tags/*/feed.xml'], options)) {
    if (!entry.isFile()) continue
    const path = join(entry.parentPath, entry.name)
    const page = relative(outputFolder, path).split(sep).join('/')
    if (written.has(page)) continue
    const xml = readFileSync(path, 'utf8')
    if (
      xml.includes(selfLink(config, page)) &&
      xml.includes(`<link>${config.siteUrl}/blog</link>`)
    ) {
      unlinkSync(path)
    }
  }
}
