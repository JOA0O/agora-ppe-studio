# 贡献指南 · Contributing to Agora

欢迎为 **Agora · 雅典广场** 贡献学科课包、哲学概念词条、翻译或前端体验优化！本项目采用 **[MIT + No Capture License (MITNC-1.1)](LICENSE)**（`LicenseRef-MITNC-1.1`，Source-Available）。

## 你可以贡献什么

1. **新学科开源课包（`packs/*.json`）**
   - 参考 `packs/ppe_standard_v1.json` 与 `packs/build_standard_pack.py` 的 JSON Schema，构建任意人文社科或跨学科课包（例如：科学史、法理学、心理学、宏观金融史、社会学理论等）。
   - 每个周模块包含 `thinkers`、`edges`（`opposes` / `extends` / `synthesizes`）、`dailyPropositions`（每日命题与反方交锋）与 `debateTree`。
   - 提交前请运行校验脚本确保全部节点 ID 引用完整：
     ```bash
     python packs/build_standard_pack.py
     ```

2. **哲学术语词典扩展（`frontend/src/data/conceptGlossary.ts`）**
   - 补充高质量概念边界卡条目，每条包含：简明定义、核心哲学家、隐含前提与失效边界、关联概念标签。

3. **前端组件与交互优化**
   - 所有组件遵循 `DESIGN.md` 定义的 Agora 书卷纸墨（Day）与石板琥珀（Night）视觉规范。
   - 请使用语义化 Tailwind CSS 变量令牌（禁止在 `className` 中硬编码 hex 色值），并为每个组件声明 `Readonly` Props 接口。
   - 提交 PR 前请确保编译零报错：
     ```bash
     cd frontend
     npx tsc --noEmit
     npm run build
     ```

## 隐私与版权红线

- **切勿提交** `user_data/`、`data/`、`library/*.pdf` 或任何个人笔记、受版权保护的电子书文件。
- 所有引用原典请尽量标明准确出处（作者、书名与年份）。
