// Wi-Fi codes use ; , : \ and " as separators, so they must be escaped inside the values.
const escapeWifi = (text) => text.replace(/([\;,:"])/g, '\\$1')

// The text that goes into the QR code, for the chosen kind.
export function buildPayload(kind, fields) {
  if (kind === 'wifi') {
    const ssid = fields.ssid.trim()
    return ssid ? `WIFI:T:WPA;S:${escapeWifi(ssid)};P:${escapeWifi(fields.password)};;` : ''
  }
  const text = fields.text.trim()
  if (kind === 'link' && text && !/^https?:\/\//i.test(text)) return `https://${text}`
  return text
}
