// Packs raw samples into a WAV file (16-bit PCM), the simplest audio file format there is:
// a 44-byte header followed by the samples. The Blob URL it returns works like the address
// of an audio file on a server: <audio>, new Audio(url) and download links can all use it.
export const toWavUrl = (channels, sampleRate) => {
  const frames = channels[0].length
  const blockAlign = channels.length * 2 // 2 bytes per sample and channel
  const dataSize = frames * blockAlign
  const view = new DataView(new ArrayBuffer(44 + dataSize))
  const text = (offset, value) => [...value].forEach((char, i) => view.setUint8(offset + i, char.charCodeAt(0)))

  text(0, 'RIFF')
  view.setUint32(4, 36 + dataSize, true)
  text(8, 'WAVE')
  text(12, 'fmt ')
  view.setUint32(16, 16, true) // size of the format block
  view.setUint16(20, 1, true) // 1 = uncompressed PCM
  view.setUint16(22, channels.length, true)
  view.setUint32(24, sampleRate, true)
  view.setUint32(28, sampleRate * blockAlign, true) // bytes per second
  view.setUint16(32, blockAlign, true)
  view.setUint16(34, 16, true) // bits per sample
  text(36, 'data')
  view.setUint32(40, dataSize, true)

  // Samples are interleaved: left, right, left, right…
  let offset = 44
  for (let i = 0; i < frames; i++) {
    for (const data of channels) {
      const sample = Math.max(-1, Math.min(1, data[i]))
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true)
      offset += 2
    }
  }
  return URL.createObjectURL(new Blob([view], { type: 'audio/wav' }))
}
