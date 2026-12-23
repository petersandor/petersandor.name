export const POSTS_PER_PAGE = 5

export function pageNumbers(postCount: number) {
  return Array.from({ length: Math.ceil(postCount / POSTS_PER_PAGE) }, (_, index) => index + 1)
}
