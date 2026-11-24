import { previewSeconds } from './previewSongs.js'

// The pretend music service's data: the apps registered with it, the logged-in user and their
// playlists. All names are made up.

// A real service only talks to apps registered in its developer dashboard. Each gets a client_id;
// the redirect URIs listed there are the only addresses the service sends codes to.
export const CLIENTS = {
  'retro-player': { name: 'Retro Player' },
}

export const SCOPES = ['profile', 'playlists']

export const USER = {
  id: 'vinyl-vera',
  displayName: 'Vinyl Vera',
  email: 'vera@rika-music.example',
  country: 'HU',
  plan: 'free',
}

const drive = { style: 'drive', mode: 'minor', bars: 8 }
const lofi = { style: 'lofi', bars: 8 }
const chip = { style: 'chip', bars: 8 }

const RAW_PLAYLISTS = [
  {
    id: 'night-drive',
    name: 'Night Drive',
    tracks: [
      { id: 'chrome-sunset', title: 'Chrome Sunset', artist: 'Kite & Comet', song: { ...drive, bpm: 108, key: 57, chords: [0, 5, 2, 6], seed: 11 } },
      { id: 'afterglow-avenue', title: 'Afterglow Avenue', artist: 'Kite & Comet', song: { ...drive, bpm: 116, key: 52, chords: [0, 3, 5, 4], seed: 23 } },
      { id: 'laser-lights', title: 'Laser Lights', artist: 'Static Bloom', song: { ...drive, bpm: 124, key: 50, chords: [0, 6, 5, 6], seed: 37 } },
    ],
  },
  {
    id: 'coffee-break',
    name: 'Coffee Break',
    tracks: [
      { id: 'rainy-window', title: 'Rainy Window', artist: 'Mellow Moth', song: { ...lofi, mode: 'major', bpm: 80, key: 53, chords: [1, 4, 0, 5], seed: 41 } },
      { id: 'warm-mug', title: 'Warm Mug', artist: 'Mellow Moth', song: { ...lofi, mode: 'major', bpm: 86, key: 55, chords: [0, 5, 3, 4], seed: 53 } },
      { id: 'slow-pages', title: 'Slow Pages', artist: 'Quiet Fern', song: { ...lofi, mode: 'minor', bpm: 76, key: 52, chords: [0, 3, 6, 2], seed: 67 } },
    ],
  },
  {
    id: 'arcade-hall',
    name: 'Arcade Hall',
    tracks: [
      { id: 'coin-op', title: 'Coin Op', artist: '8-Bit Otter', song: { ...chip, mode: 'major', bpm: 140, key: 60, chords: [0, 4, 5, 3], seed: 71 } },
      { id: 'bonus-stage', title: 'Bonus Stage', artist: '8-Bit Otter', song: { ...chip, mode: 'major', bpm: 150, key: 62, chords: [0, 3, 4, 0], seed: 83 } },
      { id: 'high-score', title: 'High Score', artist: 'Pixel Parade', song: { ...chip, mode: 'minor', bpm: 132, key: 57, chords: [0, 5, 6, 4], seed: 97 } },
    ],
  },
]

export const findTrack = (id) => RAW_PLAYLISTS.flatMap((p) => p.tracks).find((t) => t.id === id)

// What GET /api/playlists sends: no composing settings, but the length and the audio address.
export const playlistsJson = () => ({
  items: RAW_PLAYLISTS.map((playlist) => ({
    id: playlist.id,
    name: playlist.name,
    owner: USER.displayName,
    tracks: playlist.tracks.map((track) => ({
      id: track.id,
      title: track.title,
      artist: track.artist,
      durationMs: Math.round(previewSeconds(track.song) * 1000),
      audioUrl: `/api/tracks/${track.id}/audio`,
    })),
  })),
  total: RAW_PLAYLISTS.length,
})
