import { useEffect, useState } from 'react'

// Plays the shots one after another, like a tiny film.
const Flipbook = ({ urls }) => {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % urls.length), 450)
    return () => clearInterval(id)
  }, [urls.length])

  return <img className="booth__flip" src={urls[index]} alt="" />
}

export default Flipbook
