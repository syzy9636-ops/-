import React, { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Pause, Play } from 'lucide-react'
import { drawMaterialDiagram, diagramNames } from './materialDiagram.js'

// Only GIF files verified in the existing knowledge assets are listed here.
const gifNumbers = {
  bcc: [3, 4, 5, 6, 7, 8, 10, 11, 12, 14, 17],
  psoft: [3, 8, 9, 11, 13, 14, 18, 19],
  visual: [5, 6, 8, 11, 15, 16, 18, 20, 23],
  builtin: [4, 6],
}
const assetBase = import.meta.env.BASE_URL
const isGif = (path) => /\.gif(?:[?#]|$)/i.test(path || '')
const assetUrl = (path) => /^(?:https?:|data:|blob:|\/)/i.test(path)
  ? path
  : `${assetBase}assets/${path}`

function gifForEntry(entry) {
  const image = entry.images?.find(isGif)
  if (image) return assetUrl(image)
  const number = Number(entry.number)
  if (entry.platform !== 'ae' || !gifNumbers[entry.categoryId]?.includes(number)) return null
  return `${assetBase}assets/knowledge/${entry.categoryId}-${String(number).padStart(2, '0')}.gif`
}

function InspectorContent({ entry, previewForEntry, motionEnabled, onOpen, onRelated }) {
  const mediaRef = useRef(null)
  const canvasRef = useRef(null)
  const [playing, setPlaying] = useState(true)
  const [inView, setInView] = useState(() => typeof IntersectionObserver === 'undefined')
  const [pageVisible, setPageVisible] = useState(() => typeof document === 'undefined' || !document.hidden)
  const [mediaFailed, setMediaFailed] = useState(false)
  const [posterFailed, setPosterFailed] = useState(false)
  const [caption, setCaption] = useState('')
  const suppliedPoster = previewForEntry?.(entry)
  // A GIF cannot be a still poster: prefer an existing static image if available.
  const stillImage = entry.images?.find((image) => !isGif(image))
  const poster = suppliedPoster && !isGif(suppliedPoster)
    ? suppliedPoster
    : stillImage ? assetUrl(stillImage) : null
  const gif = gifForEntry(entry)
  const hasDiagram = entry.kind === 'material-node' && diagramNames.has(entry.title)
  const hasMedia = Boolean(poster || gif)
  const activeGif = Boolean(gif && playing && motionEnabled && inView && pageVisible && !mediaFailed)
  const imageSrc = activeGif ? gif : poster
  const example = entry.connection || entry.example
  const details = Array.isArray(entry.details) ? entry.details.slice(0, 2) : []
  const related = Array.isArray(entry.related) ? entry.related.slice(0, 4) : []

  useEffect(() => {
    const update = () => setPageVisible(!document.hidden)
    document.addEventListener('visibilitychange', update)
    return () => document.removeEventListener('visibilitychange', update)
  }, [])

  useEffect(() => {
    if (!mediaRef.current || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(([item]) => setInView(item.isIntersecting))
    observer.observe(mediaRef.current)
    return () => observer.disconnect()
  }, [hasMedia])

  useEffect(() => {
    if (hasDiagram && canvasRef.current) {
      setCaption(drawMaterialDiagram(canvasRef.current, entry.title))
    }
  }, [entry.title, hasDiagram])

  function handleImageError() {
    setMediaFailed(true)
    if (imageSrc === poster || !poster) setPosterFailed(true)
  }

  return <>
    <header className="kb-inspector-head">
      <span>当前检视</span>
      <b>{entry.category || entry.platform}</b>
    </header>

    {hasMedia && <div className="kb-inspector-media" ref={mediaRef}>
      {imageSrc && !posterFailed && <img
        key={imageSrc}
        width="960"
        height="600"
        src={imageSrc}
        alt={entry.title}
        decoding="async"
        onError={handleImageError}
      />}
      {gif && <button
        type="button"
        className="kb-preview-play"
        disabled={!motionEnabled || mediaFailed}
        aria-label={playing && motionEnabled ? '暂停案例演示' : '播放案例演示'}
        aria-pressed={Boolean(playing && motionEnabled)}
        onClick={() => setPlaying((value) => !value)}
      >
        {playing && motionEnabled ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
        <span>{playing && motionEnabled ? '暂停案例演示' : '播放案例演示'}</span>
      </button>}
      {mediaFailed && <small className="kb-inspector-media-error" role="status">示例暂不可用</small>}
    </div>}

    {hasDiagram && <figure className="kb-inspector-figure">
      <canvas ref={canvasRef} width="600" height="250" role="img" aria-label={`${entry.title} 原理示意`} />
      <figcaption className="kb-inspector-figure-caption">
        原理示意，非引擎实时渲染{caption ? ` · ${caption}` : ''}
      </figcaption>
    </figure>}

    <div className="kb-inspector-copy">
      {entry.category && <span className="kb-inspector-category">{entry.category}</span>}
      <h2>{entry.title}</h2>
      {entry.subtitle && <p className="kb-inspector-subtitle">{entry.subtitle}</p>}
      {entry.note && <p className="kb-inspector-note">{entry.note}</p>}
      {entry.tags?.length > 0 && <div className="kb-inspector-tags">
        {entry.tags.slice(0, 3).map((tag, index) => <span key={`${tag}-${index}`}>{tag}</span>)}
      </div>}

      {example && <section className={`kb-inspector-section${!hasDiagram && (entry.kind === 'material-node' || entry.kind === 'shader-node') ? ' kb-node-spec' : ''}`}>
        <h3>{entry.connection ? '接线示例' : '使用例子'}</h3>
        <p>{example}</p>
      </section>}
      {entry.usage && <section className="kb-inspector-section">
        <h3>适用场景</h3>
        <p>{entry.usage}</p>
      </section>}
      {details.length > 0 && <dl className="kb-inspector-details">
        {details.map(([label, value], index) => <React.Fragment key={`${label}-${index}`}>
          <dt>{label}</dt><dd>{value}</dd>
        </React.Fragment>)}
      </dl>}
      {entry.caution && <details className="kb-inspector-caution">
        <summary>使用前注意</summary>
        <p>{entry.caution}</p>
      </details>}
      {related.length > 0 && <section className="kb-inspector-section kb-inspector-related">
        <h3>相关节点</h3>
        <div className="kb-inspector-related-list">
          {related.map((item) => {
            const name = typeof item === 'string' ? item : item.name
            return <button type="button" className="kb-related-chip" key={name} onClick={() => onRelated?.(name)}>
              {name}{item.chinese ? ` · ${item.chinese}` : ''}
            </button>
          })}
        </div>
      </section>}

      <div className="kb-inspector-actions">
        <button type="button" className="kb-inspector-open" onClick={() => onOpen?.(entry)}>
          <span>打开完整笔记</span><ArrowUpRight size={20} aria-hidden="true" />
        </button>
        {entry.source && <a className="kb-inspector-source" href={entry.source} target="_blank" rel="noopener noreferrer">原始来源</a>}
      </div>
    </div>
  </>
}

export default function KnowledgeInspector({ entry, previewForEntry, motionEnabled = true, onOpen, onRelated, inline = false }) {
  return <div
    className={`kb-inspector${inline ? ' kb-inspector-inline' : ''}`}
    aria-label="当前笔记预览"
    role="region"
    data-entry={entry?.id}
  >
    {entry
      ? <InspectorContent key={entry.id} entry={entry} previewForEntry={previewForEntry} motionEnabled={motionEnabled} onOpen={onOpen} onRelated={onRelated} />
      : <div className="kb-inspector-empty">选择一条记录查看</div>}
  </div>
}
