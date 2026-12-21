# Updates feed — file contract

The Updates page (`updates.html`) and the teaser on the home page read from **one file**:

```
content/updates.json
```

Served at `https://nfpcosting.github.io/ahmed-torky/content/updates.json`.

## Rules for whoever publishes daily

1. Edit **only** `content/updates.json`. Do not touch HTML, CSS or JS.
2. Append the new post at the **top** of the `posts` array (newest first). The page also sorts by `date`, so a misplaced entry still shows in the right order.
3. Both languages are required. If a post cannot be written in both, do not publish it.
4. Plain text only inside `title` and `body`. No HTML tags, no markdown. A blank line (`\n\n`) starts a new paragraph.
5. `date` is `YYYY-MM-DD`. `id` is unique, kebab-case, and starts with the date, e.g. `2026-12-22-new-store`.
6. Keep it honest: no invented client names, no numbers that cannot be pointed at, no testimonials.
7. Keep a post short — a headline and one or two short paragraphs.
8. After editing, run the check: `python3 content/validate.py`. Fix anything it reports. If it exits 0, the file is safe to commit and push.

## Shape

```json
{
  "version": 1,
  "updated": "2026-12-21",
  "posts": [
    {
      "id": "2026-12-22-example",
      "date": "2026-12-22",
      "tags": ["نظام", "system"],
      "title": { "ar": "عنوان عربي", "en": "English title" },
      "body":  { "ar": "فقرة أولى.\n\nفقرة تانية.", "en": "First paragraph.\n\nSecond paragraph." },
      "link":  { "href": "services/web-apps.html", "label": { "ar": "التفاصيل", "en": "Details" } }
    }
  ]
}
```

| field | required | notes |
| --- | --- | --- |
| `id` | yes | unique, kebab-case |
| `date` | yes | `YYYY-MM-DD` |
| `title.ar` / `title.en` | yes | one line |
| `body.ar` / `body.en` | yes | blank line between paragraphs |
| `tags` | no | array of short strings; Arabic and English tags can both be listed |
| `link` | no | `href` is a path inside the site or an `https://` URL; `label` has `ar` and `en` |

## Publishing

Commit `content/updates.json` on `main` and push. GitHub Pages rebuilds in about 30–40 seconds. The page fetches the file with caching disabled, so a reload after that shows the new post.

`version` and `updated` are informational; bumping them is optional.
