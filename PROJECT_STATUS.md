# 陈译民摄影网站 — 项目状态文档

> 本文档记录了项目的当前状态、文件结构、已实现功能和设计决策，供未来对话快速恢复上下文使用。


## 一、项目概述

| 项目信息 | 内容 |
|---------|------|
| **项目名称** | 陈译民 · 摄影作品网站 |
| **技术栈** | Astro 7 + TypeScript + CSS + Sharp + Masonry |
| **项目路径** | `D:\HTML\Mysite\` |
| **当前状态** | 首页、摄影、草图、设计、艺术、关于页面均已完成；导航栏移动端汉堡菜单已完成 |
| **最后更新** | 2026-11-10 |


## 二、文件结构
D:\HTML\Mysite
├── public
│ └── assets
│ ├── icons
│ │ ├── logo.svg
│ │ ├── logo-name.png
│ │ ├── arrow-left.svg
│ │ └── arrow-right.svg
│ └── images
│ ├── hero\ ← 首页轮播
│ │ ├── home-photography.jpg
│ │ ├── home-photography.txt
│ │ ├── home-design.jpg
│ │ ├── home-design.txt
│ │ ├── home-artwork.jpg
│ │ ├── home-artwork.txt
│ │ ├── home-sketch.jpg
│ │ └── home-sketch.txt
│ ├── about\ ← 关于页照片
│ │ ├── portrait-desktop.jpg
│ │ └── portrait-mobile.jpg
│ └── portfolio
│ ├── photograph\ ← 摄影作品
│ ├── sketch\ ← 草图作品
│ ├── design\ ← 设计作品
│ └── artwork\ ← 艺术作品
│
├── scripts
│ └── generate-thumbnails.js ← 图片生成脚本
│
├── src
│ ├── components
│ │ ├── Navbar.astro
│ │ ├── Footer.astro
│ │ ├── Gallery.astro
│ │ └── Lightbox.astro
│ │
│ ├── content\ ← 项目数据
│ │ ├── design
│ │ │ └── xxx
│ │ │ └── index.md
│ │ └── artwork
│ │ └── xxx
│ │ └── index.md
│ │
│ ├── layouts
│ │ └── BaseLayout.astro
│ │
│ ├── pages
│ │ ├── index.astro
│ │ ├── photograph.astro
│ │ ├── sketch.astro
│ │ ├── about.astro
│ │ ├── design
│ │ │ ├── index.astro
│ │ │ └── [projectId].astro
│ │ ├── artwork
│ │ │ ├── index.astro
│ │ │ └── [projectId].astro
│ │ └── api
│ │ └── images
│ │ └── [folder].js
│ │
│ ├── css
│ │ ├── base.css
│ │ └── components.css
│ │
│ └── utils
│ ├── loadCaption.js
│ ├── gallery.ts
│ ├── lightbox.ts
│ └── getProjects.ts
│
├── astro.config.mjs
├── package.json
└── PROJECT_STATUS.md


## 三、已实现功能清单

### 3.1 首页 (`index.astro`)

| 功能 | 状态 | 说明 |
|------|------|------|
| 轮播切换 | ✅ | 点击箭头/键盘左右键切换 |
| 说明文字从 txt 读取 | ✅ | 复用全局 `.caption` 样式 |
| 左右箭头 SVG | ✅ | 无背景无边框 |
| 键盘控制 | ✅ | 左右方向键 |
| 图片固定高度 | ✅ | `height: 85vh` |
| 图片裁剪 | ✅ | `object-fit: cover` |
| **点击图片跳转** | ✅ | 4 张图分别跳转 `/photograph`、`/design`、`/artwork`、`/sketch` |

### 3.2 摄影/草图页 (`photograph.astro` / `sketch.astro`)

| 功能 | 状态 |
|------|------|
| Masonry 瀑布流 | ✅ |
| 自动识别图片 | ✅ |
| 文件名降序排列 | ✅ |
| 说明文字从 txt 读取 | ✅ |
| 图片阴影 | ✅ |
| 图片懒加载 | ✅ |
| 色块占位 + Shimmer | ✅ |
| 滚动加载更多 | ✅ |
| WebP 缩略图/灯箱图 | ✅ |
| 返回顶部按钮 | ✅ |
| 响应式适配 | ✅ |

### 3.3 设计/艺术列表页 (`design/index.astro` / `artwork/index.astro`)

| 功能 | 状态 |
|------|------|
| 从 Markdown 读取数据 | ✅ |
| 瀑布流布局 | ✅ |
| 封面图 + 标签 | ✅ |
| 按日期降序排列 | ✅ |
| 点击跳转详情页 | ✅ |
| 返回顶部按钮 | ✅ |
| 空值保护 (`|| []`) | ✅ |

### 3.4 设计/艺术详情页 (`design/[projectId].astro` / `artwork/[projectId].astro`)

| 功能 | 状态 | 说明 |
|------|------|------|
| 左右分栏布局（桌面端） | ✅ | 左侧固定文字，右侧滚动图片 |
| 文字 fixed 定位 | ✅ | 滚动时文字保持可见 |
| 响应式布局 | ✅ | 桌面分栏 → 平板上方文字 → 手机单列 |
| 项目标题 | ✅ | `--font-size-md` |
| 副标题 | ✅ | 独立一行 |
| 描述文字 | ✅ | 数组支持，两端对齐 |
| Hero 图/视频 | ✅ | 支持图片和视频 |
| 视频播放控制 | ✅ | 中央播放按钮 + 底部控制栏（暂停 + 进度条） |
| 视频进度条 | ✅ | 可拖拽，滑块已对齐 |
| Gallery 瀑布流（2列） | ✅ | Masonry 布局 |
| 灯箱（仅图片） | ✅ | 视频不加入灯箱 |
| 图片无圆角 | ✅ | |
| Hero 加载失败占位 | ✅ | `min-height: 100px` |
| 返回顶部按钮 | ✅ | |
| 响应式适配 | ✅ | 2 列保持 |
| 文字底部对齐 | ✅ | `justify-content: space-between` |

### 3.5 关于页 (`about.astro`)

| 功能 | 状态 | 说明 |
|------|------|------|
| 桌面端横版照片 | ✅ | `object-fit: cover`，全填充 |
| 移动端竖版照片 | ✅ | 媒体查询切换 |
| 照片固定高度 | ✅ | 桌面 `50vh`，手机 `60vh` |
| 文字信息居中 | ✅ | 中文名、英文名、邮箱 |
| 桌面/平板上下居中 | ✅ | `justify-content: center` |
| 手机从顶部开始 | ✅ | `justify-content: flex-start` |

### 3.6 导航栏 (`Navbar.astro`)

| 功能 | 状态 | 说明 |
|------|------|------|
| Logo 图标 | ✅ | 点击回到首页 |
| Logo 文字图片 | ✅ | 点击回到首页 |
| 搜索框 | ✅ | 样式完成 |
| 导航链接 | ✅ | 摄影/ Photograph、设计/ Design、艺术/ Artwork、草图/ Sketch、关于/ About |
| 当前页面高亮 | ✅ | 自动高亮 |
| **移动端汉堡菜单** | ✅ | ≤720px 显示汉堡按钮 |
| **汉堡点击展开菜单** | ✅ | 菜单出现在导航栏与正文之间（文档流内） |
| **菜单展开布局** | ✅ | 搜索框居中 + 5 个标题横向排布，每个竖向书写，整体居中 |
| **菜单间距** | ✅ | `gap: 1rem`（搜索框与标题）、`gap: 4rem`（标题之间）、小屏 `2.5rem` |

### 3.7 灯箱 (`Lightbox.astro`)

| 功能 | 状态 | 说明 |
|------|------|------|
| 图片放大 | ✅ | 点击灯箱图片打开 |
| 关闭按钮 ✕ | ✅ | 右上角固定 |
| 左右箭头 | ✅ | 固定在屏幕两侧 |
| 首尾箭头自动隐藏 | ✅ | |
| 说明文字 | ✅ | **固定在容器底部**，`bottom: 0.5rem` |
| **底部预留空间** | ✅ | `padding-bottom: 3rem`，图片高度 `calc(90vh - 3rem)` |
| 响应式 | ✅ | 平板/手机同步调整 |

### 3.8 底部 (`Footer.astro`)

| 功能 | 状态 |
|------|------|
| 版权信息 | ✅ |


## 四、设计令牌（来自 `base.css`）

### 4.1 字体系统

| 变量 | 值 | 用途 |
|------|-----|------|
| `--font-family-base` | `'Inter', 'Segoe UI', Roboto, sans-serif` | 默认字体 |
| `--font-size-xs` | `0.7rem` | 页脚文字 |
| `--font-size-sm` | `0.8rem` | 辅助文字 |
| `--font-size-base` | `0.875rem` | 正文 |
| `--font-size-md` | `1.0rem` | 导航链接、详情页标题 |
| `--font-size-lg` | `1.25rem` | 小标题 |
| `--font-size-xl` | `1.5rem` | 大标题 |
| `--font-size-2xl` | `2rem` | 超大标题 |

### 4.2 颜色系统

| 变量 | 值 | 用途 |
|------|-----|------|
| `--color-background` | `#ffffff` | 页面背景 |
| `--color-text-primary` | `#1e1e1e` | 主要文字 |
| `--color-text-secondary` | `#6b6b6b` | 次要文字 |
| `--color-text-muted` | `#b0b0b0` | 淡化文字 |
| `--color-border-light` | `#eaeaea` | 浅色边框 |
| `--color-border-strong` | `#1a1a1a` | 深色边框 |

