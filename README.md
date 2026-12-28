<p align="center">
  <img src="assets/agora-logo.svg" width="84" height="84" alt="Agora · 雅典广场 雅典石柱徽标" />
</p>

<h1 align="center">Agora · 雅典广场</h1>

<p align="center">
  <strong>极简书卷风苏格拉底思辨 × 直连大模型 API 流式对话 × 142 份开源原典与中英对开 PDF 书库 × 12 周 PPE 知识图谱</strong>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MITNC--1.1-9E4735?style=flat-square" alt="License: MITNC-1.1" /></a>
  <img src="https://img.shields.io/badge/React-19%20%2B%20TypeScript-2C4A6E?style=flat-square" alt="React 19 + TypeScript" />
  <img src="https://img.shields.io/badge/PDF.js-6.5%20%2B%20PyMuPDF-2C4A6E?style=flat-square" alt="PDF.js + PyMuPDF" />
  <img src="https://img.shields.io/badge/LLM%20API-DeepSeek%20%7C%20Gemini%20%7C%20OpenAI%20%7C%20Ollama-3B6B52?style=flat-square" alt="LLM API Streaming" />
</p>

---

**Agora（雅典广场）** 是一个面向人文社科与政治·经济·哲学（PPE）自学者的 **本地优先、开箱即用、个人数据与开源内容彻底隔离** 的交互式思辨学习工作台。

它融合现代印刷书卷美学（暖米白纸墨 `#F9F7F2` × 学术蓝 `#2C4A6E` × 暗陶土红 `#9E4735` / 深夜石板灰 × 琥珀金）与三大清晰场景——**`广场思辨`**、**`原典书库`**、**`知识图谱`**，每个模块专注解决一种学习思考需求：打开即可零门槛发问，亦可接入任意大模型 API 进行流式苏格拉底交锋，并在内置的 115 份中英/原版经典 PDF 中划词批注、沉淀个人思想档案。

---

## 界面预览

| 广场思辨（极简三场景 · 自由对话与框架分流 · 上下文出题托盘） | 划词概念卡片滑出 & 反方历史批评折叠面板 |
| :---: | :---: |
| ![Agora 主界面](docs/screenshots/agora-main.png) | ![概念卡片与反方批评](docs/screenshots/agora-concept-card.png) |

<p align="center">
  <img src="assets/agora-logo-sheet.svg" width="760" alt="Agora 雅典多立克石柱日/夜双版 LOGO 规范" />
</p>

---

## 三大核心场景

### 1. 广场思辨（`/`）— 零阻力发问 × 直连大模型 API × 上下文拟题
- **打开即聊，两档思考深度**：无需先选章节、无需先背术语；默认 **`零基础导读`** 用生活直觉与通俗例子讲清来龙去脉，想深挖时一键切换 **`深入思辨`** 展开苏格拉底前提反诘与学派硬交锋。
- **直连大模型 API 实时流式对话**：内置零依赖本地 SSE 代理，右上角点击 **`接入 AI API`** 支持 **9 种一键预设**（DeepSeek、OpenAI、Google Gemini、通义千问、智谱 GLM、Kimi、OpenRouter、本地 Ollama 免费离线、自定义兼容接口），支持连通性测速、本地代理开关与实时流式中止；密钥严格隔离保存于 `user_data/llm_config.json`（永不入库）。未配置 API 时内置精选离线示例可零门槛体验。
- **自由对话 vs 系统学习框架清晰分流**：
  - 左侧上方 **`自由对话`** 仅保留非系统学习类自由探讨，支持双击或 `···` 菜单**行内重命名**、**归档对话 / 取消归档**（收纳至折叠「已归档对话」区）与删除。
  - 左侧下方 **`系统学习框架 (12周)`** 按周收纳 4 卷 12 周 PPE 专属学习对话，点选任意章节自动进入或续聊该周对话，绝不在上方重复新建对话框。
