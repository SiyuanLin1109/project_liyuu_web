# Liyuu · 黎狱 非官方应援主页

一个以歌手、声优 **Liyuu** 为主题的单页网站。页面采用暖米色、深海青、珊瑚红与晴空蓝的编辑式视觉风格，内容参考 Liyuu 官方公开资料及萌娘百科。

## 打开方式

直接双击 **HOME.html** 即可在浏览器中打开。项目不需要安装依赖、不需要构建，也没有使用外部字体、图标库或 CSS 框架。

## 文件结构

```text
Project_LiJia/
├─ HOME.html              # 页面结构与全部文案
├─ css/
│  └─ style.css           # 全部样式、响应式与动画
├─ js/
│  └─ main.js             # 全部交互逻辑
├─ music/
│  └─ 倒映眼底的彩 - Liyuu.flac  # 悬浮播放器音源
├─ image/
│  ├─ goodgirl.jpg        # 当前使用的人物照片
│  └─ favicon.svg         # 网站小图标
└─ README.md
```

CSS 与 JS 均已从 HTML 中分离，HTML 内没有 `style=""` 或内联事件代码。

## 页面内容

| 区块 | 内容 |
| --- | --- |
| 首页 Hero | Liyuu 主视觉、人物照片、身份标签与关键资料 |
| 01 关于 | 本名、中文艺名、出身、职业、语言、所属等信息 |
| 02 轨迹 | 从上海起步、cosplayer 经历、歌手与声优出道、个人演唱会与巡演的时间线 |
| 03 音乐 | 13 部精选作品，按发行年月倒序列出名称与类型，列表不播放音频 |
| 04 角色 | 唐可可角色档案、声优经历与角色资料 |
| 05 瞬间 | 图片灯箱、视频位预留、应援手记与幕后图片位 |
| 06 应援 | 官方粉丝俱乐部介绍、官方社交链接与本地应援便笺墙 |

## 交互功能

- 固定导航、滚动阅读进度条、滚动时高亮当前区块
- 移动端汉堡菜单：支持点击遮罩、按 `Esc` 关闭，选择锚点后自动收起
- 元素进入视口时的渐显动画，支持 `prefers-reduced-motion`
- 经历时间线随滚动填充渐变进度线
- 左下角的悬浮播放器独立播放《倒映眼底的彩》，可暂停、继续或拖动进度。打开页面会尝试有声播放，若浏览器拦截，请点击唱片或“点击播放”。
- 窄屏下生日倒计时默认收起，展开时播放器只保留播放或暂停按钮。
- 点击人物照片打开原生 `<dialog>` 图片灯箱，支持 `Esc`、关闭按钮与遮罩关闭
- 应援便笺墙：表单校验、字符计数、三种便笺颜色、`localStorage` 本地保存与删除
- 按钮状态、弹窗、提示和表单错误均补充了相应的无障碍属性
- 已针对 320px–1920px 的视口宽度做响应式适配

## 如何修改音乐、图片和视频

### 1. 音乐作品与背景音乐

在 `HOME.html` 的 `.release-list` 中编辑作品名称、类型与发行年月。列表与播放器相互独立，修改列表不会切换音源。

如需更换背景音乐，请同步更新 `#bg-music` 的 `src`、播放器显示的曲名，以及 `HOME.html` 和 `js/main.js` 中对应的按钮和提示文案。

### 2. 视频位置

在 `HOME.html` 中找到 `.moment--video-main`：

```html
<button class="moment moment--video-main reveal" type="button"
        data-media-type="video"
        data-src=""
        data-title="《Soaring Heart》Music Video">
```

把 `data-src=""` 填入视频链接（例如 YouTube 或 bilibili 链接），点击封面会直接在新标签页打开。

### 3. 图片位置

- **灯箱大图**：`.moment--photo` 上的 `data-src="./image/goodgirl.jpg"` 决定灯箱打开的图片。想换首页和灯箱照片，可替换 `image/goodgirl.jpg`，或同时修改 Hero 图片与灯箱的 `src` / `data-src`。
- **幕后图片占位卡**：`.moment--placeholder` 上的 `data-src=""` 填入图片链接后，点击会打开灯箱；`data-title`、`data-caption` 可一并修改标题与说明。
- **图片 `alt`**：替换为真实活动照或角色图时，请同步更新 `alt` 文案，写清人物、场景或用途。

### 4. 唐可可角色立绘

目前角色区使用 CSS 排版的文字档案卡，不依赖外部图片。如需换成角色立绘，可将 `.keke-card__art` 内的装饰元素替换为 `<img src="..." alt="唐可可角色立绘">`，并保留 `.keke-card` 的边框、标题与底部资料，或根据立绘比例微调 `.keke-card__art` 的高度即可。

## 内容参考

- [Liyuu 官方网站 · BIOGRAPHY](https://liyuu0109.com/biography/)
- [Liyuu 官方网站 · DISCOGRAPHY](https://liyuu0109.com/discography/)
- [萌娘百科 · Liyuu](https://mzh.moegirl.org.cn/Liyuu)

音乐区节选了 2020 至 2026 年的代表作品，完整目录见官网。

> 本站为粉丝学习作品，与 Liyuu 本人、所属事务所及任何官方组织无关。图片与文字版权归原作者及相应权利方所有。
