# 大胆模块化几何封面风格规范

## 风格定位

这是一套用于单张工具封面、插件封面、skill 封面或品牌入口图的生图规范。核心气质是“大胆模块化几何”：用几何母形构成一个强识别度的纯抽象复合字形。

画面不是插画、不是图标库、不是 3D 科技风，也不是带文案的海报。它更接近现代主义品牌视觉系统中的主图形。

## 默认画面

- 画幅：16:9 横版。
- 主体位置：右侧安全框内，不贴边、不越界、不铺满。
- 主体尺寸：中等偏大但不贴边，实际面积约占画面总面积 18%-24%。
- 主体外接框：宽度约为画布宽度 33%，允许范围 30%-34%；高度约为画布高度 58%，允许范围 54%-60%。
- 外间距：右侧约为画布宽度 11%，允许范围 10%-13%；顶部和底部自动均衡，让主体有主视觉存在感但不压迫画面。
- 留白位置：左侧 38%-45%，保留给后期标题。
- 文字：生图阶段不生成文字。
- 主体：纯抽象复合字形，不拟物。
- 颜色表面：必须是纯平面色块，不要渐变、暗角、光晕、体积感或材质感。

## 构图语言

右侧主体需要成为第一视觉锚点，但不能贴边或铺满。主体必须被放入一个隐形右侧安全框内，让上、下、右都有稳定外间距。左侧不能出现高对比图形，避免影响后续标题叠加。

构图应显得稳定、克制、品牌化。可以使用不对称平衡：左侧空，右侧重；左侧安静，右侧强烈。右侧主体需要有呼吸感，不能像随机缩放后贴在边缘。

## 字形语法

这些参考图的共性不是简单的模块数量少，而是复合字形语法稳定。优先使用以下几何母形：

- 圆形与半圆形
- 矩形与圆角矩形
- 钝化斜向块面
- 叶片形与水滴形
- 切口、挖空、咬合形成的负形
- 镜像、旋转、重复后的模块化组合

必须满足以下关系：

- 复合字形：所有母形读作一个整体品牌图形，而不是随机拼贴。
- 曲直对照：圆弧外轮廓连接水平或垂直直切边。
- 结构接触：母形之间通过相切、共边、中心轴对齐、角点相接或布尔合并建立关系。
- 背景色负形：切口和缝隙承担结构作用，但只能有一个主负形。默认使用钝化短楔形切口、宽口咬合、宽缝分隔或单一结构收束。负形应该短、宽、清晰，不能延伸成长缝。尖点只能作为大尺度结构关系，不能变成小尖角、针尖、刺状装饰或细小三角残片。禁止用独立三角形补丁制造负形，禁止双侧沙漏形、双喇叭形、多通道切口、拖尾细缝、长通道和多个互相竞争的负形焦点。
- 曲线连续性：宽口咬合应整合进主体轮廓，成为同一条连续贝塞尔曲线。不要用背景色补丁覆盖主体来伪造切口；这种做法容易产生短直边、补丁边、切线突变、局部硬折角和咬合不自然。
- 曲率连续性：咬合口上下转角不仅要没有硬角，还要避免转角半径突然收紧。SVG 路径优先使用连续控制柄或 `S` 平滑贝塞尔命令，让进入咬合口、钝化端、离开咬合口的曲线方向自然延续。
- 内部骨架：符号背后应有清晰横向、纵向、对角或象限组织。
- 视觉整体性：即使可见部件超过 3 个，也应像同一个字形系统中的部位，而不是多个元素拼贴。

不要使用复杂曲线、写实轮廓、具象图标、小装饰碎片、小尖角、针尖、刺状突起、细小三角残片、独立三角形负形补丁、漂浮元素或大量线条。

## 色彩公式

默认色彩公式：

```text
清爽明快但非荧光背景 + 深色纯色主体
```

推荐组合：

- 粉蓝背景 + 深海军蓝主体
- 奶油黄背景 + 橄榄棕主体
- 薄荷绿背景 + 墨绿主体
- 珊瑚橙背景 + 酒红主体
- 玫瑰粉背景 + 暗红主体
- 薰衣草紫背景 + 深紫主体

每张图最多 2-3 个主色。颜色应该清爽、平面、直接，但不能使用荧光色、霓虹色、酸性色或过度刺眼的高亮色。主体与背景需有足够明度差，保证缩略图剪影清晰。提示词必须明确写入 perfectly uniform clean non-fluorescent solid color background、single flat dark foreground fill、perfectly even fill 和 vector-smooth edges，避免模型自动添加荧光色、渐变、暗角、柔光、主体体积感、边缘脏污或暗斑。

## 随机策略

随机生成必须是受控随机，而不是任意拼贴。

