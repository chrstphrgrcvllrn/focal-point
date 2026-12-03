// The job on the /cropping page, written for an AI agent. Button names must match the page.
const PAGE = 'https://chrstphrgrcvllrn.github.io/focal-point/cropping'

export const croppingPrompt = `You are preparing images with enough cropping room for every ad size.

PSDs (different crops of the same shot): <paste the list or folder here>

Part 1: build one image from the PSDs
1. Open every PSD in the list.
2. Combine the images, aligning the product so it sits at the same place and scale in each.
3. Smooth the transition at the lines where the pieces meet, so it looks like one photo.
   Always save and show each version, so I can see what changed and double-check that nothing
   that should not have changed has been changed. Keep each one as a JPG or PNG too, starting
   with the first combined image before any smoothing or extending.
4. Do not edit anything on the product or the model: no retouching, recolouring, reshaping or
   generating over them. Blend only around them.
5. If more image is still needed, extend it using generative AI in Photoshop. Extend the
   background only, never the product or the model, and save and show that version too.
6. Export a JPG or PNG. The page cannot open PSD files.

Part 2: set it up at ${PAGE}
Use my own browser: the template and sizes are saved only there. Keep one cropping tab open.
1. Press "Add images" and add your first version. Then add every later version in order with
   "Add new version" on that image: the page shows Before and after for each step, and uses the
   latest on the sizes. If you cannot add a file, ask me to.
2. Check the ticked sizes under "Sizes". Do not change them unless I ask.
3. On one preview of the image, press the target icon button ("Mark car box / point").
4. Drag a box tightly around the car, wheels and roof included. Press "Preview positions".
5. The proposal enlarges the car to fill the dashed yellow box. Check each preview: car inside
   the box, no empty canvas. The car matters most; people may fall outside unless I say otherwise.
   Make sure the logo and text do not bump into or overlap the car or the model.
6. Fix a preview with the arrows, - and + under "Adjust image".
7. Stop and ask me to approve. Never press "Approve", "Approve all" or "Discard" yourself. Do not
   refresh while the pop-up is open: proposals are not saved until I approve them.
8. Tell me which sizes still need more image (the page says how many px per side), and which have
   no yellow box. Go back to Part 1: take that area from a PSD, or extend it with generative AI
   in Photoshop. Never stretch the image to fill it.`
