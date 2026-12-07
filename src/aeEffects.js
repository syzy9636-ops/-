import index from '../AE2024-Official-Effects-Index.json' with { type: 'json' }
import { aeEffectBasics } from './aeEffectBasics.js'
import { aeEffectNotes } from './aeEffectNotes.js'

export const aeNativeCategoryId = 'builtin'
export const aeEffectsHome = index.sources.adobeArchivedChinese.url
export const aeCaseNotesSource = 'https://app.notion.com/p/AE-3d3b7a683ee78095aa65d139c9b8ff17?pvs=25'

// Original case filenames and existing record IDs are independent of catalogue sorting.
const existingCases = {
  'CC Particle World': ['01', 'webp', '制作粒子发射或激光炮，并能与三维摄像机交互。', '粒子 三维 发射 激光'],
  'CC Page Turn': ['02', 'webp', '快速生成纸张翻页效果。', '转场 纸张 翻页'],
  Colorama: ['03', 'webp', '常与色阶、线性颜色键组合，用画面颜色提取蒙版。', '颜色 遮罩'],
  'CC Block Load': ['04', 'gif', '生成像素块加载动画。', '像素 动画 故障'],
  'CC Flo Motion': ['05', 'webp', '创建双控制点的吸引、喷出和流动扭曲。', '扭曲 流动 融化'],
  'CC Mr. Mercury': ['06', 'gif', '把图层转化为水、火焰或粘稠液体喷出效果。', '液体 粒子 水银'],
  'CC Mr. Smoothie': ['07', 'webp', '取两个颜色点，将图层颜色重新映射到取样色。', '颜色 映射 双色'],
  'CC Smear': ['08', 'webp', '用两个控制点完成扭曲、拉伸和膨胀，也可制作掀开效果。', '扭曲 表达式 拉伸'],
  'CC Slant': ['09', 'webp', '进行倾斜和斜切扭曲，也可制作二维素材的伪三维阴影。', '倾斜 阴影'],
}

export const aeEffectGroups = index.categories.map(({ id, english, chinese, count }) => ({ id, label: chinese, english, count }))

const effectNames = new Set(index.categories.flatMap((group) => group.effects.map((effect) => effect.english)))
const preferredEffects = ['Displacement Map', 'Fractal Noise', 'Glow', 'Echo', 'CC Particle World', 'Turbulent Displace', 'Colorama', 'Gradient Wipe']
const preferredOrder = new Map(preferredEffects.map((name, i) => [name, i]))

const entries = index.categories.flatMap((group) => group.effects.map((effect) => {
  const [assetNumber, extension, caseNote, caseAliases] = existingCases[effect.english] || []
  const basics = aeEffectBasics.get(effect.english)
  const note = aeEffectNotes[effect.english]
  const description = note?.note || basics?.note || caseNote || ''
  const guide = note?.guide || group.guide
  const legacy = group.id === 'obsolete'
  const hasCase = Boolean(assetNumber || note?.example)
  const assetPath = assetNumber ? `knowledge/builtin-${assetNumber}.${extension}` : null
  return {
    id: assetNumber ? `builtin-${Number(assetNumber)}` : `ae-effect-${effect.english.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '')}`,
    kind: 'ae-effect',
    title: effect.english,
    subtitle: effect.chinese === effect.english ? '' : effect.chinese,
    note: description,
    caseNote: caseNote && caseNote !== description ? caseNote : undefined,
    usage: note?.example ? undefined : basics?.usage,
    aliases: [group.chinese, group.english, effect.archivedEnglish, note?.aliases, caseAliases].filter(Boolean).join(' '),
    example: note?.example,
    caution: note?.caution,
    details: note?.details,
    related: (note?.related || []).filter((name) => effectNames.has(name)),
    effectGroup: group.id,
    effectGroupLabel: group.chinese,
    effectGroupGuide: guide,
    source: effect.reference || guide,
    caseSource: assetNumber ? aeCaseNotesSource : undefined,
    hasCase,
    legacy,
    tags: [...(hasCase ? ['案例'] : []), ...(legacy ? ['旧版兼容'] : [])],
    images: assetPath ? [assetPath] : [],
    casePoster: extension === 'gif' ? `knowledge/posters/builtin-${assetNumber}.jpg` : undefined,
  }
}))

const orderOf = (entry) => preferredOrder.get(entry.title) ?? (entry.hasCase ? preferredEffects.length : preferredEffects.length + 1)
entries.sort((a, b) => orderOf(a) - orderOf(b))

export const aeNativeCategory = {
  id: aeNativeCategoryId,
  platform: 'ae',
  label: 'AE 内置效果',
  english: 'NATIVE EFFECTS',
  short: 'AE',
  tone: 'violet',
  source: aeEffectsHome,
  entries,
}
