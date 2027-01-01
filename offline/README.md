# MJ 宇宙图鉴 · 复联一班同学录

读取本仓库的人物、关系、宇宙、梗与出处条目，编译出可双击打开的独立网页。同时生成含署名与许可的 ZIP。读者无需安装软件或启动本地服务，查看原视频及站外参考链接时才需要联网。

![同学录预览，绿巨人举起辣条，黑寡妇转头看他](../assets/images/atlas/preview.webp)

[下载离线图鉴 ZIP](https://github.com/merlinyan05/mj-universe-wiki/releases/latest/download/MJ-Universe-Campus.zip) 后解压，双击 `index.html` 阅读。

## V2 读什么

- 从[蚁人的毕业照](../sources/R376.md)、[查手机后的同学聚餐](../sources/R390.md)和[高数换卷](../sources/R391.md)读起。离线版在「经典梗库」的「追梗笔记」里提供这三条入口。
- 关系图新增八组片例，包括星爵和卡魔拉的迎亲、火箭用蚁人定位灭霸、贾维斯替灭霸发卷。人物仍用原有的 30 份档案和配图，关系只对应标明的作者版本。
- [发行记录](https://github.com/merlinyan05/mj-universe-wiki/releases)保留旧版。换文件夹后，原来的本地收藏可能不会自动带过来。

## 从源码构建

在仓库根目录用 Python 3.9 或更高版本运行以下命令。构建只使用标准库，默认输出到同级 mj-wiki-dist 目录，避免将压缩包混入资料库。

```sh
python3 scripts/check_docs.py
python3 -m unittest discover -s tests
python3 scripts/build_offline.py
```

可用 `--out 目录` 指定输出位置。构建不创建 Git 标签，也不上传任何内容。

首页借用[复联一班](../sources/R228.md)的校园意象，将不同故事里的人物编成一本同学录。点照片可查看原比例图片及来源，点下方点名册、按左右方向键或在触屏上横滑可换人。按 `/` 搜索，按 Esc 返回。照片上的手写批注为编者配文。人物所属故事和关系请以各条目中的分支与片例为准。

## 更新

- 正文和搜索索引来自 Markdown。更新条目后重新编译即可。
- [profiles.json](profiles.json) 按档案文件名保存每个人物的导读、检索标签、分支与来源。[edges.json](edges.json) 的 ab 表示从 a 的角度看 b 的身份，ba 反向。导读和关系均是有出处的精选例子，文内链接可回到各作者版本。
- 新增人物时同步提供导读、WebP 人物照和有出处的关系，并在本页登记插图来源。
- 通过浏览器本地存储保留收藏，受浏览器的本地文件权限限制。换设备、路径或浏览器后可能需要重新收藏。
- [campus.json](campus.json) 记录自制照片的文件名、焦点和配文。focus 的三项依次为脸部中心横坐标、纵坐标和脸宽，分别按原图宽度、高度、宽度归一化。首页、缩略图和关系图共享这些参数。附图可用 pair 选取一位有直接关系的人物，或用 extra 和 note 提供独立场景及配文。构建只从仓库的校园配图目录读取 WebP 图片。
- 题字由 [hand.css](hand.css) 内嵌 Ma Shan Zheng 简体中文子集，来自 @fontsource/ma-shan-zheng 6.0.0，按 SIL OFL 1.1 使用，版权声明和许可全文随样式一同打包。未覆盖文字回退到本机字体。

## 插图来源

人物识别图用于同学录、点名册、关系图和分支导航。下列图片均为本项目的校园同人创作，不含调研时查阅的其他作者原片截图。角色服装、道具和编者配文服务于人物辨识，不能充当片内证据。图鉴采用不同作者的情节，角色未必在同一个班。第三方角色、形象及商标权利归各权利人，详见[署名说明](../ATTRIBUTION.md)。

### 自制短剧剧照

五张人物照和三张场景图来自项目用 Agnes Video 2.5 Flash 制作的校园短剧，选取单帧后转为 WebP。贾维斯的形象采用无人战甲，另见下方新绘人物表。

| 人物档案 | 自制人物照 | 旁页配图 |
| --- | --- | --- |
| [灭霸](../characters/灭霸.md) | [校服版灭霸](../assets/images/atlas/campus/thanos.webp) | [教室里的三人](../assets/images/atlas/campus/group.webp) |
| [小浣熊](../characters/小浣熊.md) | [火箭看手机](../assets/images/atlas/campus/rocket.webp) | [课间交谈](../assets/images/atlas/campus/friends.webp) |
| [钢铁侠](../characters/钢铁侠.md) | [托尼](../assets/images/atlas/campus/tony.webp) | 同灭霸 |
| [古一](../characters/古一.md) | [老师拿着名单](../assets/images/atlas/campus/ancient.webp) | 同小浣熊 |
| [奇异博士](../characters/奇异博士.md) | [博士在教室](../assets/images/atlas/campus/strange.webp) | [夜晚](../assets/images/atlas/campus/night.webp) |

### 新绘人物

本项目用 Agnes Image 2.5 Flash 为其余 25 位人物逐张生成竖幅人物图，取上表的校服灭霸和托尼作光线、教室与衣着参考。初稿中出现的服装与角色识别问题用同一模型修订，选定版本按原比例保存为 WebP。下列情节链接说明配文的灵感，链接中的原片没有用作生图输入。星爵的配文来自观众接龙。

| 人物档案 | 配图及同学录批注 | 情节参考 |
| --- | --- | --- |
| [绿巨人](../characters/绿巨人.md) | [新同桌，来根辣条？](../assets/images/atlas/campus/hulk.webp) | [R330](../sources/R330.md) |
| [雷神](../characters/雷神.md) | [锤子给我爸打电话了](../assets/images/atlas/campus/thor.webp) | [R320](../sources/R320.md) |
| [美国队长](../characters/美国队长.md) | [当年全班就六个人](../assets/images/atlas/campus/captain.webp) | [R284](../sources/R284.md) |
| [蜘蛛侠](../characters/蜘蛛侠.md) | [周末送餐，赚点辣条钱](../assets/images/atlas/campus/spidey.webp) | [R82](../sources/R82.md) |
| [蚁人](../characters/蚁人.md) | [我一直坐你旁边啊](../assets/images/atlas/campus/antman.webp) | [R285](../sources/R285.md) |
| [灭建国](../characters/灭建国.md) | [这学期我亲自陪读](../assets/images/atlas/campus/jianguo.webp) | [R330](../sources/R330.md) |
| [灭国栋](../characters/灭国栋.md) | [谁知道我乖孙要的扎啤是啥](../assets/images/atlas/campus/guodong.webp) | [R239](../sources/R239.md) |
| [贾维斯](../characters/贾维斯.md) | [老师，托尼听得清](../assets/images/atlas/campus/jarvis.webp) | [R272](../sources/R272.md) |
| [毁灭博士](../characters/毁灭博士.md) | [谁让军团抓绿衣服的？](../assets/images/atlas/campus/doom.webp) | [R283](../sources/R283.md) |
| [命运博士](../characters/命运博士.md) | [电影赏析课不准录像](../assets/images/atlas/campus/fate.webp) | [R312](../sources/R312.md) |
| [尼克·弗瑞](../characters/尼克·弗瑞.md) | [英语办公室在隔壁](../assets/images/atlas/campus/fury.webp) | [R295](../sources/R295.md) |
| [洛基](../characters/洛基.md) | [今天班里有两个洛基](../assets/images/atlas/campus/loki.webp) | [R295](../sources/R295.md) |
| [星爵](../characters/星爵.md) | [谁把家谱写成游戏库了](../assets/images/atlas/campus/quill.webp) | [R06](../sources/R06.md) |
| [格鲁特](../characters/格鲁特.md) | [留给你一张纸条和一根树枝](../assets/images/atlas/campus/groot.webp) | [R228](../sources/R228.md) |
| [卡魔拉](../characters/卡魔拉.md) | [爸又讲起妈妈当年的事了](../assets/images/atlas/campus/gamora.webp) | [R76](../sources/R76.md) |
| [黑寡妇](../characters/黑寡妇.md) | [这回能换个新杯子了吧](../assets/images/atlas/campus/widow.webp) | [R330](../sources/R330.md) |
| [金刚狼](../characters/金刚狼.md) | [体育老师也来看电影了](../assets/images/atlas/campus/logan.webp) | [R286](../sources/R286.md) |
| [死侍](../characters/死侍.md) | [谁又在喊我爸斯罗木](../assets/images/atlas/campus/deadpool.webp) | [R166](../sources/R166.md) |
| [蝙蝠侠](../characters/蝙蝠侠.md) | [等等，刚才叫他什么？](../assets/images/atlas/campus/batman.webp) | [R320](../sources/R320.md) |
| [超人](../characters/超人.md) | [垃圾桶里有垃圾，扣分](../assets/images/atlas/campus/superman.webp) | [R88](../sources/R88.md) |
| [绿灯侠](../characters/绿灯侠.md) | [这包辣条是野生的](../assets/images/atlas/campus/lantern.webp) | [R298](../sources/R298.md) |
| [MJ与胖蜘蛛侠](../characters/MJ与胖蜘蛛侠.md) | [你俩接着跳，我拎着包呢](../assets/images/atlas/campus/mj.webp) | [R337](../sources/R337.md) |
| [小丑](../characters/小丑.md) | [厨神冠军，奖金七块八](../assets/images/atlas/campus/joker.webp) | [R192](../sources/R192.md) |
| [奥创](../characters/奥创.md) | [这枚芯片，够托尼忙的](../assets/images/atlas/campus/ultron.webp) | [R178](../sources/R178.md) |
| [幻视](../characters/幻视.md) | [幻建业是我爸](../assets/images/atlas/campus/vision.webp) | [R174](../sources/R174.md) |

### 校园背景

[教室黑板与课桌](../assets/images/atlas/campus/board.webp) 由内置 imagegen 生成，转存为 WebP，作为同学录的底图。人物、文字与操作控件均独立排版。使用的提示词如下。

```text
Create a single ultra high resolution, straight-on photograph of the blank school blackboard from a real Chinese middle school, landscape aspect 16:10, 2400 x 1500. This is a full-bleed horizontal flat background texture with a very precise layout. No people, NO writing, no icons, no graphics, no text or numbers. The entire top 78 percent of the image is the surface of a matte DARK muted forest-green slate chalkboard, erased, with dusty soft chalk streaks and faint swirls barely visible, a subtle real weathered chalk grain. Board extends past the top and side edges, absolutely NO top or side frame. Moody, subtle natural indirect daylight brighter at the right, a faint slanting soft beam of warm sun coming in from a high classroom window off-screen right grazing the board along the right third only. At EXACTLY 78% from the top a horizontal slim worn honey brown wooden chalk ledge across full width, about 3% of image height, with tiny broken pieces of dusty white and yellow chalk resting on its top, and an old small rectangular felt eraser at the far right on it. The bottom 19 percent of the whole photo below the ledge is a foreground tabletop of scratched golden honey-colored old wood school desk in soft dappled natural sunlight, it must show only the horizontal wood grain table surface, no furniture legs or wall. The tabletop goes all the way from immediately below the ledge to bottom edge, fills full width. No other objects. The blackboard is empty to use as a writing background. Restrained nostalgic, cinematic, tactility of real enamel, chalk and wood, 35mm film still. Do not add white borders, lettering, graffiti or drawings.
```
