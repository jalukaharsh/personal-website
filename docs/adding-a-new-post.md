## Adding New Posts

Posts live in the private `personal-website-content` repo, not in this one.

1. In the content repo, create `posts/<kebab-case-title>.md`. The filename is the URL slug and
   must be the kebab-cased title (`npm run validate:slugs` checks this):
   "Building This Website" → `posts/building-this-website.md`.

2. Add frontmatter (templates are in `docs/templates/`):
```markdown
---
title: "My New Post"
description: "A brief description of the post"
pubDate: 2026-01-15
tags: ["javascript", "web-development"]
draft: false
---
```

3. Preview it with `npm run dev` from this repo. The site reads `../personal-website-content`
   by default; set `CONTENT_DIR` if your checkout is somewhere else.

4. Commit and push the content repo. Its workflow sends a `content-updated` dispatch to this
   repo, which rebuilds and deploys the site.

### Frontmatter Fields
The schemas are in `src/content.config.ts`:

- **Common fields**: `title`, `pubDate`, `tags`, `draft`, `description`, `pinned`
- **`category`** (optional, see `src/data/categories.ts`); a category can require extra fields:
  - **book-review**: `author`, `publicationYear`
  - **travel**: `daysSpent`
