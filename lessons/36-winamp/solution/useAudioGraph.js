import { useCallback, useEffect, useRef } from 'react'

// The Web Audio graph behind the <audio> element, for the visualizer:
//   <audio> → MediaElementSource → AnalyserNode → GainNode (volume) → speakers
// The analyser sits before the volume, so the bars do not shrink when you turn the sound down.
export const useAudioGraph = (audioRef, volume) => {
  const graphRef = useRef(null) // { ctx, analyser, gain } once connected
  const volumeRef = useRef(volume)

  // The volume goes through the gain node once the graph exists, otherwise through the element.
  useEffect(() => {
    volumeRef.current = volume
    const graph = graphRef.current
    if (graph) graph.gain.gain.setTargetAtTime(volume, graph.ctx.currentTime, 0.02) // a short glide, no click
    else if (audioRef.current) audioRef.current.volume = volume
  }, [audioRef, volume])

  // Close the AudioContext when the player leaves the page.
  useEffect(
    () => () => {
      graphRef.current?.ctx.close()
      graphRef.current = null
    },
    [],
  )

  // Call it from a click or key handler: browsers start audio only after the user did something.
  const connect = useCallback(() => {
    const graph = graphRef.current
    if (graph) {
      if (graph.ctx.state === 'suspended') graph.ctx.resume()
      return
    }
    try {
      const ctx = new AudioContext()
      const source = ctx.createMediaElementSource(audioRef.current) // possible only once per element
      const analyser = ctx.createAnalyser()
      analyser.fftSize = 1024 // 512 frequency bands
      analyser.smoothingTimeConstant = 0.72
      const gain = ctx.createGain()
      gain.gain.value = volumeRef.current
      source.connect(analyser).connect(gain).connect(ctx.destination)
      audioRef.current.volume = 1 // from now on the gain node sets the volume
      if (ctx.state === 'suspended') ctx.resume()
      graphRef.current = { ctx, analyser, gain }
    } catch {
      graphRef.current = null // no visualizer, but the music still plays
    }
  }, [audioRef])

  // A stable function (same identity every render), so the visualizer's effect does not restart.
  const getAnalyser = useCallback(() => graphRef.current?.analyser ?? null, [])

  return { connect, getAnalyser }
}
