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
      <atom:link href="${config.siteUrl}/${page}" rel="self" type="application/rss+xml"/>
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
