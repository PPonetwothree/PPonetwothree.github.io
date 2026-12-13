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
   excerpt: "One or two sentences shown under the headline."
   ---
   ```
   `kicker` is the small red section label. `thumbnail` is the card and header image (any SVG, PNG or JPG; 16:10 works best). Text after a colon in the title is shown as the subtitle.
3. Write in Markdown below that, then commit and push. The site rebuilds in a minute or two.

You can do all of this from the GitHub website (Add file → Create new file), with no local setup.

## Preview locally (optional)
```
bundle install
bundle exec jekyll serve
```
