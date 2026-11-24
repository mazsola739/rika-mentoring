import { useState } from 'react'
import { codeChallenge, randomString, savePendingLogin, takePendingLogin } from './pkce.js'
import { authorizeUrl, downloadAudio, exchangeCode, getJson, SERVICE } from './musicService.js'

// Which message to show for a failed request.
const errorKey = (error) => {
  if (error.status === 401) return 'expired'
  if (error.code === 'invalid_grant') return 'grant'
  if (error.status) return 'server'
  return 'network'
}

// Logging in to the music service with OAuth 2.0 (authorization code + PKCE), then reading the
// profile and the playlists with the access token. The token lives only in memory (React state):
// a reload logs you out, and no other script on the site can find it in storage.
export const useMusicService = () => {
  const [status, setStatus] = useState('signedOut') // 'signedOut' | 'consent' | 'connecting' | 'signedIn'
  const [consentUrl, setConsentUrl] = useState(null) // the service's login page while it is open
  const [session, setSession] = useState(null) // { accessToken, scope, expiresAt }
  const [profile, setProfile] = useState(null)
  const [playlists, setPlaylists] = useState([])
  const [error, setError] = useState(null) // a key of TEXT.service.errors
  const [log, setLog] = useState([]) // the steps of the last login, shown under "How the login worked"

  const addLog = (entry) => setLog((list) => [...list, entry])

  const signOut = (reason = null) => {
    setStatus('signedOut')
    setConsentUrl(null)
    setSession(null)
    setProfile(null)
    setPlaylists([])
    setError(reason)
  }

  // Step 1: a fresh verifier and state for this login, then off to the service's login page.
  const login = async () => {
    try {
      const verifier = randomString()
      const state = randomString(16) // ties the answer to this very login (protects against forged answers)
      const challenge = await codeChallenge(verifier)
      savePendingLogin({ verifier, state })
      setError(null)
      setLog([{ step: 'authorize', challenge }])
      setConsentUrl(authorizeUrl({ challenge, state })) // a real app: window.location.assign(…)
      setStatus('consent')
    } catch {
      signOut('network') // no Web Crypto (only on insecure http:// pages)
    }
  }

  // Step 2: the service sends the browser back to our redirect URI, with ?code=…&state=… or ?error=….
  // A real app reads these from window.location.search when its page loads again.
  const handleRedirect = async (location) => {
    setConsentUrl(null)
    const params = new URL(location).searchParams
    const pending = takePendingLogin()
    if (params.has('error')) return signOut(params.get('error') === 'access_denied' ? 'denied' : 'server')
    if (!pending || params.get('state') !== pending.state) return signOut('state')
    addLog({ step: 'redirect', code: params.get('code') })
    setStatus('connecting')

    try {
      // Step 3: code + verifier → access token.
      const token = await exchangeCode({ code: params.get('code'), verifier: pending.verifier })
      addLog({ step: 'token', token: token.access_token, expiresIn: token.expires_in })
      const accessToken = token.access_token

      // Step 4: the API, with the token. Both requests run at the same time.
      const [me, lists] = await Promise.all([getJson('/me', accessToken), getJson('/playlists', accessToken)])
      addLog({ step: 'api' })
      setSession({ accessToken, scope: token.scope, expiresAt: Date.now() + token.expires_in * 1000 })
      setProfile(me)
      setPlaylists(lists.items)
      setStatus('signedIn')
    } catch (err) {
      signOut(errorKey(err))
    }
  }

  // The login page was closed without an answer (like closing its browser tab).
  const closeConsent = () => {
    takePendingLogin()
    signOut()
  }

  // Downloads the previews of a playlist with the token. Resolves to tracks for the playlist.
  const download = async (playlist) => {
    try {
      const blobs = await Promise.all(playlist.tracks.map((track) => downloadAudio(track.audioUrl, session.accessToken)))
      addLog({ step: 'download', count: blobs.length })
      return playlist.tracks.map((track, i) => ({
        title: `${track.artist} – ${track.title}`,
        blob: blobs[i],
        duration: track.durationMs / 1000,
        format: `WAV · ${SERVICE.name}`,
      }))
    } catch (err) {
      if (err.status === 401) signOut('expired')
      throw err
    }
  }

  return {
    status,
    consentUrl,
    profile,
    playlists,
    error,
    log,
    signedIn: status === 'signedIn' && session !== null,
    expiresAt: session?.expiresAt ?? null,
    login,
    handleRedirect,
    closeConsent,
    logout: () => {
      setLog([])
      signOut()
    },
    download,
  }
}
