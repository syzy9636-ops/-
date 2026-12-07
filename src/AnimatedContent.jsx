import React, { Children, cloneElement, useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'

const bounded = (value, min, max) => Math.max(min, Math.min(max, Number(value) || 0))

// Observe each direct DOM child so later rows animate when reached, not with the first row.
export default function AnimatedContent({
  children, distance = 100, direction = 'vertical', duration = .8,
  ease = 'power3.out', blur = 0, stagger = .08, threshold = .1,
  asChild = false, enabled = true, className = '', ...rest
}) {
  const rootRef = useRef(null)
  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root || !enabled) return undefined
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const tracked = new Set(), seen = new WeakSet()
    const offset = bounded(distance, -500, 500)
    const axis = direction === 'horizontal' ? 'x' : 'y'
    const amount = bounded(blur, 0, 30)
    const context = gsap.context(() => {}, root)
    let observer
    context.add('prepare', (node) => {
      gsap.set(node, { transition: 'none', [axis]: offset, opacity: 0, ...(amount > 0 ? { filter: `blur(${amount}px)` } : {}) })
    })
    context.add('reveal', (nodes, immediate = false) => {
      const targets = nodes.filter(node => !seen.has(node) && node.isConnected)
      targets.forEach(node => { seen.add(node); observer?.unobserve(node) })
      if (!targets.length) return
      gsap.to(targets, {
        [axis]: 0, opacity: 1, ...(amount > 0 ? { filter: 'blur(0px)' } : {}),
        duration: immediate ? 0 : bounded(duration, 0, 10), ease,
        stagger: immediate ? 0 : bounded(stagger, 0, 2), overwrite: 'auto',
        clearProps: amount > 0 ? 'transform,opacity,filter,transition' : 'transform,opacity,transition',
      })
    })
    // Compensate for the entry offset when measuring the 10% visibility threshold.
    const margin = Math.abs(offset)
    observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting).map(entry => entry.target)
      const order = [...root.children]
      visible.sort((a, b) => order.indexOf(a) - order.indexOf(b))
      context.reveal(visible)
    }, {
      threshold: bounded(threshold, 0, 1),
      rootMargin: axis === 'y' ? `${offset < 0 ? margin : 0}px 0px ${offset >= 0 ? margin : 0}px 0px` : `0px ${offset >= 0 ? margin : 0}px 0px ${offset < 0 ? margin : 0}px`,
    })
    const syncChildren = () => {
      const children = new Set(root.children)
      for (const node of tracked) {
        if (children.has(node)) continue
        observer.unobserve(node)
        gsap.killTweensOf(node)
        tracked.delete(node)
      }
      for (const node of children) {
        if (tracked.has(node)) continue
        tracked.add(node)
        if (media.matches) { seen.add(node); continue }
        context.prepare(node)
        observer.observe(node)
      }
    }
    const showFocusedChild = (event) => {
      const node = [...root.children].find(child => child.contains(event.target))
      if (node) context.reveal([node], true)
    }
    const reduceMotion = () => {
      if (!media.matches) return
      observer.disconnect()
      context.revert()
      for (const node of root.children) seen.add(node)
    }
    syncChildren()
    const mutations = new MutationObserver(syncChildren)
    mutations.observe(root, { childList: true })
    root.addEventListener('focusin', showFocusedChild)
    media.addEventListener('change', reduceMotion)
    return () => {
      observer.disconnect()
      mutations.disconnect()
      root.removeEventListener('focusin', showFocusedChild)
      media.removeEventListener('change', reduceMotion)
      context.revert()
    }
  }, [distance, direction, duration, ease, blur, stagger, threshold, asChild, enabled])
  if (asChild) {
    const child = Children.only(children)
    return cloneElement(child, { ...rest, ref: rootRef, className: `${child.props.className || ''} animated-content ${className}`.trim() })
  }
  return <div {...rest} ref={rootRef} className={`animated-content ${className}`.trim()}>{children}</div>
}
