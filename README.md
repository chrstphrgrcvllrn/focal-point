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
   Without a position, an image sits where the template puts it: centred, at its own size (a smaller one is enlarged until it covers).
3. Move the After image with the arrow buttons, arrow keys or by dragging. Scale with − and +,
   or pinch / ⌘-scroll.
4. A size the image can't fill gets a red background and the pixels to add; the others say nothing. Each image gets one combined figure, in its own
   pixels, with an AI prompt and a padded PNG to outpaint.
5. Copy a size’s CSS with the icon in the corner of its code block.

Before is the loaded position; Reset returns to it. With a feed, Before shows the whole banner as the
file was uploaded: position, copy, shadows, CSS and tab values, without your edits. Your Combination
picks still apply.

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
zone, shown beside the current one in a pop-up. Nothing is saved until you press **Approve** on a
preview, or **Approve all**. Where the car cannot fit
without leaving empty canvas, the size is reported as needing extension.

## Cropping page

`http://localhost:5173/focal-point/cropping` is a separate page for making sure an image has enough
cropping room. It reads the template and ticked **Sizes** from the main page (refresh after changing
them there) and writes nothing back: its images and positions are its own. It has no feed.
Everything on it is kept over a refresh, including a pop-up waiting for approval, until **Clear** (or
an image's bin).

Add one image per design; each has its own versions. **Add new version** keeps each step: the
**Before and after** tab shows every version in order, each with a stage name you can type or pick.
The **Sizes** tab only uses files named `final.jpg`,
`final_v2.jpg` and so on, the highest number first; without one it shows no previews. A version of a different width or height starts its
positions and car mark afresh.

The **Table** tab lists name, dimension and CSS for every design and ticked size, with a copy button. Shift + click or drag highlights
cells, as on the Feed table; Cmd+C copies them.

Each image says whether it is enough or how many pixels it needs per side. **Copy prompt** gives an
AI agent the whole job: combine PSD crops (export as JPG or PNG; the page can't open PSD), add the
result, mark the car, and approve the positions that pass its checks. The agent has to drive your own browser. The prompt
sends the agent to `https://chrstphrgrcvllrn.github.io/focal-point/cropping`, which has its own saved
files: load the template and sizes there, not on localhost.

**Copy feed prompt**, offered only here, is the longer job: fill the main page's Feed table from a
matrix, do the image work above, then check every row on the main page and repeat until right.

## Progress page

`…/focal-point/progress` is a fixed checklist of the prompt steps, with the same numbers. The agent
presses **Now**, **Waiting for me**, **Done** or **Skipped**; the box at the top names the current
step; while one is marked **Now**, a turning dot globe shows it is in progress. It reads nothing from the other pages, so it shows only what was marked, and it is saved in
the browser that marked it. Open tabs update at once.

## Check headlines, Check legal

With a template and feed, these read the photo behind each row's headline (`copyHeading`) or legal
text (`copyLegal`) and list the rows where a quarter or more of it falls short of the contrast
minimum: 3:1 for the headline, 4.5:1 for the smaller legal text. Each listed row has its own **0**,
**0.3** or **0.5**, with 0.3 already chosen (or set all at once), and is shown as it is now and with that shadow. **Set
shadowHeading** or **Set shadowLegal** writes the rows with a value chosen; the Feed table shows the
change and the download includes it. Rows without an added image, or already shadowed, are skipped.
CSS gradients over the photo are not counted.

## Template and CSV feed

1. **Template**: choose **Folder** or **Zip file**, holding `index.html`, `styles`, `fonts` and `images`.
2. **Feed**: CSV or XLSX, one preview per row. A workbook's `ad version` sheet is used. Needs a size column (`Template` or `width x height`).
3. **Add images**: matched to `imgBackground` (or `IMAGE LINK`) by file name.

A row's uploaded `focalPoint` is its Before. **Download updated CSV/XLSX** rewrites `focalPoint` for edited rows only. The **Feed table** tab shows that result, with changed cells highlighted.

An edited preview lists what changed (**Image position (focalPoint)**, saying where it is written, and each
edited field); hover a name for its
new value.

Each preview names the **safe zone** it uses (its `ad_platform`).

**Safe-zone guides** come from the template: `ad_platform` (from the row or size)
with `safeZoneGuide` shown. This applies to the size list too once a template is
loaded. The template only has guides for some ratios, so others show none.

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
- **Top box:** Add images, Template, Feed, Global. Images can also be dropped there. Each one that has something has an **×** that removes it after a warning. Beside the box are the
  help (**?**, which also opens on the first visit), light / dark button and **Clear everything**
  (asks first) and **…** (Load positions).
- **Under the Template line:** **Sizes** (by platform; tick the ones you need), with a feed **Stage**,
  and **Images**.
- **Toolbar:** Previews / Feed table on the left, then **Sort by**
  Image, Size or, with a feed, Version Name. Guides are on/off icon buttons (hover for the name):
  **App guides** (Yellow line, Car box / point), drawn by focal-point, and, with a template,
  **Template guides** (safeZoneGuide, Car guide, Grid). **View** (After
  only, Show CSS, arrow step), **Focus** on the right. The
  download is on the Feed table tab.

## Preview size

**View − / +** steps through the preview sizes. **25% / 40% / 50% / 60% / 75% / 100%** show each banner at that share of its real pixels; **Default** fits it to
its card.

## Images menu

**Upload images** at the top adds one or more; a file with the same name as an added image
replaces it, keeping its mark and positions. **Images** lists each image with a tick box, thumbnail and verdict (**Enough** or **Extend n of m**).
**Only** unticks every other image.
With a feed, each added picture lists the paths the feed gives it (click one to copy it), so you can
check the match; an image no row or tab names says **Not named in the feed**.
Untick an image to hide its previews; **Select all** ticks or unticks everything. **…** has Mark car /
focal point, Copy AI prompt, Download PNG to extend and Remove. Images the feed names but you haven't
added are dashed lines (the button counts them as **missing**): pick or drop the file there.

## Yellow line

The dashed car box follows `ad_platform` (from the row). On 1440x2560 it differs
for Default, Meta Stories - OLD, Meta Stories & Reels, TikTok and Google Ad; Google Ad also changes
1440x1440 and 1440x1800.

## One image for all sizes, or one per size

The route chosen on the start page sets it; **Clear everything** is the way back to that page. With
**One image per size**, a size starts with a card for each file whose name states it (such as
`car_1440x1800.jpg`), or one empty card. Choose the image on the card; **Same size, another image**
adds the size again for a different image, and the bin removes that card.
It applies to the size list;
feed rows keep their own `imgBackground`.

## Choosing sizes

Without a feed, the previews are every image on the sizes you tick from the size list. Once a feed is
loaded they are its rows, and the sizes are the ones it has (**Sizes** says so).

No size is shown until you pick it. Adding images while none is ticked asks **Which sizes do you need?**; change the
choice any time under **Sizes**.

The list is named by platform and aspect ratio: Meta 1:1, 4:5 and 9:16, Meta Carousel 1:1 (1080x1080) and 4:5 (1080x1350), LinkedIn 1.91:1, 1:1 and
4:5, Pinterest 2:3, TikTok 9:16, YouTube 16:9 (1920x1080) and YouTube Shorts 9:16 (1080x1920). It is the app's own list, not read from the loaded template. The
carousel sizes, TikTok and the two YouTube sizes have no yellow car box; YouTube uses the Default setting.

## Feed table

**Set noimage.png…** lists the rows whose platform (read from the Version Name) doesn't use their
size, one platform at a time and grouped by size. Tick the **image elements** to write (the sheet's
`img…` columns), enter the **Hoxton path of noimage.png** (kept for next time), tick the rows you
want, then apply. Meta uses 1440x1440, 1440x1800, 1440x2560 and the carousel's 1080x1080 and 1080x1350; LinkedIn 1200x628, 1200x1200 and
1200x1600; Pinterest 1000x1500. A row's undo arrow takes it back; the download includes it.

**Hide**, on the Feed table, hides rows that use noimage in the ticked image elements.

## Platform (Feed table, and Sizes on Previews)

On Previews, **Sizes** lists the sizes under their platforms; ticking a platform ticks all of them.
With a feed, a row named for a platform (`See-1-LinkedIn_…`) shows only at that platform's sizes,
unless **Include rows at another platform's size** is ticked. Rows named for no platform show at any
size. The Feed table has its own **Platform** menu, which narrows its rows by the same rule.

## Combining workbook tabs

When a workbook has tabs besides the ad rows (brand, offer, guide…), a **Combination** bar above the
feed preview has its own **Combination** box: one dropdown for every tab, listing its Version Names. The
preview is its ad row plus the values from each chosen option's line for the same size. **Set all
shown…**, beside Images, opens a pop-up that sets one tab on every preview currently shown, asking
first if that replaces differing choices.

- A tab with a single option is used as is; the others stay at **Choose…** until picked.
- A value the ad row already has is not replaced.
- Options with no values are marked **(empty)**, and that pop-up says which choices change nothing.
- A guide the chosen option sets to Show or Hide does that on its preview, whatever the toolbar
  button says. Guides it leaves blank follow the button.
- A guide option named `show` or `hide` with no guide cells filled in sets every guide that way.
- The ad version rows, their download columns and the Edit pop-up don't include these values; each
  stays in its own tab.

On each preview, a Combination dropdown with nothing chosen yet has a yellow border and text.

## Logo, car and sticker images

`logoImage`, `imgCar` and `imgSticker1`–`3` work like `imgBackground`: the sheet names the file, on
any tab, and the added image with that name is used. Add it with **Add images**, by dropping it, or
from its entry under **Images**; previews that still need it say so. A file the rows ask for this way
is not used as a background. The template's own files need not be added. On the Feed table, a value matched to an image has its
thumbnail before it.

## Paste into many cells

On the Feed table, on any tab: **Shift + click** a cell, then **Shift + click** another (or hold
Shift and drag) to highlight the block between them. Paste to put the copied value in every
highlighted cell. A block copied from a spreadsheet keeps its shape, repeating to fill the
highlight. Copy takes the highlighted cells. Escape, or a click elsewhere, clears the highlight. A
row's undo arrow takes back all of its edits.

## Stage (Previews and Feed table)

**Stage** narrows to See, Think or Do, or to one numbered group such as See 1, read from the start of
the Version Name (`See-1-…`, `Think2_…`). Only what the feed has is listed; the menu is hidden when no
name starts that way. It works together with Sizes (Previews) and Platform (Feed table), and each tab has its own choice.

## Global feed

**Global (XLSX)** is optional. It is the workbook with the same tabs as the feed, one row per
`Version Name` and no size column. For each tab and cell:

1. The feed's value for that `Version Name` and size is used.
2. A blank one takes the global value for that `Version Name`.
3. If both are blank, the banner's own default applies.

The feed always wins. Inherited values show in magenta, marked with a **global** badge, in the Feed table; typing
in the cell overrides it. The download writes only your edits, so inherited cells stay blank and a
later change to the global file still applies. The **×** on **Global** takes it off.

## Reporting label

With a template and a feed, each preview shows its **Reporting label**: the pattern in `hoxton.json`
filled with the size and the row's `naming_` cells, including those from the chosen combination. A
blank cell takes the template's default, so what is still to fill shows as `{…}`. Click the label to
select all of it.

## Edit a banner

**Edit** under a preview changes that one banner: its copy, colours, layout and so on. For a feed row
the changes go into the downloaded sheet. Without a feed (needs the template folder) they are
preview only.

## Sizes

In `src/data/presets.js`. Template boxes were measured from template renders (accurate to a few
pixels). Social zones (used only to place a marked car): confirm against each platform before delivery.

The size pop-up (first image added, or **Sizes › Display and custom sizes…**) has three tabs:
**Social**, **Display** (the usual display ad sizes, 300x250 to 970x250) and **Custom**, where you
type a width and height in px. Display and custom sizes have no yellow car box. Custom sizes
are saved in this browser until removed with their **×** or by **Clear everything**. With a feed,
the rows decide the sizes, so none can be added there.
