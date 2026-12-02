export const ueFunctionsHome = 'https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-material-functions-reference?application_version=5.6'

const epicDocs = 'https://dev.epicgames.com/documentation'
const v56AlternateRoute = new Set(['opacity', 'reflections', 'shading'])

export function ueReferenceUrl(type, topic) {
  if (type === 'expression' && ['atmosphere', 'font'].includes(topic)) {
    return `${epicDocs}/zh-cn/unreal-engine/${topic}-material-expressions-in-unreal-engine`
  }
  const path = type === 'function'
    ? `${topic}-material-functions`
    : ['material-function', 'material-attributes', 'material-parameter'].includes(topic)
      ? `${topic}-expressions`
      : `${topic}-material-expressions`
  const useUnlocalizedRoute = type === 'function' ? v56AlternateRoute.has(topic) : topic !== 'color'
  const locale = useUnlocalizedRoute ? '' : '/en-us'
  return `${epicDocs}${locale}/unreal-engine/${path}-in-unreal-engine?application_version=5.6`
}

// [官方分类标识, 英文标题, 中文标题, 查阅重点, 上手练习, 站内节点]
const functionReferences = [
  ['gradient', 'Gradient Material Functions', '渐变材质函数', '对照圆形、菱形和线性渐变的坐标输入，再用曲线或阈值改变过渡。适合查程序化遮罩和软边。', '把 RadialGradientExponential 和 DiamondGradient 分别接到 Emissive，保持同一套 UV，对照等值线的形状。', ['RadialGradientExponential', 'DiamondGradient', 'LinearGradient', 'ValueStep']],
  ['blend', 'Blend Material Functions', '混合材质函数', '按混合运算选择叠加、滤色、柔光和差值等函数。先明确底图与混合图，再判断是提亮、压暗还是增强对比。', '用同一张灰阶纹理当 Blend，分别接 Blend_Screen 和 Blend_Overlay，检查中灰与暗部。', ['Blend_Overlay', 'Blend_Screen', 'Blend_SoftLight']],
  ['image-adjustment', 'Image Adjustment Material Functions', '图像调整材质函数', '包含三色混合、对比度、色阶、色相偏移和软阈值处理。可用来重映射噪波、灰阶遮罩和贴图颜色。', '将同一张灰阶斜坡送入 CheapContrast 和 SmoothThreshold，比较灰区压缩与阈值软边的差别。', ['CheapContrast', '3PointLevels', 'HueShift', 'SmoothThreshold']],
  ['math', 'Math Material Functions', '数学材质函数', '用现成函数处理分量求和、圆周率、周期波形以及二维方向和极坐标转换。', '把减去圆心的 UV 送入 VectorToRadialValue，用角度分量做环形扫描，用长度分量限定作用半径。', ['AddComponents', 'Pi', 'LinearSine', 'VectorToRadialValue']],
  ['misc', 'Misc Material Functions', '杂项材质函数', '查找时间变速、数值重映射、分量拆分和图集翻页等辅助功能。它们常用于打包重复的材质接线。', '用 TimeWithSpeedVariable 驱动 Flipbook 的播放进度，单独比较改变速度和改变图集列数的结果。', ['TimeWithSpeedVariable', 'OffsetAndScaleTo1', 'SplitComponents', 'Flipbook']],
  ['opacity', 'Opacity Material Functions', '不透明度材质函数', '本页以 SoftOpacity 为主，说明如何结合视角与深度软化透明表面。', '在透明片上对照原始 Alpha 和 SoftOpacity 输出，移动相机观察近处过渡。', ['SoftOpacity', 'DepthFade', 'Fresnel']],
  ['particles', 'Particles Material Functions', '粒子材质函数', '围绕 3dParticleOpacity 的相机衰减，说明可用于粒子透明度的距离与形状控制。', '给烟雾粒子接入该函数后前后移动相机，同时观察单个粒子和重叠区域。', ['3dParticleOpacity', 'ParticleColor', 'ParticlePositionWS', 'DepthFade']],
  ['procedurals', 'Procedurals Material Functions', '程序化材质函数', '包括根据 UV 直接生成条带，以及从高度图计算普通或流动法线的函数。', '用 GeneratedBand 做扫描条，再以 GeneratedOffsetBands 对照多条带的覆盖范围。', ['GeneratedBand', 'GeneratedOffsetBands', 'NormalFromHeightmap', 'NormalFromHeightmapChaos']],
  ['reflections', 'Reflections Material Functions', '反射材质函数', '汇总按视图或世界对齐反射纹理的函数，以及用单独法线数据计算反射方向的方式。', '用同一张球形反射纹理对照 ViewAlignedReflection 和 WorldAlignedReflection，绕模型移动镜头。', ['ViewAlignedReflection', 'WorldAlignedReflection', 'CustomReflectionVector', 'ReflectionVectorWS']],
  ['shading', 'Shading Material Functions', '着色材质函数', 'FuzzyShading 系列用视角衰减模拟绒面、苔藓或草叶边缘的颜色变化。', '同一材质球从正视转到掠射角，用 FuzzyShading 调整轮廓亮度。', ['FuzzyShading', 'FuzzyShadingGrass', 'Fresnel']],
  ['texturing', 'Texturing Material Functions', '纹理材质函数', '覆盖纹理区域重映射、旋转、流动、三平面投射、双面贴图与高度混合。适合查 UV 接法与纹理对象类型。', '用 CustomRotator 旋转一张箭头图，再用 TextureCropping 把它限制到指定 UV 区域。', ['CustomRotator', 'TextureCropping', 'WorldAlignedTexture', 'HeightLerp']],
  ['vector-ops', 'Vector Ops Material Functions', '向量运算材质函数', '此页聚焦材质函数版 Fresnel。它可接受用于计算的方向数据，适合定制掠射角和边缘衰减。', '比较接入自定义法线前后的轮廓亮度，再对照基础 Fresnel 表达式。', ['Fresnel (Material Function)', 'Fresnel', 'PixelNormalWS']],
  ['world-position-offset', 'World Position Offset Material Functions', '世界位置偏移材质函数', '介绍以顶点偏移实现风摆、相机偏移、轴向旋转和窄带增厚。接线时同时检查顶点密度和对象包围盒。', '在有足够细分的草片上用顶点色渐变控制 SimpleGrassWind，让根部固定、叶尖摆动。', ['SimpleGrassWind', 'CameraOffset', 'PivotAxis', 'SplineThicken']],
  ['painter-tool-1.0', 'Pivot Painter 1.0 Material Functions', 'Pivot Painter 1.0 枢轴绘制', '适用于由第一代 Pivot Painter 工具把枢轴和方向写入模型数据的资产，涵盖层级、单物体和植被。', '用 PerObjectData 检视逐元素枢轴，再将结果用于旋转接线。需要从相应版本工具导出的网格。', ['PivotPainter_PerObjectData', 'PivotPainter_HierarchyData', 'PivotPainter_TreeData']],
  ['painter-tool-2.0', 'Pivot Painter 2.0 Material Functions', 'Pivot Painter 2.0 枢轴绘制', '从 Pivot Painter 2 生成的贴图解出元素索引、父级、方向和枢轴，用于分层风动。', '在匹配的树木资产上使用 PivotPainter2FoliageShader，先在材质实例中分开调试树干和叶簇的风动。', ['PivotPainter2FoliageShader', 'ms_PivotPainter2_DecodePosition', 'ms_PivotPainter2_ReturnParentTextureInfo']],
]

