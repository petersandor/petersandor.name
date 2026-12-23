import { TweetContainer, TweetLink } from 'react-tweet'
import { fetchXPost } from '@/lib/xPost.mjs'
import Link from './Link'
import { X } from './social-icons/icons'

export default async function ThemedTweet({ id }: { id: string }) {
  const post = await fetchXPost(id).catch((error) => {
    console.warn(`Using the original link for X post ${id} (${error.message})`)
    return null
  })

  return (
    <div className="not-prose flex justify-center" data-x-post={id}>
      {post ? (
        <TweetContainer>
          <div className="grid gap-3">
            <div className="flex items-start justify-between gap-3 text-[15px] leading-5">
              <Link href={`https://x.com/${post.handle}`} className="text-inherit! hover:underline">
                <strong className="block">{post.author}</strong>
                <span className="text-(--tweet-font-color-secondary)">@{post.handle}</span>
              </Link>
              <Link href={post.url} className="text-inherit!" aria-label="View post on X">
                <X className="size-6 fill-current" aria-hidden="true" />
              </Link>
            </div>
            <p
              lang={post.lang}
              dir="auto"
              className="text-xl leading-6 wrap-anywhere whitespace-pre-wrap"
            >
              {post.parts.map((part, index) =>
                typeof part === 'string' ? (
                  part
                ) : (
                  <TweetLink key={index} href={part.href}>
                    {part.text}
                  </TweetLink>
                )
              )}
            </p>
            <Link
              href={post.url}
              className="justify-self-start text-[15px] leading-5 text-(--tweet-font-color-secondary)! hover:underline"
            >
              {post.date}
            </Link>
          </div>
        </TweetContainer>
      ) : (
        <Link href={`https://x.com/i/status/${id}`}>View the original post on X</Link>
      )}
    </div>
  )
}
