import { ueReferenceUrl } from './ueOfficialReferences.js'

// [文档分类, 节点, 中文名, 用途, 接线练习, 注意事项]
const gradients = [
  ['gradient', 'RadialGradientExponential', '指数径向渐变', '在 UV 平面生成圆形灰阶蒙版。可分别设置中心、尺寸和边缘硬度，用于光斑、软边遮罩和扩散效果。', 'TextureCoordinate → UVs。用 MakeFloat2 把两个 0.5 组合后接到 CenterPosition，Radius 从 0.35 起试。将结果先接 Emissive 查看灰阶，再乘发光色或作为透明材质的 Opacity。', 'UV 拉伸会让圆看起来像椭圆。做窄环时可用同心的外圆减去内圆，再用 Saturate 限制输出。'],
  ['gradient', 'DiamondGradient', '菱形渐变', '基于 UV 得到菱形灰阶蒙版，Falloff 用来改变由亮变暗的速度。', '将输出接 Emissive，与圆形渐变并排对照，再乘颜色用作菱形高光。', '调整 Falloff 时要同时检查边缘的灰阶宽度。'],
  ['gradient', 'LinearGradient', '线性渐变', '提供沿 U 和 V 轴变化的两个灰阶输出。', '把 VGradient 接到 Lerp 的 Alpha，令颜色沿 V 轴从 A 过渡到 B。', '贴图的上下方向取决于模型 UV。需要反方向时把对应输出接 OneMinus。'],
  ['gradient', 'SmoothCurve', '平滑曲线', '用两端切线重映射输入的灰阶过渡，可改变渐变形状。', '将线性渐变接 X，分别调整 Tangent 0 和 Tangent 1，观察两个端点附近的曲线。', '先将输入映射到目标区间，调完切线后检查结果是否适合作为 Alpha。'],
  ['gradient', 'ValueStep', '值阶蒙版', '根据输入和阈值提取纯黑白区域，适合从渐变中切分区段。', '放大一个斜坡的数值范围，再改偏移和白色阈值，通过灰阶调试输出定位分界。', '输出是硬边蒙版。需要连续过渡时使用 SmoothThreshold 或 SmoothStep。'],
]

