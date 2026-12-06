## Project Structure

```text
src/
├── components/        # Reusable Astro components
├── content.config.ts  # Collection schemas; loads content from CONTENT_DIR
├── data/              # Site configuration data (categories)
├── layouts/           # Page layout templates
├── pages/             # File-based routing
│   ├── [collection]/  # Dynamic collection routes
│   │   └── [...slug].astro      # Individual content pages
│   ├── tag/[tag].astro          # Tag pages (across all collections)
│   ├── books/index.astro        # Books listing
│   ├── projects/index.astro     # Projects page, rendered from <content>/pages/projects.md
│   ├── travel/index.astro       # Travel listing
│   └── index.astro              # Homepage
└── styles/            # Global CSS and design tokens

public/                # Static assets (images, SVGs, favicon)
scripts/               # Build and validation scripts (content-dir.js resolves CONTENT_DIR)
.github/workflows/     # deploy.yml: build with the content repo and deploy to Cloudflare
```

## Content

Posts, quotes and the travel-map cities live in the private `personal-website-content` repo,
not here. The site reads them from `CONTENT_DIR`, which defaults to `../personal-website-content`:

```text
<CONTENT_DIR>/
├── posts/*.md         # posts collection; filename = URL slug
├── quotes/*.json      # quotes collection
└── cities.json        # cities collection (travel map)
```

## Configuration Files

- `astro.config.mjs`: Astro and Vite configuration
- `tailwind.config.ts`: Tailwind theme extensions
- `tsconfig.json`: TypeScript compiler options
- `wrangler.jsonc`: Cloudflare deployment config

## Routing Patterns

- **Static routes**: `/`, `/books`, `/projects`, `/travel`
- **Dynamic collection routes**: `/[collection]/[slug]` (e.g., `/books/fahrenheit-451`)
- **Tag filtering**: `/tag/[tag]` (e.g., `/tag/physics`) — spans every collection

## Component Conventions

- Components use `.astro` extension for Astro components
- Scoped styles preferred over global styles
- CSS custom properties (variables) for theming
- Semantic class names following BEM-like patterns

## File Naming

- Kebab-case for files and directories
- Collection slugs match filename (e.g., `fahrenheit-451.md` → `/books/fahrenheit-451`)
- Dynamic routes use Astro's bracket notation: `[param].astro`, `[...slug].astro`
