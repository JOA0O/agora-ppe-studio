<p align="center">
  <img src="assets/agora-logo.svg" width="84" height="84" alt="Agora · 雅典广场 雅典石柱徽标" />
</p>

<h1 align="center">Agora · 雅典广场</h1>

<p align="center">
  <strong>极简书卷风苏格拉底思辨 × 12 周 PPE 系统学习树 × 可划词批注原典 PDF 书库 × 思想星图工作室</strong>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MITNC--1.1-9E4735?style=flat-square" alt="License: MITNC-1.1" /></a>
  <img src="https://img.shields.io/badge/React-19%20%2B%20TypeScript-2C4A6E?style=flat-square" alt="React 19 + TypeScript" />
  <img src="https://img.shields.io/badge/PDF.js-6.5%20%2B%20PyMuPDF-2C4A6E?style=flat-square" alt="PDF.js + PyMuPDF" />
  <img src="https://img.shields.io/badge/Local--First-100%25%20Offline-3B6B52?style=flat-square" alt="100% Local Offline" />
</p>

---

**Agora（雅典广场）** 是一个面向人文社科与政治·经济·哲学（PPE）自学者的 **100% 本地离线、开源课包与个人进度彻底隔离** 的交互式思辨学习工作台。

它融合现代印刷书卷美学（暖米白纸墨 `#F9F7F2` × 学术蓝 `#2C4A6E` × 暗陶土红 `#9E4735` / 深夜石板灰 × 琥珀金）与深度主动学习工作流：让你在**苏格拉底对话流、原典 PDF 划词精读、思想家星图、跨世纪时间轴与可生长辩论树**之间自由穿梭。

---

## 界面预览

| 广场思辨（日间纸墨 · 720px 衬线阅读流） | 划词概念卡片滑出 & 反方历史批评折叠面板 |
| :---: | :---: |
| ![Agora 主界面](docs/screenshots/agora-main.png) | ![概念卡片与反方批评](docs/screenshots/agora-concept-card.png) |

<p align="center">
  <img src="assets/agora-logo-sheet.svg" width="760" alt="Agora 雅典多立克石柱日/夜双版 LOGO 规范" />
</p>

---

## 五大核心模块

### 1. 广场思辨（`/`）— 苏格拉底对话流与 12 周学习树
- **三栏书卷布局**：可折叠左侧栏整合「探索历史 & 4 卷 12 周学习树（84 个每日哲学/政经命题）」与「当前对话的逻辑脉络树」；中央 `720px` 衬线阅读流（行高 `1.8`）；右侧默认收起的滑出式「概念卡片」边栏。
- **结构化哲学回答卡片**：核心直觉总结 → 正文可点击高亮哲学术语（点击即刻滑出概念界定、核心哲学家、隐含前提与失效边界及关联概念跳转）→ 带出处标注的原典引用块 → 平滑展开/收起的 **「反方视角 / 历史批评」** 折叠面板 → 3 个苏格拉底式追问按钮（`质疑此前提`、`对比其他流派`、`联系现实案例`）。
- **悬浮圆角输入框与 4 模式切换**：支持 `概念辨析`、`思想实验`、`流派交锋`、`原典精读` 四种模式实时追加回合，并按自定义 AI 陪练人格一键复制对抗 Prompt。
- **专注模式 & 日/夜无缝切换**：一键隐藏两侧栏进入沉浸阅读；顶栏一键在 **日间纸墨** 与 **深夜石板琥珀** 主题间平滑切换（设置抽屉另内置牛津墨绿与建筑蓝图主题）。

### 2. 原典书库（`/library`）— 可做笔记的嵌入式 PDF 精读工作台
- **自动发现本地书库**：将任意公版、开源或自译 PDF 放入 `library/`（详见 [library/README.md](library/README.md)），即刻按周次（`W01`–`W12`）与语种编目，支持 HTTP Range 分段流式秒开大型书籍。
- **划词高亮 + 页边钉注**：基于 `pdf.js` TextLayer 实现中英文精准划词，按 **【命】核心命题 / 【前】隐含前提 / 【漏】可攻击漏洞 / 【思】批注摘录** 四类打标并写下心得；支持图表/扫描页「页边钉注」与深夜「护眼反色」。
- **与全站思辨联动**：自动记忆上次阅读页码；批注可一键同步全局三色边注本与 **5-Sheet Excel 档案**；点击 **`送往广场思辨`** 可带着该段原典与笔记直接跳回 `/` 开启苏格拉底反驳。
- **无损导出含批注 PDF 副本**：通过 PyMuPDF 将网页高亮与页边钉注烧录为标准 PDF 批注副本（`*_笔记版.pdf`），支持 Acrobat / Edge / Zotero 直接打开，绝不覆盖原文件；同时支持一键导出 Markdown 读书笔记。

### 3. 思想星图（`/constellation`）
- **每周独立宇宙 + 80 人全景总图**：切换 `W01`–`W12` 查看当周思想家力导向关系图，或切换「全景总图」纵览跨越 2400 年的 80 位思想家与 22 条跨周桥梁。
- **铜版纸墨圆章 & 思想家档案**：支持拖拽排布并持久化坐标、按「对撞 / 继承 / 综合」筛选关系、**BFS 两点最短思想交锋寻路**、以及 **7 天每日命题巡游**。

