// The pretend music service ("Rika Music"). Mock Service Worker answers these requests in the
// browser, playing the part of a real streaming service's servers:
//   POST /api/oauth/authorize    the Allow / Cancel buttons of the service's login page (ConsentScreen.jsx)
//   POST /api/oauth/token        authorization code + PKCE code_verifier → access token
//   GET  /api/me                 the logged-in user               (Authorization: Bearer <token>)
//   GET  /api/playlists          the user's playlists             (Authorization: Bearer <token>)
//   GET  /api/tracks/:id/audio   the preview of a track, as WAV   (Authorization: Bearer <token>)
// Codes and tokens are kept in memory, so a reload forgets them, like a server restart would.
import { http, HttpResponse } from 'msw'
import { networkDelay } from '@shared/mock-api/msw.js'
import { CLIENTS, findTrack, playlistsJson, SCOPES, USER } from './catalog.js'
import { renderPreview } from './previewSongs.js'

const CODE_LIFETIME_MS = 60 * 1000 // a code is valid for a minute, and only once
const TOKEN_LIFETIME_S = 3600

const codes = new Map() // code → { clientId, redirectUri, challenge, scope, expires }
const tokens = new Map() // access token → { scope, expires }
const previews = new Map() // track id → Promise<Blob>: each preview is composed only once

const base64url = (bytes) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const randomToken = (bytes = 24) => base64url(crypto.getRandomValues(new Uint8Array(bytes)))
const sha256 = async (text) => base64url(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))))

// The service only sends codes back to its own registered addresses; here: any page of this site.
const isRegisteredRedirect = (uri) => {
  try {
    return new URL(uri).origin === window.location.origin
  } catch {
    return false
  }
}

// OAuth errors have the standard shape { error, error_description }.
const oauthError = (status, error, description) => HttpResponse.json({ error, error_description: description }, { status })

// Every API endpoint checks the token and its scope first, like a real API.
const checkToken = (request, scope) => {
  const token = request.headers.get('Authorization')?.match(/^Bearer (.+)$/)?.[1]
  const grant = token && tokens.get(token)
  if (!grant || grant.expires < Date.now()) {
    return HttpResponse.json(
      { error: 'invalid_token', message: 'Missing, unknown or expired access token.' },
      { status: 401, headers: { 'WWW-Authenticate': 'Bearer error="invalid_token"' } },
    )
  }
  if (!grant.scope.split(' ').includes(scope)) {
    return HttpResponse.json({ error: 'insufficient_scope', message: `This needs the "${scope}" scope.` }, { status: 403 })
  }
  return null
}

const withQuery = (uri, params) => {
  const url = new URL(uri)
  Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value))
  return url.href
}

export const handlers = [
  // The login page posts the user's answer here. A real service would answer with a redirect
  // (302 Location: …); our page gets the address as JSON and "follows" it itself.
  http.post('/api/oauth/authorize', async ({ request }) => {
    await networkDelay(200, 450)
    const body = await request.json().catch(() => ({}))
    if (!CLIENTS[body.client_id]) return oauthError(400, 'invalid_client', 'Unknown client_id.')
    if (!isRegisteredRedirect(body.redirect_uri)) return oauthError(400, 'invalid_request', 'This redirect_uri is not registered.')
    const back = (params) => HttpResponse.json({ location: withQuery(body.redirect_uri, { ...params, state: body.state ?? '' }) })

    if (!body.approved) return back({ error: 'access_denied' })
    if (!body.code_challenge || body.code_challenge_method !== 'S256') return back({ error: 'invalid_request' })

    const scope = String(body.scope ?? '')
      .split(' ')
      .filter((s) => SCOPES.includes(s))
      .join(' ')
    const code = randomToken(18)
    codes.set(code, {
      clientId: body.client_id,
      redirectUri: body.redirect_uri,
      challenge: body.code_challenge,
      scope,
      expires: Date.now() + CODE_LIFETIME_MS,
    })
    return back({ code })
  }),

  http.post('/api/oauth/token', async ({ request }) => {
    await networkDelay()
    const form = new URLSearchParams(await request.text())
    if (form.get('grant_type') !== 'authorization_code') return oauthError(400, 'unsupported_grant_type', 'Only authorization_code is supported.')

    const code = form.get('code')
    const saved = codes.get(code)
    codes.delete(code) // a code works once, even if this attempt fails
    if (!saved || saved.expires < Date.now()) return oauthError(400, 'invalid_grant', 'The code is unknown, used or expired.')
    if (saved.clientId !== form.get('client_id') || saved.redirectUri !== form.get('redirect_uri')) {
      return oauthError(400, 'invalid_grant', 'client_id or redirect_uri does not match the login.')
    }
    // PKCE: the hash of the verifier must be the challenge the login started with.
    if ((await sha256(form.get('code_verifier') ?? '')) !== saved.challenge) {
      return oauthError(400, 'invalid_grant', 'The code_verifier does not match the code_challenge.')
    }

    const accessToken = randomToken(32)
    tokens.set(accessToken, { scope: saved.scope, expires: Date.now() + TOKEN_LIFETIME_S * 1000 })
    return HttpResponse.json({ access_token: accessToken, token_type: 'Bearer', expires_in: TOKEN_LIFETIME_S, scope: saved.scope })
  }),

  http.get('/api/me', async ({ request }) => {
    await networkDelay()
    return checkToken(request, 'profile') ?? HttpResponse.json(USER)
  }),

  http.get('/api/playlists', async ({ request }) => {
    await networkDelay()
    return checkToken(request, 'playlists') ?? HttpResponse.json(playlistsJson())
  }),

  http.get('/api/tracks/:id/audio', async ({ request, params }) => {
    await networkDelay(150, 400)
    const denied = checkToken(request, 'playlists')
    if (denied) return denied
    const track = findTrack(params.id)
    if (!track) return HttpResponse.json({ error: 'not_found', message: 'No such track.' }, { status: 404 })
    if (!previews.has(track.id)) previews.set(track.id, renderPreview(track.song))
    try {
      const blob = await previews.get(track.id)
      return new HttpResponse(blob, { headers: { 'Content-Type': 'audio/wav', 'Content-Length': String(blob.size) } })
    } catch {
      previews.delete(track.id) // compose it again next time
      return HttpResponse.json({ error: 'server_error', message: 'The preview could not be made.' }, { status: 500 })
    }
  }),
]
