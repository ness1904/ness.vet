# Blog — how to publish an article

Articles live in `blog/articles/`. The list on `blog/index.html` and the domain and
reference panel beside each article are both generated from `blog/articles.json`.

## Add an article (3 steps)

1. **Copy the template**
   `blog/articles/_template.html` → `blog/articles/<slug>.html`
   (slug = lowercase-words-with-dashes, e.g. `zero-trust-at-the-tactical-edge`).

2. **Edit the new file**
   - `<title>` and `<meta name="description">`
   - `<body data-slug="...">` — must equal the slug / file name
   - the `<h1>` title
   - the article body inside `<article class="prose">`

3. **Add an entry at the top of `blog/articles.json`**

   ```json
   {
     "slug": "zero-trust-at-the-tactical-edge",
     "title": "Zero Trust at the Tactical Edge",
     "author": "Loc Nguyen",
     "date": "2026-12-15",
     "summary": "One or two sentences shown on the blog list.",
     "domains": [3, 4],
     "readingMinutes": 8,
     "published": true,
     "references": [
       { "title": "NIST SP 800-207, Zero Trust Architecture", "url": "https://csrc.nist.gov/pubs/sp/800/207/final" }
     ]
   }
   ```

Commit and push to `main`; GitHub Pages redeploys automatically.

## Field reference

| Field | Meaning |
|---|---|
| `domains` | CISSP domain numbers (1–8, see below). Drives the filter chips. |
| `published` | `false` hides the article from the list while you work on it. |
| `references` | Sources cited. Listed in the panel beside the article. |
| `author` | Byline shown under the title (optional). |
| `readingMinutes` | Shown as "N MIN READ" (optional). |

CISSP domains: 1 Security & Risk Management · 2 Asset Security · 3 Security Architecture & Engineering ·
4 Communication & Network Security · 5 Identity & Access Management · 6 Security Assessment & Testing ·
7 Security Operations · 8 Software Development Security.


## Preview locally

`articles.json` is loaded with `fetch`, so opening the file directly (`file://`) won't work.
From the repo root run `python3 -m http.server` and open http://localhost:8000/blog/.
