import React, { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowDownRight, ArrowUpRight, Bookmark, ChevronDown, Grid2X2, Layers3, List, Pause, Play, Search, SlidersHorizontal, Wrench, X } from 'lucide-react'
import { allEntries, platforms } from './data.js'
import AnimatedContent from './AnimatedContent.jsx'
import BorderGlow from './BorderGlow.jsx'
import KnowledgeInspector from './KnowledgeInspector.jsx'
import { useMotionPreference, useWorkspaceMotion } from './useWorkspaceMotion.js'
import './vfx-fonts.css'
import './knowledge-workbench.css'

const names={all:'全部内容',ae:'After Effects','blender-geometry':'Blender 几何','blender-material':'Blender 材质',ue:'Unreal Engine'}
const descriptions={all:'制作知识索引',ae:'合成与画面效果','blender-geometry':'程序化构建','blender-material':'着色与纹理',ue:'实时材质表达式'}
const counts=Object.fromEntries(platforms.map(p=>[p.id,p.id==='all'?allEntries.length:allEntries.filter(e=>e.platform===p.id).length]))
const codes={all:'ALL',ae:'AE','blender-geometry':'GEO','blender-material':'SHD',ue:'UE'}

export default function ArchiveWorkspace({active,activePlatform,activeCategory,query,setQuery,nodeFilter,setNodeFilter,visibleCategories,filteredEntries,visibleCount,setVisibleCount,activeLabel,selectedId,savedNodes,saveNotice,onPlatformChange,onCategoryChange,onToolChange,onSelectEntry,previewForEntry,totalCategories,resultsRef,modalOpen=false,onHome}) {
  const rootRef=useRef(null),inputRef=useRef(null),platformRef=useRef(null),mobileCategoriesRef=useRef(null)
  const {motionEnabled,toggleMotion,reducedMotion}=useMotionPreference()
  const [view,setView]=useState(()=>{try{return localStorage.getItem('vfx-archive-display')==='list'?'list':'grid'}catch{return 'grid'}})
  const [previewId,setPreviewId]=useState(null),[relatedEntry,setRelatedEntry]=useState(null),[previewTouched,setPreviewTouched]=useState(false)
  const [mobile,setMobile]=useState(()=>matchMedia('(max-width: 1080px)').matches)
  const preview=relatedEntry||filteredEntries.find(entry=>entry.id===previewId)||filteredEntries[0]||null
  const categoryLabel=visibleCategories.find(c=>c.id===activeCategory)?.label||'全部分类'
  useWorkspaceMotion({rootRef,platformRef,active,motionEnabled,platform:activePlatform,scopeKey:`${activePlatform}:${activeCategory}:${nodeFilter}:${view}`})
  useEffect(()=>{try{localStorage.setItem('vfx-archive-display',view)}catch{}},[view])
  useEffect(()=>{const media=matchMedia('(max-width: 1080px)');const update=()=>setMobile(media.matches);media.addEventListener('change',update);return()=>media.removeEventListener('change',update)},[])
  useEffect(()=>{setRelatedEntry(null);setPreviewTouched(false)},[activePlatform,activeCategory,query,nodeFilter])
  useEffect(()=>{
    if(!active||modalOpen)return undefined
    const shortcut=event=>{if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k'){event.preventDefault();inputRef.current?.focus({preventScroll:true})}}
    document.addEventListener('keydown',shortcut);return()=>document.removeEventListener('keydown',shortcut)
  },[active,modalOpen])
  const goToResults=()=>requestAnimationFrame(()=>{
    if(!resultsRef.current)return
    const inset=(rootRef.current?.querySelector('.aw-header')?.offsetHeight||76)+(rootRef.current?.querySelector('.vfx-platform-bar')?.offsetHeight||76)+18
    const top=scrollY+resultsRef.current.getBoundingClientRect().top-inset
    if(top>1)window.scrollTo({top,behavior:'instant'})
  })
  const choosePlatform=id=>{onPlatformChange(id);setRelatedEntry(null);setPreviewId(null);setPreviewTouched(false);goToResults()}
  const chooseCategory=id=>{
    onCategoryChange(id);setRelatedEntry(null);setPreviewId(null);setPreviewTouched(false)
    if(mobileCategoriesRef.current?.open){mobileCategoriesRef.current.open=false;mobileCategoriesRef.current.querySelector('summary')?.focus({preventScroll:true})}
    goToResults()
  }
  const home=()=>{setPreviewId(null);setRelatedEntry(null);setPreviewTouched(false);if(onHome)onHome();else{setQuery('');onPlatformChange('all');onCategoryChange('all');setNodeFilter('all')}}
  const selectPreview=entry=>{setRelatedEntry(null);setPreviewId(entry.id);setPreviewTouched(true)}
  const related=name=>{const entry=allEntries.find(e=>e.platform==='ue'&&e.title===name);if(entry){setRelatedEntry(entry);setPreviewTouched(true)}}
  const keyboardPick=(event,index)=>{
    if(!['ArrowDown','ArrowUp'].includes(event.key))return
    event.preventDefault();const next=Math.max(0,Math.min(Math.min(visibleCount,filteredEntries.length)-1,index+(event.key==='ArrowDown'?1:-1)))
    const entry=filteredEntries[next];if(entry){selectPreview(entry);const control=rootRef.current?.querySelectorAll('.aw-record')[next];control?.focus({preventScroll:true});control?.scrollIntoView({block:'nearest',behavior:'instant'})}
  }
  const intents=useMemo(()=>{
    const scoped=activePlatform==='all'?allEntries:allEntries.filter(e=>e.platform===activePlatform)
    const chosen=activePlatform==='ue'?['UV','法线','遮罩','颜色','粒子','纹理']:activePlatform==='blender-material'?['纹理','颜色','法线','数学','混合','体积']:['描边','光线','粒子','色差','噪波','扭曲']
    return chosen.filter(word=>scoped.some(e=>`${e.title} ${e.note} ${e.tags.join(' ')}`.includes(word))).slice(0,6)
  },[activePlatform])
  const filters=activePlatform==='ue'?[['all','全部节点'],['common','常用节点'],['saved','已收藏']]:activePlatform==='blender-material'?[['all','全部节点'],['common','常用节点'],['cycles','Cycles'],['eevee','Eevee']]:[]
  const renderCategories=()=> <>
    <button type="button" className="aw-category kb-category" aria-pressed={activeCategory==='all'} onClick={()=>chooseCategory('all')}><span>全部分类</span><b>{counts[activePlatform]}</b></button>
    {visibleCategories.map(c=><button type="button" key={c.id} className="aw-category kb-category" aria-pressed={activeCategory===c.id} onClick={()=>chooseCategory(c.id)}><span>{activePlatform==='all'?`${codes[c.platform]} / ${c.label}`:c.label}</span><b>{c.entries.length}</b></button>)}
  </>
  const inspector=(inline=false)=><KnowledgeInspector entry={preview} previewForEntry={previewForEntry} motionEnabled={active&&motionEnabled&&!modalOpen} onOpen={onSelectEntry} onRelated={related} inline={inline}/>
  return <section ref={rootRef} className="aw-workspace kb-workspace vfx-composition" hidden={!active} data-motion={motionEnabled?'full':'paused'} data-mode="workbench" inert={modalOpen} aria-label="视效知识档案">
    <div className="kb-background" aria-hidden="true"/><div className="aw-scroll-track kb-scroll-track" aria-hidden="true"><span/></div>
    <header className="aw-header kb-header">
      <button type="button" className="aw-brand kb-brand" aria-label="知识库首页" onClick={home}><span className="kb-monogram" aria-hidden="true">W<span>/</span></span><span><strong>王恩涛</strong><small>视觉制作档案</small></span></button>
      <div className="aw-command kb-search-wrap"><label className="aw-search kb-search"><Search size={20}/><input ref={inputRef} type="text" value={query} aria-label="搜索知识库" placeholder="查找节点、效果或制作方法" onChange={event=>{setQuery(event.target.value);if(scrollY>300)goToResults()}} onKeyDown={event=>{if(event.key==='Escape')setQuery('')}}/>{query?<button type="button" aria-label="清除搜索" onClick={()=>{setQuery('');inputRef.current?.focus({preventScroll:true})}}><X size={19}/></button>:<kbd>Ctrl K</kbd>}</label></div>
      <nav className="aw-header-nav kb-header-nav" aria-label="工作区导航"><button type="button" aria-label="RGBA 通道工具" onClick={()=>onToolChange('rgba')}><Layers3 size={19}/><span>通道工具</span></button><button type="button" aria-label="四方连续贴图" onClick={()=>onToolChange('seamless')}><Wrench size={19}/><span>连续贴图</span></button><button type="button" className="aw-motion-toggle kb-motion-toggle" onClick={toggleMotion} aria-label={reducedMotion?'系统已减少动态效果':motionEnabled?'暂停页面动效':'开启页面动效'} aria-pressed={motionEnabled} disabled={reducedMotion}>{motionEnabled?<Pause size={17}/>:<Play size={17}/>}</button></nav>
    </header>
    <div className="vfx-platform-bar kb-titlebar"><div className="kb-titlebar-inner"><div><span className="kb-title-label">VFX FIELD NOTES</span><h1>视效制作知识库</h1></div><div className="kb-archive-facts"><span><strong>{allEntries.length}</strong> 条笔记</span><i/><span><strong>{totalCategories}</strong> 个分类</span><p>效果、节点与制作经验，放在一起查阅。</p></div></div></div>
    <div className="kb-layout">
      <aside className="aw-navigation kb-sidebar" aria-label="知识导航"><div className="kb-sidebar-title"><span>制作平台</span><span>范围 / 数量</span></div><nav ref={platformRef} className="aw-platforms kb-platforms" aria-label="切换制作平台"><span className="aw-platform-indicator kb-platform-indicator" aria-hidden="true"/>{platforms.map(p=><button key={p.id} type="button" className="aw-platform kb-platform" aria-pressed={activePlatform===p.id} onClick={()=>choosePlatform(p.id)}><span className="kb-platform-abbr">{codes[p.id]}</span><strong>{names[p.id]}</strong><b>{counts[p.id]}</b></button>)}</nav><div className="kb-category-title"><h2>分类索引</h2><b>{visibleCategories.length}</b></div><nav className="aw-category-list kb-category-list" aria-label="知识分类">{renderCategories()}</nav><div className="kb-sidebar-foot">分类数字为总量，<br/>检索命中数显示在结果区。</div></aside>
      <main className="kb-main aw-main">
        <div className="kb-mobile-controls"><label htmlFor="aw-mobile-platform-select"><span>制作平台</span><select id="aw-mobile-platform-select" aria-label="制作平台" value={activePlatform} onChange={e=>choosePlatform(e.target.value)}>{platforms.map(p=><option key={p.id} value={p.id}>{names[p.id]}（{counts[p.id]}）</option>)}</select></label><details ref={mobileCategoriesRef} className="aw-mobile-categories kb-mobile-categories"><summary><SlidersHorizontal size={18}/><span>分类筛选</span><strong>{categoryLabel}</strong><ChevronDown size={17}/></summary><nav aria-label="手机知识分类">{renderCategories()}</nav></details></div>
        <div className="kb-work-area"><section ref={resultsRef} id="aw-results" className="aw-results kb-results" aria-label="知识检索结果">
          <header className="aw-result-heading kb-result-heading"><div><span className="kb-current-path">{names[activePlatform]} / {categoryLabel}</span><h2>{query?`“${query}”`:activeLabel}</h2></div><div className="kb-result-options"><span className="aw-result-count" aria-live="polite"><strong>{filteredEntries.length}</strong> 条记录</span><div className="aw-view-toggle kb-view-toggle" role="group" aria-label="内容排列"><button type="button" aria-label="卡片视图" aria-pressed={view==='grid'} onClick={()=>setView('grid')}><Grid2X2 size={18}/></button><button type="button" aria-label="列表视图" aria-pressed={view==='list'} onClick={()=>setView('list')}><List size={19}/></button></div></div></header>
          {intents.length>0&&<div className="kb-intents" role="group" aria-label="制作意图"><span>按用途</span>{intents.map(word=><button key={word} type="button" aria-pressed={query===word} onClick={()=>{setQuery(query===word?'':word);goToResults()}}>{word}</button>)}</div>}
          {filters.length>0&&<div className="aw-quick-filters kb-quick-filters" role="group" aria-label="节点筛选">{filters.map(([id,text])=><button key={id} type="button" aria-pressed={nodeFilter===id} onClick={()=>setNodeFilter(id)}>{id==='saved'&&<Bookmark size={14}/>} {text}</button>)}</div>}
          {saveNotice&&<p role="status" className="kb-notice">{saveNotice}</p>}
          {filteredEntries.length>0?<AnimatedContent asChild enabled={active&&motionEnabled} distance={100} direction="vertical" duration={.8} ease="power3.out" blur={0} stagger={.08} threshold={.1}><div className={`aw-records kb-records is-${view}`}>
            {filteredEntries.slice(0,visibleCount).map((entry,index)=>{
              const image=previewForEntry(entry),node=entry.kind==='material-node'||entry.kind==='shader-node',chosen=preview?.id===entry.id&&(!mobile||previewTouched)
              return <div key={entry.id} className={`kb-result-item ${chosen?'is-selected':''}`}><BorderGlow asChild enabled={motionEnabled} edgeSensitivity={30} glowColor="40 80 80" borderRadius={2} glowRadius={40} glowIntensity={1} coneSpread={25} animated={false} colors={['#c084fc','#f472b6','#38bdf8']}><button type="button" className={`aw-record kb-record ${image?'has-image':''} ${node?'is-node':''}`} aria-label={`${entry.title}${entry.subtitle?`，${entry.subtitle}`:''}，预览笔记`} aria-pressed={chosen} data-selected={chosen} onClick={()=>selectPreview(entry)} onKeyDown={e=>keyboardPick(e,index)}><span className="kb-record-index">{String(index+1).padStart(2,'0')}</span>{image?<span className="aw-record-image kb-record-image"><img src={image} width="960" height="600" alt="" loading="lazy" decoding="async"/></span>:<span className="kb-node-symbol" aria-hidden="true">{codes[entry.platform]}<i/></span>}<span className="kb-record-content"><span className="kb-record-context">{names[entry.platform]} <i/> {entry.category}</span><h3>{entry.title}</h3>{entry.subtitle&&<span className="aw-record-subtitle kb-record-subtitle">{entry.subtitle}</span>}<p>{entry.note}</p>{node&&(entry.connection||entry.example)&&<span className="kb-record-example"><b>{entry.connection?'接线':'例子'}</b>{entry.connection||entry.example}</span>}<span className="kb-record-tags">{entry.tags.slice(0,3).map(tag=><small key={tag}>{tag}</small>)}{savedNodes.includes(entry.title)&&entry.platform==='ue'&&<Bookmark size={13} aria-label="已收藏" fill="currentColor"/>}</span></span><ArrowUpRight className="kb-record-arrow" size={19}/></button></BorderGlow>{mobile&&previewTouched&&chosen&&<div className="kb-inline-inspection">{inspector(true)}</div>}</div>
            })}
          </div></AnimatedContent>:<div className="aw-empty kb-empty"><Search size={28}/><h3>{nodeFilter==='saved'?'当前范围没有收藏':'没有找到相关笔记'}</h3><p>可以保留关键词切换平台，或清除筛选重新查找。</p><button type="button" onClick={()=>{setQuery('');onCategoryChange('all');setNodeFilter('all')}}>清除筛选</button></div>}
          <footer className="aw-results-footer kb-results-footer"><span>已显示 {Math.min(visibleCount,filteredEntries.length)} / {filteredEntries.length} 条</span>{filteredEntries.length>visibleCount&&<button type="button" onClick={()=>setVisibleCount(n=>n+24)}>加载更多记录 <ArrowDownRight size={18}/></button>}</footer>
          {activePlatform==='blender-material'&&<p className="kb-source-note">Blender 5.1 官方手册整理，改写内容遵循 CC BY-SA 4.0。</p>}{activePlatform==='ue'&&<p className="kb-source-note">UE 5.6 材质表达式与常用函数，各条目附官方文档来源。</p>}
        </section>
        {!mobile&&<aside className="kb-inspector-column" aria-label="当前笔记检视面板" tabIndex={0}>{inspector(false)}<p className="kb-inspection-hint">点选左侧记录，联动检视内容。<br/>使用 ↑ ↓ 切换记录，完整内容可在笔记中查阅。</p></aside>}
        </div><footer className="kb-footer"><span>王恩涛 / 视觉制作档案</span><span>本地整理，持续查阅。</span><button type="button" onClick={home}>返回全部内容</button></footer>
      </main>
    </div>
  </section>
}
