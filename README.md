# Zotero Analytical Workflow Skills

这不是单个“论文精读 skill”，而是一整条 Zotero 文献处理工作流的打包仓库。

仓库当前包含 8 个核心 skill 和 7 个模板文件，用来覆盖：

- 论文分类批处理与断点续跑
- 论文元数据、批注、全文缓存提取
- PDF/MinerU 全文归档与可追踪链接维护
- 中文精读笔记生成与模板套用
- 研究知识库的模板化维护与跨论文综合
- ResearchVault 内的 Note-first 文献检索与原文核验
- Zotero、Fulltext、精读笔记和 Knowledge 的端到端编排
- 从单篇论文制作中文前置知识学习指南

## 目录结构

```text
Obsidian&Zotreo/                      ← 仓库根 = ResearchVault / Obsidian vault 根
├── paths.md                          ← 本机路径权威配置（使用前先读）
├── README.md
├── skills/                           ← 核心 skill（8 个主工作流）
│   ├── paper-prerequisite-guide/
│   ├── zotero-collection-manager/
│   ├── zotero-data-fetcher/
│   ├── zotero-fulltext-archiver/
│   ├── zotero-analytical-writer/
│   ├── research-vault-knowledge-maintainer/
│   ├── research-vault-ingest-orchestrator/
│   └── research-vault-literature-retrieval/
├── 模板/                             ← Vault 实际使用的模板目录
│   ├── 论文精读模板.md
│   ├── 课件精读模板.md
│   ├── 规范手册精读模板.md
│   └── 知识库模板/
├── 知识库/                            ← Knowledge Wiki（含 .meta/claims、.meta/gaps）
├── 精读笔记/                           ← Analytical Notes（含 _index/）
├── 全文/                             ← MinerU Fulltext
├── 学习地图/                          ← 学习依赖与进度（不放知识结论）
├── tools/                            ← 批处理与校验脚本（待创建）
└── ResearchVault_Archive/            ← MinerU 暂存区
```

## 工作流关系

推荐按下面顺序使用：

1. `zotero-collection-manager`
   负责读取某个 Zotero 分类、比对处理日志、筛出未完成文献并串行调度。
2. `zotero-data-fetcher`
   负责抓取单篇论文的元数据、批注、全文缓存和附件信息。
3. `zotero-fulltext-archiver`
   负责归档已处理的 PDF/MinerU 全文，整理图片和元数据，并维护 Note 与 Fulltext 的双向关联。
4. `zotero-analytical-writer`
   负责中文逻辑重构、Frontmatter 提炼、模板套用和 Obsidian 笔记写入。
5. `research-vault-ingest-orchestrator`
   负责按单篇论文编排 Zotero 身份、Fulltext、精读笔记、Knowledge 决策和校验。
6. `research-vault-knowledge-maintainer`
   负责按知识库模板维护主题、概念、方法、关系、争议和综合页，并执行跨论文覆盖与证据审查。
7. `research-vault-literature-retrieval`
   处理 ResearchVault 文献问题时，先从 Analytical Notes 定位论文，再按需进入对应 Fulltext 或 Zotero PDF 核验。

其中：

- `模板/论文精读模板.md` 是精读模板
- `模板/课件精读模板.md` 是课件/讲义精读模板（`material_type: courseware`）
- `模板/规范手册精读模板.md` 是规范/标准/手册精读模板（`material_type: spec`）
- `模板/知识库模板/` 包含主题、概念、方法、关系、争议、综合及使用说明模板

## 仓库内容说明

### `skills/zotero-collection-manager`

适用于整批处理 Zotero 分类。它强调：

- 读取并维护 `_ProcessLog_进度记录.md`
- 自动跳过已成功或已跳过条目
- 按篇串行执行，处理完一篇立即写入日志
- 将抓取与写作拆给下游 skill

### `skills/zotero-data-fetcher`

适用于单篇论文语料准备。它强调：

- 先读 Zotero 数据目录和数据库
- 优先取批注，其次取全文缓存，再考虑本地 PDF
- 保持原始语言，不在此步骤翻译或总结

