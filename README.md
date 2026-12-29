[![blog-banner](/public/static/images/twitter-card.png)](https://petersandor.name)

# petersandor.name

Peter Šándor’s personal website, based on the [Tailwind Next.js starter blog](https://github.com/timlrx/tailwind-nextjs-starter-blog). The site uses the Next.js 16 App Router, React 19, TypeScript 6 and Tailwind CSS 4. Contentlayer2 compiles MDX. Pliny provides search, comments and other blog components.

## Local development

Use Node.js 24 LTS (24.15 or newer in the 24.x line) with npm 11. The dev container installs dependencies with npm and starts the development server on port 3000.

```sh
nvm use
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). If you use another Node version manager, select the version in `.nvmrc` and skip `nvm use`. The first run downloads JetBrains Mono through Next’s font loader. `npm run dev:ssl` uses Next’s experimental local HTTPS support and may prompt to trust a development certificate.

With npm lifecycle scripts enabled, `npm ci` installs the Husky pre-commit hook in a development checkout. If you use `ignore-scripts` or already installed dependencies, run `npm run prepare` once to enable the hook. Production installs (`npm ci --omit=dev`) and CI (`HUSKY=0`) skip hook setup.

The hook runs lint-staged on staged files. CI checks formatting independently with `npm run format:check`. Prettier skips blog posts and archived calendar snapshots.

## Writing

Run `npm run generate:post` to create an MDX draft. Posts live in `data/blog` and author profiles in `data/authors`. A post’s path relative to `data/blog` becomes its URL under `/blog`. Keep published filenames stable. Set `draft: false` to publish.

Register custom MDX components in `components/MDXComponents.tsx`. The site includes code highlighting, KaTeX, citations, GitHub alerts, contribution calendars and a WebGPU demo. For a new archived year, add a snapshot to `data/github-calendar` and register it in `components/GitHubCalendar.tsx` so the server bundle includes it. Add the year to the snapshot checks in `scripts/smoke.mjs`.

Use `<ThemedTweet id="…"/>` with the numeric post ID as a string. The server fetches [X oEmbed](https://docs.x.com/x-for-websites/oembed-api) data and revalidates it daily. Cards show the text, links, author and date without a widget script. If the post is unavailable, readers get a link to the original. Media and live engagement counts are available on X.

## Verification

Run the same checks as GitHub Actions after `npm ci`.

```sh
npm audit --audit-level=critical
npm run format:check
npm run lint
npm test
npm run typecheck
npm run build
npm run test:smoke
```

Lint checks files without rewriting them. Type-checking generates Contentlayer documents and Next route types before running TypeScript. The build also writes global and per-tag RSS feeds. The smoke test starts and stops a local production server. It checks all published pages and feeds, metadata, heading links, calendar snapshots and error routes. See the [deployment review](docs/deployment-review.md) for additional browser checks. To check a hosted deploy, pass its origin with `npm run test:smoke -- https://your-preview.netlify.app`. Use `npm run serve` to browse the production build manually.

For embed changes, run `REQUIRE_X_EMBEDS=1 npm run test:smoke` after building. This treats a link-only fallback as a failure. The default check warns so a temporary X outage can’t block unrelated changes.

Next runs with Webpack so the Contentlayer plugin can generate and watch content. Development generates the first set of documents before serving requests. SVG files are ordinary assets. The icons rendered as React components live in `components/social-icons`.

## Deployment

Netlify builds with `npm run build`, publishes `.next` and selects Node from `.nvmrc`. Keep development dependencies available during the build. The [Netlify Next.js adapter](https://docs.netlify.com/build/frameworks/framework-setup-guides/nextjs/overview/) handles the App Router and newsletter route.

Keep private values in `.env.local` or the deployment environment. The tracked `.env` contains public configuration and placeholders. Buttondown uses `BUTTONDOWN_API_KEY` on the server. Giscus uses the public variables listed in `.env`.

To enable Google Analytics in production, set `NEXT_PUBLIC_GOOGLE_ANALYTICS_ID` to the GA4 measurement ID in [Netlify’s environment variables](https://docs.netlify.com/build/environment-variables/overview/). Give it a value only in the Production context. Leave deploy previews and branch deploys unset. Select the Builds scope if available, or keep the default All scopes. The next production build picks up the public ID and permits the tag script in the content security policy.

See the [dependency review and rollout checklist](docs/maintenance.md) for compatibility decisions and pending work.
