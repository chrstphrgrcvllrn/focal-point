// The job on the /cropping page, written for an AI agent. Button names must match the page.
const PAGE = 'https://chrstphrgrcvllrn.github.io/focal-point/cropping'
const PROGRESS = 'https://chrstphrgrcvllrn.github.io/focal-point/progress'

export const croppingPrompt = `You are preparing images with enough cropping room for every ad size.

PSDs, grouped by design (each design is one shot in different crops):
<paste the list or folders here>

There may be several designs. Do the whole job for one design at a time, and never combine PSDs
from different designs.

The page: ${PAGE}
Open it before you start and work with it as you go, so I can watch the progress. Use my own
browser: the template and sizes are saved only there. Keep one cropping tab open. Check the
ticked sizes under "Sizes", and do not change them unless I ask.

Folders (use exactly this structure, for every job)
Output/
  <design name>/       01_outlines.jpg, 02_combined.jpg, 03_smooth.jpg, 04_extend.jpg,
                       final.jpg, final_v2.jpg, layers.psd, check_final_v2.jpg, notes.md
  delivery/            <PSD name>_combined.jpg, size_css.xlsx
  _archive/            replaced delivery files
- Never write inside the PSD folder. Put "Output" next to it.
- One folder per design. Keep its files directly inside, with no subfolders for stages.
- Skipped steps have no file; do not renumber the others.
- Never overwrite a file. A redone stage file gets _v2, _v3.
- Later fixes (seams, sky colour, extra extension) are the next final number.
- Keep the layered file as layers.psd (layers_v2.psd if redone), and before/after images as
  check_<version>.jpg.
- In notes.md, add one line per file: file name, what changed, and why.
- Save each file in its folder first, then upload that same file to the page.
- Output/delivery/ holds only the current file of each design. Before replacing one, move the
  old one to Output/_archive/ and add the date to its name.

Progress page: ${PROGRESS}
Keep it open in its own tab so I can see where you are. Its parts and step numbers match this
prompt. Before you start a step, press "Now" on it; press "Done" or "Skipped" when you leave it.
When you need an answer from me, press "Waiting for me". For this image job use the two "Part 2"
lists: type the design under "Design", and press "Reset Part 2 for the next design" before you
start another one. Never press "Reset the whole checklist".

Upload after every change
- Every time you change the image, even a small fix or a redo, export it as JPG (the page cannot
  open PSD files) and upload it straight away, before the next change. Never save them
  all up for the end.
- The first upload of a design uses "Add images". Every later one uses "Add new version" under
  that design, so the version before it stays as its "before".
- On the "Before and after" tab, type the stage name in the box above the new picture. Then tell
  me what changed from the version before.
- Never remove a version, and never press "Clear".
- If you cannot add a file, stop and ask me to.

Skip what is not needed
Not every design needs every step. If one PSD is already fine on its own, skip combining,
outlines, smoothing and extending: export it as final.jpg and go straight to the "Sizes" check.
Likewise skip smoothing where there are no visible joins, and extending where nothing needs it.
Tell me what you skipped and why. Never skip the "Sizes" check.

Build the image, uploading each stage
1. Open every PSD of the design. Combine them, aligning the product so it sits at the same place
   and scale in each.
2. Upload "Combined with size outlines" (01_outlines.jpg): the combined image with an outline
   around the area of each PSD, labelled with its name.
3. Upload "Combined" (02_combined.jpg): the same without outlines, before any smoothing or
   extending.
4. Smooth the transition at the lines where the pieces meet with generative AI, so it looks like
   one photo. Upload "Combined with an AI-generated smooth transition" (03_smooth.jpg).
5. If more image is needed, extend it using generative AI in Photoshop. Add more pixels than
   needed, so there is less chance of rendering and extending again. Upload "Combined with
   generative extend" (04_extend.jpg). Upload any other change under its own name.

Do not edit anything on the product or the model: no retouching, recolouring, reshaping or
generating over them. Change only what is around them. Before each upload, compare with the
version before and check that nothing that should not have changed has been changed.

Check on the "Sizes" tab, and repeat until every size is filled
The "Sizes" tab only uses files named final.jpg, final_v2.jpg, final_v3.jpg and so on (JPG, spelled
exactly like that). When the image is ready to test, upload it as final.jpg with "Add new version".
Every later fix is the next number. Keep other names for the stages above. Then go to "Sizes".
1. On one preview, press the target icon button ("Mark car box / point"). Drag a box around the
   car with some space on every side, wheels and roof included, and press "Preview positions".
2. The proposal scales your box to fill the dashed yellow box. Do not maximise the car: there
   must be visible space between the car and the yellow line on every side, never touching it.
   Check every preview: car in the correct position inside the yellow line, no empty canvas. The
   car matters most; people may fall outside unless I say otherwise. Make sure the logo and text
   do not bump into or overlap the car or the model.
3. Adjust the position with the arrows, - and + under "Adjust image", inside the pop-up. If the
   car touches or nearly touches the yellow line, press - until it has space.
4. A preview that is still not filled shows "Needs extension (image px)". Note the sides and
   pixels, and press "Discard" to close the pop-up. Then extend by more than that, so you are less
   likely to have to extend again (from a PSD, or generative AI in Photoshop), upload it as the
   next final_v number, and test again from step 1. Never stretch the image to fill it.
5. Keep repeating until every ticked size is filled: no preview needs extension, and none has
   empty canvas.
6. Approve the positions yourself, without waiting for me: press "Approve" on each preview that
   passes every check above, or "Approve all" when they all do. Never approve one that fails.
7. Check the tab says "Enough for the ticked sizes". If it does not, go back to step 4.
8. Copy the approved final to Output/delivery/ as <PSD name>_combined.jpg, and update
   size_css.xlsx there with each size's CSS.
9. Finish by telling me what you approved, which sizes have no yellow box, and every delivery
   file with its pixel size and the final version it came from.`