- **动态上下文出题（欢迎台 & 对话框内）**：支持 **`根据最近学习`**（自动汇总已学周次、原典书库阅读页码与 `【命/前/漏/思】` 批注、概念边界卡与三色边注）与 **`根据最近所聊`**（顺着近期对话的未展开追问、反方观点与关联哲学术语）双路拟题，接入 API 后可点击由大模型实时生成新命题。
- **结构化书卷卡片 & 概念卡滑出**：核心直觉 → `720px` 衬线正文（自动高亮哲学术语，点击滑出右侧概念边界卡）→ 原典出处引用 → 默认折叠的「换个角度看 / 反方批评」→ 一键续问按钮。

### 2. 原典书库（`/library`）— 内置 142 份开源原典与中英精译 PDF 精读工作台
- **开箱即读的完整书库**：仓库 `library/` 目录已内置 **142 份经逐一版权审核的公版/开放获取原典与中文精译对照版**（**115 份 PDF + 27 份 EPUB**，含 45 份 A4 横版洛布古典左右对开中英/中德精译本 + 完整四表编目 `PPE开源经典文献总目录.xlsx`），克隆后即可直接阅读（详见 [library/README.md](library/README.md)）。
- **划词高亮 + 页边钉注**：基于 `pdf.js` TextLayer 实现中英文精准划词，按 **【命】核心命题 / 【前】隐含前提 / 【漏】可攻击漏洞 / 【思】批注摘录** 四类打标并记录笔记；支持扫描页「页边钉注」、深夜护眼反色与 HTTP Range 大文件流式秒开。
- **与全站思辨联动 & 无损烧录导出**：自动记忆每本书阅读页码；批注同步至全局三色边注本与 **5-Sheet Excel 档案**；一键 **`送往广场思辨`** 可带着原典摘录开启自由探讨；通过 PyMuPDF 无损导出含标准 PDF 批注的独立副本（`*_笔记版.pdf`，不覆盖原件）。

### 3. 知识图谱（`/constellation` · `/timeline` · `/debate`）
- 场景内集成悬浮工具条（`GraphStudioBar`），在 **思想星图**（每周独立力导向宇宙 + 80 位思想家全景总图、BFS 最短交锋寻路、7 天每日命题巡游）、**历史时间轴**（跨世纪学科泳道与关系弧线）与 **命题辩论树**（可生长自定义反驳/综合分支）之间一键切换。

---

## 快速开始（Quick Start）

### 环境要求
- **Python 3.9+**（核心服务与 LLM 流式代理零第三方依赖；安装 `openpyxl` 与 `PyMuPDF` 后解锁 Excel 与批注版 PDF 导出）
- **Node.js 18+**（用于构建 React 前端）

### 1. 克隆仓库并构建前端
> 仓库包含约 477 MB 公版原典与中英精译书库，首次克隆建议带上 `--depth=1` 加快下载速度。

```bash
git clone --depth=1 https://github.com/JOA0O/agora-ppe-studio.git
cd agora-ppe-studio

# 安装前端依赖（自动同步 pdf.js 离线字体与 Worker）并构建生产静态资源
cd frontend
npm install
npm run build
cd ..
```

### 2. 安装可选 Python 依赖并启动本地服务
```bash
# 可选但强烈推荐：启用 Excel 导出、书库编目解析与批注版 PDF 烧录下载
pip install -r requirements.txt

# 启动本地服务并自动打开浏览器（默认 http://127.0.0.1:8765）
python app/server.py --port 8765 --open
```

- **Windows 用户**：构建完成后可直接双击根目录 `启动_PPE学习工作台.bat`。
- **macOS / Linux 用户**：直接运行 `./start.sh`（首次运行会自动检测并构建前端）。
- **接入大模型 API**：打开页面后点击右上角 **`接入 AI API`**，选择 DeepSeek / Gemini / OpenAI / 通义千问 / 智谱 / Kimi / OpenRouter 或本地 Ollama 即可 10 秒完成配置并测速。

---

## 项目目录与隐私隔离设计

