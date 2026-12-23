import { unstable_cache } from 'next/cache'
import { EmbeddedTweet } from 'react-tweet'
import { getTweet as fetchTweet } from 'react-tweet/api'
import Link from './Link'

const getTweet = unstable_cache(fetchTweet, ['tweet'], { revalidate: 3600 * 24 })

export default async function ThemedTweet({ id }: { id: string }) {
  const tweet = await getTweet(id).catch(() => undefined)
  return (
    <div className="not-prose flex justify-center">
      {tweet ? (
        <EmbeddedTweet tweet={tweet} />
      ) : (
        <Link href={`https://twitter.com/i/status/${id}`}>View the original post on X</Link>
      )}
    </div>
  )
}
