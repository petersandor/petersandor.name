# Site review on 23 December 2026

This review compares [production](https://petersandor.name) with the [Netlify preview](https://deploy-preview-74--neon-moxie-818ae3.netlify.app) for [PR #74](https://github.com/petersandor/petersandor.name/pull/74) at [038b46a](https://github.com/petersandor/petersandor.name/commit/038b46adc650120ff50754ed17b82ae5f0ed9b74). The local results below come from the production build of the follow-up fixes. The preview URL tracks the latest branch deployment.

## Coverage

Chromium visited every public HTML route at 1280 × 850 and 375 × 812 on each deployment. The checks compared the rendered DOM with the published index, the MDX source and the calendar snapshots. All 38 routes loaded, all nine images in the main content loaded, all 70 same-page links resolved, and no page overflowed horizontally. Seven distinct tag paths returned HTTP 403 on one deployment or the other during parallel visits. Each returned 200 on an individual revisit.

| Pages                                   | Findings                                                                                                                                                                                              |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`, `/about`, `/projects`              | Both deployments showed the same content. The homepage had no main heading. The author page lacked the post component map. Both are fixed locally.                                                    |
| `/blog`, `/blog/page/1`, `/blog/page/2` | Five posts then one, in date order. The numbered pages inherited the homepage title. Local metadata identifies each page and points the first page’s canonical link to `/blog`. Both URLs still work. |
| `/tags` and all 25 tag pages            | Tag counts and post memberships matched. No tag exceeds three posts. Static tag pagination remains separate.                                                                                          |
| `/blog/2023-in-review`                  | 365 days. The local calendar follows the selected theme.                                                                                                                                              |
| `/blog/2024-in-review`                  | 366 days. The deployed count varied between 1,096 and 1,098. February 13 differed. The local build bundles the checked-in snapshot with 1,096 contributions.                                          |
| `/blog/2025-in-review`                  | 365 days and one footnote. The local build restores the X card. The 2024 and 2025 reviews now have local description fallbacks.                                                                       |
| `/blog/asus-vivobook-x15`               | Five images, six rows in the expandable table and five footnotes. Opening the table and following a footnote and its return link worked. Giscus loaded an empty discussion and a sign-in prompt.      |
| `/blog/es2015-es6-features`             | All 13 highlighted blocks matched the source. Local metadata no longer lists a modification before publication. Local copy controls work on touch and keyboard and report clipboard denial.           |
| `/blog/new-blog-new-stack`              | Two GIFs, the author image and the fenced MDX example rendered. The local build restores both X cards. The live WebGPU demo and its fallback were tested separately.                                  |

## Other findings

- All 26 RSS feeds, search, robots and the sitemap returned 200 on both deployments. Four production tag feeds listed older posts first. The preview corrected the order for `javascript`, `review`, `recap` and `reflection`. Local changes remove obsolete generated feeds on repeat builds and eliminate the duplicate RSS link.
- The deployed sitemaps contained 10 URLs. The local sitemap has 37 canonical pages, adding About, 25 tags and the second blog page. The first numbered blog page duplicates `/blog`.
- All three X cards showed “Tweet not found” on production. The preview showed original-post links. The syndication endpoint used by `react-tweet` returned HTTP 403 for all three IDs. [X’s oEmbed API](https://docs.x.com/x-for-websites/oembed-api) returned HTTP 200 for each. The local build now uses this API and keeps the existing card theme. Chromium verified all three posts against the provider’s text, links, author and date on desktop, mobile in dark mode and a 320-pixel viewport with JavaScript disabled. No browser requests to X were needed. Confirm the next preview with `REQUIRE_X_EMBEDS=1 npm run test:smoke -- https://your-preview.netlify.app`.
- Without a GPU adapter, production logged a client error. The preview and local build showed the fallback without an uncaught error. A software WebGPU adapter exercised animation, pause, resize and reset. The local fix handles partial workgroups, wraps grid edges correctly and redraws a resized grid while paused. Physical GPU hardware remains untested.
- Production blocked its Google Analytics script under its content security policy. The PR allows the script host only when the analytics ID is configured. Verify analytics after production deployment. The preview also blocked a Netlify toolbar frame. Keep the site policy scoped to site functionality.
- A separate local fixture exercised components missing from published posts. A collapsible table of contents, inline and display math, two citations, all five alert styles, a code title and a newsletter form rendered on both screen sizes. The author fixture also exercised its component map. Newsletter requests were intercepted locally for success and error responses. No live subscription or comment was sent.

## Repeat the checks

After a production build, run `npm run test:smoke`. The current corpus produces 72 requests covering 38 HTML routes, 26 feeds, search, robots, sitemap, four expected 404s and the newsletter route’s expected 405 on GET. Use `npm run test:smoke -- https://your-preview.netlify.app` on a deployment containing the same changes. The test checks server HTML. Repeat interactive browser checks for theme changes, copying, WebGPU, comments and mobile navigation.

Keep the [Contentlayer replacement](content-modernization.md) separate. Before changing the compiler, compare the same routes, calendar data, headings, feeds and fixtures with the new output.