```text
├── assets/                    # 雅典多立克石柱 SVG 品牌徽标（日间/深夜/透明标/规范页）
├── DESIGN.md                  # Agora 语义化视觉设计系统规范
├── app/
│   ├── server.py              # 本地 HTTP 服务（SPA 托管、Range PDF 流、PyMuPDF 批注导出、Excel 同步）
│   └── llm_bridge.py          # 零依赖 OpenAI 兼容 SSE 流式代理与动态命题生成接口
├── frontend/                  # Vite + React 19 + TypeScript + Tailwind CSS 模块化前端工程
│   ├── scripts/               # pdf.js 离线 CMap/字体自动同步脚本
│   ├── src/components/        # 独立原子/复合组件（全量 Readonly Props，零硬编码色值）
│   ├── src/pages/             # 5 个独立路由页面（/、/library、/constellation、/timeline、/debate）
│   ├── src/hooks/             # 状态持久化、分流对话、LLM 配置、上下文命题、星图物理与书库 Hook
│   ├── src/utils/             # 上下文命题引擎、流式卡片解析器与图布局算法
│   └── src/data/              # 40+ 哲学概念边界词典与主题令牌配置
├── packs/
│   ├── ppe_standard_v1.json   # 开源标准 12 周 PPE 课包（4 卷 / 80 位思想家 / 84 每日命题）
│   ├── vol1_2_data.py         # 第 1–2 卷源数据
│   ├── vol3_4_data.py         # 第 3–4 卷源数据
│   └── build_standard_pack.py # 课包编译与引用完整性校验脚本
├── library/                   # 内置 142 份开源原典与 45 份中文精译对照版 PDF + 编目总表
│   ├── 中文精译对照版/         # 45 份 A4 横版洛布古典中英/中德精排 PDF
│   ├── W01_* ~ W12_*          # 97 份公版 / 官方开放获取原典（PDF / EPUB）
│   ├── PPE开源经典文献总目录.xlsx
│   └── README.md              # 书库编目与版权来源说明
├── user_data/                 # [已入 .gitignore] 个人进度、API 密钥(llm_config.json)、概念卡与 PDF 批注（永不上传）
├── requirements.txt           # Python 可选增强依赖
├── CONTRIBUTING.md            # 开源课包与代码贡献指南
└── LICENSE                    # MIT + No Capture License (MITNC-1.1)
```

> **开源与个人数据零混杂**：所有个人反思、API 密钥（`user_data/llm_config.json`）、学习进度、对话记录、概念边界卡、三色边注、PDF 批注及导出的 `*_笔记版.pdf` 均被 `.gitignore` 严格隔离，你可以安心 Fork、同步或二次开发，绝不泄露个人隐私或密钥。

---

## 制作自定义学科课包

点击页面右上角 `设置 → 导出纯净开源课包 JSON` 获取标准结构模板，替换为任意学科（科学史、法理学、经济学史、社会学、心理学等），再通过 `导入自定义 JSON 课包` 一键加载。详见 [CONTRIBUTING.md](CONTRIBUTING.md)。

---

## 许可协议 · License

- **软件代码与原创课包**：采用 **[MIT + No Capture License (MITNC-1.1)](https://github.com/the-shop/mitnc)**（`SPDX-License-Identifier: LicenseRef-MITNC-1.1`，Source-Available License），完整条款见 [LICENSE](LICENSE)。
  - ✅ **对所有非排除方（Non-Excluded Parties）等同 MIT 许可**：可自由免费使用、复制、修改、合并、发布、分发、再许可及商业使用（需保留版权声明、完整许可条款与 SPDX 标识）。
  - 🚫 **No Capture 排除条款 & TDM 权利保留**：依据欧盟指令 `2019/790 Art. 4(3)` 及全球同等法律保留文本与数据挖掘（TDM）权利；不向使用公开作品训练通用/前沿 AI 模型同时实施“非对称研究限制”或“非对称 VIP 门控”的排除实体（Excluded Parties）授予任何许可。
  - ⚠️ **注**：`MITNC-1.1` 属于 Source-Available 协议（非 OSI 定义的 Open Source 协议），GitHub 仓库侧栏会将其显示为 `Other`。
- **内置原典文献（`library/`）**：全部来源于合法公版（Public Domain）或官方开放获取（如 NobelPrize.org、CORE Econ CC-BY-NC-ND 4.0、Oxford/MIT/Princeton OA），各自遵循其原始公版状态与源许可协议，详见 `library/PPE开源经典文献总目录.xlsx` 与 [library/README.md](library/README.md)。