### `skills/zotero-fulltext-archiver`

用于将 Zotero PDF 或已有 MinerU 结果归档为可追踪的 Fulltext Markdown。它负责保留 stable key、图片路径、前置元数据以及与 Analytical Note 的双向关联。

### `skills/zotero-analytical-writer`

适用于最终精读笔记生成。它强调：

- Frontmatter 字段必须高度提炼，不能机械复制摘要
- 研究区、数据来源、方法、核心变量要精准提取
- 公式提取要防乱码、防胡编，并支持 OCR 兜底
- 正文区要过滤作者单位、基金号、投稿规范等学术噪音

### `skills/research-vault-ingest-orchestrator`

适用于指定论文的端到端入库。它强调：

- 先确认 Zotero 稳定身份，再复用或归档可追踪的 Fulltext
- Analytical Note 与原文证据分层处理，精确结论、公式、阈值和引语必须回到原文核验
- Knowledge 写入前必须读取当前知识库模板，并建立逐篇覆盖账本
- 以可重试状态、重复检查和最终校验作为完成条件

### `skills/research-vault-knowledge-maintainer`

适用于从已有精读笔记和 Fulltext 维护 Research Knowledge Wiki。它强调：

- 严格使用 `C:\Users\s4547\Documents\ChatGPT\Obsidian&Zotreo\模板\知识库模板` 的 README 和对应页面模板
- 区分结构化库字段与原文证据，保留真实 `source_notes`、证据表、边界、缺口和争议
- “全部论文”任务必须建立逐篇 coverage ledger，不能只生成综合页
- 精确结论、公式、阈值、机制和引语需要 Fulltext 支持；缺全文时明确标注延后核验

### `skills/research-vault-literature-retrieval`

用于回答基于当前 ResearchVault 的文献问题。它以 Analytical Notes 为默认检索入口，以相应 Fulltext 或 Zotero PDF 做定向补充与核验，避免无边界扫描全文库。

### `skills/paper-prerequisite-guide`

用于为一篇指定论文制作中文前置知识学习指南。它强调：

- 先读论文并建立 `paper map`、`number ledger` 和依赖矩阵，再写正文
- 只补论文真正需要的前置知识，不写成领域教科书
- 每章采用“直觉 → 定义/公式 → 例子/数字 → 论文钩子 → 检查点”的结构
- 检查点必须有精简答案、`🔘 原文` 跳转和 `↩ 检查点回跳`
- 所有数字、公式、图表结论必须可追溯到论文原文

## 论文前置知识学习指南制作规范

完整制作细则见 `skills/paper-prerequisite-guide/SKILL.md`；`前置知识指南/FHE 计算机体系结构前置知识学习指南.md` 是完成样例。本节只保留 agent 开工前的速查。

### 固定流程

1. 读论文：建立 `paper map`、`number ledger` 和依赖矩阵，标记“必懂 / 加分 / 可跳过”。
2. 设计路线：五分钟版本、三条阅读路线、知识依赖图、每章统一结构。
3. 写知识章：按“直觉 → 形式/机制 → 论文钩子 → 检查点”组织。
4. 写论文桥：逐篇导读（带什么进去 / 该得到什么 / 坑）、痛点→对策总表。
5. 写复盘：三档自测与答案、常见误区、术语表、延伸阅读、符号表、数字速查表。
6. 校验：数字、公式和图表结论可追溯；所有标题链接和 block ID 有效。

### 固定结构

- `0.1` 五分钟版本；`0.2` 三条阅读路线；`0.3` 知识依赖图；`0.4` 每章结构。
- `1` 领域全景；`2` 基础语言；`3..N` 核心机制；`N+1` 论文逐篇导读；`N+2` 痛点→对策总表；`N+3` 三档自测；`N+4` 常见误区；`N+5` 术语表；`N+6` 延伸阅读；附录 A 符号表；附录 B 数字速查表。
- 多论文指南先给 `target_papers` 和全栈坐标；单论文指南把概念映射到论文的节、图或表。

