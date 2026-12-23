import { allCoreContent } from 'pliny/utils/contentlayer'
import { allBlogs } from 'contentlayer/generated'
import { notFound } from 'next/navigation'
import { genPageMetadata } from '@/app/seo'
import BlogList from '../../BlogList'
import { pageNumbers } from '../../pagination'

type Props = { params: Promise<{ page: string }> }

export function generateStaticParams() {
  return pageNumbers(allCoreContent(allBlogs).length).map((page) => ({ page: String(page) }))
}

export async function generateMetadata({ params }: Props) {
  const { page } = await params
  return genPageMetadata({
    title: page === '1' ? 'Blog' : `Blog – Page ${page}`,
    canonical: page === '1' ? '/blog' : './',
  })
}

export default async function Page({ params }: Props) {
  const { page } = await params
  if (!/^[1-9]\d*$/.test(page)) notFound()
  return <BlogList page={Number(page)} />
}
