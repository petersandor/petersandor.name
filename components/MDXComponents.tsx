import TOCInline from 'pliny/ui/TOCInline'
import BlogNewsletterForm from 'pliny/ui/BlogNewsletterForm'
import type { MDXComponents } from 'mdx/types'

import GitHubCalendar from './GitHubCalendar'
import Image from './Image'
import CustomLink from './Link'
import Pre from './Pre'
import TableWrapper from './TableWrapper'
import ThemedTweet from './ThemedTweet'
import WebGPUGameOfLife from './experiments/webgpu-gol'

export const components: MDXComponents = {
  Image,
  TOCInline,
  a: CustomLink,
  pre: Pre,
  table: TableWrapper,
  BlogNewsletterForm,
  ThemedTweet,
  WebGPUGameOfLife,
  GitHubCalendar,
}
