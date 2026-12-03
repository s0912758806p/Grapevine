/**
 * English words for the sample forum, shown under /en on the demo site (see
 * structure.ts for everything else). A translation of text.zh-TW.ts: the same
 * threads, replies and members, and the same [bracketed] placeholders.
 */
import type { FixtureText } from "./structure";

export const en: FixtureText = {
  members: {
    mika: { name: "Mika", bio: "Front-end engineer who loves React and animation." },
    ruo: { name: "Ruo Yun", bio: "Front-end engineer who cares about accessibility and performance. Goes to the study group on weekends." },
    hsu: { name: "Hsu Chen", bio: "Tech lead, always thinking about team process." },
    kaito: { name: "Kaito", bio: "Full-stack engineer and monorepo survivor." },
    yuna: { name: "Yuna", bio: "Front-end newcomer who just switched careers." },
    grapevine: { name: "Grapevine", bio: "The official Grapevine account." },
    jobs: { name: "F2E Jobs", bio: "Bot that syncs job posts." },
  },
  threads: {
    1: {
      title: "Welcome to Grapevine: rules and a guide for newcomers",
      excerpt: "Before you post, read each board's rules, how the anonymous Rumor Wall works, and how levels are calculated.",
      body: "## Welcome\n\nGrapevine is a developer forum built on GitHub Discussions. Every thread and reply is stored on GitHub, so you can always see the original record.\n\n## Ground rules\n\n1. Discuss ideas, not people.\n2. Search before you post to avoid duplicates.\n3. The anonymous Rumor Wall is for companies and technology, not individuals.\n\n## How levels work\n\nStarting threads, replying, having a reply accepted and receiving upvotes all earn experience points.",
      tags: ["newcomers"],
    },
    101: {
      title: "React 19 use() with Suspense: which layer should the error boundary go in?",
      excerpt: "After switching data fetching to use(promise), the Suspense fallback works, but when the API fails the whole page goes blank. Should the error boundary sit at the route or around components? Minimal repro included.",
      body: "After switching data fetching to `use(promise)`, the Suspense fallbacks all work, but as soon as the API returns a 500 the whole page goes blank, navigation bar included.\n\n```tsx\nfunction Profile({ userPromise }) {\n  const user = use(userPromise);\n  return <ProfileCard user={user} />;\n}\n```\n\nRight now there is only one error boundary, around the whole App. Should it go at the route level, or should every Suspense boundary get one next to it?",
      tags: ["react", "suspense", "error-boundary"],
    },
    102: {
      title: "Vite 6 SSR externals: internal monorepo packages keep getting bundled?",
      excerpt: "I set ssr.noExternal and tried optimizeDeps.exclude, but workspace packages still end up in the server bundle. Anyone seen this?",
      body: "I set `ssr.noExternal` and tried `optimizeDeps.exclude`, but workspace packages still end up in the server bundle. Anyone seen this?",
      tags: ["vite", "monorepo"],
    },
    103: {
      title: "GitHub Discussions as a forum back end: six months in",
      excerpt: "Categories as boards, GraphQL pagination, OAuth scopes, caching, and the rate-limit details the official docs leave out.",
      body: "## Why Discussions\n\nCategories are boards, Q&A answers, reactions and polls are built in, and the data always lives on GitHub.\n\n## Lessons learned\n\n- GraphQL pagination uses cursors; you can't jump to a page.\n- Signed-out reads still need a token, so keep it on the server.\n- Writing needs the `public_repo` scope, so explain that clearly at sign-in.",
      tags: ["github", "graphql"],
    },
    104: {
      title: "How does your team do code review? How many lines should a PR be at most?",
      excerpt: "My team has been arguing about this, so here's a poll. Tell us your process too: who reviews, how long it takes, and whether you use AI.",
      body: "My team has been arguing about this, so here's a poll. Tell us your process too: who reviews, how long it takes, and whether you use AI.",
      tags: ["teamwork"],
      poll: ["Under 200 lines", "200–500 lines", "No limit, it depends"],
    },
    105: {
      title: "Taipei / remote OK: senior front-end engineer (React, TypeScript)",
      excerpt: "Product team hiring to own the design system and performance work. Pay: [To be filled by the company].",
      body: "Product team hiring to own the design system and performance work.\n\n- Location: Taipei, partly remote\n- Pay: [To be filled by the company]",
      tags: ["react", "typescript", "design-systems"],
      job: { company: "[Company name]", pay: "[To be filled]" },
    },
    106: {
      title: "Front-end engineer (Vue 3, Nuxt)",
      excerpt: "Hsinchu team hiring a front-end engineer for internal admin tools.",
      body: "Hsinchu team hiring a front-end engineer for internal admin tools.",
      tags: ["vue", "nuxt"],
      job: { company: "[Company name]", pay: "[To be filled]" },
    },
    107: {
      title: "Fully remote web engineer (Next.js, Node.js)",
      excerpt: "Fully remote team with flexible time zones.",
      body: "Fully remote team with flexible time zones.",
      tags: ["nextjs", "node", "remote"],
      job: { company: "[Company name]", pay: "[To be filled]" },
    },
    108: {
      title: "Contract: website redesign as a static Astro site",
      excerpt: "Accessibility matters. About two months.",
      body: "Accessibility matters. About two months.",
      tags: ["astro", "a11y"],
      job: { company: "[Company name]", pay: "[To be filled]" },
    },
    109: {
      title: "Front-end intern (3 days a week)",
      excerpt: "Suits current students. You'll have a mentor.",
      body: "Suits current students. You'll have a mentor.",
      tags: ["html", "css", "internship"],
      job: { company: "[Company name]", pay: "[To be filled]" },
    },
    110: {
      title: "Reading together this week: which piece hit home for you?",
      excerpt: "This issue covers the browser's View Transitions and an essay on writing for engineers. Share your thoughts or further reading.",
      body: "This issue covers the browser's View Transitions and an essay on writing for engineers. Share your thoughts or further reading.",
      tags: ["weekly"],
    },
    111: {
      title: "Word is a big company's front-end department is moving from webpack to Rspack",
      excerpt: "The internal RFC passed its first round; the main motive is CI build time. Judge the credibility for yourself.",
      body: "The internal RFC passed its first round; the main motive is CI build time. Judge the credibility for yourself.",
      tags: ["rumor"],
    },
    112: {
      title: "A well-known design tool will reportedly release a self-hostable open-source edition next year",
      excerpt: "The source is small talk at a community meetup. Unconfirmed.",
      body: "The source is small talk at a community meetup. Unconfirmed.",
      tags: ["rumor"],
    },
    113: {
      title: "A startup froze front-end hiring right after its Series A and is outsourcing instead",
      excerpt: "Supposedly to control the burn rate.",
      body: "Supposedly to control the burn rate.",
      tags: ["rumor"],
    },
    114: {
      title: "An e-commerce platform is rewriting its checkout page as Web Components",
      excerpt: "The goal is to let teams on different frameworks share it.",
      body: "The goal is to let teams on different frameworks share it.",
      tags: ["rumor"],
    },
    115: {
      title: "Taipei front-end study group: Web Components in review",
      excerpt: "We read the spec together and share implementation experience. First-timers welcome.",
      body: "We read the spec together and share implementation experience. First-timers welcome.\n\n- Time: [Date] 14:00\n- Place: [Venue]",
      tags: ["study-group", "taipei"],
      meetup: { when: "[Date] 14:00", venue: "[Venue]" },
    },
    116: {
      title: "TypeScript type gymnastics meetup",
      excerpt: "Bring your proudest (or most painful) type.",
      body: "Bring your proudest (or most painful) type.\n\n- Time: [Date] 19:30\n- Place: [Venue]",
      tags: ["typescript", "hsinchu"],
      meetup: { when: "[Date] 19:30", venue: "[Venue]" },
    },
    117: {
      title: "Hands-on web accessibility workshop",
      excerpt: "Walk through common components with a screen reader.",
      body: "Walk through common components with a screen reader.\n\n- Time: [Date] 10:00\n- Place: [Venue]",
      tags: ["a11y", "taichung"],
      meetup: { when: "[Date] 10:00", venue: "[Venue]" },
    },
    118: {
      title: "How do Server Component errors reach the client?",
      excerpt: "Errors thrown on the server arrive in the browser as just a digest. How do I show a meaningful message?",
      body: "Errors thrown on the server arrive in the browser as just a digest. How do I show a meaningful message?",
      tags: ["react", "nextjs"],
    },
    119: {
      title: "How closely should a skeleton match the real content? Our guidelines",
      excerpt: "Our team's skeleton-screen guidelines, from three angles: layout stability, animation and accessibility.",
      body: "Our team's skeleton-screen guidelines, from three angles: layout stability, animation and accessibility.",
      tags: ["ux", "a11y"],
    },
    120: {
      title: "Can TanStack Query and use() be mixed?",
      excerpt: "An existing project uses TanStack Query and I want to try use() for a new feature. Will their caches fight?",
      body: "An existing project uses TanStack Query and I want to try `use()` for a new feature. Will their caches fight?",
      tags: ["react", "tanstack-query"],
    },
    121: {
      title: "How focus-visible behaves differently in Safari",
      excerpt: "After clicking a button with the mouse, does Safari show a focus ring? How do browsers differ?",
      body: "After clicking a button with the mouse, does Safari show a focus ring? How do browsers differ?",
      tags: ["css", "a11y"],
    },
    122: {
      title: "Study group pick: what should we read next?",
      excerpt: "We finished the last book. Vote for the next one.",
      body: "We finished the last book. Vote for the next one.",
      tags: ["study-group"],
      poll: ["Refactoring (2nd edition)", "Designing Data-Intensive Applications", "Accessibility design in practice"],
    },
  },
  replies: {
    "101-a":
      "The rule of thumb: an error boundary should follow the area the user can afford to lose. Put a catch-all at the route level, then one around each data block, so when one block fails the navigation bar and the other blocks stay.\n\n```tsx\n<ErrorBoundary fallback={<SectionError />}>\n  <Suspense fallback={<CardSkeleton />}>\n    <Profile userPromise={userPromise} />\n  </Suspense>\n</ErrorBoundary>\n```\n\nAlso offer a \"Retry\" in the fallback, and create a new promise when retrying; otherwise you keep getting the same rejected promise.",
    "101-1": "To add to that: Next.js's `error.tsx` is essentially a route-level error boundary, so its split is a good reference.",
    "101-2": "Creating a new promise on retry is so important. I was stuck on that for a whole day. Does anyone have a hook for it?",
    "101-2-1": "I keep the promise in a cache keyed by a retryKey, and the retry button increments the key.",
    "101-2-2": "Nice. Remember to clear the cache when the component unmounts so memory doesn't keep growing.",
    "101-3": "For the retry button in the fallback: how do you tell screen reader users that the content has reloaded?",
    "103-1": "GraphQL rate limits are counted in points, and fetching too many nested fields at once burns through them fast. Good reminder.",
    "103-2": "How does anonymous posting work? Discussions has no anonymous feature, right?",
    "103-2-1": "A server-side bot account posts on your behalf. It's anonymous to readers, but the server records who posted so reports can be handled.",
  },
  hotTags: ["react", "typescript", "vite", "css", "interviews", "remote", "a11y", "graphql"],
};
