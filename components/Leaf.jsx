// A picture for plants without a photo: a leaf drawn as an SVG.
const Leaf = () => (
  <svg className="plants__photo" viewBox="0 0 100 100" role="img" aria-hidden="true">
    <rect width="100" height="100" fill="#e8f5ec" />
    <path d="M50 82 C50 82 20 66 24 38 C26 24 40 16 50 14 C60 16 74 24 76 38 C80 66 50 82 50 82 Z" fill="#017b6b" />
    <path d="M50 78 V30" stroke="#e8f5ec" strokeWidth="3" strokeLinecap="round" />
  </svg>
)

export default Leaf