### 4. 思想史时间轴（`/timeline`）
- 按历史年代与学科泳道排列思想家，以跨世纪弧线直观呈现学派继承、反驳与综合脉络。

### 5. 命题辩论树（`/debate`）
- 每周内置可折叠贝塞尔曲线辩论树，支持在任意节点下亲手长出新的反驳、综合或引申分支，持久化至本地档案。

---

## 快速开始（Quick Start）

### 环境要求
- **Python 3.9+**（核心服务零第三方依赖；安装 `openpyxl` 与 `PyMuPDF` 后解锁 5-Sheet Excel 与批注版 PDF 导出）
- **Node.js 18+**（用于构建 React 前端）

### 1. 克隆仓库并构建前端
```bash
git clone https://github.com/JOA0O/agora-ppe-studio.git
cd agora-ppe-studio

# 安装前端依赖（自动同步 pdf.js 离线字体与 Worker）并构建生产静态资源
cd frontend
npm install
npm run build
cd ..
```

### 2. 安装可选 Python 依赖并启动本地服务
```bash
# 可选但强烈推荐：启用 Excel 导出与批注版 PDF 烧录下载
pip install -r requirements.txt

# 启动本地服务并自动打开浏览器（默认 http://127.0.0.1:8765）
python app/server.py --port 8765 --open
```

- **Windows 用户**：构建完成后可直接双击根目录 `启动_PPE学习工作台.bat`。
- **macOS / Linux 用户**：直接运行 `./start.sh`（首次运行会自动检测并构建前端）。

---

## 项目目录与隐私隔离设计

```text
├── assets/                    # 雅典多立克石柱 SVG 品牌徽标（日间/深夜/透明标/规范页）
├── DESIGN.md                  # Agora 语义化视觉设计系统规范
├── app/
│   └── server.py              # 本地 HTTP 服务（SPA 托管、Range PDF 流、PyMuPDF 批注导出、Excel 同步）
├── frontend/                  # Vite + React 19 + TypeScript + Tailwind CSS 模块化前端工程
│   ├── scripts/               # pdf.js 离线 CMap/字体自动同步脚本
│   ├── src/components/        # 独立原子/复合组件（全量 Readonly Props，零硬编码色值）
│   ├── src/pages/             # 5 个独立路由页面（/、/library、/constellation、/timeline、/debate）
│   ├── src/hooks/             # 状态持久化、苏格拉底对话、力导向物理、摄像机、寻路、巡游、书库 Hook
│   └── src/data/              # 40+ 哲学概念边界词典与主题令牌配置
├── packs/
│   ├── ppe_standard_v1.json   # 开源标准 12 周 PPE 课包（4 卷 / 80 位思想家 / 84 每日命题）
│   ├── vol1_2_data.py         # 第 1–2 卷源数据
│   ├── vol3_4_data.py         # 第 3–4 卷源数据
│   └── build_standard_pack.py # 课包编译与引用完整性校验脚本
├── library/                   # [PDF 已入 .gitignore] 放入你的本地 PDF 文献即可在原典书库精读批注
│   └── README.md              # 书库接入说明与合法公版/OA 文献来源汇总
├── user_data/                 # [已入 .gitignore] 个人进度、概念边界卡、三色边注与 PDF 批注（永不上传）
├── requirements.txt           # Python 可选增强依赖
├── CONTRIBUTING.md            # 开源课包与代码贡献指南
└── LICENSE                    # MIT + No Capture License (MITNC-1.1)
```

> **开源与个人数据零混杂**：所有个人反思、打卡进度、概念边界卡、三色边注、PDF 批注与本地 PDF 文件均被 `.gitignore` 严格隔离，你可以安心 Fork、同步或二次开发，绝不泄露个人学习记录。

---

## 制作自定义学科课包

你可以点击页面右上角 `设置 → 导出纯净开源课包 JSON` 获取标准结构模板，替换为任意学科（科学史、法理学、经济学史、社会学、心理学等），再通过 `导入自定义 JSON 课包` 一键加载。详见 [CONTRIBUTING.md](CONTRIBUTING.md)。

---

## 许可协议 · License

本项目采用 **[MIT + No Capture License (MITNC-1.1)](https://github.com/the-shop/mitnc)**（`SPDX-License-Identifier: LicenseRef-MITNC-1.1`，Source-Available License），完整条款见 [LICENSE](LICENSE)。

- ✅ **对所有非排除方（Non-Excluded Parties）等同 MIT 许可**：可自由免费使用、复制、修改、合并、发布、分发、再许可及商业使用（需保留版权声明、完整许可条款与 SPDX 标识）。
- 🚫 **No Capture 排除条款 & TDM 权利保留**：依据欧盟指令 `2019/790 Art. 4(3)` 及全球同等法律保留文本与数据挖掘（TDM）权利；不向使用公开作品训练通用/前沿 AI 模型同时实施“非对称研究限制”或“非对称 VIP 门控”的排除实体（Excluded Parties）授予任何许可。
- ⚠️ **注**：`MITNC-1.1` 属于 Source-Available 协议（非 OSI 定义的 Open Source 协议），GitHub 仓库侧栏会将其显示为 `Other`。
