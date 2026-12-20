# xattab.uz

Personal site of Diyorbek Rustamjonov: experience, live projects, contacts.

Astro and plain CSS, no client framework. The look is majolica from Samarkand: glazed ivory, lapis, cobalt and turquoise, girih stars, the portrait in a tiled pointed arch, and bands of ikat whose edges bleed along the threads. All ornament is SVG, so the page needs no script to look right; a small script only marks the section in the header and lets blocks rise into view.

```bash
pnpm install
pnpm dev     # http://localhost:4321
pnpm check   # lint, types, build
```

| Path                    | What is there                                           |
| ----------------------- | ------------------------------------------------------- |
| `src/data/site.ts`      | All texts, jobs, projects and contacts                  |
| `src/pages/index.astro` | The page                                                |
| `src/components/`       | Portal (arch), Ikat (band), Heading, Case, Label        |
| `src/assets/work/`      | Screenshots of the projects, 1440x900 and 390x844 at 2x |
