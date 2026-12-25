# 个人作品集（Portfolio）

纯 HTML / CSS / JavaScript 单页作品集，无构建工具、无第三方依赖，可直接用 GitHub Pages 托管。

展示 4 个项目：

- **Faster R-CNN** — PASCAL VOC2012 目标检测实验（训练/推理）
- **零件计数平台** — 毕业设计：YOLOv8s-obb 旋转框检测与计数、PyQt5 桌面界面
- **JobDesk** — 本地求职工作台（Node.js、零依赖）
- **MRZH Multibox** — 明日之后 PC 端多开与窗口排版（C# WinForms）

## 本地预览

直接双击打开 `index.html`，或在目录下运行：

```bash
python -m http.server 8000
```

然后访问 `http://localhost:8000/`。

## 文件结构

```
index.html   页面结构与文案
styles.css   全部样式
script.js    项目详情弹窗数据与交互
assets/      项目配图（训练曲线图）
```

## 说明

- 页面不包含真实姓名、手机号、邮箱或证件照；联系方式指向 GitHub 主页。
- `assets/` 中未使用的第三方软件截图已移除。
- 代码采用 MIT License；文案与图片版权归作者所有。

## 更新记录

- 2026-12-25：移除不属于本人作品的 VisionKit / LabelKit / ModbusKit 卡片；联系方式改为 GitHub；补齐 README 与 License。
