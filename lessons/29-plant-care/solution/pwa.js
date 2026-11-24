// Where the app's PWA files are. Relative addresses are resolved against this page
// (…/lessons/29-plant-care/solution/), so they work on localhost and on GitHub Pages alike.
const here = (path) => new URL(path, document.baseURI).href

// The service worker file sits next to index.html, so its scope is this folder.
export const SW_URL = here('./sw.js')
export const SW_SCOPE = here('./')

// The manifest and the icons are the lesson's media files (public/media/plant-care/ in the repository).
export const MANIFEST_URL = here('../../../media/plant-care/manifest.webmanifest')
export const ICON_URL = here('../../../media/plant-care/icon-192.png')

export const swSupported = 'serviceWorker' in navigator

// This app's own registration. getRegistration() returns the closest one, and that may be a worker another
// lesson registered for the whole site (Mock Service Worker), so the scope is checked as well.
export const getOwnRegistration = async () => {
  if (!swSupported) return null
  const registration = await navigator.serviceWorker.getRegistration(SW_SCOPE)
  return registration?.scope === SW_SCOPE ? registration : null
}

// index.html is the same file for every lesson page, so this app adds its manifest link in code.
// (In a project of its own, the <link rel="manifest"> line simply goes into index.html.)
export const addManifestLink = () => {
  if (document.querySelector('link[rel="manifest"]')) return
  const link = document.createElement('link')
  link.rel = 'manifest'
  link.href = MANIFEST_URL
  document.head.append(link)
}
