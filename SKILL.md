---
name: bold-modular-geometry-cover
description: Create image-generation prompts and deterministic SVG covers for a single 16:9 horizontal abstract geometric cover in bold modular geometry style. Use when the user wants a skill/plugin/tool cover, marketplace cover, or brand-facing abstract visual with a right-side pure geometric symbol, left-side title space, clean non-fluorescent flat color, and no text in the generated image.
---

# 大胆模块化几何封面

## 工作目标

为单张横版封面生成稳定的生图提示词。默认结果是一张 16:9 抽象几何主视觉：右侧是大尺度纯抽象几何符号，左侧保留干净标题区，画面不生成文字。

需要完整风格规范时，读取 `references/style-spec.md`。

## 使用流程

1. 先确认用户是否提供主题色、品牌色或想要的气质；如果没有，直接使用本 skill 的默认色彩公式。
2. 将画幅固定为横版 16:9。
3. 将主体图形放入右侧安全框，左侧 38%-45% 保持低干扰留白。
4. 生成纯抽象几何符号，不要让图形像具体物体、工具、人物、动物、建筑或产品。
5. 使用复合字形语法建立识别度：几何母形通过结构接触、曲直对照、背景色负形、钝化结构收束和内部骨架形成一个整体符号。
6. 输出提示词时同时给出正向提示词和负向提示词。

## 执行路径

