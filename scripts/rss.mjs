import siteMetadata from '../data/siteMetadata.js'
import { allBlogs } from '../.contentlayer/generated/index.mjs'
import { writeFeeds } from './feeds.mjs'

const outputFolder = process.env.EXPORT ? 'out' : 'public'
writeFeeds(siteMetadata, allBlogs, outputFolder)
console.log('RSS feeds generated')