### 关键格式

- 输出路径：所有前置知识指南统一放在 `前置知识指南/<论文简称> 前置知识学习指南.md`，不要再放回 `精读笔记/<collection>/`。
- Frontmatter：`title`、`aliases`、`subtitle`、`type: study-guide`、`tags`、`created`、`target_paper` 或 `target_papers`、`target_reader`、`collection`、`companion_files`。
- 全篇所有主要专业缩写与英文简称，首次出现处写成 `ABBR<span style="color:#CC878E">（Full English Name，中文翻译）</span>`（括号展开部分统一用 `#CC878E` 标色），并与术语表保持一致。
- 标色严格分通道：Markdown 正文行内 `style="color:..."` 只允许 `#CC878E` 一种术语释义色（个人阅读标红改用 `<span class="hl-red">` 类名，不写行内 `style`），不得出现其他行内色值、`<mark>`、`==高亮==` 或背景色；颜色不承担强调，强调一律用粗体。四种合法变体——标准形括号在 span 内；术语本身已在括号内时只染括号内部、右括号留在 span 外；span 后紧跟公式或符号时改用全角冒号；方法名与代码符号无通行英文全称时只标中文释义。表格单元格同样适用。细则见 `skills/paper-prerequisite-guide/SKILL.md` §5.1。
- 阅读批注统一使用原位默认折叠的 `> [!annotation]- 批注：<问题或主题>`，由 `.obsidian/snippets/annotation-color.css` 控制渲染：**标题与图标强调色固定为绿色 `#A4CC74`（RGB `164, 204, 116`），展开态加同色 `1px` 圆角细边框（`border-radius: 8px`），折叠态无边框，展开后的批注内容保持与正文一致（`var(--text-normal)`）**；严禁在 Markdown 中手写 `<span style="color:#A4CC74">` 上色。细则见 `skills/paper-prerequisite-guide/SKILL.md` §5.2。
- 个人阅读标红统一使用 `<span class="hl-red">...</span>`（颜色固定为 `#CC4213`，由 `.obsidian/snippets/annotation-color.css` 控制，通过本地插件 `reading-red-highlight` 按 **`Ctrl+Q`** 在阅读视图与编辑视图快速切换）；此通道仅保留给读者个人阅读标记，AI 编写指南时禁止主动添加、修改时须完整保留，且严禁手写 `<span style="color:#CC4213">`。细则见 `skills/paper-prerequisite-guide/SKILL.md` §5.3。
- 检查点问题末尾用 `^q-章-节-题号`；答案 1–2 句；原文按钮用 `[[#标题|🔘 原文：x.y]]`；章节末尾用 `> **↩ 检查点回跳**：[[#^q-...|x.y-题号]]`。
- 每章 2–4 个检查点；同一知识点对应多个问题时用 ` · ` 连接。
- 三档自测约为：概念 10 题、论证 10 题、批判与科研视角 8 题；答案要点指回章节。

### FHE 样例

- 目录：`0.1–0.4` 使用说明；`1` 全景；`2` 体系结构语言；`3` 微架构算子；`4` GPU/CUDA；`5` ASIC/Scale-Out；`6` 编译器；`7` CKKS+MPC；`8` 五篇论文导读；`9` 痛点总表；`10` 三档自测；`11` 误区；`12` 术语；`13` 延伸阅读；附录 A/B。
- 写作特点：先算数字（42 MB 密文、210 MB EvK、858 mm² 光罩极限、1.67 s BERT），再讲概念。
- 论文导读固定写“带什么进去 / 该得到什么 / 坑”。

### 质量门槛

