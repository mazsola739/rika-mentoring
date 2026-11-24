// The music service the app logs in to, and every request the app sends it.
// It is a pretend service (mocks/handlers.js answers it in the browser), but the requests are the
// ones a real OAuth 2.0 service expects. With a real one you first register your app in its
// developer dashboard: you get a client_id there and list the redirect URIs it may send users back to.
export const SERVICE = {
  name: 'Rika Music',
  clientId: 'retro-player',
  // Its login page. A real one is on the service's own website; here it opens as a dialog.
  authorizeUrl: 'https://accounts.rika-music.example/authorize',
  tokenUrl: '/api/oauth/token',
  apiUrl: '/api',
  scope: 'profile playlists',
}

// Where the service sends the browser back after the login: this page, without its query string.
export const redirectUri = () => `${window.location.origin}${window.location.pathname}`

// Step 1: the address of the login page, with everything the service must know in the query string.
export const authorizeUrl = ({ challenge, state }) => {
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: SERVICE.clientId,
    redirect_uri: redirectUri(),
    scope: SERVICE.scope,
    state,
    code_challenge: challenge,
    code_challenge_method: 'S256',
  })
  return `${SERVICE.authorizeUrl}?${params}`
}

// An Error with the HTTP status and the service's error code ("invalid_grant", "invalid_token"…).
const serviceError = (status, code) => Object.assign(new Error(code), { status, code })

const readJson = async (res) => {
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw serviceError(res.status, data.error ?? 'http_error')
  return data
}

// Step 3: the one-time code and the verifier → an access token.
// OAuth wants this as a form post (application/x-www-form-urlencoded), not as JSON.
export const exchangeCode = async ({ code, verifier }) => {
  const res = await fetch(SERVICE.tokenUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: redirectUri(),
      client_id: SERVICE.clientId,
      code_verifier: verifier,
    }),
  })
  return readJson(res)
}

// Step 4: every API request carries the token in the Authorization header.
const withToken = (accessToken) => ({ headers: { Authorization: `Bearer ${accessToken}` } })

export const getJson = async (path, accessToken) => readJson(await fetch(`${SERVICE.apiUrl}${path}`, withToken(accessToken)))

// An <audio src="…"> cannot send a header, so a protected audio file is fetched as a Blob first;
// the playlist then plays it from an object URL, just like a file from your own device.
export const downloadAudio = async (url, accessToken) => {
  const res = await fetch(url, withToken(accessToken))
  if (!res.ok) throw serviceError(res.status, 'download_failed')
  return res.blob()
}
