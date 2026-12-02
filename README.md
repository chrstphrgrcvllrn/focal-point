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
4. A size the image can't fill gets a red background and the pixels to add; the others say nothing. Each image gets one combined figure, in its own
   pixels, with an AI prompt and a padded PNG to outpaint.
5. Copy a size’s CSS with the icon in the corner of its code block.

Before is the loaded position; Reset returns to it.

## Gradient (turned off)

Hidden for now. Search the code for `GRADIENT-OFF` and uncomment those places to bring it back.
Gradients saved earlier stay in the browser.

<!--
**Gradient** under a banner opens a drawer on the right, modelled on
[linear-gradient-helper](https://chrstphrvllrn.github.io/linear-gradient-helper/), for that banner
only: its four presets, `::after` and `::before` layers, a track to add and drag colour stops,
angle, per-stop colour, position and opacity, `--image-overlay`, edge fade, preview in red, and a CSS
box that you can edit or paste into. The banner is the live preview.

**Apply to other banners** copies it to the rest of that image's banners. For feed rows, downloading
writes it into `css_version`, between `gradient:start` and `gradient:end` comments, leaving other
CSS alone.
-->

## Mark the car once

**Mark car / focal point** on an image: drag a box around the car (sets position and size) or click a
point (position only). Every size using that image gets a proposed position inside its car box or safe
zone, shown beside the current one in a pop-up. Nothing is saved until **Approve all**. Where the car cannot fit
without leaving empty canvas, the size is reported as needing extension.

## Template and CSV feed

1. **Template**: choose **Folder** or **Zip file**, holding `index.html`, `styles`, `fonts` and `images`.
2. **Feed**: CSV or XLSX, one preview per row. A workbook's `ad version` sheet is used. Needs a size column (`Template` or `width x height`).
3. **Add images**: matched to `imgBackground` (or `IMAGE LINK`) by file name.

A row's `focalPoint` is its Before. **Download updated CSV/XLSX** rewrites `focalPoint` for edited rows only. The **Feed table** tab shows that result, with changed cells highlighted.

An edited preview lists what changed (**Image position (focalPoint)**, saying where it is written, and each
edited field); hover a name for its
new value.

Each preview names the **safe zone** it uses (its `ad_platform`).

**Safe-zone guides** come from the template: `ad_platform` (from the row or size)
with `safeZoneGuide` shown. This applies to the template and social sizes too once a template
is loaded. The template only has guides for some ratios, so others show none.

The template's scripts are not run. The app applies copy, colours, shadows, platform and layout
itself, so compare against Hoxton before delivery; script-driven placement (such as stickers) may differ.

## Storage

Nothing is uploaded. Positions and the feed are kept in `localStorage`, images and the template
in IndexedDB.

## Layout

- **First visit:** with nothing loaded, the start page asks for a route, then shows only that route's
  file cards: (1) one image for all sizes, images only; (2) one image per size, images only; (3) one
  image per size with the template; (4) one image for all with the template; (5) template, feed and
  its images. The page stays until everything the route needs is added,
  ticking each card; then the top box and toolbar take over.
- **Top box:** Add images, Template, Feed. Images can also be dropped there. Beside it are the
  help (**?**, which also opens on the first visit), light / dark button and **…** (Load positions, Clear everything).
- **Toolbar:** Previews / Feed table, **Sizes** (which set, and tick the ones you need) and
  **Files** (the images) on the left, then **Sort by**
  Image, Size or, with a feed, Version Name. **Guides** are on/off icon buttons (Yellow line, Car box / point and, with a template,
  safeZoneGuide, Car guide, Grid; hover for the name). **View** (After
  only, Show CSS, arrow step), **Focus** on the right. The
  download is on the Feed table tab.

## Preview size

**View − / +** steps through the preview sizes. **25% / 40% / 50% / 60% / 75% / 100%** show each banner at that share of its real pixels; **Default** fits it to
its card.

## Files

**Files** lists each image with a tick box, thumbnail and verdict (**Enough** or **Extend n of m**).
Untick an image to hide its previews; **Select all** ticks or unticks everything. **…** has Mark car /
focal point, Copy AI prompt, Download PNG to extend and Remove. Images the feed names but you haven't
added are dashed lines (the button counts them as **missing**): pick or drop the file there.

## Yellow line

The dashed car box follows `ad_platform` (from the row). On 1440x2560 it differs
for Default, Meta Stories - OLD, Meta Stories & Reels, TikTok and Google Ad; Google Ad also changes
1440x1440 and 1440x1800.

## One image for all sizes, or one per size

The route chosen on the start page sets it, and can change it under **Sizes > Images**. With
**One image per size**, a size starts with a card for each file whose name states it (such as
`car_1440x1800.jpg`), or one empty card. Choose the image on the card; **Same size, another image**
adds the size again for a different image, and the bin removes that card.
It applies to Template and Social sizes;
feed rows keep their own `imgBackground`.

## Choosing sizes

No size is shown until you pick it. Adding images asks **Which sizes do you need?**; change the
choice any time under **Sizes**.

## Feed table

**Set noimage.png…** lists the rows whose platform (read from the Version Name) doesn't use their
size, one platform at a time and grouped by size. Tick the **image elements** to write (the sheet's
`img…` columns), enter the **Hoxton path of noimage.png** (kept for next time), tick the rows you
want, then apply. Meta uses 1440x1440, 1440x1800 and 1440x2560; LinkedIn 1200x628, 1200x1200 and
1200x1600; Pinterest 1000x1500. A row's undo arrow takes it back; the download includes it.

**Hide**, on both Previews and the Feed table, hides whatever uses noimage in the ticked image
elements. The two are ticked separately.

Click a cell to edit it (Enter saves, Escape cancels, Shift+Enter adds a line). The previews and the
download follow. With the template loaded, its array fields (such as `ad_platform`) are dropdowns.
The button in each column heading sorts and filters by that column (screen only; the download keeps
every row in its order). **Columns** picks which columns are shown (**Hide empty** drops the blank ones); hidden columns are
still in the download. The arrow beside the row number undoes that row's edits.

Each Version Name has its own colour, shared by its rows. **Add blank row**, under the table, adds one at
the end. Beside each row number are buttons to duplicate or delete it (deleting asks first); **Undo row change** steps back. Previews and the download follow. A new row
needs a size in its Template column to get a preview. A duplicate has the same name and size as its
source, so change one before uploading. Only the ad rows tab changes, and the uploaded file is never
touched. Rows can't be written into an XLSX tab that has formulas or merged data cells.

**Compact / Default / Tall** sets the row height. Compact also shrinks text and column widths so
more of the sheet fits on screen; Tall gives each row more room.

Drag the right edge of a column heading to set its width; double-click the edge, or **Reset widths**,
to go back.

**Freeze column**, in a heading’s menu, keeps that column on screen while you scroll sideways.

**View in feed** under a preview opens the table at that row and outlines it. The eye beside a row
number does the reverse.

An XLSX shows its tabs above the table. Only the tab holding the ad rows can be edited; the others are
view only, with their own sort and filter. A CSV has no tabs.

## Edit a banner

**Edit** under a preview changes that one banner: its copy, colours, layout and so on. For a feed row
the changes go into the downloaded sheet. Without a feed (needs the template folder) they are
preview only.

## Sizes

In `src/data/presets.js`. Template boxes were measured from template renders (accurate to a few
pixels). Social zones (used only to place a marked car): confirm against each platform before delivery.
