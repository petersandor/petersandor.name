# Working on petersandor.name

- Use Node 24 from `.nvmrc` and npm. Keep `package.json` and `package-lock.json` in sync. Use `npm ci` without peer-resolution flags.
- Follow the Next.js App Router conventions in `app/`. Keep components server-rendered unless they need client state or browser APIs. Route parameters are promises. Use `@/` for project imports and `contentlayer/generated` for documents.
- Preserve published MDX paths, tag slugs, canonical URLs, RSS routes, personal content and design. Posts are in `data/blog`, author profiles in `data/authors` and MDX component mappings in `components/MDXComponents.tsx`. Keep drafts out of production pages, metadata, feeds and search.
- Keep the existing Tailwind 4 theme and dark mode. Follow Prettier settings in `prettier.config.js`. Do not hand-edit generated files in `.contentlayer/`, `.next/`, `app/tag-data.json`, `app/last-post-timestamp.json`, `next-env.d.ts` or generated search and RSS files under `public/`.
- Use `npm run dev` for local work. Keep Webpack enabled while Next relies on the Contentlayer plugin. Use `npm run format:check`, `npm run lint`, `npm test`, `npm run typecheck`, `npm run build` and then `npm run test:smoke`. Type-checking generates its prerequisites. Formatting and lint checks are read-only.
- For dependency work, run `npm audit`, inspect affected paths with `npm explain` and justify any override. Compare the resolved lockfile against current advisories. Avoid forced downgrades.
- Never put secrets into tracked files, logs or public environment variables. Tests must not send live newsletter subscriptions.
- Keep each PR focused on its issue. Include verification results, known limitations and the Netlify preview when available. Leave merging and closing superseded updates to the maintainer after review.
