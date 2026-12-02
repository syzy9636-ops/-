import React, { Children, cloneElement, useEffect, useRef } from 'react'
import './border-glow.css'

const clamp = (value, min, max) => Math.min(max, Math.max(min, Number(value) || 0))
const defaultColors = ['#c084fc', '#f472b6', '#38bdf8']
const resolveGlowColor = (value) => {
  const parts = String(value).trim().split(/\s+/)
  return parts.length === 3 && parts.every((part) => Number.isFinite(Number(part.replace('%', ''))))
    ? `hsl(${Number(parts[0])} ${clamp(parts[1].replace('%', ''), 0, 100)}% ${clamp(parts[2].replace('%', ''), 0, 100)}%)`
    : value
}

// asChild decorates the existing element, preserving card grids, button semantics and layout.
export default function BorderGlow({
  children, asChild = false, edgeSensitivity = 30, glowColor = '40 80 80',
  backgroundColor = '#120F17', borderRadius = 28, glowRadius = 40,
  glowIntensity = 1, coneSpread = 25, animated = false,
  colors = defaultColors, className = '', style, ...rest
}) {
  const frame = useRef(0)
  const latest = useRef(null)
  useEffect(() => () => window.cancelAnimationFrame(frame.current), [])
  const enabled = (event) => event.pointerType !== 'touch'
    && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    && window.matchMedia('(hover: hover) and (pointer: fine)').matches
  const move = (event) => {
    if (!enabled(event)) return
    latest.current = { node: event.currentTarget, x: event.clientX, y: event.clientY }
    if (frame.current) return
    frame.current = window.requestAnimationFrame(() => {
      frame.current = 0
      const { node, x, y } = latest.current
      if (!node.isConnected) return
      const rect = node.getBoundingClientRect()
      const localX = x - rect.left, localY = y - rect.top
      const distance = Math.min(localX, localY, rect.width - localX, rect.height - localY)
      const strength = Math.max(0, 1 - Math.max(0, distance) / Math.max(1, edgeSensitivity))
      const angle = (Math.atan2(localY - rect.height / 2, localX - rect.width / 2) * 180 / Math.PI + 90 + 360) % 360
      node.style.setProperty('--border-glow-x', `${localX}px`)
      node.style.setProperty('--border-glow-y', `${localY}px`)
      node.style.setProperty('--border-glow-angle', `${angle}deg`)
      node.style.setProperty('--border-glow-opacity', String(Math.min(1, strength * clamp(glowIntensity, 0, 2))))
    })
  }
  const leave = (event) => {
    window.cancelAnimationFrame(frame.current)
    frame.current = 0
    latest.current = null
    event.currentTarget.style.setProperty('--border-glow-opacity', '0')
  }
  const palette = colors.length ? colors : defaultColors
  const variables = {
    '--border-glow-color': resolveGlowColor(glowColor),
    '--border-glow-radius': `${clamp(glowRadius, 0, 120)}px`,
    '--border-glow-spread': `${clamp(coneSpread, 1, 180)}deg`,
    '--border-glow-color-1': palette[0],
    '--border-glow-color-2': palette[1] || palette[0],
    '--border-glow-color-3': palette[2] || palette[0],
    borderRadius, ...style,
  }
  const classNames = `border-glow ${animated ? 'border-glow-animated' : ''} ${className}`.trim()
  if (asChild) {
    const child = Children.only(children)
    return cloneElement(child, {
      ...rest,
      className: `${child.props.className || ''} ${classNames}`.trim(),
      style: { ...child.props.style, ...variables },
      onPointerEnter: (event) => { child.props.onPointerEnter?.(event); move(event) },
      onPointerMove: (event) => { child.props.onPointerMove?.(event); move(event) },
      onPointerLeave: (event) => { child.props.onPointerLeave?.(event); leave(event) },
    })
  }
  return <div {...rest} className={classNames} style={{ backgroundColor, ...variables }} onPointerEnter={move} onPointerMove={move} onPointerLeave={leave}>{children}</div>
}
