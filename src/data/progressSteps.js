// The checklist on /progress. Numbers are the ones the agent prompts use, so a mark points at one
// line of the prompt. Change them together.
export const PARTS = [
  {
    id: 'rows',
    title: 'Part 1 · Rows and contents',
    note: 'Feed prompt only',
    steps: [
      'Load the template and feed',
      'Read the matrix',
      'Agree the field mapping',
      'One row per version and size',
      'Fill each row’s fields',
      'Check against the matrix and download',
      'Report rows and problems',
    ],
  },
  {
    id: 'build',
    title: 'Part 2 · Build the image',
    note: 'Repeats for each design',
    steps: [
      'Open and combine the PSDs',
      'Combined with size outlines',
      'Combined',
      'Smooth the transition',
      'Generative extend',
    ],
  },
  {
    id: 'sizes',
    title: 'Part 2 · Check on “Sizes”',
    note: 'Repeats until every size is filled',
    steps: [
      'Mark the car and preview positions',
      'Check every preview',
      'Adjust the positions',
      'Extend and test again where needed',
      'All sizes filled',
      'Approve the positions',
      '“Enough for the ticked sizes”',
      'Copy to delivery and update the CSS sheet',
      'Report approvals and delivery files',
    ],
  },
  {
    id: 'final',
    title: 'Part 3 · Final check on the main page',
    note: 'Feed prompt only',
    steps: [
      'Add the finished images',
      'Set imgBackground paths',
      'Apply positions and reload the feed',
      'Check every row',
      'Check headlines and legal',
      'Fix what fails',
      'Repeat until right, then download and report',
    ],
  },
]
