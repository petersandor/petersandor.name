import { genPageMetadata } from '@/app/seo'
import BlogList from './BlogList'

export const metadata = genPageMetadata({ title: 'Blog' })

export default function BlogPage() {
  return <BlogList />
}