const utilityFunctions = [
  ['image-adjustment', '3ColorBlend', '三色混合', '借助一个 Alpha 在三组颜色之间分段混合。', '用高度蒙版驱动 Alpha，将低、中、高区域依次映射为三种颜色。', '用纯黑、中灰和纯白检查色序，再接实际纹理。'],
  ['image-adjustment', 'CheapContrast', '灰度对比度', '调整标量信号的对比度，让灰阶遮罩更集中或更平缓。', '给溶解噪波加一个对比度参数，从材质实例控制边缘的灰阶分布。', '处理 RGB 时选用 CheapContrast_RGB 或先提取需要的通道。'],
  ['image-adjustment', 'CheapContrast_RGB', 'RGB 对比度', '对三通道颜色分别做对比度调整。', '放在颜色贴图和 Base Color 之间，比较暗部与高光的变化。', '每个通道独立处理，强对比可能改变颜色观感。'],
  ['image-adjustment', 'SCurve', 'S 形曲线', '对输入应用 S 形亮度映射，可重分布暗部、中间调和亮部。', '用线性斜坡作输入，逐步调节曲线强度，查看中间段斜率。', '调节前先确认输入值的有效区间。'],
  ['image-adjustment', '3PointLevels', '三点色阶', '用暗部、中间调与亮部三个控制点处理灰阶。', '将高度贴图接入后分别调黑点与白点，给高度混合准备有足够对比度的输入。', '用灰阶预览检查细节是否因压到两端而消失。'],
  ['image-adjustment', 'HueShift', '色相偏移', '在保持同一贴图结构的情况下改变颜色的色相。', '用标量参数驱动偏移，把同一套火焰贴图做成不同色系的材质实例。', '灰色区域没有明显色相变化。'],
  ['image-adjustment', 'SmoothThreshold', '平滑阈值', '围绕指定阈值生成带过渡的蒙版。', '将噪声灰阶作为输入，以阈值控制溶解进度，并用软边宽度减少突变。', '先用简单斜坡确认过渡区间，再调真实噪波。'],
  ['math', 'AddComponents', '向量分量求和', '将二维、三维或四维向量的各个分量相加。', '将 RGB 接 f3 输入，并使用对应的 f3 输出查看总和。', '求和结果可能超过 1。需要作为平均值时按分量数归一化。'],
  ['math', 'Pi', '圆周率', '提供圆周率常量，也允许通过输入乘数直接换算。', '把 2 接入乘数获得一圈所用的约 6.283 弧度。', '接到角度节点之前确认目标接收的是弧度、度数还是圈数。'],
  ['math', 'LinearSine', '线性正弦波', '把标量转换为 0 到 1 之间周期变化的波形，可选较线性或较圆滑的输出。', '用 Time 驱动 LinearSine，把结果乘到 Emissive 强度上做循环呼吸。', '想比较不同周期时先重映射 Time 的倍率。'],
  ['math', 'VectorToRadialValue', '二维向量转极坐标', '将二维向量转换成角度和长度，便于在径向坐标中制作图形。', 'UV 减去 (0.5, 0.5) 后接入，用角度驱动扇区遮罩，用长度限制半径。', '环绕方向存在接缝，检查中心点和角度跨界时的表现。'],
  ['misc', 'TimeWithSpeedVariable', '可变速度时间', '对时间乘以速度系数，提供连续时间和只取小数部分的输出。', '用普通时间输出做 Panner 的时间输入，用小数时间驱动循环进度。', '运行中改变速度会直接改变时间乘积，可能产生相位跳变。'],
  ['misc', 'OffsetAndScaleTo1', '偏移并归一化', '对输入先偏移，再缩放到可用于后续处理的 0 到 1 区间。', '将有偏移的信号接入，用参数调节映射，再接 Lerp 的 Alpha。', '实测源信号的最小和最大值，避免区间设错。'],
  ['misc', 'PassThrough', '直通', '返回输入值，可把长连线按用途分段并标注。', '在同一组遮罩传往多个区域前放一个 PassThrough，写清楚这根线的用途。', '输出数值保持原样。'],
  ['misc', 'SplitComponents', '拆分颜色通道', '将输入颜色拆成独立的 R、G、B 信号。', '把打包纹理送入函数，将各通道接到对应的材质属性。', '需要保留 Alpha 或自定义分量组合时检查引脚，或用 ComponentMask。'],
  ['misc', 'Flipbook', '序列帧图集播放', '按网格寻址，逐帧读取排列在一张图上的动画。', '给 4×4 图集设置行列数，用循环进度驱动动画。', '按图集实际排列填写行列，并留意格子边缘的采样串色。'],
  ['opacity', 'SoftOpacity', '柔和透明度', '组合视角和深度相关的因子，使透明表面靠近相机时更柔和。', '在透明烟片材质中输入原始 Alpha，将结果送入 Opacity。', '相机距离、视角和几何交叠都会影响结果，应在实际观看距离下测试。'],
  ['particles', '3dParticleOpacity', '三维粒子透明衰减', '为粒子透明度增加与相机距离相关的衰减。', '将输出乘入粒子原有 Alpha，调节相机远近时的可见性。', '需要与发射器尺寸和透明混合设置一起调试。'],
  ['procedurals', 'GeneratedBand', '程序条带', '以纹理坐标生成横向或纵向的条带遮罩。', '先预览宽度 0.25，再把输出乘颜色做亮条。', '在变形后的 UV 上检查宽度是否符合画面比例。'],
  ['procedurals', 'GeneratedOffsetBands', '程序偏移多条带', '生成带偏移的多条程序条带，可做规则重复的遮罩。', '将多个条带用于能量门亮纹，先确定密度再加颜色。', '细密条纹远看可能闪烁，检查目标分辨率和距离。'],
  ['procedurals', 'NormalFromHeightmap', '高度图转法线', '使用灰度高度纹理生成表面法线。', '把高度图作为 TextureObject 接入，调整法线强度后接到材质 Normal。', '输入需要纹理对象。关注额外采样开销及输出空间。'],
  ['procedurals', 'NormalFromHeightmapChaos', '流动高度图法线', '混合多个方向平移的高度纹理，产生持续变化的法线。', '用平滑噪声高度图做有机流动水面，逐步调速度和强度。', '多路采样成本较高，先在目标平台看材质开销。'],
  ['reflections', 'ViewAlignedReflection', '视图对齐反射', '按视图对齐球形反射纹理，可输入自定义反射方向。', '为风格化玻璃准备一张球形反射图，移动镜头观察反射随视图的变化。', '检查纹理投影格式，立方体贴图应走匹配的采样方式。'],
  ['reflections', 'WorldAlignedReflection', '世界对齐反射', '让球形反射纹理与世界方向对齐，可叠加反射向量偏移。', '把高光图作为材质的反射近似，旋转物体或相机比较方向。', '这是基于纹理的反射构造，场景变化需要另行处理。'],
  ['reflections', 'CustomReflectionVector', '自定义反射向量', '用单独的法线计算反射向量，以便控制反射采样。', '让额外的扰动法线只改变反射采样方向，再与主 Normal 并排调试。', '法线需符合函数输入空间。'],
  ['shading', 'FuzzyShading', '绒面着色', '按视角调整颜色，模拟天鹅绒、苔藓等表面的边缘特征。', '给同一个材质球换不同边缘强度，从正视角绕到轮廓处检查。', '输出适合用于颜色计算，仍需独立设置材质光照属性。'],
  ['shading', 'FuzzyShadingGrass', '草叶绒面着色', '对草叶边缘先去色，再混入自定义边缘颜色。', '让深绿草叶从中心保留原色，并在掠射角过渡到偏暖的边色。', '双面草片应同时检查正背面。'],
  ['texturing', 'CylindricalUVs', '圆柱投射 UV', '围绕物体中心以圆柱方式布置纹理。', '给柱体投射环形标识，按尺寸匹配贴图的重复次数。', '环绕接缝与顶部极区需要分别检查。'],
  ['texturing', 'LocalAlignedTexture', '局部对齐纹理', '在物体局部空间里进行纹理平铺。', '把纹理对象接入，移动物体检查图案是否跟随。', '官方 5.6 文档标注 Normal 输入暂无作用。'],
  ['texturing', 'ZWorldSpaceFlow', '表面流动纹理', '将两路相位错开的平移纹理交替混合，形成持续流动的观感。', '用可平铺噪声做水面流纹，从同一方向调整流速和两路过渡程度。', '流动方向依赖表面的切线空间，转动或镜像 UV 时需要复查。'],
  ['texturing', 'TextureCropping', '纹理区域重映射', '把纹理映射到指定 UV 矩形，提供重映射结果和区域蒙版。', '用 UV 矩形限定发光标识的位置，将 Crop Mask 用作区域遮罩。', '它改变的是采样坐标与覆盖范围，源图仍然完整。'],
  ['texturing', '3DSandMayaUVCoordinates', '翻转 UV 的 V 轴', '按导入流程需求转换 UV 的纵向原点。', '将特定的 UV 通道经函数转换后采样带上下标记的测试图。', '先确认源 UV 与贴图方向，避免重复翻转。'],
  ['texturing', 'CameraWorldBlend', '相机与世界方向混合', '根据相机朝向计算世界轴方向的权重，可作纹理混合控制。', '用不同颜色分别检视三个方向的衰减输出。', '官方说明此函数的表现可能不及预期，按项目引擎版本实测。'],
  ['texturing', 'LocalSpaceSurfaceMirroring', '局部空间表面镜像', '按表面朝向提取局部轴向的镜像与遮罩信息，可加入法线扰动。', '在多面体测试每个轴向对应的覆盖区域，再加入偏移。', '先确认模型局部轴和法线转换。'],
  ['texturing', 'SubUV_Function', '图集子帧采样', '从一张图集读取指定子帧，可用于相邻帧之间的混合。', '用颜色明显不同的四帧图集，通过帧索引调试取样和混帧。', '图集行列、帧编排和过滤边界需要与贴图一致。'],
  ['texturing', 'TwoSidedTexturing', '双面分别贴图', '为同一片多边形的正面和背面选择不同颜色或采样结果。', '给旗帜正背面输入不同贴图颜色，再绕到背面查看。', '材质需要开启 Two Sided。'],
  ['texturing', 'WorldCoordinate3Way', '世界坐标三向纹理投射', '沿三个世界轴投射纹理，并控制投射交界的混合。', '用三张不同颜色或纹理排查每个投射面，然后调过渡。', '世界对齐纹理在移动物体上可能相对表面滑动。'],
  ['vector-ops', 'Fresnel (Material Function)', '菲涅尔材质函数', '允许给菲涅尔计算指定向量和法线，控制掠射角过渡。', '分别接默认法线与扰动法线，对照两种轮廓光。也可和 Fresnel 表达式一起预览。', '编辑器里会遇到同名的 Fresnel 表达式，按节点类型和图上的引脚区分。'],
]

