// A product picture drawn in code (SVG), so the shop needs no image files.
const SHAPES = {
  home: (
    <>
      <rect x="30" y="40" width="48" height="48" rx="8" />
      <path d="M78 52h8a10 10 0 0 1 0 24h-8" fill="none" strokeWidth="6" />
    </>
  ),
  paper: (
    <>
      <rect x="34" y="26" width="52" height="68" rx="6" />
      <path d="M44 46h32M44 58h32M44 70h20" fill="none" stroke="#fff" strokeWidth="4" />
    </>
  ),
  garden: (
    <>
      <path d="M38 66h44l-6 28H44z" />
      <path d="M60 66V40M60 54c-12 0-16-8-16-16 10 0 16 6 16 16zM60 48c10 0 16-6 16-14-10 0-16 6-16 14z" fill="none" strokeWidth="5" />
    </>
  ),
}

const ProductArt = ({ product }) => (
  <svg className="ws__art" viewBox="0 0 120 120" role="img" aria-label={product.name}>
    <rect width="120" height="120" fill={`hsl(${product.hue} 60% 90%)`} />
    <g fill={`hsl(${product.hue} 45% 40%)`} stroke={`hsl(${product.hue} 45% 40%)`} strokeLinecap="round">
      {SHAPES[product.category]}
    </g>
  </svg>
)

export default ProductArt
