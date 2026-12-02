import { imageBox } from '../lib/position.js'

export default function Picture({ image, box, size, position }) {
  return (
    <img
      src={image.url}
      alt=""
      loading="lazy"
      draggable="false"
      style={{ ...imageBox(box, size, position), transform: `rotate(${position.r}deg)` }}
    />
  )
}