const vertexFunctions = [
  ['world-position-offset', 'SimpleGrassWind', '简易草叶风动', '用强度、速度和权重给植被施加基础顶点摆动，可接入已有位移。', '将顶点色渐变接 WindWeight，已有顶点偏移接 AdditionalWPO，最终输出接 World Position Offset。', '将它放在位移链末端。顶点间距太大时风动形状会很粗。'],
  ['world-position-offset', 'SplineThicken', '窄条几何增厚', '把很窄的面条在渲染时扩展，用于电线、毛发或草条。', '准备一片带标准 UV 的窄带，按函数要求接宽度、UV 和世界位置偏移。', '导入时保留退化三角形，确认网格 UV 已归一化。'],
  ['world-position-offset', 'CameraOffset', '相机空间偏移', '沿相机方向移动顶点，可用于微调透明表面的深度关系。', '让两个接近重合的效果面使用小幅不同的相机偏移，转动相机检查交叠。', '过大的正向偏移可能越过模型包围盒，出现裁剪或排序问题。'],
  ['world-position-offset', 'ObjectPivotPoint', '世界空间物体枢轴', '读取物体枢轴的世界位置，以便以此为中心计算顶点偏移。', '用枢轴位置作为旋转中心，比较直接绕世界原点的结果。', '该函数用于顶点路径。'],
  ['world-position-offset', 'ObjectScale', '物体缩放', '读取对象的 XYZ 缩放，也可分别读取各轴。', '用 Z 缩放补偿草叶风动的高度。', '按顶点路径使用，非等比缩放时不要混用单个轴值。'],
  ['world-position-offset', 'PivotAxis', '沿轴构建枢轴', '为顶点旋转构造沿指定轴分布的枢轴位置。', '沿旗帜的固定边建立枢轴线，以此计算旗面的摇摆。', '官方限定均匀缩放，并要求避开旋转轴和枢轴的位置重合问题。'],
  ['world-position-offset', 'RotateAboutWorldAxis_cheap', '绕世界轴低开销旋转', '计算绕世界坐标轴的旋转偏移。', '用 Time 驱动旋转量，选择所需轴输出接 WPO。', '旋转量 1 表示一整圈。注意包围盒和阴影。'],
  ['world-position-offset', 'StaticMeshMorphTargets', '静态网格形变目标', '读取通过 Morph Packer 打包到静态网格里的形变数据。', '用匹配的导出网格，将形变通道偏移乘 0 到 1 的参数后接 WPO。', '普通静态网格需要先按对应工具约定打包形变数据。'],
  ['world-position-offset', 'Wind', '风数据拆解', '输出风的归一化方向、强度等可供位移使用的数据。', '把风向与植被权重相乘，再接入顶点摆动计算。', '检查向量和强度的输入约定，别把未经处理的四分量数据直接当单位方向。'],
  ['painter-tool-1.0', 'PivotPainter_HierarchyData', '层级枢轴数据', '解析第一代 Pivot Painter 网格中的父级枢轴与方向数据。', '先在一组有父子层级的枝叶上检查枢轴，再接入每层旋转。', '父枢轴距离参数要和导出时的工具设置配套。'],
  ['painter-tool-1.0', 'PivotPainter_PerObjectData', '逐元素枢轴数据', '为第一代 Pivot Painter 网格读取每个子元素的枢轴和方向。', '让多片单独的叶片围绕各自的中心摆动。', '先验证导出结果包含工具生成的 UV 数据。'],
  ['painter-tool-1.0', 'PivotPainter_PerObjectFoliageData', '逐元素植被数据', '在逐元素枢轴的基础上使用风参数处理单个植被对象。', '用不同强度的风测试植被网格，让每片叶簇按自己的枢轴运动。', '输入风向和幅度需符合该函数约定。'],
  ['painter-tool-1.0', 'PivotPainter_TreeData', '树木枢轴数据', '分别解析第一代 Pivot Painter 的树干层级和叶片逐元素数据。', '先独立检查树干与叶片的风动输出，再把两者合并。', '两套数据需要按对应方式导出。'],
  ['painter-tool-2.0', 'PivotPainter2FoliageShader', 'Pivot Painter 2 植被着色', '读取第二代 Pivot Painter 贴图来驱动多级植被风动。', '在材质实例填入资产配套的枢轴贴图，分开调整树干、树枝和叶片。', '按工具的贴图采样与导入设置使用数据纹理。'],
  ['painter-tool-2.0', 'ms_PivotPainter2_CalculateMeshElementIndex', '读取网格元素索引', '从网格的专用 UV 计算 Pivot Painter 元素 ID。', '把索引可视化，检查同一子元素是否读取同一个 ID。', '引用工具生成的 UV 通道，不要误用普通贴图 UV。'],
  ['painter-tool-2.0', 'ms_PivotPainter2_Decode8BitAlphaAxisExtent', '解码 8 位轴长度', '把第二代 Pivot Painter 写入 Alpha 的 8 位轴范围换算成世界数据。', '分别检查长枝和短枝的解码范围，再用于风摆权重。', '按原始数据纹理的格式读取，避免导入设置改变数值。'],
  ['painter-tool-2.0', 'ms_PivotPainter2_DecodeAxisVector', '解码轴向向量', '解码局部轴向，并得到可用于世界空间计算的方向。', '将三个轴向分量映射为调试颜色，转动物体检查方向。', '用对应的 Pivot Painter 2 输出纹理。'],
  ['painter-tool-2.0', 'ms_PivotPainter2_DecodePosition', '解码枢轴位置', '从第二代 Pivot Painter 贴图解出顶点变形需要的世界位置。', '在一簇叶片中对照解码位置与目标枢轴，再接进旋转计算。', '确保贴图与当前网格配对。'],
  ['painter-tool-2.0', 'ms_PivotPainter2_ReturnParentTextureInfo', '读取父元素纹理数据', '以编码的父级索引查找父元素的贴图数据。', '先调试子枝到父枝的关联，再加入分层变形。', '需使用第二代工具导出的父索引纹理数据。'],
  ['painter-tool-2.0', 'ms_PivotPainter2_UnpackIntegerAsFloat', '解包浮点编码整数', '恢复第二代 Pivot Painter 以浮点格式保存的整数。', '用已知元素 ID 检查解码结果，再接到父索引查找。', '数据来自工具的专用编码，直接用 Round 会改变语义。'],
]

