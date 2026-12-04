# Grapevine

[![CI](https://github.com/s0912758806p/Grapevine/actions/workflows/ci.yml/badge.svg)](https://github.com/s0912758806p/Grapevine/actions/workflows/ci.yml)
[繁體中文](./README.md)｜English

A developer forum built on **GitHub Discussions**: tech Q&A, long-form columns, a weekly-newsletter reading group,
job posts, an anonymous rumor wall and local meetups. Built with **Next.js 16 (App Router, Cache Components)**;
thread and board pages are server-rendered so search engines can index them. The UI is in Traditional Chinese and English: Chinese URLs have no prefix,
English pages live under `/en`, and the EN / 中文 link in the header switches the current page.

- **Live site:** <https://grapevine-six-gr925.vercel.app/en>, signing in with GitHub posts to real Discussions. Posts stay in the language they were written in.
- **Demo site:** <https://grapevine-demo-two.vercel.app/en>, sample data (translated into English) with no sign-in needed. You can post, reply and vote; nothing is saved.

![Demo walkthrough: browse, reply, write a post with Markdown preview, vote on a rumor](docs/screenshots/demo-walkthrough.gif)

## Status (snapshot, 2026-12-03)

- The live site reads and writes the repository's GitHub Discussions. After signing in, members can post, reply,
  react, vote, and accept answers on Q&A threads.
- All 8 boards have their Discussions categories. The Weekly and Jobs boards also mirror issues from
  `ruanyf/weekly` and `f2etw/jobs`.
- The anonymous rumor wall is **vote-only** for now. Posting needs a bot account so that authors stay hidden on GitHub too.
- While the forum has no threads, the home feed shows the newest mirrored items instead of an empty page.

## Features

| Page | Path | What it does |
|---|---|---|
| Feed | `/` | Threads from every board, sorted by hot / new / top / unanswered |
| Board | `/c/[slug]` | 8 boards, each mapped to a Discussions category. Jobs has filters, the rumor wall has credibility votes, meetups link to a map |
| Thread | `/t/[number]` | Markdown, reactions, polls, nested replies, accepted answers, related threads, JSON-LD and Open Graph |
| New thread | `/new` | Board picker, Markdown editor with preview, tags, meetup details. Drafts are kept in local storage |
| Profile | `/u/[login]` | Level, stats, activity heatmap and badges computed from real activity |
| Search | `/search` | Keyword and tag search. Press ⌘K / Ctrl+K anywhere to focus it |
| Others | `/bookmarks` `/meetups` `/stats` `/boards` `/login` | Local bookmarks, meetup map (Leaflet), forum stats, board index, GitHub sign-in |

The site also has dark mode with no flash on load, a mobile tab bar, `sitemap.xml` and `robots.txt`, and permanent redirects from v1 URLs.
Every page above also exists under `/en` (for example `/en/t/101`); the two versions point at each other with
`hreflang`, and the sitemap lists both.

## Architecture

```mermaid
flowchart LR
  V[Browser] -->|page requests| N[Next.js 16<br>on Vercel]
  V -->|Server Actions| N
  N -->|reads: use cache + server read token| D[(GitHub Discussions<br>forum repo)]
  N -->|writes: member's own GitHub App token| D
  N -->|mirror, read-only| M[(ruanyf/weekly<br>f2etw/jobs issues)]
  V -->|sign in| G[GitHub App authorization] -->|callback| N
  N -.->|encrypted session cookie| V
```

- **Reads** go through `src/lib/forum/index.ts` only. Every function there is a `"use cache"` function with
  `cacheLife`, backed by a `ForumAdapter`: either GitHub Discussions (`github.ts`) or built-in sample data
  (`fixtures/`). The sample data comes in both languages (same threads, separate text tables), so `/en`
  on the demo site is fully English; GitHub content is cached once for both languages.
- **Writes** are Server Actions (`src/app/actions.ts`) that use the signed-in member's own GitHub App token,
  so posts appear under the member's name on GitHub. After a write, `updateTag` refreshes the affected caches.
- **Sign-in** uses the GitHub App user-to-server flow. Tokens are stored in a JWE-encrypted, httpOnly cookie
  and refreshed before they expire.

## Design decisions and trade-offs

| Decision | Why | Cost |
|---|---|---|
| **GitHub Discussions as the database** | No database to run. Posts belong to their authors on GitHub, and content outlives the site | GitHub API rate limits, and only the fields Discussions offers |
| **GitHub App rather than OAuth App** | User tokens need no OAuth scopes and only reach the repo where the App is installed | The App must be installed with Discussions permission |
| **Every read is cached** | Pages prerender and GitHub sees far fewer requests. Writes invalidate by tag | Cache tags must be managed, and reads can lag by minutes |
| **Tags live in an HTML comment in the body** | Regular members can't add labels to Discussions | Comments that users type must be stripped on write to prevent spoofing |
| **No database (yet)** | Nothing shipped needs one | Anonymous posting, cross-device bookmarks and notifications wait for a DB or a bot account |
| **The demo is the same code with the sample-data adapter** | Visitors can try the whole write flow without authorizing anything, and there's one codebase | Sample data has to keep up with new features |
| **English under an `/en` sub-path, Chinese unprefixed** | Chinese URLs, existing links and search listings stay exactly as they were; English pages are indexable without cookies or browser-language guessing | Every page is prerendered twice; live posts are not translated, so English pages show them as written |
| **Static CSP instead of nonces** | Nonces force every page to render dynamically and lose prerendering | `script-src` has to allow inline scripts |

**Next up:** anonymous rumor posts through a bot account, editing and deleting your own posts on the site,
and notifications.

## Security

- Secrets are server-only: there are no `NEXT_PUBLIC_` variables, and `config.ts` and `session.ts` are `server-only`.
- Least privilege: members grant no OAuth scopes, and the server's read token is read-only on public repos.
- Sessions: JWE-encrypted, httpOnly and SameSite=Lax. Production cookies are also `Secure` and use the `__Host-` prefix.
  Sign-out revokes the token at GitHub. OAuth `state` protects against CSRF, and redirects after sign-in are
  validated after URL parsing.
- Security headers on every page: CSP with `frame-ancestors 'none'`, X-Frame-Options, nosniff,
  Referrer-Policy and Permissions-Policy.
- Server-side input validation in every Server Action. Search strips GitHub qualifiers such as `repo:`.
  Markdown is sanitized with `rehype-sanitize`.
- Privacy: traffic is measured with Vercel Web Analytics, page views only and no cookies. Query strings
  (such as search terms) are removed from page URLs before they are sent.

To report a vulnerability, see [SECURITY.md](./SECURITY.md).

## Getting started

Requires Node.js 20.9 or later.

```bash
npm install
npm run dev
```

Open http://localhost:3000. No secrets are needed: without GitHub variables the app uses sample data.
To connect real Discussions and sign-in, copy `.env.example` to `.env.local` and follow [DEPLOY.md](./DEPLOY.md),
which is in Chinese.

| Command | Purpose |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run lint` / `npm run typecheck` | ESLint / TypeScript (generates route types with `next typegen` first) |
| `npm test` | Vitest unit tests |
| `npm run test:e2e` | Playwright smoke tests against a production build with sample data |
| `npm run check:setup` | Checks env vars, the GitHub connection and Discussions categories without printing secrets |

## Lighthouse

Snapshot from 2026-12-04, measured on the live site with Lighthouse 13.6.0, signed out; mobile uses Lighthouse's simulated
mid-range phone and network. Each mobile page was measured twice and the range is shown.

| Page | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|
| `/` mobile | 95–97 | 100 | 100 | 100 |
| `/` desktop | 100 | 100 | 100 | 100 |
| `/c/weekly` mobile | 91–93 | 100 | 100 | 100 |
| `/c/weekly` desktop | 100 | 100 | 100 | 100 |
| `/c/jobs` mobile | 96–97 | 100 | 100 | 100 |
| `/c/jobs` desktop | 100 | 100 | 100 | 100 |
| `/en` mobile | 96–97 | 100 | 100 | 100 |
| `/en` desktop | 100 | 100 | 100 | 100 |

Layout shift (CLS) is 0 on every page. The slowest mobile page is `/c/weekly`, with Largest Contentful Paint around
3.0–3.3 s; the others are around 2.3–2.7 s. The live forum has no threads yet, so no thread page was measured.

### Snapshot, 2026-12-03

> ⚠ Superseded by [#26](https://github.com/s0912758806p/Grapevine/pull/26) and [#27](https://github.com/s0912758806p/Grapevine/pull/27): mobile performance no longer loses its points to layout shift. Since the loading
> skeletons reserve a screen's height, CLS is 0 (2026-12-04).

Measured on the live site with Lighthouse 13.6.0, signed out; mobile uses Lighthouse's simulated mid-range phone and network.

| Page | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|
| `/` mobile | 79 | 100 | 100 | 100 |
| `/` desktop | 99 | 100 | 100 | 100 |
| `/c/weekly` mobile | 86 | 100 | 100 | 100 |
| `/c/weekly` desktop | 98 | 100 | 100 | 100 |
| `/en` mobile | 79 | 100 | 100 | 100 |
| `/en` desktop | 99 | 100 | 100 | 100 |

Mobile performance loses most of its points to layout shift (CLS about 0.38–0.41): the feed streams in and pushes
the sidebar below it down. The live forum has no threads yet, so no thread page was measured.

## Tech

Next.js 16 (App Router, Cache Components, Partial Prefetching) · React 19 · TypeScript · CSS Modules ·
jose · react-markdown (remark-gfm, rehype-sanitize) · Leaflet · Vitest · Playwright · Vercel

## License

MIT, see [LICENSE](./LICENSE). Changes are listed in [CHANGELOG.md](./CHANGELOG.md).