### 4.3 间距系统

| 变量 | 值 | 用途 |
|------|-----|------|
| `--spacing-xs` | `0.25rem` | 极小 |
| `--spacing-sm` | `0.5rem` | 小 |
| `--spacing-md` | `1rem` | 中 |
| `--spacing-lg` | `2rem` | 大 |
| `--spacing-xl` | `2.5rem` | 超大 |

### 4.4 圆角

| 变量 | 值 | 用途 |
|------|-----|------|
| `--radius-sm` | `4px` | 小圆角 |
| `--radius-md` | `8px` | 中等圆角 |
| `--radius-full` | `9999px` | 完全圆角 |

### 4.5 阴影

| 变量 | 值 |
|------|-----|
| `--shadow-subtle` | `0 2px 12px rgba(0,0,0,0.1)` |
| `--shadow-hover` | `0 4px 16px rgba(0,0,0,0.6)` |

### 4.6 导航栏尺寸

| 变量 | 值 |
|------|-----|
| `--navbar-padding-y` | `var(--spacing-md)` |
| `--navbar-padding-x` | `var(--spacing-lg)` |


## 五、关键参数速查

### 5.1 详情页

| 参数 | 值 | 位置 |
|------|---|------|
| 文字区域宽度 | `500px` | `.detail-sidebar` |
| 固定文字宽度 | `400px` | `.detail-sticky` |
| 文字距顶部 | `6rem` | `.detail-sticky` |
| 图文间距 | `3rem` | `.detail-container` |
| 整体最大宽度 | `1400px` | `.detail-container` |
| 左右边距（桌面） | `0 2rem` | `.detail-container` |
| 左右边距（平板） | `2rem 1rem 0 1rem` | `@media (max-width: 1024px)` |
| 左右边距（手机） | `1rem 0.75rem 0 0.75rem` | `@media (max-width: 640px)` |
| 图片顶部内边距 | `2rem` | `.detail-content` |
| Hero 最小高度 | `100px` | `.hero-wrapper` |
| Hero 与 Gallery 间距 | `1rem` | `.hero-wrapper` |
| Gallery 图片间距 | `1rem` | `.detail-gallery-item` |
| Masonry 列间距 | `16px` | `gutter` |
| 进度条高度 | `4px` | `.video-progress` |
| 进度条滑块大小 | `14px` | `::-webkit-slider-thumb` |
| 进度条滑块偏移 | `margin-top: -5px` | `::-webkit-slider-thumb` |

