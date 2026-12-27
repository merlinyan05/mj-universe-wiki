# README 视觉素材

- 文件：[MJ 宇宙封面](images/mj-universe-cover.png)。
- 创作日期：2026-11-02。
- 来源：本项目通过 Agnes Image API 生成，模型 `agnes-image-2.5-flash`，16:9、2K；中文副标题校正仍出现错字，最终改用英文副标题。
- 内容：灭霸、小浣熊和钢铁侠在教室中围绕设定集互动，黑板的关系网络呼应人物关系与平行宇宙。
- 用途：README 的同人视觉封面，不是原片截图或设定考据证据。
- 权利说明：第三方角色形象与商标仍依照[第三方资料说明](../ATTRIBUTION.md)处理；本仓库的 CC 许可不授予第三方角色权利。

人物三视图与多视图目前以外链整理在[人物档案](../characters/README.md#外观参考)，没有新增图片本体；此封面也不作为角色三视图或统一定装使用。

## 离线版人物图鉴

[离线图鉴的插图说明](../offline/README.md#插图来源)列出了同学录版的[黑板与课桌](images/atlas/campus/board.webp)、五张短剧人物照、三张场景图和 25 张新绘人物图的制作方式与对应条目。[同学录预览](images/atlas/preview.webp)是本项目 v1.0.0 绿巨人人物页的浏览器截图，供发行页与图鉴说明展示。自制配图只用于社区阅读版展示，不作为原片证据。角色与商标仍归相应权利人。

## Star 增长曲线

[Star 增长曲线](images/star-history.png)用于 README 的「支持这个设定集」，横轴为距首颗 Star 的天数。[GitHub Actions](../.github/workflows/star-history.yml) 每天获取 [Star History](https://www.star-history.com/#merlinyan05/mj-universe-wiki&Timeline) 的深色时间线，[渲染脚本](../scripts/render_star_history.py) 减弱红线与坐标轴的手绘抖动后生成 PNG，并保留原服务署名。拉取或渲染失败时沿用上一张图。Star History 项目采用 [MIT 许可证](https://github.com/star-history/star-history/blob/main/LICENSE)，原图的第三方元素仍归各权利人。

## 初始生成提示词

```text
Use case: ads-marketing. Asset: photographic hero cover for a community open-source MJ Universe fan-fiction setting wiki on GitHub. Create a polished, humorous cinematic photograph, landscape 16:9, full-bleed, immediately readable at README width. Scene: a sunlit Chinese high-school classroom after class, wood desks, worn green chalkboard, warm window light, subtle purple and gold accents. Three adult fictional Marvel characters share one desk in a candid, believable group interaction: in the middle Thanos in his familiar gold-and-dark armor is earnestly writing in an open thick setting encyclopedia; on his left, small Rocket Raccoon stands on the adjacent desk and holds up a smartphone for Iron Man to see; on his right, Iron Man with red-gold armor and raised faceplate leans toward Rocket, trying to suppress a mischievous grin. Their eyes and gestures must connect: Rocket and Iron Man are sharing secret information and exchanging a knowing look, while Thanos notices them with a proud but embarrassed sideways glance. All three remain in the SAME coherent classroom space, natural body scale, hands and paws anatomically clear, no isolated portrait panels. The open encyclopedia and several sticky notes visually suggest shared lore, character relationships and parallel universes. On the chalkboard behind them, a tasteful hand-drawn branching network of stars, circles and connected character silhouettes hints at multiple universes and community contributions; keep these abstract with no illegible small writing. Composition: generous clear upper third for beautiful legible title typography integrated naturally with the chalkboard, group interaction in middle/lower two-thirds, no cropped faces. Exact title in large ivory chalk-like editorial lettering: 'MJ UNIVERSE WIKI'. Exact single Chinese subtitle beneath it: '全网首个开源 MJ 宇宙设定集'. Only these two text lines; render Chinese characters accurately. Style: high-end cinematic live-action fan-comedy still, tactile skin and fur, realistic armor reflections, warm inviting colors, detailed but uncluttered, funny expressions rather than an epic battle pose. No Marvel studio logo, no platform watermark, no usernames, no QR code, no extra captions, no unrelated characters.
```

## 最终英文副标题修改提示词

```text
Edit this README hero photo. Keep all three characters, classroom, desks, books, lighting, framing and the large title MJ UNIVERSE WIKI. Remove the ENTIRE smaller Chinese subtitle line from the chalkboard. Replace that subtitle with this exact English text in crisp cream-colored sans-serif uppercase letters: OPEN SOURCE COMMUNITY WIKI. Center that English subtitle beneath the large title. There must be NO Chinese characters anywhere on the chalkboard. It is essential that the entire previous Chinese line is gone, including every incorrect character. Keep everything else unchanged. No new objects, no watermark.
```
