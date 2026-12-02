# Focal point

Test whether one image is enough for every size, or needs a generative AI extension. One image
serves all sizes and each size is adjusted separately. Laid out like `preview_safezone.html`.

```sh
npm install
npm run dev     # start the app
npm test
npm run lint
npm run build
```

## Using it

1. **Add images**: one per creative.
2. **Load positions**: pick `preview_safezone.html` (or a CSS file with `/* row N - WxH - name */`
   comments). A creative is matched when every word of its name is in the image file name.
   Without a position, an image is centred to cover.
3. Move the After image with the arrow buttons, arrow keys or by dragging. Scale with − and +,
   or pinch / ⌘-scroll.
4. Each size says whether the image is enough. Each image gets one combined figure, in its own
   pixels, with an AI prompt and a padded PNG to outpaint.
5. Copy the edited CSS, or the CSS for everything shown.

Before is the loaded position; Reset returns to it.

## Gradient

**Gradient** under a banner opens a drawer on the right, modelled on
[linear-gradient-helper](https://chrstphrvllrn.github.io/linear-gradient-helper/), for that banner
only: its four presets, `::after` and `::before` layers, a track to add and drag colour stops,
angle, per-stop colour, position and opacity, `--image-overlay`, edge fade, preview in red, and a CSS
box that you can edit or paste into. The banner is the live preview.

**Apply to other banners** copies it to the rest of that image's banners. For feed rows, downloading
writes it into `css_version`, between `gradient:start` and `gradient:end` comments, leaving other
CSS alone.

## Mark the car once

**Mark car / focal point** on an image: drag a box around the car (sets position and size) or click a
point (position only). Every size using that image gets a proposed position inside its car box or safe
zone, shown beside the current one in a pop-up. Nothing is saved until **Approve all**. Where the car cannot fit
without leaving empty canvas, the size is reported as needing extension.

## Template and CSV feed

1. **Template folder**: the folder holding `index.html`, `styles`, `fonts` and `images`.
2. **Feed**: CSV or XLSX, one preview per row. A workbook's `ad version` sheet is used. Needs a size column (`Template` or `width x height`).
3. **Add images**: matched to `imgBackground` (or `IMAGE LINK`) by file name.

A row's `focalPoint` is its Before. **Download updated CSV/XLSX** rewrites `focalPoint` for edited rows only. The **Feed table** tab shows that result, with changed cells highlighted.

**Safe-zone guides** come from the template: `ad_platform` (from the row or size, or chosen in the
toolbar) with `safeZoneGuide` shown. This applies to the template and social sizes too once a template
is loaded. The template only has guides for some ratios, so others show none.

The template's scripts are not run. The app applies copy, colours, shadows, platform and layout
itself, so compare against Hoxton before delivery; script-driven placement (such as stickers) may differ.

## Storage

Nothing is uploaded. Positions and the feed are kept in `localStorage`, images and the template
in IndexedDB.

## Layout

- **Top box:** Add images, Template folder, Feed. Images can also be dropped there. Beside it are the
  light / dark button and **…** (Load positions, Clear everything).
- **Toolbar:** Previews / Feed table, Sizes and **Sort & Filter** on the left. **View** (guides, After
  only, Show CSS, ad_platform, arrow step), **Focus**, **Copy CSS** and the download on
  the right.

## Preview size

**25% / 50% / 75% / 100%** show each banner at that share of its real pixels; **Default** fits it to
its card.

## Image cards

One card per image, with a thumbnail and a verdict (**Enough** or **Extend n of m**). Click a card to
show only that image. **…** has Mark car / focal point, Copy AI prompt, Download PNG to extend and
Remove. Images the feed names but you haven't added appear as dashed cards: pick or drop the file
there.

## Edit a banner

**Edit** under a preview changes that one banner: its copy, colours, layout and so on. For a feed row
the changes go into the downloaded sheet. Without a feed (needs the template folder) they are
preview only.

## Sizes

In `src/data/presets.js`. Template boxes were measured from template renders (accurate to a few
pixels). Social safe zones: confirm against each platform before delivery.
