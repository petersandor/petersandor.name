import { allBlogs } from 'contentlayer/generated'
import { notFound } from 'next/navigation'
import { allCoreContent, sortPosts } from 'pliny/utils/contentlayer'
import ListLayout from '@/layouts/ListLayoutWithTags'
import { POSTS_PER_PAGE } from './pagination'

export default function BlogList({ page }: { page?: number }) {
  const posts = allCoreContent(sortPosts([...allBlogs]))
  const totalPages = Math.ceil(posts.length / POSTS_PER_PAGE)
  if (page !== undefined && page > totalPages) notFound()
  const currentPage = page ?? 1
  const start = (currentPage - 1) * POSTS_PER_PAGE

  return (
    <ListLayout
      posts={posts}
      initialDisplayPosts={posts.slice(start, start + POSTS_PER_PAGE)}
      pagination={{ currentPage, totalPages }}
      title="All Posts"
    />
  )
}