const expressions = [
  ['material-function', 'FunctionInput', '材质函数输入', '给材质函数声明一个可从外部连入的输入引脚。', '添加一个 Scalar 输入，给它命名为 Radius，在外部材质中传入半径参数。', '测试时使用的预览值需要显式设置为默认值，才可在外部留空。'],
  ['material-function', 'FunctionOutput', '材质函数输出', '从材质函数暴露可在外部使用的计算结果。', '把最终灰阶蒙版接入名为 Mask 的输出。', '多个输出建议按用途命名，避免调用时接错。'],
  ['material-function', 'MaterialFunctionCall', '材质函数调用', '在当前材质或函数图里使用一个已保存的材质函数。', '选择自建的径向遮罩函数，把使用者的 UV 和参数连入。', '编辑公共函数资产会影响它的其他调用者。'],
  ['material-function', 'StaticBool', '静态布尔值', '给接受静态布尔输入的节点提供编译期常量。', '连接到 StaticSwitch 的布尔输入，预检两套材质分支。', '实时变化需要其他方法，静态布尔参与编译期选择。'],
  ['material-function', 'StaticSwitch', '静态分支选择', '根据静态布尔选择一条材质分支。', '通过 StaticBool 在法线扰动开启和关闭之间切换。', '用于可配置选项时，留意静态参数组合增加的排列数。'],
  ['material-attributes', 'MakeMaterialAttributes', '组装材质属性', '把漫反射颜色、粗糙度、法线等输入组装成属性数据。', '将一套材质表面值接为一根属性连线，交给材质输出。', '向主节点传整套数据时启用 Use Material Attributes。'],
  ['material-attributes', 'BreakMaterialAttributes', '拆解材质属性', '把打包的材质属性拆成可单独访问的多个输出。', '从已有属性结构取 Roughness 值做调试。', '只取少量属性时可以用 GetMaterialAttributes 精简图表。'],
  ['material-attributes', 'SetMaterialAttributes', '设置材质属性', '按需写入或覆写指定属性，可将未改动的属性继续传下去。', '先传入基础材质属性，再只覆盖 Emissive Color。', '检查属性列表是否包含需要设置的引脚。'],
  ['material-attributes', 'GetMaterialAttributes', '读取指定材质属性', '按列表挑选要从打包结果中读取的属性。', '读取 Normal 和 Roughness 供下游磨损叠加使用。', '确认上游确实设置了这些属性，以免读到默认值。'],
  ['material-attributes', 'BlendMaterialAttributes', '混合材质属性', '以一个混合权重混合两组材质属性。', '以湿润遮罩混合干燥和湿润表面属性。', '混合结果宜按材质域和实际法线观感检查。'],
]

