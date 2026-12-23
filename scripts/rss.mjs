import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import siteMetadata from '../data/siteMetadata.js'
import { allBlogs } from '../.contentlayer/generated/index.mjs'
import { generateFeeds } from './feeds.mjs'

const outputFolder = process.env.EXPORT ? 'out' : 'public'
for (const [page, xml] of generateFeeds(siteMetadata, allBlogs)) {
  const path = join(outputFolder, page)
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, xml)
}
console.log('RSS feeds generated')
