# Bastion Security Research — Website

Single-page static site for **Bastion Security Research** (*We Find What Others Miss.*).
Plain HTML + CSS + vanilla JavaScript. No framework, no build step, no backend, no external
requests (system fonts, no CDNs, no analytics/trackers, no API calls).

## ⚠️ TODO before launch — contact email

The contact address is a **placeholder** (`contact@example.com`).

1. Open `js/config.js`.
2. Change `CONTACT_EMAIL` to the real address and set `CONTACT_IS_PLACEHOLDER: false`
   (this also removes the yellow "Placeholder address" notice in the Contact section).
3. Optional (only matters for visitors with JavaScript disabled): find/replace
   `contact@example.com` in `index.html` (4 `mailto:` fallbacks).

## Files

```
index.html                 the whole site (sections 1–7, footer, Observation Room overlay)
css/styles.css             all styles (mobile-first breakpoints at 1080/960/720px, reduced-motion support)
js/config.js               contact email placeholder + default Observation Room scenario
js/main.js                 nav, scroll reveals, contact links, AI Frontier network animation
js/observation.js          Observation Room player (Play/Pause/Restart/Skip, transcript, board, sample report)
js/scenarios/demo-001.js   scripted dialogue/data for CASE DEMO-001 (fictional)
assets/                    optimized logo (WebP + JPEG, 768/1200w), cat-head favicon/icons, OG image
_headers                   security headers for Cloudflare Pages (ignored elsewhere)
.nojekyll                  tells GitHub Pages to serve files as-is
_source/logo-original.png  full-size master logo (NOT needed for deploy; excluded by .gitignore and the zip)
screenshots/               local verification screenshots (not needed for deploy)
```

## Preview locally

```bash
cd bastion-site
python3 -m http.server 8080
# open http://localhost:8080
```

## Observation Room — adding or replacing scenarios

The demo is data-driven. Each scenario is one file in `js/scenarios/` that pushes an object onto
`window.BASTION_SCENARIOS` (see the format comment at the top of `demo-001.js`):
`participants`, initial `board`, ordered `steps` (`scene` / `line` / `note`, each optionally
updating the board, room status, and agent statuses), and the sample `report`.

- **New scenario:** copy `demo-001.js`, change `id` and content, add a `<script>` tag for it in
  `index.html` before `js/observation.js`, and set `DEFAULT_SCENARIO` in `js/config.js`.
- **Future approved/sanitized real transcripts or a moderated feed:** produce the same `steps`
  shape (e.g. from a reviewed JSON file). The player and page don't need rebuilding.

Everything shown is scripted and labeled fictional; nothing connects to any internal workspace.

## Deploy — GitHub Pages (free)

1. Create a new repository (public, or private on a plan that supports Pages), e.g. `bastion-site`.
2. Upload the **contents** of this folder to the repo root (or `git init && git add . && git commit && git push`).
   `.gitignore` keeps `_source/` and `screenshots/` out.
3. Repo **Settings → Pages → Build and deployment → Source: Deploy from a branch**, Branch `main`, folder `/ (root)`. Save.
4. The site appears at `https://<user>.github.io/<repo>/` within a minute or two.

**Custom domain (GitHub Pages)**

1. Settings → Pages → **Custom domain**: enter `www.yourdomain.com` and save (this creates a `CNAME` file).
2. At your DNS provider:
   - `www` → **CNAME** → `<user>.github.io`
   - apex `yourdomain.com` → **A** records `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
     (optional AAAA: `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`)
3. After DNS resolves, tick **Enforce HTTPS**.
   (Recommended: verify the domain under your GitHub account settings → Pages to prevent takeover.)

Note: GitHub Pages ignores `_headers`; the site works fine without it.

## Deploy — Cloudflare Pages (free, recommended)

**Option A — drag and drop (no Git):**
1. Cloudflare dashboard → **Workers & Pages → Create → Pages → Upload assets**.
2. Name the project (e.g. `bastion-site`) and upload `bastion-site.zip` (its root contains `index.html`) or drag in this folder.
3. Site goes live at `https://bastion-site.pages.dev`. `_headers` is applied automatically.

**Option B — connected to Git:** Create → Pages → **Connect to Git**, pick the repo,
Framework preset **None**, Build command *(empty)*, Build output directory `/`. Every push redeploys.

**Option C — CLI:** `npx wrangler pages deploy . --project-name bastion-site`

**Custom domain (Cloudflare Pages)**
1. Project → **Custom domains → Set up a custom domain** → enter `yourdomain.com` and/or `www.yourdomain.com`.
2. If the domain's DNS is on Cloudflare, records are added automatically. Otherwise add a
   **CNAME** `www` → `bastion-site.pages.dev` at your DNS provider (apex domains require Cloudflare DNS).
3. HTTPS certificates are issued automatically.

## Content rules this site follows

- No invented clients, credentials, certifications, statistics, testimonials, or past engagements.
- No promised outcomes. Testing only with authorization and an agreed scope (stated in Contact).
- The Observation Room is clearly labeled **FICTIONAL TRAINING SCENARIO — SIMULATED AGENT CONVERSATION**;
  Northbridge Systems and all findings/data in it are fictional, and no report is sent anywhere.

© 2026 Bastion Security Research.
