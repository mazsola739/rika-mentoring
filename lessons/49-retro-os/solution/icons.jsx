// Small pictures for the desktop, drawn as inline SVG (no image files, no icon library).
// Every icon is a component that takes no props: <NotepadIcon />. `ICONS` looks one up by name.
const Svg = ({ children }) => (
  <svg viewBox="0 0 32 32" aria-hidden="true">
    {children}
  </svg>
)

export const NotepadIcon = () => (
  <Svg>
    <rect x="6" y="3" width="20" height="26" fill="#fff" stroke="#222" strokeWidth="2" />
    <path d="M10 10h12M10 15h12M10 20h8" stroke="#1b3a8a" strokeWidth="2" />
  </Svg>
)

export const MinesIcon = () => (
  <Svg>
    <rect x="3" y="3" width="26" height="26" fill="#c0c0c0" stroke="#222" strokeWidth="2" />
    <circle cx="16" cy="17" r="6" fill="#222" />
    <path d="M16 7v6M16 21v6M6 17h6M20 17h6M9 10l4 4M19 20l4 4M23 10l-4 4M13 20l-4 4" stroke="#222" strokeWidth="2" />
    <circle cx="14" cy="15" r="1.6" fill="#fff" />
  </Svg>
)

export const PlayerIcon = () => (
  <Svg>
    <rect x="3" y="5" width="26" height="22" rx="2" fill="#101820" stroke="#222" strokeWidth="2" />
    <path d="M8 22v-5M12 22v-9M16 22v-6M20 22v-11M24 22v-7" stroke="#3ddc97" strokeWidth="3" />
  </Svg>
)

export const AboutIcon = () => (
  <Svg>
    <circle cx="16" cy="16" r="12" fill="#fff" stroke="#222" strokeWidth="2" />
    <path d="M16 14v8" stroke="#1b3a8a" strokeWidth="3" />
    <circle cx="16" cy="10" r="1.8" fill="#1b3a8a" />
  </Svg>
)

export const ICONS = { notepad: NotepadIcon, mines: MinesIcon, player: PlayerIcon, about: AboutIcon }
