# Personal Blog Website

A modern, fast, and extensible personal blog built with Astro and Tailwind CSS. This static site generator-based solution provides full control, vendor independence, and excellent performance.

## Features

- Markdown-based content authoring with frontmatter metadata
- Tag-based organization and filtering
- Draft mode for work-in-progress content
- Link validation during build process
- Zero JavaScript by default for fast page loads
- Fully extensible architecture for future enhancements

## Prerequisites

- Node.js 24 (see `.nvmrc`)
- npm
- A checkout of the private `personal-website-content` repo (posts, quotes, map cities)

## Getting Started

### Installation

1. Clone the repository:
```sh
git clone <repository-url>
cd personal-blog-website
```

2. Clone the content next to it (or set `CONTENT_DIR` to wherever it lives):
```sh
git clone git@github.com:jalukaharsh/personal-website-content.git ../personal-website-content
```

3. Install dependencies:
```sh
npm install
```

4. Start the development server:
```sh
npm run dev
```

The site will be available at `http://localhost:4321`

## Useful Commands

All commands are run from the root of the project:

| Command                        | Action                                                      |
| :----------------------------- | :---------------------------------------------------------- |
| `npm install`                  | Installs dependencies                                       |
| `npm run dev`                  | Starts local dev server at `localhost:4321`                 |
| `npm run build`                | Build production site to `./dist/` with link validation     |
| `npm run build:skip-validation`| Build production site without link validation               |
| `npm run preview`              | Preview your build locally before deploying                 |
| `npm run validate:links`       | Run link validation on built site                           |
| `npm run astro ...`            | Run CLI commands like `astro add`, `astro check`            |

## Content and Deployment

This repo holds only the site's code. Content lives in the private `personal-website-content`
repo and is read from `CONTENT_DIR` (default `../personal-website-content`) at build time.

`.github/workflows/deploy.yml` checks out both repos, builds and deploys to Cloudflare. It runs on
pushes to this repo and on `content-updated` dispatches sent by the content repo when it changes.
Secrets it needs: `CONTENT_DEPLOY_KEY` (read-only deploy key on the content repo),
`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`.

### Files (PDFs, posters, slides)

Large files live in the Cloudflare R2 bucket `personal-website-files`, not in git. The Worker in
`worker/index.js` serves them at `/files/<key>`; everything else is the static site. To add one:

```sh
npx wrangler r2 object put personal-website-files/<key> --file <path> --content-type application/pdf --remote
```

and link to `/files/<key>` from any post or page. `/files/` links aren't checked by the link
validator, and `npm run dev` doesn't serve them; `npx wrangler dev` does, from a local bucket
(fill it with the same command using `--local`).

## Learn More

- [Astro Documentation](https://docs.astro.build)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Markdown Guide](https://www.markdownguide.org/)

## License

This project is licensed under the GNU General Public License v3.0 - see the [LICENSE](LICENSE) file for details.

This ensures that any derivative works remain open source and freely available to the community.
