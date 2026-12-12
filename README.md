# Archit Goyal · Personal Website

Live at **https://archit512.github.io**

A personal homepage, a terminal-style list of all projects, a story page for each project, and an "Ask me anything" chat that answers questions about Archit from the site's own content.

The site is a **static export** hosted free on **GitHub Pages**. The chat's AI runs in a small **Cloudflare Worker**.

Stack: Next.js 15 (App Router) · React 19 · TypeScript (strict) · Tailwind CSS · Radix Dialog · Zod · MDX (GFM, KaTeX, Shiki, Mermaid) · Cloudflare Workers AI.

| Page | Address |
| --- | --- |
| Home | `/` |
| All projects | `/projects/` |
| One project | `/projects/<slug>/` |
| Chat knowledge (generated) | `/knowledge.json` |

## Where things live

| To change… | Edit |
| --- | --- |
| Headline, about, journey, toolbox, photo, "Beyond code", contact line | `src/config/profile.ts` (empty parts are hidden) |
| Name, email, links, resume path | `src/config/site.ts` |
| A project's details or write-up | `content/projects/<slug>.mdx` |
| Colours (light site, dark project list) | `src/app/globals.css` |
| Chat rules and tone (the AI's instructions) | `src/lib/rag.ts`, `buildSystemPrompt` |
| What the chat knows | `src/lib/knowledge.ts` |
| The chat window | `src/components/PortfolioChat.tsx` |
| The chat server (limits, model) | `worker/index.ts`, `worker/wrangler.jsonc` |

## Run locally

Requires Node.js 20 or newer.

```bash
npm install
cp .env.example .env.local   # optional; add GITHUB_TOKEN to raise the GitHub API rate limit
npm run dev                  # http://localhost:3000
```

Checks, run before pushing:

```bash
npx tsc --noEmit
npm run lint
npm run build                # writes the static site to ./out
```

## Hosting

The site deploys to GitHub Pages from `main` through `.github/workflows/deploy.yml`.

1. The repository is named `Archit512.github.io`, so the site is at the root address `https://archit512.github.io/`. Any other repository name would serve it under `/<repo-name>/`; the base path is detected automatically.
2. In the repository, **Settings → Pages → Source** must be **GitHub Actions**.
3. Every push to `main` builds and deploys. The workflow also **rebuilds every hour**, which is how new GitHub repositories and README changes show up without a manual deploy. Run it manually from **Actions → Deploy to GitHub Pages → Run workflow**.

Repository variables (**Settings → Secrets and variables → Actions → Variables**):

| Variable | Purpose |
| --- | --- |
| `CHAT_API_URL` | Address of the chat Worker, for example `https://portfolio-chat.goyalarchit512.workers.dev`. Without it the chat only quotes matching passages. |
| `PORTFOLIO_GITHUB_USERNAME` | Optional. Defaults to `Archit512`. |
| `PORTFOLIO_TOPIC` | Optional. Defaults to `portfolio`. |

Project data is fetched when the site is **built**, not on each visit. Pushing another branch does not change the live site; only `main` does.

## Projects

### Add a project automatically (GitHub topic)

Open any public repository you own, click the gear next to **About**, and add the topic `portfolio`. On the next build it appears in the list. Title, summary, domain, stack and year come from the repository, and its README becomes the project page.

### Add a write-up or override (local MDX)

Create `content/projects/<slug>.mdx`. Set `repo` to the exact GitHub repository name to merge with the synced repository (case-insensitive). If the repository is not found, the file is still shown.

The page shows, in order of preference: your MDX body, then the repository README, then the summary.

```mdx
---
slug: "my-project"            # optional, defaults to the filename
repo: "my-project"            # GitHub repository name
title: "My Project"
summary: "One-line subtitle shown in the list."
domain: "Distributed Systems"   # also becomes a filter on the All projects page
stack: ["Go", "gRPC", "Redis"]
highlight: "One concrete metric or outcome"
year: 2026
status: "Completed"           # Active | Completed | Research | Archived
featured: false               # true shows it on the homepage (the first four)
order: 2                      # optional, lower sorts first
repoUrl: "https://github.com/Archit512/my-project"   # optional fallback
liveUrl: "https://example.com"                        # optional
paperUrl: "https://example.com/paper.pdf"             # optional
storyTitle: "A headline for the story"                # optional
tagline: "One sentence under the headline."           # optional
stats: [{ value: "4", label: "hospital nodes" }]      # optional big numbers
---

Your write-up. Supports GFM tables, `$inline$` and `$$block$$` LaTeX
(put `$$` on its own lines), highlighted code fences, and ```mermaid diagrams.
```

Invalid frontmatter fails the build with a message naming the file and field.

Old links like `/?project=<slug>` redirect to the new project pages.

## Resume

Put the PDF at `public/resume.pdf`. The homepage's **Resume** link opens it in a new tab. The chat does not read the PDF; it uses `profile.ts`, so keep the two consistent.

## The chat

**Ask me anything** (and the **Ask me** button) answers questions using only the site's own content.

### How it works

1. **Build time:** `src/app/knowledge.json/route.ts` writes `/knowledge.json` from `profile.ts` and all projects. It contains short About, Education, Experience, Skills and Contact sections, the project list, and each project's write-up as plain text. Nothing private is included.
2. **A visitor asks a question.** The browser loads `knowledge.json` once and searches it (BM25 keyword ranking, no vector database) to find source links and a fallback to quote.
3. The browser sends the question and the last four messages to the **Worker**.
4. The Worker checks the request is from the site, is under 300 characters, and is within the rate limit (about 6 per minute per visitor).
5. The Worker fetches `knowledge.json` itself (cached 10 minutes) and runs the same search, so callers cannot supply their own context.
6. It builds a prompt: the rules, the always-included sections and the top matching passages (about 1,000 tokens), and asks the model (`@cf/google/gemma-4-26b-a4b-it` on Workers AI, thinking off, 350 token limit, temperature 0.2). The answer streams back to the browser.

If the Worker is unreachable, rate-limited, or out of its free allowance, the chat shows the best-matching passages from the site instead.

### Modes

| Mode | Where answers are written | Needs |
| --- | --- | --- |
| Online (default) | Cloudflare Workers AI | Nothing; works in any browser |
| Private mode (checkbox) | The visitor's browser (Llama 3.2 1B) | WebGPU and a download of several hundred MB; answers are weaker |
| No Worker configured | Nothing; quotes matching passages | Nothing |

Search always runs in the browser. Only answer writing is remote or local.

### Privacy

- Online mode sends the question and recent messages to Cloudflare. Cloudflare's documentation says it does not train on Workers AI inputs and does not retain them for standard requests. The Worker has logging off, and nothing is stored by the site.
- Private mode sends nothing anywhere after the model download.
- The knowledge file contains only what is already public on the site. Your phone number is in the resume PDF but not in the chat's knowledge.

### Limits

- The free Workers AI allowance is 10,000 "neurons" per day (resets at 00:00 UTC). A typical question uses roughly 10, so several hundred questions a day. When it runs out, requests fail and the chat falls back to quoting.
- The per-visitor rate limit is approximate and per Cloudflare location.
- Search is keyword-based, so rewording can miss a project passage; the always-included sections cover the common questions.
- The model can still be wrong, and it only knows what is on the site.
- Conversation memory is four messages and resets when the page reloads.

### Deploy or update the Worker

Needs a free Cloudflare account with a workers.dev subdomain.

```bash
cd worker
npx wrangler@4 login
npx wrangler@4 deploy
```

`deploy` prints the Worker address. Put it in the `CHAT_API_URL` repository variable and re-run the Pages workflow. The Worker reads `knowledge.json` from the live site, so the site must be deployed first. Settings in `worker/wrangler.jsonc`:

| Setting | Meaning |
| --- | --- |
| `ALLOWED_ORIGINS` | Sites allowed to call the Worker (comma separated). Must match the site's address exactly. |
| `KNOWLEDGE_URL` | Where the Worker reads the site content. |
| `MODEL` | The Workers AI model. |
| `ratelimits` | Questions allowed per visitor per 10 or 60 seconds. |

Redeploy after changing `worker/` or `src/lib/rag.ts` (the Worker uses that file too). Changes to site content need no Worker redeploy.

To remove the saved Cloudflare login from a computer: `npx wrangler@4 logout`.

### Try it locally

This uses your Cloudflare allowance. The Worker's AI always runs remotely, even in local mode.

```bash
npm run build && npx serve out -l 4317
cd worker && npx wrangler@4 dev --var ALLOWED_ORIGINS:http://127.0.0.1:4317 --var KNOWLEDGE_URL:http://127.0.0.1:4317/knowledge.json
```

Build the site with `NEXT_PUBLIC_CHAT_API_URL=http://127.0.0.1:8787`.

### Troubleshooting

| Symptom | Likely cause and fix |
| --- | --- |
| Chat only quotes passages | `CHAT_API_URL` is unset, or the Pages workflow has not run since it was set. |
| Chat says the online model is unavailable | The daily free allowance is used up (resets 00:00 UTC), or the model was retired. Check `MODEL` against the Workers AI model list. |
| Worker returns 403 | `ALLOWED_ORIGINS` does not match the site address. |
| Worker returns 429 | Rate limit; wait a minute. |
| `TLS handshake failed` just after creating a workers.dev subdomain | The new address's certificate is still being issued; retry in a few minutes. |
| Answers are out of date | The site rebuilds hourly; run the workflow to refresh now. The Worker caches content for 10 minutes. |
| Chat does not know a new fact | Add it to `profile.ts` or a project write-up; the chat reads nothing else. |

## Keyboard shortcuts

On the All projects page: `⌘K` / `Ctrl+K` search · `↑` `↓` move · `Enter` open · `Esc` clear the search.

## Notes

- `GITHUB_TOKEN` is optional locally. On GitHub Actions the built-in token is used automatically.
- Commit `package-lock.json` so builds are reproducible.
- A tab icon and social preview images are not set up yet.
