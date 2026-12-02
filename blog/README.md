# Blog — how to publish an article

Articles live in `blog/articles/`. The list on `blog/index.html` and the domain and
reference panel beside each article are both generated from `blog/articles.json`.

## What to post

These are the kinds of posts people usually write to support CISSP CPE credit.
Pick one with the `type` field.

| `type` | What it is | Include |
|---|---|---|
| `article` | An original piece on a security topic. | Your argument, examples and cited sources. |
| `whitepaper` | A longer, more formal research piece. | Problem, method, findings and references. |
| `book-review` | A review of a security book you read. | At least 250 words in your own words on what it covers and who it's for. Fill in `source` with the book's details. |
| `event-notes` | Notes from a conference, webinar or training you attended. | Event name, host, date, the sessions you attended, and your key takeaways. Fill in `source`. |
| `talk` | A write-up of a presentation you gave. | Where and when you presented, the outline, and a link to the slides. Fill in `source`. |

The posts are the public record. Credits themselves are claimed in the ISC2 member portal.
Check the current ISC2 CPE Handbook for what each activity is worth and what evidence it needs.

## Add a post (3 steps)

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
     "type": "article",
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

   For `book-review`, `event-notes` and `talk`, also add `source`:

   ```json
   "source": {
     "title": "Security Engineering (3rd ed.)",
     "by": "Ross Anderson",
     "date": "2020",
     "id": "978-1119642787",
     "url": "https://www.cl.cam.ac.uk/archive/rja14/book.html"
   }
   ```

   `by` is the author or host, `date` is the publication year or event date, `id` is the ISBN (books only).

Commit and push to `main`; GitHub Pages redeploys automatically.

## Field reference

| Field | Meaning |
|---|---|
| `type` | `article`, `whitepaper`, `book-review`, `event-notes` or `talk`. Drives the type filter. |
| `source` | The book, event or venue the post is about (see above). |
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
