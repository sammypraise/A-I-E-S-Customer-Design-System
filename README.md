# AIES component library: developer hand-off

Open `index.html` in a browser. It works offline.

- `assets/tokens.css`: colours, spacing, type and radius as CSS variables, with `data-theme="export"` (green) and `data-theme="import"` (amber).
- `assets/components.css`: the CSS for every component. No framework needed.
- `components/*.html`: one page per component. Each state is shown live with its exact HTML, plus the options and how it should behave.
- `assets/docs.css` and `assets/docs.js` only style these pages. You don't need them in the app.

The markup is static. Menus opening, typing, validation and focus handling are for you to build. Each page says what should happen.