export const ueOfficialNodeGroups = [
  { id: 'gradients', label: '渐变与遮罩函数', english: 'GRADIENT FUNCTIONS', tone: 'violet', type: 'function', rows: gradients },
  { id: 'function-tools', label: '图像与纹理函数', english: 'IMAGE & MATERIAL FUNCTIONS', tone: 'blue', type: 'function', rows: utilityFunctions },
  { id: 'vertex-functions', label: '顶点位移与枢轴', english: 'VERTEX OFFSET & PIVOTS', tone: 'teal', type: 'function', rows: vertexFunctions },
  { id: 'attributes', label: '函数与材质属性表达式', english: 'MATERIAL ATTRIBUTES', tone: 'gold', type: 'expression', rows: expressions },
]

const nodeExtras = {
  RadialGradientExponential: {
    common: true,
    aliases: '圆形蒙版 圆形渐变 甜甜圈 radial gradient exponential 指数径向渐变',
    related: ['MakeFloat2', 'TextureCoordinate', 'DiamondGradient', 'SmoothThreshold'],
    details: [
      ['UVs · V2', '采样坐标。留空时使用 UV0。'],
      ['CenterPosition · V2', 'UV 空间中的中心。定位到中点可传 (0.5, 0.5)。'],
      ['Radius · S', '控制范围半径。官方文档给出的默认值是 0.5。'],
      ['Density · S', '控制渐变边缘的硬度，值越大，过渡越陡。'],
      ['Invert Density · SB', '静态布尔开关，用于反转黑白。'],
      ['输出 · S', '径向灰阶值，可作为遮罩或发光强度。'],
    ],
  },
  DiamondGradient: { common: true, aliases: '菱形蒙版', related: ['RadialGradientExponential', 'LinearGradient', 'ValueStep'] },
  LinearGradient: { common: true, aliases: 'UV 渐变 斜坡 渐变遮罩', related: ['TextureCoordinate', 'SmoothCurve', 'RadialGradientExponential'], details: [['UGradient · S', '沿 U 轴变化的灰阶。'], ['VGradient · S', '沿 V 轴变化的灰阶。']] },
  SmoothThreshold: { common: true, aliases: '软阈值 柔边 溶解', related: ['SmoothStep', 'ValueStep', 'RadialGradientExponential'] },
  VectorToRadialValue: { aliases: '极坐标 角度 环形旋转', related: ['TextureCoordinate', 'MakeFloat2', 'RadialGradientExponential'] },
  'Fresnel (Material Function)': { copyName: 'Fresnel', related: ['Fresnel', 'PixelNormalWS', 'CameraVectorWS'] },
  SimpleGrassWind: { common: true, aliases: 'WPO 世界位置偏移 植被风动', related: ['VertexColor', 'Wind', 'PivotPainter2FoliageShader'] },
}

