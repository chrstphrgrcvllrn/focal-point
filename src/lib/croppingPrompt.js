// The job on the /cropping page, written for an AI agent. Button names must match the page.
const PAGE = 'https://chrstphrgrcvllrn.github.io/focal-point/cropping'

export const croppingPrompt = `You are preparing images with enough cropping room for every ad size.

PSDs, grouped by design (each design is one shot in different crops):
<paste the list or folders here>

There may be several designs. Do the whole job for one design at a time, and never combine PSDs
from different designs.

The page: ${PAGE}
Open it before you start and work with it as you go, so I can watch the progress. Use my own
browser: the template and sizes are saved only there. Keep one cropping tab open. Check the
ticked sizes under "Sizes", and do not change them unless I ask.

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
2. Upload "Combined with size outlines": the combined image with an outline around the area of
   each PSD, labelled with its name.
3. Upload "Combined": the same without outlines, before any smoothing or extending.
4. Smooth the transition at the lines where the pieces meet with generative AI, so it looks like
   one photo. Upload "Combined with an AI-generated smooth transition".
5. If more image is needed, extend it using generative AI in Photoshop. Upload "Combined with
   generative extend". Upload any other change under its own name.

Do not edit anything on the product or the model: no retouching, recolouring, reshaping or
generating over them. Change only what is around them. Before each upload, compare with the
version before and check that nothing that should not have changed has been changed.

Check on the "Sizes" tab, and repeat until every size is filled
The "Sizes" tab only uses files named final.jpg, final_v2.jpg, final_v3.jpg and so on (JPG, spelled
exactly like that). When the image is ready to test, upload it as final.jpg with "Add new version".
Every later fix is the next number. Keep other names for the stages above. Then go to "Sizes".
1. On one preview, press the target icon button ("Mark car box / point"). Drag a box tightly
   around the car, wheels and roof included, and press "Preview positions".
2. The proposal enlarges the car to fill the dashed yellow box. Check every preview: car in the
   correct position inside the yellow line, no empty canvas. The car matters most; people may
   fall outside unless I say otherwise. Make sure the logo and text do not bump into or overlap
   the car or the model.
3. Adjust the position with the arrows, - and + under "Adjust image", inside the pop-up.
4. A preview that is still not filled shows "Needs extension (image px)". Note the sides and
   pixels, and ask me to close the pop-up. Then extend by that much (from a PSD, or generative
   AI in Photoshop), upload it as the next final_v number, and test again from step 1. Never stretch the image
   to fill it.
5. Keep repeating until every ticked size is filled: no preview needs extension, and none has
   empty canvas.
6. Then ask me to approve. Never press "Approve", "Approve all" or "Discard" yourself.
7. After I approve, check the tab says "Enough for the ticked sizes". If it does not, go back to
   step 4. Finish by telling me which sizes have no yellow box.`
