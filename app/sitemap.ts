import { MetadataRoute } from 'next'
import { allBlogs } from 'contentlayer/generated'
import siteMetadata from '@/data/siteMetadata'
import tagData from './tag-data.json'
import { pageNumbers } from './blog/pagination'

export const dynamic = 'force-static'

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = siteMetadata.siteUrl
  const posts = allBlogs.filter((post) => !post.draft)
  const routes = [
    '',
    'about',
    'blog',
    'projects',
    'tags',
    ...Object.keys(tagData).map((tag) => `tags/${encodeURIComponent(tag)}`),
    // The first page is already listed at /blog.
    ...pageNumbers(posts.length)
      .slice(1)
      .map((page) => `blog/page/${page}`),
  ]

  return [
    ...routes.map((route) => ({ url: `${siteUrl}/${route}` })),
    ...posts.map((post) => ({
      url: `${siteUrl}/${post.path}`,
      lastModified: post.structuredData.dateModified,
    })),
  ]
}
