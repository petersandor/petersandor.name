import { Metadata } from 'next'
import siteMetadata from '@/data/siteMetadata'

interface PageSEOProps {
  title: string
  description?: string
  image?: string
  canonical?: string
  feed?: string
}

export function alternates(canonical = './', feed = siteMetadata.rss) {
  return {
    canonical,
    types: { 'application/rss+xml': new URL(feed, siteMetadata.siteUrl).href },
  }
}

export function genPageMetadata({
  title,
  description,
  image,
  canonical = './',
  feed,
}: PageSEOProps): Metadata {
  return {
    title,
    description: description || siteMetadata.description,
    openGraph: {
      title: `${title} | ${siteMetadata.title}`,
      description: description || siteMetadata.description,
      url: canonical,
      siteName: siteMetadata.title,
      images: image ? [image] : [siteMetadata.socialBanner],
      locale: 'en_US',
      type: 'website',
    },
    twitter: {
      title: `${title} | ${siteMetadata.title}`,
      card: 'summary_large_image',
      images: image ? [image] : [siteMetadata.socialBanner],
    },
    alternates: alternates(canonical, feed),
  }
}