- 生图探索分支：用于快速探索形态、配色和构图气质。允许作为草稿存在，但如果出现渐变、暗斑、边缘发虚或主体填充不均，不能判定为最终通过。
- SVG/Canvas 严格分支：用于最终封面、需要纯平面矢量质量、或生图模型连续两轮无法消除渐变和暗斑时。该分支不再依赖模型理解“无渐变”，而是用代码生成纯色几何路径，再导出 PNG。
- 进入 SVG/Canvas 分支后，画面参数必须变成确定数值：16:9 画布、左侧 38%-45% 标题留白、主体实际面积约 18%-24%、主体外接框约占画布宽度 33% 和高度 58%、右侧外间距约 11%、上下外间距自动均衡。
- SVG/Canvas 分支必须使用纯色填充、无滤镜、无透明阴影、无渐变、无纹理；几何边缘由矢量路径或 Canvas 贝塞尔曲线直接生成。
- SVG/Canvas 分支生成咬合口时，优先把负形整合进主体轮廓路径，让咬合边界成为同一条连续贝塞尔曲线；不要用背景色补丁覆盖主体来伪造切口，否则容易出现短直边、局部硬折角和宽口咬合不自然。
- 咬合口转角需要检查曲率连续性：不仅不能有硬角，也不能在转角处突然从大半径弧线变成小半径弯折。SVG 路径优先使用连续控制柄或 `S` 平滑贝塞尔命令继承上一段切线。
- 可使用 `scripts/generate-svg-cover.mjs` 生成初始 SVG：`node scripts/generate-svg-cover.mjs --out cover.svg --variant hero-crescent-bite --bg '#AFC7E8' --fg '#173A68'`。
- 如需同时导出 PNG，可加 `--png cover.png`；PNG 导出优先使用 Codex bundled Node modules 中的 `sharp`，不要依赖系统缩略图导出。
- 如需随机生成，可使用受控随机模式：`node scripts/generate-svg-cover.mjs --random --seed tool-cover-001 --out cover.svg --png cover.png`。随机模式会优先在精选主视觉池中抽取，再用扩展安全结构池兜底，输出 seed、variant、bg、fg，方便复现。
- 如需根据 skill 名或功能简介生成，可使用内容感知随机：`node scripts/generate-svg-cover.mjs --name "PPT设计skill" --description "生成商务演示文稿和路演 deck" --out cover.svg --png cover.png`。提供 `--name`、`--skill-name`、`--description` 或 `--brief` 时，脚本会自动进入随机模式，用名称和简介生成稳定 seed，并输出 profile、variant、bg、fg。
- 随机模式默认启用历史去重，并优先执行结构与配色双去重。结构签名为 `variant`，配色签名为 `bg + fg`，视觉签名为 `variant + bg + fg`。历史文件默认写入输出目录下的 `.bold-modular-cover-history.json`，用于避免连续生成时出现同结构重复，并尽量避免同批反复使用同一配色。
- 连续生成多张封面时，优先使用同一输出目录或显式传入同一个历史文件：`--history covers-history.json`。如果需要复现完全不受历史影响的 seed 结果，使用 `--no-history`；如果需要重新开始一轮视觉探索，使用 `--reset-history`。
- 随机输出会额外打印 `signature=<variant>|<bg>|<fg>`、`structure=<variant>`、`color=<bg>|<fg>` 和 `dedupe=unique` / `dedupe=structure-exhausted` / `dedupe=exhausted` / `dedupe=off`，用于检查是否发生结构重复、配色重复、视觉重复或关闭了去重。
- 随机模式默认从“精选主视觉池”优先抽取，再进入扩展安全结构池兜底。精选池包含 18 个更像品牌主图形的结构，如 `hero-crescent-bite`、`hero-arched-window`、`hero-folded-leaf`、`hero-ribbon-gate`、`hero-dome-slice`、`leaf-blunt-cut`、`window-arch-blunt`、`offset-dome-blunt`、`bridge-dome-blunt`、`crescent-block-blunt` 等；扩展池包含 44 个非方向性结构。如果明确需要方向性更强的探索形态，可加 `--include-directional`，此时会把 `arrow-blunt` 纳入随机池。
- 内容感知随机只把名称/简介映射为抽象气质，不生成具象物体隐喻。例如“IP 设计”不会画角色，“亚马逊详情页”不会画购物车或商品，“PPT 设计”不会画幻灯片图标。
- 单张手动指定形态时，优先使用 `hero-crescent-bite`、`hero-arched-window`、`hero-folded-leaf`、`hero-offset-totem`、`hero-soft-monogram`、`hero-ribbon-gate`、`hero-orbit-arch`、`hero-dome-slice`、`leaf-blunt-cut`、`window-arch-blunt`、`bridge-dome-blunt`、`crescent-block-blunt` 等精选形态。旧的 `leaf-cusp`、`arch-cusp`、`quadrant-cusp`、`arrow-cusp`、`bar-circle-cusp` 只作为兼容别名保留，不应在提示词或新文档中主动使用 `cusp` 命名。
- 所有脚本内置形态都必须是无尖角安全形态：禁止三角形背景补丁、中心针尖、双尖残片、刺状负形和长尖通道。新增形态时必须先生成 PNG 回归图，确认没有极其明显的小尖角后再写入可选列表。
- 输出时需要说明当前使用的是“生图探索分支”还是“SVG/Canvas 严格分支”。

## 构图规则

- 画面比例必须是 16:9。
- 右侧主体使用“中等偏大但不贴边”的尺寸，主体实际面积占画面总面积约 18%-24%。
- 主体外接框宽度约为画布宽度的 33%，允许范围 30%-34%。
- 主体外接框高度约为画布高度的 58%，允许范围 54%-60%。
- 主体右侧外间距约为画布宽度的 11%，允许范围 10%-13%，让主体整体比旧版更有封面主视觉存在感。
- 主体顶部和底部外间距应自动均衡，避免主体天然偏上或偏下。
- 主体必须完整放在右侧安全框内，禁止贴边、越界、铺满右侧区域或随意缩放。
- 右侧主体要足够清晰，缩小到封面卡片尺寸时仍能看清轮廓。
- 左侧预留标题区，不放复杂纹样、图标、装饰碎片或高对比元素。
- 画面像品牌封面，不像 UI 截图、海报排版、贴纸插画或装饰背景。

## 字形规则

