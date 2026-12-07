import React, { useState } from 'react'
import { ArrowUpRight, BookOpen, Check, Copy, Film, FlaskConical, GitBranch, Info, SlidersHorizontal } from 'lucide-react'

const assetBase = `${import.meta.env.BASE_URL}assets/`

export default function AeEffectDetails({ entry, onImageOpen, onRelated }) {
  const [copyStatus, setCopyStatus] = useState('')
  const caseImage = entry.images[0]
  const copyName = async () => {
    try {
      await navigator.clipboard.writeText(entry.title)
      setCopyStatus('已复制英文名')
    } catch {
      setCopyStatus('可选中标题复制英文名')
    }
  }

  return <>
    <div className="ae-effect-menu"><BookOpen size={16} aria-hidden="true" /><span>效果 → {entry.effectGroupLabel} → {entry.subtitle || entry.title}</span></div>
    <div className="material-actions">
      <button type="button" onClick={copyName}>{copyStatus === '已复制英文名' ? <Check size={16} /> : <Copy size={16} />}<span>{copyStatus === '已复制英文名' ? '已复制' : '复制英文名'}</span></button>
    </div>
    {copyStatus && <span role="status" className="material-copy-status">{copyStatus}</span>}

    {caseImage && <section className="material-detail-section ae-effect-case">
      <h3><Film size={17} />案例预览</h3>
      {entry.caseNote && <p>{entry.caseNote}</p>}
      <button className="detail-media-trigger" type="button" onClick={() => onImageOpen(`${assetBase}${caseImage}`, `${entry.title} 案例图 1`)} aria-label={entry.casePoster ? '播放案例动图' : '放大案例图 1'}>
        <figure className="detail-media">
          <img src={`${assetBase}${entry.casePoster || caseImage}`} alt={`${entry.title} 原有制作案例`} loading="lazy" decoding="async" />
          <span className="detail-media-hint">{entry.casePoster ? '点击播放动图' : '点击查看大图'}</span>
        </figure>
      </button>
    </section>}

    {entry.details?.length > 0 && <section className="material-detail-section">
      <h3><SlidersHorizontal size={17} />关键参数</h3>
      <dl className="material-pin-list">{entry.details.map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}</dl>
    </section>}
    {entry.example && <section className="material-detail-section"><h3><FlaskConical size={17} />实战案例</h3><p>{entry.example}</p></section>}
    {(entry.caution || entry.legacy) && <section className="material-detail-section material-caution">
      <h3><Info size={17} />注意事项</h3>
      <p>{entry.caution || '此效果列在 Adobe 的「过时」分类中，可用于保持旧项目原有的效果参数和渲染。'}</p>
    </section>}
    {entry.related.length > 0 && <section className="material-detail-section">
      <h3><GitBranch size={17} />相关效果</h3>
      <div className="material-related">{entry.related.map((name) => <button type="button" key={name} onClick={() => onRelated(name)}>{name}<ArrowUpRight size={14} /></button>)}</div>
    </section>}
  </>
}
