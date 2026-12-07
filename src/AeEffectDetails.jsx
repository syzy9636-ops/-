import React, { useState } from 'react'
import { ArrowUpRight, BookOpen, Check, Copy, Film, FlaskConical, GitBranch, Info, SlidersHorizontal } from 'lucide-react'

export default function AeEffectDetails({ entry, onRelated }) {
  const [copyStatus, setCopyStatus] = useState('')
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

    {entry.caseNote && <section className="material-detail-section">
      <h3><Film size={17} />案例笔记</h3>
      <p>{entry.caseNote}</p>
    </section>}

    {entry.details?.length > 0 && <section className="material-detail-section">
      <h3><SlidersHorizontal size={17} />关键参数</h3>
      <dl className="material-pin-list">{entry.details.map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}</dl>
    </section>}
    {entry.usage && <section className="material-detail-section"><h3><FlaskConical size={17} />使用要点</h3><p>{entry.usage}</p></section>}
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
