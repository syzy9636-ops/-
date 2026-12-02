import { useEffect, useLayoutEffect, useRef, useState } from 'react'

export function useMotionPreference() {
  const [requested, setRequested] = useState(() => {
    try { return localStorage.getItem('vfx-motion') !== 'paused' } catch { return true }
  })
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  const toggle = () => setRequested(current => {
    const next = !current
    try { localStorage.setItem('vfx-motion', next ? 'full' : 'paused') } catch {}
    return next
  })
  return { motionEnabled: requested && !reduced, toggleMotion: toggle, reducedMotion: reduced }
}

export function useWorkspaceMotion({ rootRef, platformRef, active, motionEnabled, platform, scopeKey }) {
  const firstEntry = useRef(false)
  const pendingAnimations = useRef([])
  useLayoutEffect(() => {
    if (!active) return undefined
    const root = rootRef.current
    const nav = platformRef.current
    if (!root || !nav) return undefined
    const placeIndicator = () => {
      const selected = nav.querySelector('button[aria-pressed="true"]')
      if (!selected) return
      nav.style.setProperty('--aw-active-top', `${selected.offsetTop}px`)
      nav.style.setProperty('--aw-active-height', `${selected.offsetHeight}px`)
      nav.style.setProperty('--aw-active-left', `${selected.offsetLeft}px`)
      nav.style.setProperty('--aw-active-width', `${selected.offsetWidth}px`)
    }
    placeIndicator()
    const resize = new ResizeObserver(placeIndicator)
    resize.observe(nav)
    return () => resize.disconnect()
  }, [active, platform, platformRef, rootRef])

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!active || !root || !motionEnabled) return undefined
    const targets = firstEntry.current
      ? [root.querySelector('.aw-result-heading')]
      : [root.querySelector('.aw-header'), root.querySelector('.aw-navigation'), root.querySelector('.aw-reader-panel'), root.querySelector('.aw-command')]
    firstEntry.current = true
    const animations = targets.filter(Boolean).map((element, index) => element.animate([
      { opacity: .35, transform: `translateY(${index === 1 ? 12 : 20}px)` },
      { opacity: 1, transform: 'translateY(0)' },
    ], { duration: 620, delay: index * 70, easing: 'cubic-bezier(.16,1,.3,1)' }))
    pendingAnimations.current = animations
    return () => animations.forEach(animation => animation.cancel())
  }, [active, motionEnabled, scopeKey, rootRef])

  useEffect(() => {
    const root = rootRef.current
    const theme = root?.closest('.archive-theme')
    if (theme) theme.dataset.motion = motionEnabled ? 'full' : 'paused'
  }, [active, motionEnabled, rootRef])
  useEffect(() => {
    const root = rootRef.current
    if (!root || !active) return undefined
    let frame = 0
    let pointer = null
    const update = () => {
      frame = 0
      const range = Math.max(1, document.documentElement.scrollHeight - innerHeight)
      root.style.setProperty('--aw-scroll-progress', `${Math.max(0, Math.min(1, scrollY / range))}`)
      root.dataset.scrolled = scrollY > 30 ? 'true' : 'false'
      if (motionEnabled && pointer) {
        root.style.setProperty('--aw-pointer-x', `${(pointer.x / innerWidth - .5) * 42}px`)
        root.style.setProperty('--aw-pointer-y', `${(pointer.y / innerHeight - .5) * 30}px`)
        const title = root.querySelector('.aw-kinetic-title')
        if (title) {
          const box = title.getBoundingClientRect()
          const x = Math.max(-1, Math.min(1, (pointer.x - box.left) / Math.max(1, box.width) * 2 - 1))
          const y = Math.max(-1, Math.min(1, (pointer.y - box.top) / Math.max(1, box.height) * 2 - 1))
          const inside = pointer.x >= box.left - 80 && pointer.x <= box.right + 80 && pointer.y >= box.top - 80 && pointer.y <= box.bottom + 80
          root.style.setProperty('--aw-title-rx', `${inside ? y * -5 : 0}deg`)
          root.style.setProperty('--aw-title-ry', `${inside ? x * 7 : 0}deg`)
        }
      }
    }
    const schedule = () => { if (!frame && !document.hidden) frame = requestAnimationFrame(update) }
    const move = event => { if (event.pointerType !== 'touch') { pointer = { x: event.clientX, y: event.clientY }; schedule() } }
    const reset = () => {
      pointer = null
      root.style.setProperty('--aw-pointer-x', '0px')
      root.style.setProperty('--aw-pointer-y', '0px')
      root.style.setProperty('--aw-title-rx', '0deg')
      root.style.setProperty('--aw-title-ry', '0deg')
    }
    const visibility = () => {
      root.dataset.pageHidden = document.hidden ? 'true' : 'false'
      if (document.hidden) { cancelAnimationFrame(frame); frame = 0 }
      else schedule()
    }
    update()
    if (motionEnabled) root.addEventListener('pointermove', move, { passive: true })
    root.addEventListener('pointerleave', reset, { passive: true })
    window.addEventListener('scroll', schedule, { passive: true })
    document.addEventListener('visibilitychange', visibility)
    if (!motionEnabled) { reset(); pendingAnimations.current.forEach(animation => animation.cancel()) }
    return () => {
      cancelAnimationFrame(frame)
      root.removeEventListener('pointermove', move)
      root.removeEventListener('pointerleave', reset)
      window.removeEventListener('scroll', schedule)
      document.removeEventListener('visibilitychange', visibility)
      reset()
    }
  }, [active, motionEnabled, rootRef])
}