- 随机内容：形态变体、背景色、主体色。
- 内容感知随机：可根据 skill 名、skill 功能简介或 brief 生成稳定 seed，并映射到抽象气质 profile。
- 固定内容：16:9 横版、左侧标题留白、右侧安全框、主体面积范围、纯平面色、无文字、无拟物。
- 默认精选主视觉池：优先使用 `hero-crescent-bite`、`hero-arched-window`、`hero-folded-leaf`、`hero-ribbon-gate`、`hero-dome-slice`、`leaf-blunt-cut`、`window-arch-blunt`、`offset-dome-blunt`、`bridge-dome-blunt`、`crescent-block-blunt` 等更像品牌符号的结构，再用扩展安全结构池兜底。
- 方向性探索随机池：只有在明确需要时才加入 `arrow-blunt`。
- 内容倾向 profile：`presentation`、`brand`、`ip-character`、`ecommerce`、`data`、`writing`、`technical`、`general`。
- 每次随机应记录 seed、variant、bg、fg，保证可复现。
- 内容感知随机只改变形态池和色板，不得把 skill 名里的具体对象画出来。比如 IP 设计不画角色，PPT 设计不画幻灯片，亚马逊详情页设计不画商品或购物车。
- 如果随机结果出现小尖角、针尖、长通道、渐变、暗斑、复杂碎片或强拟物隐喻，该 seed 对应结果不能进入最终交付候选。

## 质量标准

合格图像应满足：

- 一眼看上去是抽象品牌封面。
- 主体几何符号明显偏右，并且完整处在右侧安全框内。
- 主体实际面积约占画面 18%-24%。
- 主体上、下、右都有稳定外间距。
- 主体右侧外间距约 11%，视觉上比旧版更有封面主视觉存在感。
- 左侧区域干净，可叠加标题。
- 主体图形不对应具体物体。
- 主体是复合字形，而不是随机几何拼贴。
- 主体体现曲直对照、结构接触、背景色负形、钝化短楔形切口、宽口咬合、宽缝分隔或内部骨架。
- 边缘流畅干净，主体填充均匀，没有暗斑、脏点、噪声或模糊边。
- 宽口咬合处没有短直边、硬折角、补丁边或切线突变。
- 咬合口上下转角半径过渡自然，没有“折一下”的视觉停顿。
- 缩小后仍能看清剪影。
- 没有文字、人物、照片、3D、渐变、暗角、光晕、阴影、纹理和复杂背景。

不合格图像包括：

- 看起来像 UI 卡片或网页截图。
- 看起来像具体图标、吉祥物或产品插画。
- 主体居中导致左侧无法放标题。
- 主体贴边、越界、铺满右侧区域或尺寸随机。
- 主体面积明显小于 16% 或大于 24%。
- 主体像随机拼贴、松散漂浮元素或图形零件堆叠。
- 缺少曲直对照、结构接触、单一背景色负形、钝化短楔形切口、宽口咬合或内部骨架。
- 出现双侧沙漏形负形、双喇叭形切口、多通道负形、拖尾细缝、长通道、小尖角、针尖、刺状突起、细小三角残片、独立三角形负形补丁或多个互相竞争的负形焦点。
- 出现孤立中心小圆点、小碎片、装饰性细缝、窄条或复杂内部分割。
- 边缘不流畅，出现毛边、锯齿、模糊边。
- 宽口咬合处出现短直边、补丁边、硬折角、切线突变或曲线断裂感。
- 咬合口上下转角虽然没有硬角，但曲率突然收紧，看起来不自然、不顺滑或像被折了一下。
- 主体内部出现暗斑、脏点、噪声或填充不均。
- 元素太碎，缩小后失去识别度。
- 使用照片、材质、玻璃拟态、霓虹光效、柔和渐变、径向渐变或暗角。

## 测试反馈处理

如果生图模型反复自动加入渐变、阴影或轻微体积感，不要把它当作通过。该风格的核心是纯平面大色块。连续两轮偏离后，优先建议使用 SVG、Canvas 或其他矢量/代码方式生成严格平面版本，再导出为 PNG。

如果生图模型反复生成随机拼贴、中心小圆点或边缘暗斑，也不要把它当作通过。这说明模型没有理解复合字形语法，应改用强调 structural tangency、shared edges、curve-and-straight contrast、structural negative space 的提示词，或直接使用矢量/代码方式生成。

如果生图模型反复生成小尖角、针尖、刺状突起或细小三角残片，说明它把“尖点汇聚”误读成了装饰性尖刺。下一轮应避免强调 sharp point、cusp、arrow tip、triangular notch，改用 blunt broad wedge、wide negative bite、wide structural gap、softened structural convergence、no pin-sharp point、no tiny spike、no small triangular sliver。

