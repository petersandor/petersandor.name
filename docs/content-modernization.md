# Replacing Contentlayer

Start with regression tests, then move one consumer at a time. Keep the existing MDX files, URLs, layouts, npm lockfile and deployment model throughout. Keep new features such as static tag pagination in separate PRs.

## Why the dependency graph matters

At `038b46a`, `npm ls --all contentlayer2 next-contentlayer2 zod @opentelemetry/core` shows three paths worth tracking.

- Pliny 0.4.1 installs **both** Contentlayer2 packages. Removing the direct dependencies alone leaves them in the lockfile.
- Contentlayer2 0.5.8 uses Zod 3 in its file reader and OpenTelemetry core 1.x in its tracing stack. The [maintenance review](maintenance.md#remaining-blockers) describes the incompatible APIs.
- The React Hooks ESLint plugin also resolves Zod 3.25.76. Its declared range allows 4.x. Check that npm resolves a patched version once the file reader is gone.

**Generate a typed index** from `data/blog` and `data/authors` and compile these local MDX files into React modules at build time. Keep the existing remark and rehype transforms. A small generator is a reasonable fit for two document types. Its main costs are maintaining validation and watching files during development.

If compatible upstream releases fix the dependency paths before the switch, test those first. A replacement collection library is another option if schema maintenance or file watching becomes costly. Compare its generated paths, component support and lockfile against the same tests. Avoid forcing incompatible major versions into Contentlayer.

## Proposed PRs

1. **Capture the current output.** Record the published path list, ordered posts, per-tag memberships, heading IDs, metadata, feeds and search results. Compare parsed values so timestamps and bundle names do not obscure changes. Include the regression cases below.
2. **Isolate the reader.** Introduce local post and author types. Give pages, layouts, metadata, sitemap, RSS and search a shared index with explicit draft handling. Keep raw MDX and compiled code out of client data. Initially populate the index from Contentlayer. Preserve nested slugs and the original source path used by edit links.
3. **Compile in parallel.** In an isolated output directory, read front matter, validate dates and author/layout references, and emit the index plus a map of static MDX imports. Preserve reading time, image dimensions, code titles, heading links, math, citations, alerts and syntax highlighting. Compare the candidate with the existing build in CI. Only one generator should write the deployed files.
4. **Replace Pliny integrations.** Migrate its MDX renderer, plugins, date and feed helpers, code blocks, table of contents and banner layout. Move KBar, Giscus, optional analytics and Buttondown behind local components or handlers. Test keyboard search, themes, comments and newsletter responses with mocked services. Remove Pliny imports, its Tailwind source and its TypeScript alias together.
5. **Switch builds.** Generate before development, type-checking and production builds. Verify add, edit, rename and delete during development. Remove the Contentlayer plugin, generated imports, packages and obsolete overrides. Keep Webpack until a separate bundler comparison passes. Repeat the dependency check and `npm audit` on a clean install.

## Regression cases

These are checks to preserve or add. The observations refer to `038b46a`.

| Case                                                                            | Expected result                                                                                                                                                 |
| ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Compare the sitemap with the navigation links                                   | Include `/about`, which was missing from the generated sitemap.                                                                                                 |
| Compare dates for `es2015-es6-features`                                         | A date-only modification on publication day must not appear earlier than publication in JSON-LD or Open Graph.                                                  |
| Generate a post with a canonical URL, one string image and the banner layout    | Respect the canonical URL. Share the full image URL across the banner and metadata. The old banner and JSON-LD paths read only the first character of a string. |
| Build twice in the same directory, marking the last post for one tag as a draft | No stale feed survives. No draft appears in production routes, metadata, search, tags, sitemap or RSS. Preserve unrelated public assets.                        |
| Render isolated author and post fixtures                                        | Pass the same component map to both. Include a TOC, a code fence, a table, math, citations, an alert and a newsletter form. Never submit live data.             |

## Release checks

Run the [standard checks](../README.md#verification) from a clean checkout, then repeat against the Netlify preview. The current corpus has six posts, one author, 25 tags, 26 feeds and 40 public prerendered paths including robots and sitemap. All 56 generated TOC targets resolve. Compare the full lists as well as counts. Confirm the three calendar years, all three inline X cards and one live WebGPU component or its fallback. Test X outages separately with mocked responses and check the original links. The example inside a fenced block must remain code.

Keep the previous production deploy available until the preview and production checks agree. If a route, document or feed disappears, restore the previous deploy and revert the switch before continuing.