- 生成目标不是“少量形状拼贴”，而是一个复合字形：多个几何母形必须读作一个整体品牌符号。
- 使用半圆、四分之一圆、圆角矩形、矩形、叶片形、钝化斜向块面等几何母形。除非是大尺度主体轮廓，不要使用独立三角形作为负形补丁。
- 母形之间必须有结构接触：相切、共边、中心轴对齐、角点相接或布尔合并。
- 必须体现曲直对照：圆弧外轮廓连接水平或垂直直切边，避免纯自由曲线。
- 背景色负形必须承担结构作用，但只能有一个主负形：优先使用钝化短楔形切口、宽口咬合、宽缝分隔或单一结构收束。负形应该短、宽、清晰，尖点只能作为大尺度结构关系，不能变成小尖角、针尖、刺状装饰或细小三角残片。禁止用独立三角形补丁制造负形，禁止双侧沙漏形、双喇叭形、多通道切口、拖尾细缝、长通道和多个互相竞争的负形焦点。
- 宽口咬合必须保持曲线连续：上边界进入咬合口、钝化端、下边界离开咬合口应由连续贝塞尔曲线完成，避免切线突变、短竖边、补丁边、硬折角和局部锯齿感。
- 转角处需要保持自然曲率过渡：控制点应沿同一运动方向延续，避免曲线半径突然收紧，避免在咬合口上下两处出现“折一下”的视觉停顿。
- 符号应有内部骨架：可见的横向、纵向、对角或象限组织，不能像随机摆放。
- 可见母形数量可以变化，但必须保持整体字形感；禁止把“模块数量”当作唯一目标。
- 禁止小型装饰模块、孤立中心小圆点、碎片、窄条、小尖角、针尖、刺状突起、细小三角残片、装饰性细缝、复杂内部分割和过多负形通道。
- 边缘保持矢量级流畅，禁止毛边、锯齿、模糊边、暗斑、脏点、描边、投影、材质、颗粒、渐变、透明玻璃效果。
- SVG 路径应检查局部切线和曲率连续性：不要让两段曲线在宽口处以明显不同方向相接，也不要让转角半径突然缩小；不要用闭合补丁的端点直接形成咬合边。
- SVG 内置变体不得包含小型背景色三角形路径；如果需要负形，应通过宽缝、连续轮廓或钝化曲线切口实现。
- 必须明确要求 flat solid color fields、perfectly uniform background、single flat foreground fill，避免模型自动加入柔和渐变、体积光或暗角。
- 可以使用正负形挖空、咬合、镜像、旋转和切割。
- 形体必须保持纯抽象，不要变成可识别物体隐喻。

## 色彩规则

- 使用清爽明快但非荧光的背景色搭配深色纯色主体图形，背景必须是完全均匀的纯色，主体填充也必须完全均匀。
- 每张图控制在 2-3 个主色。
- 推荐背景：粉蓝、奶油黄、薄荷绿、珊瑚橙、玫瑰粉、薰衣草紫、天空蓝、鼠尾草绿、杏桃色、浅青绿、陶土色等中低饱和色。
- 推荐主体：深蓝、墨绿、酒红、深紫、橄榄棕、棕黑、深青、深莓色等稳定深色。
- 避免复杂渐变、金属质感、摄影光影和多色彩虹式拼贴。
- 随机色板必须从非荧光现代平面色系中抽取，保持“清爽背景 + 深色主体”的二色结构。随机模式内置 24 组去荧光色板，并优先避开同批已使用配色；如果当前 profile 的色板已撞色，会进入全局色板兜底。不要让随机模式产生多色拼贴、渐变、荧光色、霓虹色、酸性色或材质感。
- 内容感知随机可识别的倾向包括：`presentation`、`motion-design`、`ui-design`、`japanese-web`、`user-research`、`market-research`、`brand`、`ip-character`、`ecommerce`、`data`、`writing`、`technical` 和 `general`。这些倾向只影响安全形态池和色板选择，不改变无文字、无拟物、无尖角的底层规则。

## 默认提示词

正向提示词：

