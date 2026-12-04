// The test picture shown when there is no camera: moving color bands and a bouncing ball, drawn fresh every frame.
export const drawPattern = (ctx, width, height, time) => {
  const t = time / 1000
  const gradient = ctx.createLinearGradient(0, 0, width, height)
  gradient.addColorStop(0, `hsl(${(t * 30) % 360}, 80%, 55%)`)
  gradient.addColorStop(1, `hsl(${(t * 30 + 120) % 360}, 80%, 40%)`)
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, width, height)

  ctx.fillStyle = 'rgba(255, 255, 255, 0.18)'
  for (let i = -1; i < 8; i++) {
    const x = ((i * 70 + t * 40) % (width + 70)) - 70
    ctx.fillRect(x, 0, 30, height)
  }

  const x = width / 2 + Math.sin(t * 1.7) * (width / 3)
  const y = height / 2 + Math.abs(Math.sin(t * 2.3)) * -80 + 50
  ctx.fillStyle = '#fff'
  ctx.beginPath()
  ctx.arc(x, y, 38, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#f70677'
  ctx.beginPath()
  ctx.arc(x - 10, y - 10, 12, 0, Math.PI * 2)
  ctx.fill()
}
