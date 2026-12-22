# Hongxuan An — personal website

Personal portfolio published at [ahongxuan.github.io](https://ahongxuan.github.io), built with Quarto and served by GitHub Pages from `main` / `docs`.

## Editing

- `index.qmd`: homepage content, including the portrait, interests, projects, experience, and contact details.
- `resume.qmd`: current web resume; `assets/Hongxuan-An-Resume-AE.pdf` is the downloadable resume. The previous `assets/HongxuanResume.pdf` URL also serves the current version for existing links.
- `_templates/portfolio.html`: shared minimal HTML template for the homepage and resume.
- `assets/portfolio/styles.css`: olive/pink styling and responsive layout.
- `assets/portfolio/script.js`: keyboard-accessible interest tabs.
- `assets/portfolio/hero-professional.png`: transparent professional portrait with the personal collage.
- `projects/`: existing project pages and notebooks.

The portrait represents university, a data career, climbing, and scuba diving. It was created from the owner's supplied photograph using the built-in image generator.

## Build and publish

With Quarto installed, from the repository root:

```bash
quarto render index.qmd
quarto render resume.qmd
```

Review the generated pages and commit the source changes together with their generated `docs/` output. GitHub Pages publishes that folder; source-only changes do not update the live pages.

The custom template and raw HTML blocks preserve the approved full-width layout. Homepage/resume styles are kept separate from the older project-page styling. Existing notebook outputs do not need to be executed to rebuild these two pages.
