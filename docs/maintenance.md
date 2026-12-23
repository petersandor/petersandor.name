# Dependency review and rollout

## Review on 23 December 2026

The baseline was [master at 16c90fe](https://github.com/petersandor/petersandor.name/commit/16c90fe764cc07a50f2c2501b7793f2fa7cdef28), tested on Node 24.22.1 and npm 11.19.1. GitHub reported **171 open alerts** across 148 runtime and 23 development dependency entries. The severity split was 7 critical, 96 high, 59 medium and 9 low.

| Check                                        | Baseline                                                                                                   | Updated branch                                                               |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Clean install                                | `npm ci` failed because TypeScript ESLint 8.20 excluded TypeScript 5.8.3                                   | Plain `npm ci` passed                                                        |
| Lint, type-check and build                   | Passed after an isolated `npm ci --legacy-peer-deps`. Lint used `--fix` and TypeScript ran after the build | Read-only lint, standalone type-check and a fresh production build passed    |
| Site                                         | 6 posts, 25 tags, 40 prerendered paths and 16 HTTP checks                                                  | All 40 paths preserved. 19 HTTP checks and two RSS tests passed              |
| npm audit                                    | 74 affected packages, including 6 critical                                                                 | 23 affected packages, 4 high and 19 moderate, from two underlying advisories |
| GitHub advisory ranges matching the lockfile | 171                                                                                                        | 2, both in the content toolchain                                             |

GitHub and npm count different things. The branch estimate compares every installed lockfile version with each vulnerable range returned by the GitHub alerts API. A default-branch rescan must confirm actual closures.

Chromium tests covered search navigation, theme switching, mobile navigation and the WebGPU fallback. Homepage screenshots matched byte for byte at 1280 × 800 and 375 × 812. These checks do not exercise physical GPU hardware or submit a subscription. The 2025 contribution snapshot came from the baseline calendar response and covers all 365 days. The three embedded tweets returned HTTP 403 during the baseline build. The [deployment review](deployment-review.md) covers the original-post fallback and the subsequent local oEmbed fix.

## Priority fixes

| Dependency path                            | Change and exposure                                                                                                         |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| Next.js App Router                         | 15.2.8 → 16.5.3. Three critical alerts concerned the framework serving the site, including its dynamic newsletter route.    |
| devcert → password-prompt → cross-spawn    | Removed the local certificate helper and its 6.0.5 copy. Next provides development HTTPS. The remaining tooling uses 7.1.2. |
| Tailwind oxide → tar                       | Updating Tailwind removed tar 7.4.3 from the build graph.                                                                   |
| Pliny → Mailchimp → superagent → form-data | 2.5.1 → 2.5.7. The configured provider is Buttondown. Mailchimp is an unused provider in the same package.                  |
| SVGR → Babel → @babel/traverse             | Removed the loader for the unused SVG component import. Remaining Babel tooling resolves traverse 7.29.20.                  |

The overrides in `package.json` address older dependency pins. Check them again when upgrading their parents. Pliny needs a React 19 compatible KBar and a shared theme provider. The YAML override targets only 4.1.0 because gray-matter still uses the 3.x API. The typography selector parser, Jaeger propagator, MDX bundler UUID helper, TOML parser and KaTeX pins pick up advisory fixes. Keep the KaTeX renderer and stylesheet together.

### Remaining blockers

- [Zod advisory](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5) affects 3.25.76 through Contentlayer’s file schema validation and the lint toolchain. The patched 4.6.6 line changes the single-argument record API and removes types used by Contentlayer. A forced major can break nested fields.
- [OpenTelemetry core advisory](https://github.com/advisories/GHSA-8988-4f7v-96qf) affects 1.30.1 through Contentlayer tracing. Its pinned 1.x SDK calls environment helpers removed in 2.x. Upgrade the tracing stack together when supported.

Both paths process build inputs. The site uses repository MDX and does not expose a public document parser or a tracing endpoint. Review content changes as executable code. Do not give untrusted PR builds production credentials. Avoid `npm audit fix --force`, which recommends downgrading Pliny.

ESLint 9 is deprecated but remains within the React and accessibility plugins’ declared peer ranges. The Next lint preset requires TypeScript below 6.1. Revisit ESLint 10 and TypeScript 7 when those ranges change. Keep Node types on the runtime major. The calendar uses the 2.x rendering API.

## Upstream comparison

[Starter v2.4.0](https://github.com/timlrx/tailwind-nextjs-starter-blog/releases/tag/v2.4.0) includes Tailwind 4, Headless UI changes, focus styles, generated tag formatting, post creation fixes and [static tag pagination](https://github.com/timlrx/tailwind-nextjs-starter-blog/pull/1091). The site already had Tailwind 4, focus styles and modern Headless UI components. This update fixes generation order, MDX authoring and pagination path handling.

[Later maintenance](https://github.com/timlrx/tailwind-nextjs-starter-blog/compare/v2.4.0...b45bef66b4) refreshed Contentlayer, Next, React and the bundler configuration. This site keeps npm, slashless URLs, its own MDX integrations and [Webpack for Contentlayer](https://nextjs.org/docs/app/guides/upgrading/version-16). Static tag pagination remains a feature gap. The largest current tag has three posts and the page size is five. Add the missing route or revisit the listing limit before any tag exceeds five.

## Dependabot reconciliation

All 20 open PRs changed only package manifests or the lockfile. Only #71, #72 and #73 showed Netlify checks. Six had conflicts (#19, #20, #30, #33, #42 and #44). None warrants a separate merge into the old dependency tree.

| PRs                | Resolution on this branch                                                                         |
| ------------------ | ------------------------------------------------------------------------------------------------- |
| #72, #44           | Next 16.5.3 supersedes 15.5.15 and 15.3.2. The 15.x advisories already required at least 15.5.29. |
| #65                | tar is gone. The proposed 7.5.11 predates fixes through 8.0.2.                                    |
| #73, #47, #58, #59 | protobufjs 7.6.6, form-data 2.5.7, KaTeX 0.19.1 and qs 6.17.2 supersede these patches.            |
| #71, #63, #42      | lodash, svgo and dedent left the tree.                                                            |
| #70, #62           | brace-expansion 1.1.22 and 5.1.6, minimatch 3.1.5 and 11.0.22 cover the remaining paths.          |
| #69, #68, #66      | yaml 2.9.1, picomatch 2.3.2 and 4.0.7, flatted 3.6.1.                                             |
| #37, #33, #30, #20 | estree-util-value-to-estree 3.5.0, Babel helpers and traverse 7.29.20, esbuild 0.28.2.            |
| #19                | Zod 3.25.76 supersedes the proposed 3.22.4. Track the newer advisory separately.                  |

## Rollout and follow-up

1. Review the diff, GitHub checks and Netlify preview in the PR. In VS Code, use the GitHub Pull Requests extension to inspect changes and checks. Copilot review can supplement human review.
2. After merge, repeat `npm audit` and check open alerts on `master`. Let Dependabot reconcile automatically, then close only PRs whose fixes are present on the default branch. Keep remaining alerts open until patched.
3. [CodeQL default setup](https://docs.github.com/en/code-security/code-scanning/enabling-code-scanning/configuring-default-setup-for-code-scanning) and [push protection](https://docs.github.com/en/code-security/secret-scanning/introduction/about-push-protection) were enabled on 23 December. The [first CodeQL run](https://github.com/petersandor/petersandor.name/actions/runs/51227361453) succeeded on `master`. Branch protection now requires **Verify site** from GitHub Actions. The existing one-approval rule and administrator exemption remain in place.
4. Use small Copilot issues with acceptance tests. Good candidates are automating the [interactive deployment checks](deployment-review.md) and adding nested-field fixtures for the [content migration](content-modernization.md). Keep routing features separate from dependency work.