const expressionReferences = [
  ['constant', 'Constant Material Expressions', '常量材质表达式', '查标量、二维到四维常量，以及 Time、顶点色和实例随机值等基础输入。', '用标量控制灰度亮度，用 Constant3Vector 构造 RGB 发光颜色，对照引脚类型。', ['Constant', 'Constant2Vector', 'Constant3Vector', 'VertexColor']],
  ['coordinates', 'Coordinates Material Expressions', '坐标材质表达式', '查网格 UV、屏幕位置、世界坐标和 UV 动画，重点确认各位置和方向采用的坐标空间。', '将 TextureCoordinate 与 Panner 分别接入棋盘格贴图的 UV，观察原始坐标和时间偏移。', ['TextureCoordinate', 'Panner', 'WorldPosition', 'ScreenPosition']],
  ['math', 'Math Material Expressions', '数学材质表达式', '查材质图中的算术、插值、分量运算、条件和三角函数。', '让两个标量经过 AppendVector 合成 UV，再用 ComponentMask 拆出单通道验证顺序。', ['AppendVector', 'ComponentMask', 'LinearInterpolate', 'Clamp']],
  ['vector', 'Vector Material Expressions', '向量材质表达式', '查位置、方向、法线等向量来源，并确认数据随像素、顶点还是对象变化。', '把 CameraVectorWS 和 PixelNormalWS 的点积重映射到可见灰度，观察镜头转动时的变化。', ['CameraVectorWS', 'PixelNormalWS', 'Constant3Vector']],
  ['vector-operation', 'Vector Operation Material Expressions', '向量运算材质表达式', '查拼通道、点积、叉积、归一化和坐标空间转换。方向和位置的变换需要对应的表达式。', '把两向量先变换到同一空间，再 Normalize 后做 DotProduct，作为方向关系调试输出。', ['Normalize', 'DotProduct', 'Transform', 'TransformPosition']],
  ['color', 'Color Material Expressions', '颜色材质表达式', '本页介绍 Desaturation 的饱和度控制和用于亮度计算的通道权重。', '给 Desaturation 的 Fraction 接一个标量参数，分别看原色、中间态和完全去色结果。', ['Desaturation', 'LinearInterpolate', 'VectorParameter']],
  ['texture', 'Texture Material Expressions', '纹理材质表达式', '查 TextureObject、TextureSample、场景颜色等纹理相关表达式，先确认下游需要纹理对象还是采样值。', '把同一张图分别接到普通 TextureSample 与 NormalFromHeightmap，比较哪一条路径需要对象引脚。', ['TextureSample', 'TextureObject', 'SceneColor']],
  ['depth', 'Depth Material Expressions', '深度材质表达式', '了解当前像素的深度、已渲染场景的深度，以及透明材质与几何相交时的软化。', '在相交的透明片上接 DepthFade 到 Opacity，从小到大调整 FadeDistance。', ['DepthFade', 'PixelDepth', 'SceneDepth']],
  ['atmosphere', 'Atmosphere Material Expressions', '大气材质表达式', '这个分类涉及历史大气雾相关表达式。适合排查旧材质引用，迁移时需结合目标工程的大气系统。', '在旧材质图中定位 AtmosphericFogColor 的下游接线，确认它影响的是颜色还是其他用途。', ['AtmosphericFogColor']],
  ['font', 'Font Material Expressions', '字体材质表达式', '查字体纹理页的采样方式和可在材质实例中换字体的参数版本。', '先用 FontSample 检视字体页，再用 FontSampleParameter 验证能否通过实例更换字体资产。', ['FontSample', 'FontSampleParameter']],
  ['material-function', 'Material Function Expressions', '材质函数表达式', '查函数的输入、输出和调用，以及函数图中用到的 StaticBool、StaticSwitch 和 TextureObject。', '把颜色混合逻辑封装为函数，使用 FunctionInput 指定类型，再用 FunctionOutput 暴露结果。', ['FunctionInput', 'FunctionOutput', 'MaterialFunctionCall', 'StaticSwitch']],
  ['landscape', 'Landscape Material Expressions', '地形材质表达式', '查地形图层混合、图层权重、UV 映射和可见性等依赖地形系统的表达式。', '为泥土和草地建立两个图层，给 LandscapeLayerBlend 接两套 Base Color，再从地形画笔检查交界。', ['LandscapeLayerBlend', 'LandscapeLayerCoords', 'LandscapeLayerSwitch', 'LandscapeVisibilityMask']],
  ['material-attributes', 'Material Attributes Expressions', '材质属性表达式', '了解如何打包、拆分、写入和混合一组材质属性，适合复用整套 Base Color、Normal 和 Roughness。', '用 SetMaterialAttributes 分别组装两种表面，再用 BlendMaterialAttributes 通过遮罩混合。', ['SetMaterialAttributes', 'GetMaterialAttributes', 'BlendMaterialAttributes', 'MakeMaterialAttributes']],
  ['material-parameter', 'Material Parameter Expressions', '材质参数表达式', '查标量、向量、纹理和静态参数在实例中的覆盖方式，以及参数集合和动态粒子输入。', '创建材质实例，分别改变发光强度、颜色和纹理，最后对照静态开关的排列变化。', ['ScalarParameter', 'VectorParameter', 'TextureSampleParameter2D', 'StaticSwitchParameter']],
  ['particle', 'Particle Material Expressions', '粒子材质表达式', '查粒子颜色、位置、年龄、缩放及序列帧采样等数据如何进材质图。', '把 ParticleColor 的 Alpha 乘上烟雾贴图的 Alpha，检查粒子颜色绑定和渐隐。', ['ParticleColor', 'ParticleRelativeTime', 'ParticleSubUV', 'DynamicParameter']],
  ['utility', 'Utility Material Expressions', '工具类材质表达式', '查抗锯齿遮罩、噪波、菲涅尔、球形遮罩、平台切换和距离场等制作辅助节点。', '把 SphereMask 用于限定作用区域，再用 Noise 改变边缘，分开检查距离与扰动参数。', ['SphereMask', 'Noise', 'Fresnel', 'DistanceFieldGradient']],
  ['custom', 'Custom Material Expressions', '自定义材质表达式', '查 Custom 的代码输入、输出类型、额外引脚和编译约束。', '在 Custom 节点先实现简单的两通道重排，检查输出类型，再与原生节点的结果对照。', ['Custom', 'AppendVector', 'ComponentMask']],
]

export const ueOfficialReferences = [
  ...functionReferences.map((note) => ['function', ...note]),
  ...expressionReferences.map((note) => ['expression', ...note]),
].map(([type, topic, title, subtitle, note, example, relatedNames]) => ({
  id: `ue-reference-${type}-${topic}`,
  kind: 'material-reference',
  title,
  subtitle,
  note,
  example,
  relatedNames,
  source: ueReferenceUrl(type, topic),
  tags: ['Epic 官方文档', type === 'function' ? '函数参考' : '表达式参考'],
  images: [],
}))
