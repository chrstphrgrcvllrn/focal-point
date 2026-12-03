// The whole job from the matrix to checked rows, written for an AI agent. Offered on the /cropping
// page only. Button names must match the pages. Part 2 is the cropping prompt itself.
import { croppingPrompt } from './croppingPrompt.js'

const MAIN = 'https://chrstphrgrcvllrn.github.io/focal-point/'

export const feedPrompt = `You are building a Hoxton feed from a matrix, then the images for it, then checking every row.

What I give you:
- Matrix (CSV or XLSX): <paste the file path here>
- Feed template XLSX: <paste the file path here>
- Hoxton template (folder or zip): <paste the path here>
- Hoxton image paths, if you have them: <paste here>
- PSDs: listed in Part 2.

The main page: ${MAIN}
Use my own browser, one tab for each page, and work on the page as you go so I can watch. If a page
already has work loaded, stop and ask me before replacing it. Never press "Clear" or "Clear
everything". If you cannot add a file, stop and ask me to. Never write over my files: save yours in
the "Output" folder (see Part 2), with _v2, _v3 for each new copy. If something is missing or
unclear, ask me. Do not guess or make up copy, names or paths.

Mark every step of all three parts on the progress page (see "Progress page" in Part 2), from
the first step of Part 1.

PART 1: rows, sizes and contents

1. On the main page choose "Each feed row as a creative". Add the template ("Folder" or "Zip
   file"), the feed template XLSX, and, to get past the start page, the template's
   images/noImage.png under "Add images".
2. Read the matrix. One line is one version at one size ("width x height" and "Version Name").
   The matrix may state the image link, headline, legal and logo only once for a creative: use
   them for its other sizes and platforms too, and tell me where you did.
3. The dynamic elements are the template's fields (headline, legal, background image, logo,
   sticker, car, shadows and so on). Read their names from the "Feed table" columns. Show me a
   table of which matrix column fills which field, such as HEADLINE to copyHeading, LEGAL to
   copyLegal, IMAGE LINK to imgBackground, and which fields have no source. The feed's Version
   Name may not be the matrix's "Version Name" (which can be the full reporting label): show me
   how you will build it, such as See-1-Meta_... from naming_phase, naming_iteration and
   naming_adVersion. Wait for my yes.
4. On "Feed table", give every matrix line one row with that Version Name and size. Use the row
   that is already there, including an "untitled" row of that size. If there is none, use
   "Duplicate this row" on a row of the same size, or "Add blank row" and type the size in the
   Template column. Then replace every copied value with this line's own. Never delete a row
   without asking; list the rows the matrix does not have.
5. Fill each row's fields. To fill many cells at once, Shift + click or drag to highlight them,
   then paste. Leave fields with no source as they are.
6. Check row by row against the matrix: every version has every size it has in the matrix, and every value matches.
   Press "Download updated XLSX" and save it as Output/feed/<feed name>_filled.xlsx.
7. Report: rows per version, rows added, and anything blank, placeholder (such as lorem ipsum) or
   inconsistent. Then continue to Part 2.

PART 2: images (the cropping page)

Do all of the job below. Name each delivery image after its IMAGE LINK in the matrix: where it
says <PSD name>_combined.jpg, use <IMAGE LINK name>_combined.jpg. If you cannot tell which PSDs
belong to an IMAGE LINK, ask me.

----------
${croppingPrompt}
----------

PART 3: finished images back on the main page

1. On the main page, "Add images": every file in Output/delivery/ (not the spreadsheet).
2. In each row's imgBackground, put the Hoxton path I gave for that image. Without one, put the
   IMAGE LINK name and tell me which rows still need a path.
3. For each row, copy the CSS of the same image and size from the cropping page's "Table" tab into
   the row's focalPoint cell. Press "Download updated XLSX", save it as the next version in
   Output/feed/, and load that file as the feed so the previews use those positions.
4. On "Previews", check every row: the right image and copy, no "Add image" message, nothing
   needing extension, no empty canvas, the car inside the yellow line with space around it, and
   logo and text not overlapping the car or the model. The same CSS can look different on another
   platform, so check each one.
5. Press "Check headlines" and "Check legal". Tell me the rows listed, and ask me before setting
   any shadow.
6. Fix what fails. A position: use "Adjust image" on that row. The image itself: go back to Part 2,
   make the next final_v on the cropping page (check "Before and after"), replace the delivery
   file, add it to the main page again, and repeat from step 3.
7. Repeat until every row is as expected. Then "Download updated XLSX", save the final version in
   Output/feed/, and report the file name, rows done, rows with problems left and why.`