### 5.2 汉堡菜单

| 参数 | 值 |
|------|---|
| 按钮容器 | `40px × 40px` |
| `gap` | `5px` |
| `transform` | `translateY(8px)` |
| 线条宽度 | `24px` |
| 线条高度 | `2px` |
| 线条圆角 | `2px` |
| X 位移 | `±7px` |
| 移动端断点 | `720px` |
| 菜单展开 `gap` | `1rem`（搜索框与标题） |
| 标题之间 `gap` | `4rem`（小屏 `2.5rem`） |
| 标题书写 | `writing-mode: vertical-rl` |
| 菜单对齐 | 居中 |

### 5.3 关于页

| 参数 | 桌面/平板 | 手机（≤640px） |
|------|----------|---------------|
| 主容器对齐 | 上下居中 | 顶部对齐 |
| 主容器内边距 | `2rem 2rem` | `0.5rem 1rem` |
| 照片容器高度 | `50vh` | `60vh` |
| 照片最大宽度 | `1500px` | — |
| 桌面图片 | `object-fit: cover` | 隐藏 |
| 手机图片 | 隐藏 | `object-fit: cover` |
| 文字对齐 | 居中 | 居中 |

### 5.4 灯箱

| 参数 | 值 |
|------|---|
| 容器尺寸 | `90vw × 90vh` |
| 底部预留 | `padding-bottom: 3rem` |
| 图片最大高度 | `calc(90vh - 3rem)` |
| 说明文字位置 | `bottom: 0.5rem`（手机 `0.25rem`） |
| 关闭按钮 | 右上角 `1.5rem` |
| 箭头尺寸 | `60px`（平板 `40px`，手机 `32px`） |


## 六、常用命令

| 命令 | 说明 |
|------|------|
| `npm run dev` | 启动开发服务器 |
| `npm run build` | 构建生产版本 |
| `npm run preview` | 预览生产版本 |
| `npm run thumbnails` | 生成缩略图和灯箱图 |


## 七、备注

- 设计/艺术详情页代码完全一致，仅 `FOLDER` 和 `category` 不同
- 视频进度条已对齐（`margin: 0; vertical-align: middle; margin-top: -5px`）
- Hero 加载失败时 `min-height: 100px` 保持布局稳定
- 响应式保持 2 列，不改为 1 列
- 描述文字使用两端对齐
- 首页轮播图点击可跳转到对应页面
- 移动端汉堡菜单展开后出现在导航栏与正文之间，不悬浮
- 灯箱说明文字固定在容器底部，不依赖图片位置


**文档版本**：9.0
**创建日期**：2026-07-02
**更新日期**：2026-11-10
**维护者**：陈译民