// The ways into the app, offered on the start page. `needs` are the pickers each one uses and
// `mode` how images go onto sizes (a feed names them per row, so it sets none).
export const ROUTES = [
  { id: 'all', mode: 'all', title: 'One image for all sizes', files: 'Images only · no template', needs: ['images'] },
  { id: 'each', mode: 'each', title: 'One image per size', files: 'Images only · no template', needs: ['images'] },
  { id: 'each-template', mode: 'each', title: 'One image per size', files: 'Images + template', needs: ['images', 'template'] },
  { id: 'all-template', mode: 'all', title: 'One image for all sizes', files: 'Images + template', needs: ['images', 'template'] },
  { id: 'feed', mode: '', title: 'Each feed row as a creative', files: 'Template + feed + its images', needs: ['template', 'feed', 'images'] },
]
