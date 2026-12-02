import { useState } from 'react'
import { allEntries, categories } from './data.js'
import './vfx-showcase.css'

const SCENES = [
  { id: 'ae', title: 'After Effects', short: 'AE', sub: '合成与画面效果', image: 'assets/knowledge-cover.jpg', position: 'center 46%' },
  { id: 'blender-geometry', title: 'Blender · Geometry', short: '几何', sub: '几何节点与程序化构建', image: 'assets/platforms/blender.webp', position: 'center' },
  { id: 'blender-material', title: 'Blender · Shading', short: '着色', sub: '材质节点与表面表达', image: 'assets/platforms/blender-material.webp', position: 'center' },
  { id: 'ue', title: 'Unreal Engine', short: 'UE', sub: '实时材质与渲染', image: 'assets/platforms/ue.webp', position: 'center' },
]

const asset = (path) => `${import.meta.env.BASE_URL || '/'}${path}`

function ArrowIcon({ direction = 'right', diagonal = false }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      {diagonal ? <path d="M6 18 18 6M6 6h12v12" /> : direction === 'left' ? <path d="M19 12H5m6-6-6 6 6 6" /> : <path d="M5 12h14m-6-6 6 6-6 6" />}
    </svg>
  )
}

export default function VfxShowcase({ active = true, motionEnabled = true, onExplore, onToolChange: _onToolChange }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [previousIndex, setPreviousIndex] = useState(null)
  const scene = SCENES[activeIndex]
  const animate = active && motionEnabled

  function selectScene(index) {
    if (!active) return
    const next = (index + SCENES.length) % SCENES.length
    if (next === activeIndex) return
    setPreviousIndex(activeIndex)
    setActiveIndex(next)
  }

  function handleKeyDown(event) {
    if (!active || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return
    event.preventDefault()
    selectScene(activeIndex + (event.key === 'ArrowRight' ? 1 : -1))
  }

  return (
    <section
      className="vfx-showcase"
      aria-label="视效知识库主视觉"
      data-motion={animate ? 'on' : 'off'}
      data-active={active ? 'true' : 'false'}
      onKeyDown={handleKeyDown}
    >
      <div className="vfx-showcase__stage" tabIndex={active ? 0 : -1} aria-label="平台作品展示，可使用左右方向键切换">
        <div className="vfx-showcase__art" aria-hidden="true">
          {previousIndex !== null && (
            <img className="vfx-showcase__image vfx-showcase__image--previous" src={asset(SCENES[previousIndex].image)} alt="" style={{ objectPosition: SCENES[previousIndex].position }} />
          )}
          <div key={scene.id} className="vfx-showcase__fade-art">
            <img className="vfx-showcase__image vfx-showcase__image--current" src={asset(scene.image)} alt="" fetchPriority={activeIndex === 0 ? 'high' : 'auto'} decoding="async" style={{ objectPosition: scene.position }} />
          </div>
        </div>
        <div className="vfx-showcase__shade" aria-hidden="true" />
        <span className="vfx-showcase__ghost" aria-hidden="true">VFX</span>
        <div className="vfx-showcase__eyebrow"><i aria-hidden="true" /><span>VISUAL EFFECTS ARCHIVE</span></div>
        <span className="vfx-showcase__corner vfx-showcase__corner--top" aria-hidden="true" />
        <span className="vfx-showcase__corner vfx-showcase__corner--bottom" aria-hidden="true" />

        <div className="vfx-showcase__copy">
          <h1 className="vfx-showcase__title aw-kinetic-title" aria-label="视效知识库">
            <span className="vfx-showcase__title-line" aria-hidden="true"><span>视</span><span>效</span><small> /</small></span>
            <span className="vfx-showcase__title-line" aria-hidden="true"><span>知</span><span>识</span><span>库</span><i /></span>
          </h1>
          <p className="vfx-showcase__description">把制作中遇到的节点、效果和方法，留在这里。</p>
          <div className="vfx-showcase__actions">
            <button type="button" className="vfx-showcase__primary" onClick={() => onExplore?.('all')} disabled={!active}>
              <span>进入知识索引</span><ArrowIcon diagonal />
            </button>
            <button type="button" className="vfx-showcase__secondary" onClick={() => onExplore?.(scene.id)} disabled={!active}>
              <span>查阅当前平台</span><ArrowIcon />
            </button>
          </div>
        </div>

        <div className="vfx-showcase__scene-controls" aria-label="切换展示场景">
          <span className="vfx-showcase__scene-number" aria-hidden="true">{String(activeIndex + 1).padStart(2, '0')}<i />{String(SCENES.length).padStart(2, '0')}</span>
          <button type="button" onClick={() => selectScene(activeIndex - 1)} aria-label="上一个场景" disabled={!active}><ArrowIcon direction="left" /></button>
          <button type="button" onClick={() => selectScene(activeIndex + 1)} aria-label="下一个场景" disabled={!active}><ArrowIcon /></button>
        </div>
      </div>

      <div className="vfx-showcase__foot">
        <div className="vfx-showcase__counts" aria-label={`${allEntries.length} 条知识，${categories.length} 个分类`}>
          <span><strong>{allEntries.length}</strong><small>条知识</small></span>
          <span><strong>{categories.length}</strong><small>个分类</small></span>
        </div>
        <div className="vfx-showcase__scene-info" aria-live="polite" aria-atomic="true">
          <strong>{scene.title}</strong><span>{scene.sub}</span>
        </div>
        <div className="vfx-showcase__scenes" aria-label="选择展示平台">
          {SCENES.map((item, index) => (
            <button type="button" key={item.id} className={`vfx-showcase__scene${index === activeIndex ? ' is-selected' : ''}`} aria-label={`展示 ${item.title}`} aria-pressed={index === activeIndex} onClick={() => selectScene(index)} disabled={!active}>
              <img src={asset(item.image)} alt="" loading="lazy" decoding="async" />
              <span>{item.short}</span>
              <i className="vfx-showcase__progress" aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
