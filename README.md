# alessandromaggio.it

Personal site of Alessandro Maggio, built with [Astro](https://astro.build) and published on GitHub Pages.
Content lives in Markdown, YAML and one TypeScript data file; you rarely need to touch HTML or CSS.

## Run it locally

```sh
npm ci            # once, or after package.json changes
npm run dev       # live preview at http://localhost:4321
npm run build     # production build into dist/
npm run preview   # serve dist/ (add -- --host 0.0.0.0 to open it from other devices)
```

## Publishing

Push to `master`. The workflow in `.github/workflows/deploy.yml` fetches the GitHub numbers, builds the site
and deploys it to Pages in a couple of minutes. It also runs every night at 03:17 UTC, so stars, pulls and
contributions stay current without a commit. You can start it by hand from the Actions tab
("Run workflow").

One-time setup: in the repository settings, under Pages, set the source to **GitHub Actions**.

## Where things live

| To change | Edit |
| --- | --- |
| An article | `src/content/writing/<slug>.md` |
| The log (everything done since 2010) | `src/data/log.yaml` |
| Profile, contacts, featured projects, myStore, work history, education, certifications, people | `src/data/site.ts` |
| Security section and copy on the home page | `src/pages/index.astro` |
| About page copy (story, CTFs, teaching) | `src/pages/about.astro` |
| Colours, type sizes, shared styles | `src/styles/global.css` |
| Images | `public/images/` (articles in `public/images/writing/`, project cards in `public/images/projects/`) |
| The CV | `public/` (update `profile.cv` in `src/data/site.ts` if the file name changes) |

`src/data/github.json` is generated: don't edit it, run `npm run stats` instead.

## Writing an article

1. Create `src/content/writing/my-article.md`. The file name becomes the URL: `/writing/my-article/`.
2. Start it with the frontmatter, then write Markdown below it:

   ```md
   ---
   title: "Short title: with a colon needs quotes"
   description: One or two sentences, shown in lists, search results and link previews.
   date: 2027-01-15
   series: Things I'd never have built without AI   # optional
   volume: 5                                        # optional, with series
   repo: https://github.com/Tkd-Alex/project        # optional
   linkedin: https://www.linkedin.com/posts/...     # optional, adds "Comment on the post"
   cover: /images/writing/my-article-cover.webp     # optional
   ---

   Text in **Markdown**, with code blocks, links and images:

   ![What the screenshot shows](/images/writing/my-article-screen.webp)
   ```

3. Put images in `public/images/writing/`. Prefer WebP, about 1280 px wide, and strip metadata first:
   `exiftool -all= -overwrite_original file.webp`. Check screenshots for IPs, MAC addresses, tokens and names.
4. Render the link-preview image: `npm run og` (writes `public/og/writing-my-article.png`).
5. Commit and push.

### Diagrams

Write Mermaid in `src/diagrams/name.mmd`, run `npm run diagrams` (needs Google Chrome installed), and use the
SVG it writes: `![Description](/images/writing/name.svg)`.

## Adding to the log

Add a block to `src/data/log.yaml`. Entries are sorted by date for you.

```yaml
- id: unique-kebab-case-id
  date: 2027-01          # YYYY or YYYY-MM
  title: What it was
  type: project          # project, opensource, work, competition, talk, study or press
  summary: One or two sentences.
  links:
    - { label: Repo, href: "https://github.com/..." }
```

Put quotes around a title or summary that starts with a quote or contains `#` or `: `.

## Featured projects

In `src/data/site.ts`, `featured` lists the project cards in display order. `repo` must match a GitHub repo
name (add `owner` for repos that aren't under Tkd-Alex). A card shows a `cover` screenshot or a few `code`
lines; `wide: true` makes it span two columns. Stars, forks, commits and language come from GitHub.
The light on a card is on when the repo was pushed in the last six months.

## The numbers

`npm run stats` (or the nightly workflow) writes `src/data/github.json`:

- stars, forks, languages and commits from my own public repos (GitHub REST API);
- weekly and yearly contributions from the GitHub contribution calendar (GraphQL API). With
  "Private contributions" on in the GitHub profile settings, these include private repos as counts only:
  no names or code. It's the same data anyone sees on the profile page, so no extra token is needed;
- merged pull requests to other people's repos;
- Docker Hub pulls, all-time PyPI downloads (pepy.tech) and npm downloads.

If a source fails, the previous value is kept and the build goes on.

## Generated assets

These are committed, so the build needs none of the tools that make them:

| Command | Writes | Needs |
| --- | --- | --- |
| `npm run og` | `public/og/*.png`, link previews for each page and article | Google Chrome |
| `npm run diagrams` | `public/images/writing/*.svg` from `src/diagrams/*.mmd` | Google Chrome |
| `npm run brand` | favicons, app icons and `public/badge.svg`; the rest of the kit (avatar, wordmark, banners) in `brand/` | `rsvg-convert`, ImageMagick |

`brand/` is not published; take files from there when you need them.

## Never commit

- Anything in `_private/` (ignored): original photos carry GPS data.
- `.env*` files and tokens.
- Screenshots that show real IPs, MAC addresses, hostnames, wallet addresses or customer data.