```text
16:9 horizontal abstract geometric cover image, bold modular geometry, restrained but confident pure abstract compound glyph placed inside a right-side safe area, symbol covers about 18-24 percent of the total canvas area, symbol bounding box is about 33 percent of canvas width and 58 percent of canvas height, keep about 11 percent canvas-width right margin and balanced top and bottom margins, glyph shifted slightly left compared with a typical right-edge composition, clean empty space on the left 38-45 percent for future title, strict flat vector poster style, perfectly uniform clean non-fluorescent solid color background, single perfectly uniform flat dark foreground fill, compound glyph built from large geometric primitives, primitives must touch structurally through tangency shared edges axis alignment or boolean union, strong curve-and-straight contrast, rounded arcs ending in straight horizontal or vertical cuts, exactly one structural background-color negative-space cutout, blunt short broad wedge cut or wide negative bite or wide structural gap only, integrated into the main silhouette as one continuous smooth curve, smooth tangent and curvature continuity around the bite, gradual radius transition at bite corners, no overlay patch edge, no small triangular negative-space patch, no pin-sharp point, no tiny spike, no small triangular sliver, negative space must stop quickly and must not extend into a long slit, no hourglass negative space, no double-sided funnel cutout, no multiple negative-space channels, no trailing thin seam, no long channel, visible internal axis or quadrant structure, fresh but not neon background, dark solid foreground shape, vector-smooth clean hard edges, minimal, brand identity graphic, no text
```

负向提示词：

```text
text, letters, words, people, animals, realistic object, photo, 3D render, gradient, soft gradient, radial gradient, lighting effect, glow, vignette, shadow, texture, grain, dark spots, stains, blotches, uneven fill, blurry edges, jagged edges, fuzzy outline, random collage, loose floating pieces, decorative small parts, isolated center dot, thin decorative gaps, tiny spikes, pin-sharp points, small triangular slivers, thorn-like protrusions, sharp decorative notches, patch-like cutout edge, short vertical bite edge, kinked curve, broken tangent, abrupt curvature change, sudden tight radius corner, complex internal divisions, too many unrelated negative spaces, hourglass negative space, double-sided funnel cutout, multiple negative-space channels, trailing thin seam, long slit, long channel, extended narrow cut, oversized symbol, edge-to-edge symbol, glassmorphism, complex illustration, icon set, UI screenshot, mascot, literal metaphor, cluttered background
```

中文说明：

```text
横版 16:9 抽象几何封面图，右侧安全框内放置一个中等偏大但不贴边、克制而有存在感的纯抽象复合字形，主体实际面积约占画面总面积 18%-24%，主体外接框约占画布宽度 33%、画布高度 58%，右侧保留约 11% 画布宽度外间距，上下外间距保持均衡，左侧 38%-45% 保留干净标题区。使用严格平面矢量风格、现代主义网格构图。主体由大几何母形通过相切、共边、轴线对齐、角点相接或布尔合并形成整体字形，必须体现曲直对照、单一背景色负形、钝化短楔形切口或宽口咬合和内部骨架；负形必须短、宽、清晰，并整合进主体轮廓成为连续曲线，咬合口上下转角需要保持切线连续和自然曲率过渡，不能用背景色补丁覆盖出切口，不能延伸成长缝或拖尾通道，不能出现小尖角、针尖、刺状突起、细小三角残片、短直边、补丁边、硬折角或半径突然收紧的转角。禁止双侧沙漏形负形、双喇叭形切口、多通道负形、随机拼贴、漂浮元素、孤立中心小圆点、装饰性细缝和复杂内部分割。背景必须是完全均匀、清爽明快但非荧光的纯色，主体必须是单一深色纯色填充，边缘必须流畅干净，无暗斑、无脏点、无模糊边。画面简洁、品牌感强、无文字、无渐变、无光影。
```

## 输出格式

每次输出使用以下结构：

```markdown
**正向提示词**
...

**负向提示词**
...

**设计检查点**
- 16:9 横版
- 主体在右侧安全框内
- 主体面积约占画面 18%-22%
- 上、下、右都有稳定外间距
- 右侧外间距约 11%，主体比旧版更有封面主视觉存在感
- 复合字形，而不是随机形状拼贴
- 有曲直对照、结构接触、单一背景色负形和内部骨架
- 负形为钝化短楔形或宽口咬合，无小尖角、针尖和细小三角残片
- 边缘流畅，无暗斑、无脏点
- 左侧可放标题
- 纯抽象几何
- 无文字、无拟物、无 3D、无纹理
```

