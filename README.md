# Harsh Tyagi, portfolio

Live at [3d-portfolios.netlify.app](https://3d-portfolios.netlify.app/).

The site is one continuous walk through a 3D world. The name is a settlement of letter-shaped buildings, and every section is another room with its own colour, light and architecture. Move the cursor (or press and hold the button) and the scene turns back into its line drawing.

## Run it

```bash
npm ci
npm run dev       # http://localhost:5173
npm run build     # output in dist/
npm run lint
```

The contact form uses two Netlify functions in `netlify/functions`. They need `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `ADMIN_EMAIL` and `GITHUB_TOKEN`, set in Netlify. `server/` runs the same endpoints locally on port 3008.

## Where things are

| Path | What it holds |
| --- | --- |
| `src/data/portfolio.js` | All the content. Edit text, projects and links here. |
| `src/sections/`, `src/components/` | Markup for each section and the interface |
| `src/styles/` | `base.css` has the type, spacing and colour tokens, `scenes.css` the layouts |
| `src/experience/` | Smooth scroll, section tracking and GSAP type motion |
| `src/world/shots.js` | The shot list: where the camera is at each point of the scroll |
| `src/world/envs.js` | Colour and light for each room. Keep `base.css` in step with it. |
| `src/world/materials.js` | The shared surface shader, including the drawing effect |
| `src/world/sets/` | One file per 3D set |
| `scripts/build-glyphs.py` | Regenerates the letter shapes from the Archivo font |

Built with React, Vite, Three.js, GSAP and Lenis. Archivo is used under the SIL Open Font License.
