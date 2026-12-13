# Articles & Musings

My blog, hosted with GitHub Pages and built with Jekyll (minima theme, restyled as a modern magazine: see `assets/main.scss` and `_layouts/`).

## Publish a new post
1. Add a file to `_posts/` named `YYYY-MM-DD-your-title.md`.
2. Start it with front matter:
   ```
   ---
   title: "Your title: optional subtitle"
   tags: [musings]
   kicker: "Musings"
   thumbnail: /assets/img/thumbs/your-title.svg
   image: /assets/img/og/your-title.jpg
   excerpt: "One or two sentences shown under the headline."
   ---
   ```
   `kicker` is the small red section label. `image` is the preview card shown when the post is shared; make it with `node scripts/og-images.js` (it only renders cards that don't exist yet), then add `image: /assets/img/og/your-title.jpg` to the front matter. `thumbnail` is the card and header image (any SVG, PNG or JPG; 16:10 works best). Text after a colon in the title is shown as the subtitle.
3. Write in Markdown below that, then commit and push. The site rebuilds in a minute or two.

You can do all of this from the GitHub website (Add file → Create new file), with no local setup.

### Series

To group posts into a series, add the series to `_data/series.yml` (a key and a title), then put `series: <key>` and `series_part: <number>` in each post's front matter. The post shows a "Part N of M" box at the top and a "Next in series" link at the end.

## Comments and newsletter

Both are off until you fill in `_config.yml`:

- **Comments (giscus):** turn on Discussions in the repository settings (Settings → General → Features → Discussions), install the giscus app at https://github.com/apps/giscus for this repository, then open https://giscus.app, enter `PPonetwothree/PPonetwothree.github.io`, pick the *Announcements* category and copy its `data-category-id` into `giscus.category_id`.
- **Email newsletter (Buttondown):** create a free account at https://buttondown.com and put your username in `newsletter.buttondown`. A signup form then appears under every article; until then the box links to the RSS feed.

## Preview locally (optional)
```
bundle install
bundle exec jekyll serve
```
