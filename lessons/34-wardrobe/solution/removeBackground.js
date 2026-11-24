// A very simple background remover: pixels whose colour is close to the background colour
// become transparent. The background colour is the average of the four corners, because a photo
// of a piece of clothing usually has plain wall, bed or floor in its corners.
// Limits: a white shirt on a white sheet disappears with its background, and shadows or uneven
// light stay. Real tools use AI models that recognise the object instead of comparing colours.

// Every pixel takes 4 numbers in ImageData.data: red, green, blue, alpha (0–255).
export const backgroundColor = ({ data, width, height }) => {
  const corners = [0, width - 1, (height - 1) * width, height * width - 1]
  return [0, 1, 2].map((channel) => Math.round(corners.reduce((sum, p) => sum + data[p * 4 + channel], 0) / corners.length))
}

const MAX_DISTANCE = Math.hypot(255, 255, 255) // from black to white, about 441
const SOFT_EDGE = 18 // a narrow band of half-transparent pixels, so the outline is not jagged

// tolerance: 0–100 (%). Returns a new ImageData; the original stays untouched.
export const removeBackground = (pixels, tolerance) => {
  const [r, g, b] = backgroundColor(pixels)
  const limit = (tolerance / 100) * MAX_DISTANCE
  const result = new ImageData(new Uint8ClampedArray(pixels.data), pixels.width, pixels.height)
  const data = result.data
  let cleared = 0

  for (let i = 0; i < data.length; i += 4) {
    // How far this pixel's colour is from the background colour (distance in the RGB "colour cube").
    const distance = Math.hypot(data[i] - r, data[i + 1] - g, data[i + 2] - b)
    if (distance <= limit) {
      data[i + 3] = 0
      cleared += 1
    } else if (distance < limit + SOFT_EDGE) {
      data[i + 3] = Math.round(((distance - limit) / SOFT_EDGE) * 255)
    }
  }

  return { image: result, clearedShare: cleared / (data.length / 4) }
}
