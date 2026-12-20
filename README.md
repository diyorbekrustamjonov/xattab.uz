# xattab.uz

Personal site of Diyorbek Rustamjonov: experience, live projects, contacts.

Astro, plain CSS and one WebGL shader. The page is static HTML; the ikat cloth (the name, the portrait and the farewell) is drawn behind it when the browser has WebGL.

```bash
pnpm install
pnpm dev     # http://localhost:4321
pnpm check   # lint, types, build
```

| Path                    | What is there                                           |
| ----------------------- | ------------------------------------------------------- |
| `src/data/site.ts`      | All texts, jobs, projects and contacts                  |
| `src/pages/index.astro` | The page                                                |
| `src/cloth/`            | The cloth: shader, textures, scroll                     |
| `src/assets/work/`      | Screenshots of the projects, 1440x900 and 390x844 at 2x |

The cloth is based on the landing of [target.buzzi.uz](https://target.buzzi.uz).
