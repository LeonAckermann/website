# leonackermann.com

Source of my personal website, built with [Quartz v4](https://quartz.jzhao.xyz/).

- Pages live in `content/` as Markdown. Set `draft: true` in a page's frontmatter to keep it off the site.
- Give blog posts a `date:` in their frontmatter; it is the date shown on the page and in "Recent writing".
- Site settings are in `quartz.config.ts`, the page layout in `quartz.layout.ts`.
- Preview locally with `npx quartz build --serve` (Node 22+).
- Every push to `v4` deploys to GitHub Pages via `.github/workflows/deploy.yaml`.
