# Liyuu 非官方应援主页

[在线浏览](https://siyuanlin1109.github.io/project_liyuu_web/) · [音乐作品](https://siyuanlin1109.github.io/project_liyuu_web/#music) · [应援便笺](https://siyuanlin1109.github.io/project_liyuu_web/#support)

**从上海出发，把喜欢唱给世界听。** 这份 Web 课程作品用一个单页网站串起 Liyuu 从 Cosplayer 到歌手、声优的经历。沿着时间线可以回顾她的出道和巡演，也可以从《Love Live! Superstar!!》中的唐可可认识她。

## 浏览指南

| 页面区域 | 可以看到或体验的内容 |
| --- | --- |
| 首页、关于 | 人物照片、个人资料，以及按北京时间计算的 1 月 9 日生日倒计时 |
| 轨迹 | 从上海起步到登上巡演舞台的经历，时间线随阅读进度延伸 |
| 音乐 | 按发行时间倒序排列的 13 部精选作品，附官方完整唱片目录入口 |
| 角色 | 唐可可的角色档案、配音经历和企划官网入口 |
| 瞬间 | 点击「向阳的片刻」查看大图，阅读应援手记。另有两张卡片[待补充媒体链接](#预留的图片与视频链接) |
| 应援 | YuU Koi Days 粉丝俱乐部介绍、官方社交账号和三色便笺墙 |

**背景音乐**　左下角的播放器独立播放《倒映眼底的彩》，可暂停、继续和拖动进度。若浏览器拦截自动播放，点击唱片即可。音乐作品列表仅展示发行信息，点击作品不会切歌。

**应援便笺**　每张便笺最多 80 个字符，保留最近 40 张，可逐张删除。便笺通过 `localStorage` 保存在当前浏览器中，其他访客看不到。浏览器禁用本地存储时，便笺仅在本次页面打开期间保留。

## 预留的图片与视频链接

[「瞬间」区域](https://siyuanlin1109.github.io/project_liyuu_web/#moments)有 **2 处待补充**。在 [index.html](./index.html) 中搜索 `data-src=""` 即可依次找到。留空时，点击卡片会提示链接尚未填写。

| 状态 | 卡片 | 源码位置 | 需要填写的内容 | 点击效果 |
| --- | --- | --- | --- | --- |
| **待补视频** | VIDEO 01 · 《Soaring Heart》Music Video | [第 603 行](./index.html#L603) · `.moment--video-main` | 官方 MV 的完整播放页链接 | 在新标签页打开视频 |
| **待补图片** | PHOTO 02 · 幕后片刻 | [第 622 行](./index.html#L622) · `.moment--placeholder` | 图片直链或本地相对路径 | 在页面内弹出大图 |

### 填写与检查

1. **视频**　将播放页网址粘贴到视频按钮的 `data-src` 引号内。视频封面由按钮内的 `<img>` 单独控制，当前与首页共用 `image/goodgirl.jpg`。如需更换封面，只修改这张卡片内的 `<img src="…">`。
2. **图片**　如果新增的文件名为 `backstage.jpg`，将它放进 `image/`，再把图片按钮改为 `data-src="./image/backstage.jpg"`。可通过 `data-title` 修改大图标题，用 `data-caption` 添加说明。填入链接后，卡片仍保留文字版式，点击才显示照片。
3. **更新卡片文字**　填好对应链接后，手动改掉「视频位预留」「图片位预留」和「等一张照片」等提示。打开页面，分别点击两张卡片，确认视频能跳转、图片能放大。使用本地图片时记得一并提交文件。

**PHOTO 01 · 向阳的片刻** 已连接到 `./image/goodgirl.jpg`。若单独替换这张照片，请同步更新卡片内的缩略图 `src`、按钮的 `data-src` 和 `data-caption`。

## 本地运行与维护

项目使用原生 HTML、CSS 和 JavaScript，无需安装依赖或构建。下载完整项目后，保留目录结构，双击 [index.html](./index.html) 即可在浏览器中预览。播放背景音乐需要浏览器支持 FLAC。

```text
project_liyuu_web/
├── index.html          # 页面结构、文案、作品列表和媒体链接
├── css/style.css       # 页面布局、响应式样式和动画
├── js/main.js          # 导航、倒计时、播放器、图片灯箱和便笺墙
├── image/
│   ├── favicon.svg     # 网站图标
│   └── goodgirl.jpg    # 首页照片、PHOTO 01 和视频封面
├── music/
│   └── 倒映眼底的彩 - Liyuu.flac
└── README.md
```

- **修改作品列表**　编辑 `index.html` 中的 `.release-list`，同步更新作品名称、类型和发行年月。
- **更换背景音乐**　更新 `#bg-music` 的 `src`、播放器显示的曲名和按钮标签，并同步修改 [js/main.js](./js/main.js) 中的曲名提示。
- **导航与无障碍**　导航会随滚动高亮当前区域。按 `Esc` 可关闭移动端菜单或图片灯箱。页面会根据系统的减少动态效果偏好调整动画。

## 资料来源与声明

人物经历与音乐资料参考 [Liyuu 官方简介](https://liyuu0109.com/biography/)、[官方唱片目录](https://liyuu0109.com/discography/) 和 [萌娘百科 · Liyuu](https://mzh.moegirl.org.cn/Liyuu)。角色相关信息可查阅 [《Love Live! Superstar!!》企划官网](https://www.lovelive-anime.jp/yuigaoka/)。

本站为非官方粉丝学习作品，仅供学习与交流，与 Liyuu 本人、所属事务所及官方组织无关。图片、音乐和引用资料的版权归各自权利人所有。
