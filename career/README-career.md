# Career Change Explorer (web version)

The same activity as the SCORM package, as a plain website. No server, no build step, no libraries.

## Host it free on GitHub Pages
1. Create a new repository on GitHub and upload everything in this folder (keep the folder structure, including the hidden `.nojekyll` file).
2. In the repository: Settings, then Pages. Under "Build and deployment" choose "Deploy from a branch", pick `main` and `/ (root)`, then Save.
3. After a minute your site is live at `https://YOUR-NAME.github.io/REPO-NAME/`.

Netlify, Cloudflare Pages, Azure Static Web Apps or any ordinary web host work the same way: upload the files and open `index.html`.

## What differs from the SCORM version
- Progress is saved in the visitor's own browser (localStorage), on that device only. "Save progress" offers a backup file, and "Restore progress from a file" on the welcome page loads it again.
- There is no learning system, so no completion is reported anywhere.
- Nothing the visitor types leaves their device. There is no tracking or analytics.

## Editing
See the table in the SCORM package README: questions, values, roles and courses, scoring, Kelle's words and colours are all in `js/data.js`, `js/activities.js`, `js/scoring.js`, `js/kelle.js` and `css/styles.css`.

Fonts (Poppins and Lora) are bundled in `/fonts` under the SIL Open Font License 1.1.

This version also includes the v3 place-and-see boards, value duels, option descriptions and the map summary. See the SCORM README for details.
