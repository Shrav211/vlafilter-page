# When the Filter's World Is Wrong: project page

Static project page (plain HTML, CSS and JavaScript; no build step) for the course project on safety filters for
vision-language-action policies under imperfect state. Code, paper and benchmark: https://github.com/Shrav211/safety_filter

- `index.html`: the page. `static/css/site.css`, `static/js/site.js`: styling, synced teaser, before/after video
  sliders, the filterable failure gallery.
- `static/videos/`: clips and posters, made by `scripts/make_site_videos.py` in the code repository from the runs' own
  front-camera recordings (with overlays: true obstacle centre, the filter's view of it, contact). `clips.js` holds
  each clip's title, caption, outcome and the check that the recording matches the logged episode.
- `static/images/`: figures from the paper. `static/pdfs/`: paper, supplement and the 12-page class report.

Preview locally: `python3 -m http.server 8765` in this folder, then open http://localhost:8765.
Layout inspired by the [Academic Project Page Template](https://github.com/eliahuhorwitz/Academic-project-page-template).
