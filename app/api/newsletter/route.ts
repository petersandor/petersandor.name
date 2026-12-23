import type { NextRequest } from 'next/server'
import { NewsletterAPI } from 'pliny/newsletter'
import siteMetadata from '@/data/siteMetadata'

export async function POST(request: NextRequest) {
  if (!siteMetadata.newsletter) {
    return Response.json({ error: 'Newsletter unavailable' }, { status: 503 })
  }
  return NewsletterAPI(request, siteMetadata.newsletter)
}
