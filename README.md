# tianiste.github.io

My portfolio, live at **https://tianiste.github.io**.

A static site with no build step. The hero is a Three.js desk you can drag around, with Neovim on the monitor typing real Go from one of my projects. The projects section works like a Telescope picker, and the whole site is in English and Slovenian.

- `index.html`, `css/`, `js/`: the site. `js/main.js` is the 3D scene, `js/nvim.js` the editor on the screen.
- `case/`: long-form case studies: [UM Calendar](https://tianiste.github.io/case/um-calendar.html) and [Cenko](https://tianiste.github.io/case/cenko.html).
- `models/`: the mouse and the energy drink can, both modelled by me in Blender.
- `postdeck/`: the homepage, privacy policy and terms for Postdeck.

## Run it locally

```bash
npx http-server -p 5173 -c-1
```

Then open http://localhost:5173. Add `?lite` to the URL to test the version slow connections get, where the 3D desk waits for a tap.

Pushing to `main` deploys to GitHub Pages.
