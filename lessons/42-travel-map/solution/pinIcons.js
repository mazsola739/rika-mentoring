import L from 'leaflet'

// Leaflet's default marker is a PNG picture whose path breaks in bundled apps, so our pins are
// drawn with CSS (see .tm-pin in app.css). A divIcon is a marker made of a bit of HTML.
const pin = (kind) =>
  L.divIcon({
    className: 'tm-marker',
    html: `<span class="tm-pin tm-pin--${kind}"></span>`,
    iconSize: [30, 40],
    iconAnchor: [15, 40], // the tip of the pin sits on the place
    popupAnchor: [0, -38], // the popup opens above the pin
  })

// Made once, outside React: a new icon object on every render would make Leaflet rebuild the pin.
export const PIN_ICONS = {
  been: pin('been'),
  want: pin('want'),
  draft: pin('draft'),
}