export function notesForUeGroup({ type, rows }) {
  return rows.map(([topic, name, chinese, purpose, example, caution]) => ({
    name,
    chinese,
    purpose,
    example,
    caution,
    source: { url: ueReferenceUrl(type, topic), basis: 'Epic 分类文档与接线说明' },
    ...nodeExtras[name],
  }))
}

export const makeFloat2Note = {
  name: 'MakeFloat2',
  chinese: '构造二维向量',
  purpose: '把 X 与 Y 两个标量按顺序拼成一个 float2，常用于手动组装采样坐标与渐变中心。',
  example: '给 X、Y 各接一个 0.5，Result 接到 RadialGradientExponential 的 CenterPosition。若两输入来自拆开的 U、V，则可把结果接到 UVs。',
  caution: 'Epic 的问题记录可核对节点名称和类型。同样的 X、Y 标量拼接可以用 AppendVector，A 接 X，B 接 Y。',
  source: { url: 'https://issues.unrealengine.com/issue/UE-90156', basis: 'Epic 官方问题记录' },
  common: true,
  aliases: 'Float2 V2 Vector2 二维向量 拼接 XY 组装 UV',
  related: ['AppendVector', 'ComponentMask', 'RadialGradientExponential'],
  details: [['X · S', '输出的第一个分量，UV 时对应 U。'], ['Y · S', '输出的第二个分量，UV 时对应 V。'], ['Result · V2', '按 (X, Y) 顺序组成的二维向量。']],
}
