# Mitraslav — interactive portfolio

A static, four-language portfolio for Slava Ekimova: traditional art, web development and UX research. English is the default language; Russian, German and French are available through the existing language switcher.

## Project structure

- `site/index.html` — page structure and semantic markup.
- `site/assets/css/portfolio.css` — portfolio layout, themes, gallery, book and Pagecraft modal styles.
- `site/assets/css/research.css` — styles scoped to the eye-tracking case study.
- `site/assets/js/portfolio-content.js` — profile, artwork and project content.
- `site/assets/js/translations.js` — interface translations.
- `site/assets/js/research-content.js` — case-study text in four languages.
- `site/assets/js/app.js` — navigation, language selection, gallery and project cards.
- `site/assets/js/cursor.js` — pointer-following feather cursor.
- `site/assets/js/portrait-book.js` — portrait book and page-turn animation.
- `site/assets/js/research.js` — research route, charts and figure viewer.
- `site/assets/js/pagecraft.js` — sandboxed Pagecraft demo launcher.
- `site/assets/images/` — original photographs, artwork, certificates and analysis figures, extracted without changing their bytes. Hashes in filenames identify unique assets.
- `site/demos/pagecraft/` — the separate Pagecraft prototype with its own HTML, CSS and JavaScript.
- `scripts/import-offline.py` — converts an approved standalone HTML into the structured site.
- `scripts/check.py` — checks JavaScript syntax, resource paths and required content.
- `netlify.toml` — Netlify deployment settings; publish directory: `site`.

## Preview locally

Run `python3 -m http.server 8000 --directory site` from this directory, then visit `http://localhost:8000`.

No framework, package installation or build command is required. The Pagecraft prototype is not a membership or payment system. Experiment demo and repository links remain pending; participant source data and administrative application pages are not included.

## Agreed editing and release workflow

1. Edit and review the standalone offline portfolio first. Keep that file outside this repository as the editing master.
2. Only after approval, run `python3 scripts/import-offline.py /path/to/approved-portfolio.html`.
3. Run `python3 scripts/check.py` (Python 3 and Node.js are required), then preview locally and check interactions.
4. Review the Git diff, commit the structured files and push to GitHub.
5. Deploy `site/` to Netlify. If Netlify is linked to the release branch, pushing that branch triggers publication; do not push unapproved drafts there.

The importer replaces only the generated `site/` folder. It preserves the visual design, image bytes and translation content from the approved offline file. Do not edit generated files and then rerun the importer expecting those manual edits to survive.

## Content and ownership

Artwork, photographs and supplied reference assets retain their respective ownership. This repository does not grant a blanket redistribution license for those assets.