- 论文每节有对应章节或导读；必懂概念按依赖顺序出现。
- 数字、公式、图表结论可追溯；玩具参数与论文真实参数分开。
- 每个检查点有答案、原文链接和回跳；标题与 block ID 全部通过校验。
- 缩写首次出现按 `#CC878E` 标色标注英文全称和中文翻译；术语表译名一致。
- 颜色语义分通道：Markdown 内 `grep -rhoE 'color:\s*#[0-9A-Fa-f]{6}'` 去重后只返回 `#CC878E`，`==高亮==`、`<mark>` 计数为 0；`.obsidian/snippets/annotation-color.css` 将 `[!annotation]` 标题渲染为 `#A4CC74`（RGB `164, 204, 116`）、展开态加 `1px solid #A4CC74` 与 `border-radius: 8px` 细边框、`.callout-content` 为 `var(--text-normal)`，并将 `.hl-red` 渲染为 `#CC4213`。
- 不写成论文翻译或领域教科书；准确性优先于速度。

## 使用建议

- 如果你是把这些 skill 用于 Codex 或类似代理系统，建议保持当前目录结构不变。
- `zotero-analytical-writer` 使用 `C:\Users\s4547\Documents\ChatGPT\Obsidian&Zotreo\模板\论文精读模板.md`；知识库维护 skill 使用 `C:\Users\s4547\Documents\ChatGPT\Obsidian&Zotreo\模板\知识库模板`。
- 本仓库的 8 个核心 skill 以仓库级方式安装于 `.agents/skills/`，仅对本仓库生效，不影响其他项目；请勿复制到全局技能目录（`C:\Users\s4547\.codex\skills`）。
- `skills/` 为源目录，`.agents/skills/` 为 Codex 实际加载的部署副本；修改 `skills/` 后需同步刷新 `.agents/skills/`。

## 分支模型

从 2026-11-16 起，仓库用分支区分「模板」与「版本快照」：

- **`main`**：空白模板。只保留本 README 描述的目录结构、`skills/`、`.agents/skills/`、`模板/`、`tools/`、根级配置说明，以及当前安装的第三方 Obsidian 插件（`.obsidian/plugins/`：dataview、obsidian-git、realclaudian）。不包含论文全文、精读笔记、知识页或学习地图内容。
- **`YYYY.MM.DD` 或 `YYYYMMDD`**：完整 Vault 快照。包含该日期下的全部内容；创建后视为只读，不再提交。
- 日常编辑在最新的日期分支上进行；需要保存新版本时运行：

  ```bash
  tools/save-version.sh 2026.12.01 "本次更新说明"
  tools/save-version.sh 20261201 "本次更新说明"
  ```

  它从当前提交创建新分支并推送，旧版本分支保持不变。

## 在新电脑上快速布置

1. 安装 Obsidian。
2. 克隆模板分支：

   ```bash
   git clone -b main https://github.com/AnziiznA/HIT_UCAS.git <目标目录>
   ```

   私有仓库需要先登录 GitHub。
3. 用 Obsidian 打开该目录，作为新 vault。
4. 在设置中确认第三方插件已启用（`community-plugins.json` 已列出 dataview、obsidian-git、realclaudian）。
5. 按 `paths.md` 修改本机路径，并从 `config.example.toml` 复制出 `config.toml`。
6. 若要恢复某日期的完整内容，切换到对应版本分支：

   ```bash
   git switch 2026.11.16
   ```

   注意：切换分支会替换当前工作区的文件，操作前先提交或备份。

## 环境说明

本仓库已按本机实际环境改写，路径以仓库根 `paths.md` 为唯一权威：

- ResearchVault / Obsidian vault 根：`C:\Users\s4547\Documents\ChatGPT\Obsidian&Zotreo`
- Zotero 数据目录：`C:\Users\s4547\Zotero`（程序：`D:\Zotero\zotero.exe`）
- MinerU：`D:\MinerU\.venv\Scripts\mineru.exe`（3.4.5，RTX 5080 / CUDA 12.8，`-b pipeline -d cuda`）
- Zotero Collections：`HIT`、`ICTCAS`、`USDY`

如果在别的机器或仓库环境中使用，先修改 `paths.md` 并检查各 SKILL.md 中的绝对路径，而不是直接依赖硬编码默认值。

## 后续可继续补充

- 增加示例输入与输出
- 增加安装说明或依赖说明
- 为每个 skill 单独补充测试样例或演示数据