## 测试与返工规则

生成后按以下标准判断：

- 如果出现文字、字母、数字或具体物体，判定为失败，重新生成。
- 如果主体不在右侧安全框内、贴边、越界、铺满右侧区域或左侧无法放标题，判定为失败，重新生成。
- 如果主体面积明显小于 16% 或大于 26%，判定为尺寸偏差；下一轮提示词必须强调 18%-24% total canvas area、restrained but confident glyph、right-side safe area、11% right margin、balanced top and bottom margins。
- 如果主体读起来像随机拼贴、松散漂浮元素或图形零件堆叠，判定为字形语法失败；下一轮提示词必须强调 compound glyph、structural tangency、shared edges、axis alignment、curve-and-straight contrast、structural negative space。
- 如果主体缺少曲直对照、结构接触、单一背景色负形、钝化结构收束或内部骨架，判定为风格理解失败；下一轮提示词必须围绕这些关系重新生成，而不是只限制模块数量。
- 如果负形出现双侧沙漏形、双喇叭形、多通道切口、长缝延伸、拖尾细缝或多个互相竞争的焦点，判定为负形失败；下一轮提示词必须强调 exactly one structural negative-space cutout、blunt short broad wedge cut、wide structural gap only、no long slit、no trailing seam。
- 如果出现小尖角、针尖、刺状突起或细小三角残片，判定为局部特征失败；下一轮提示词必须移除 cusp、sharp point、arrow tip、triangular notch 等尖点语义，改成 blunt broad wedge、wide negative bite、wide structural gap、no pin-sharp point、no tiny spike、no small triangular sliver。SVG/Canvas 分支必须删除独立三角形补丁，或给尖端加入足够大的最小宽度。
- 如果宽口咬合处出现短直边、补丁边、硬折角、切线突变或曲线断裂感，判定为曲线连续性失败；SVG/Canvas 分支必须把咬合口改为主体轮廓的一段连续贝塞尔曲线，不再使用背景色补丁覆盖。
- 如果转角处看起来不自然、不顺滑或像被折了一下，即使没有硬角，也判定为曲率连续性失败；SVG/Canvas 分支应使用连续控制柄或 `S` 平滑贝塞尔命令，并放大转角半径。
- 如果一个新形态虽然没有尖角但明显削弱复合字形感，允许保留为探索产物，但不能列为最终交付优先形态；优先继续打磨 `hero-crescent-bite`、`hero-arched-window`、`hero-folded-leaf`、`hero-ribbon-gate`、`hero-dome-slice` 等精选主视觉路线。
- 如果出现孤立中心小圆点、碎片、装饰性细缝、复杂内部分割或过多负形通道，判定为复杂度失败。
- 如果图形边缘不流畅，或主体内部出现暗斑、脏点、噪声、明暗不均，判定为边缘与填充质量失败；下一轮提示词必须强调 vector-smooth edges、perfectly even fill、no stains、no dark spots、no uneven fill。
- 如果出现明显渐变、暗角、光晕、阴影、材质或体积感，判定为风格偏差；下一轮提示词必须加重 perfectly uniform solid color background、single flat foreground fill、strict two-color vector poster、no gradients、no lighting effects。
- 如果连续两轮仍出现渐变或光影，但用户需要严格纯平面结果，应切换到 SVG/Canvas 严格分支生成最终封面，再按需导出 PNG。
- 如果同批或连续生成产物在结构池未耗尽前出现相同 `variant`，判定为结构去重失败；优先检查是否使用了不同输出目录、不同 `--history` 文件，或是否误加了 `--no-history`。如果 `dedupe=structure-exhausted`，说明结构池已用尽，此时只保证 `variant + bg + fg` 尽量不重复。
