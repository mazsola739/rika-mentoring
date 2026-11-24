// Loads a picture (a data: URL or an address on this site) into an <img> element that a canvas can draw.
// Pictures from other sites would "taint" the canvas: after drawing them, reading its pixels is forbidden.
// Ours all come from the same site, so getImageData and toBlob work.
const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error(`Could not load ${src.slice(0, 40)}`))
    img.src = src
  })

export default loadImage
