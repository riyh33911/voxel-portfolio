# 图片占位符对照表 / Image Slots

所有图片都在 `assets/` 目录。**替换时保持文件名不变**（或在 `main.js` 顶部的 `CONFIG` 中修改路径），刷新页面即可生效。

| 编号 | 文件 | 用途 | 建议尺寸 |
|---|---|---|---|
| **IMG-01** | `assets/IMG-01.png` | 首屏 **体素人像建模** 的源图（你的照片，已抠图，透明背景 PNG） | 竖图，≥ 576×1024 |
| **IMG-02** | `assets/IMG-02.png` | 项目 01 · 封面（作品轮播卡片 + 案例房间中间屏） | 1600×900（16:9） |
| **IMG-03** | `assets/IMG-03.png` | 项目 01 · 案例房间左屏 | 1600×900 |
| **IMG-04** | `assets/IMG-04.png` | 项目 01 · 案例房间右屏 | 1600×900 |
| **IMG-05** | `assets/IMG-05.png` | 项目 02 · 封面 | 1600×900 |
| **IMG-06** | `assets/IMG-06.png` | 项目 02 · 左屏 | 1600×900 |
| **IMG-07** | `assets/IMG-07.png` | 项目 02 · 右屏 | 1600×900 |
| **IMG-08** | `assets/IMG-08.png` | 项目 03 · 封面 | 1600×900 |
| **IMG-09** | `assets/IMG-09.png` | 项目 03 · 左屏 | 1600×900 |
| **IMG-10** | `assets/IMG-10.png` | 项目 03 · 右屏 | 1600×900 |
| **IMG-11** | `assets/IMG-11.png` | 项目 04 · 封面 | 1600×900 |
| **IMG-12** | `assets/IMG-12.png` | 项目 04 · 左屏 | 1600×900 |
| **IMG-13** | `assets/IMG-13.png` | 项目 04 · 右屏 | 1600×900 |
| **IMG-14** | `assets/IMG-14.png` | 案例房间（点击作品后弹出）的背景：暗色拱顶画廊 | 1920×1080 |
| **IMG-15** | `assets/IMG-15.png` | 联系页背景：霓虹走廊（带鼠标水波纹扭曲） | 1920×1080 |

## 替换提示
- 如果换成 `.jpg`，记得同步修改 `main.js` 里 `CONFIG` 的路径。
- **IMG-01 必须是透明背景 PNG**（体素只在不透明像素处生成）。换人像时可用自带脚本抠图：
  ```bash
  swift tools/cutout.swift 你的照片.jpg assets/IMG-01.png
  ```
- 想重新生成占位图：`swift tools/placeholders.swift assets`（会覆盖 IMG-02 ~ IMG-15）。
- 名字、简介、项目标题/介绍/角色、社交链接都在 `main.js` 顶部 `CONFIG` 中修改。