如果 SVG/Canvas 版本在宽口处出现线条不流畅，优先检查路径结构：切口是否由单独背景色补丁覆盖出来，咬合上下边是否在端点处切线方向突变，钝化端是否太窄。修复时应把咬合口纳入主体轮廓路径，并用连续贝塞尔曲线连接上边界、钝化端和下边界。

如果宽口上下转角仍然不自然，继续检查曲率：不要只移动端点，应拉长控制柄、放大转角半径，或使用 `S` 平滑贝塞尔继承上一段切线。目标是让外轮廓像一笔连续切出来，而不是几段曲线拼接。

## SVG/Canvas 严格分支

当目标是最终可交付封面，或生图模型连续两轮出现渐变、暗斑、边缘发虚、填充不均时，进入 SVG/Canvas 严格分支。

该分支对 skill 的改造是：把提示词里的“希望模型理解的视觉规则”改成“代码必须执行的几何参数”。

- 画布：固定 16:9，例如 1600 x 900。
- 左侧标题区：画布宽度的 38%-45%，只保留背景纯色。
- 右侧主体外接框：宽度约 33% 画布宽度，高度约 58% 画布高度。
- 主体面积：实际深色形体约占整张画面 18%-22%。
- 外间距：右侧约 11% 画布宽度；顶部和底部自动均衡。
- 图形结构：用 SVG path、rect、circle、polygon 或 Canvas path 生成几何母形；母形之间必须相切、共边、轴线对齐、角点相接或布尔合并。
- 负形：只允许一个背景色钝化短楔形切口、宽口咬合、宽缝分隔或单一结构收束；不能生成长缝、拖尾、双侧沙漏、多通道负形、小尖角、针尖、刺状突起或细小三角残片。SVG 路径里的负形尖端必须有最小宽度，避免两段曲线或三角形在一个针尖点相交。宽口咬合优先作为主体外轮廓的一部分绘制，不使用单独背景色覆盖块；内置变体不得使用小型背景色三角形路径。
- 表面：背景和主体都使用固定十六进制纯色；禁止 filter、drop-shadow、linear-gradient、radial-gradient、opacity 叠色、texture pattern。
- 导出：先保留 SVG/Canvas 源文件，再导出 PNG；PNG 只作为交付位图，不作为几何源文件。

如果用户仍在探索形态，则继续使用生图探索分支；如果用户说“最终质量”“可交付”“边缘干净”“纯平面不可有渐变”，优先进入 SVG/Canvas 严格分支。

## 可变参数

在不破坏核心风格的前提下，可以调整：

- 背景色
- 主体色
- 主体几何母题
- 主体偏右程度
- 负形切口大小
- 画面紧张度
- 随机 seed

不可调整：

- 16:9 横版
- 左侧标题区
- 右侧纯抽象主体
- 平面矢量大块面
- 无文字
- 无拟物

## 示例提示词骨架

```text
16:9 horizontal abstract geometric cover image, [color mood], restrained but confident pure abstract compound glyph placed inside a right-side safe area, symbol covers about 18-24 percent of the total canvas area, symbol bounding box is about 33 percent of canvas width and 58 percent of canvas height, keep about 11 percent canvas-width right margin and balanced top and bottom margins, glyph shifted slightly left compared with a typical right-edge composition, clean empty space on the left 38-45 percent for future title, strict flat vector poster style, perfectly uniform clean non-fluorescent solid color background, single flat dark foreground fill, perfectly even fill, vector-smooth clean hard edges, compound glyph built from large geometric primitives, primitives touch through tangency shared edges axis alignment corner contact or boolean union, strong curve-and-straight contrast, rounded arcs ending in straight cuts, exactly one structural background-color negative-space cutout, blunt short broad wedge cut or wide negative bite or wide structural gap only, bite integrated into the main silhouette as one continuous smooth curve, smooth tangent and curvature continuity around the bite, gradual radius transition at bite corners, no overlay patch edge, no small triangular negative-space patch, softened structural convergence, no pin-sharp point, no tiny spike, no small triangular sliver, negative space must stop quickly and must not extend into a long slit, no hourglass negative space, no double-sided funnel cutout, no multiple negative-space channels, no trailing thin seam, no long channel, visible internal axis or quadrant structure, fresh but not neon background, dark solid foreground shape, minimal, brand identity graphic, no text, no gradients, no lighting effects, no dark spots, no stains
```

可替换字段：

- `[color mood]`：powder blue and deep navy、butter yellow and olive brown、mint green and dark forest green、coral orange and dark burgundy、dusty rose and dark red、lavender and deep purple。
- `[shape family]`：semicircles and rectangles、wide structural gaps、rounded rectangles and leaf-like forms、mirrored geometric modules、blunt diagonal block forms。
