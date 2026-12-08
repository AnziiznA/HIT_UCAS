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

- 严格使用 `/Volumes/Scholarship/Obsidian/Obsidian&Zotreo/模板/知识库模板` 的 README 和对应页面模板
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

本节以版本快照中的 `精读笔记/UCAS/FHE 计算机体系结构前置知识学习指南.md` 为完整样例，提炼 agent 制作新指南时必须遵守的结构。详细操作说明见 `skills/paper-prerequisite-guide/SKILL.md`。

### 目标与边界

目标：

- 读者读完后，能从论文 Abstract 到 Evaluation 逐节理解问题、方法、数字、图表和边界；
- 读者能复述论文的论证链，而不是只记住术语；
- 每个关键数字、公式和结论都能回到论文的节、图或表；
- 指南本身不替代论文，也不替代教材。

非目标：

- 论文翻译、摘要、文献综述；
- 与该论文无关的完整学科教程；
- 只列术语、不做依赖排序的知识清单；
- 用泛泛的“背景介绍”填满篇幅。

### 交付物与 Frontmatter

默认路径：

```text
精读笔记/<collection>/<论文简称> 前置知识学习指南.md
```

单篇论文使用 `target_paper`；多篇论文或一组目标文献使用 `target_papers`。FHE 样例的 frontmatter 结构：

```yaml
---
title: 看懂 <主题> 的前置知识：<从问题到方法>
aliases:
  - <简称> 前置知识
  - <简称> 学习指南
subtitle: 为《论文 A》《论文 B》准备的完整知识集
type: study-guide
tags:
  - study-guide
  - <领域标签>
  - <方法标签>
  - literature-support
created: YYYY-MM-DD
target_papers:
  - "论文 A（会议/年份）"
  - "论文 B（会议/年份）"
target_reader: 刚进入该交叉领域、希望独立读懂论文每一节的研究者
collection: <collection>
companion_files:
  - "[[相关数学基础指南]]"
  - "[[相关体系结构指南]]"
---
```

要求：

- 保留真实的 Fulltext、Analytical Note、Zotero Key；没有就写 `unknown`，不要伪造。
- `companion_files` 只放真正有依赖关系的配套指南。
- 多篇论文指南必须在开头说明每篇论文在全栈中的位置和阅读顺序。

### 固定目录骨架

前置知识指南不要按论文原目录平铺，而要按学习依赖排序。FHE 样例采用的结构：

| 区块 | 内容 | 作用 |
|---|---|---|
| `0. 怎么用这份文档` | 五分钟版本、三条阅读路线、知识依赖图、每章结构 | 先给读者地图 |
| `1. 领域全景` | 论文到底在加速/解决什么，核心瓶颈和五类计算核 | 建立问题意识 |
| `2. 基础语言` | 存储层次、Roofline、Amdahl、面积功耗、评估方法 | 补齐读懂论文的共同语言 |
| `3..N. 核心机制` | 微架构算子、GPU、ASIC、编译器、混合架构等 | 按依赖逐层深入 |
| `N+1. 论文逐篇导读` | 每篇论文的“带什么进去 / 该得到什么 / 坑” | 从知识过渡到原文 |
| `N+2. 痛点→对策总表` | 论文中的不规则性、瓶颈与软硬对策 | 帮读者建立全局映射 |
| `N+3. 三档自测` | 概念、论证、批判与科研视角 | 检验是否真正理解 |
| `N+4. 常见误区` | 读论文前最容易犯的错误 | 提前排雷 |
| `N+5. 术语表` | 英文全称、中文名、在本论文中的含义 | 降低术语门槛 |
| `N+6. 延伸阅读` | 按认知坡度排序的论文、教材和系统 | 形成后续阅读闭环 |
| `附录 A` | 高频符号表 | 读公式时快速查符号 |
| `附录 B` | 关键数字速查表 | 看到数字能立刻想起体系结构含义 |

### 每章统一模板

每个知识章节使用同一节奏：

```markdown
### x.y 概念名 ★★

**直觉**：先用数字算账、生活类比或 ASCII 图说清核心矛盾。

**形式 / 机制**：给出必要的数据布局、流水线、公式和对比表格。

**论文钩子**：

| 本章知识 | 在论文/经典文献中的位置 |
|---|---|
|  |  |

**检查点**：

- 问题…… ^q-x-y-1
  > **答**：1–2 句精简回答。
  >
  > **[[#x.y 概念名 ★★|🔘 原文：x.y]]**
```

写作规则：

- 先解释“为什么需要”，再解释“是什么”，最后说明“论文怎么用”。
- 尽量先算一个具体数字，再引入抽象概念。例如 FHE 指南先算“单密文约 42 MB、单把 EvK 约 210 MB”，再解释 Memory-Bound。
- 形式定义必须精确；直觉解释不能替代定义。
- 公式用 LaTeX，符号首次出现时解释；OCR 不确定的内容标记“待核验”。
- 玩具例子和论文真实参数必须明确区分。
- 每章至少有一个“论文钩子”；没有论文钩子的内容应删除或降为 `☆` 加分项。
- 用 `★` / `★★` / `★★★` 标记重要程度，`☆` 标记第一遍可跳过内容。

### 检查点与双向跳转

每个检查点问题必须有唯一 block ID、精简答案和原文链接：

```markdown
- 为什么 FHE 在 CPU 上会慢几个数量级？ ^q-1-6-1
  > **答**：不只是算力不足，而是密文/评估密钥体量巨大、Key-Switching 访存密集，并且需要周期性 Bootstrapping。
  >
  > **[[#1.1 为什么 FHE 在 CPU 上慢 ★|🔘 原文：1.1]]**
```

在对应知识点章节末尾加回跳：

```markdown
> **↩ 检查点回跳**：[[#^q-1-6-1|1.6-1]]
```

多个问题指向同一知识点时：

```markdown
> **↩ 检查点回跳**：[[#^q-1-6-1|1.6-1]] · [[#^q-1-6-2|1.6-2]]
```

规则：

- block ID 使用 `^q-<章>-<节>-<题号>`，全文件唯一，创建后不要改名。
- 问题、答案、原文按钮必须在同一个列表项内。
- 答案只写 1–2 句，不引入未解释的新概念。
- 回跳放在章节末尾，不要插进代码块、表格或段落中间。
- 每个问题恰好有一个原文链接和一个回跳链接；提交前校验所有标题和 block ID。

### 论文导读、自测与附录

前置知识章节写完后，必须补上“从知识到论文”的桥：

1. **论文逐篇导读**：每篇论文写三件事：

   | 项目 | 内容 |
   |---|---|
   | 带什么进去 | 读这篇论文前必须掌握的概念 |
   | 该得到什么 | 论文的核心结论、数字、方法 |
   | 坑 | 容易误读的实验口径、图表或术语 |

2. **痛点→对策总表**：把论文中的“不规则性 / 瓶颈”与“硬件或软件对策”一一对应。

3. **三档自测**：

   - 第一档：概念（10 题左右）；
   - 第二档：论证（10 题左右）；
   - 第三档：批判与科研视角（8 题左右）；
   - 答案要点要短，并指回对应章节。

4. **常见误区**：列出读论文前最容易犯的错误，例如把仿真结果当流片结果、把吞吐当延迟、把不同协议的加速比直接横比。

5. **术语表**：英文全称、中文名、在本论文中的具体含义。

6. **延伸阅读**：按“先读什么、后读什么”排序，最好给出闭环阅读顺序图。

7. **附录 A 符号表**：符号、含义、常见上下文。

8. **附录 B 数字速查表**：数字、典型值、体系结构含义。

### FHE 样例的可复用设计

FHE 指南是一个“多论文 + 体系结构”型样例，以下设计可以复用到同类指南：

- **完整目录**：`0.1` 五分钟版本、`0.2` 三条阅读路线、`0.3` 知识依赖图、`0.4` 每章结构；正文第 1 章领域全景、第 2 章体系结构基础、第 3 章核心微架构算子、第 4 章 GPU/CUDA、第 5 章 ASIC/Scale-Out、第 6 章编译器与深度学习映射、第 7 章 CKKS+MPC 混合推理；第 8 章五篇论文逐篇导读、第 9 章痛点→对策总表、第 10 章三档自测、第 11 章常见误区、第 12 章术语表、第 13 章延伸阅读；最后是附录 A 符号表和附录 B 数字速查表。
- **多论文坐标**：先给出五篇目标文献的全栈坐标，再按“数学底座 → 体系结构语言 → 核心算子 → GPU/ASIC/编译器/混合架构”组织章节。
- **先算数字**：用 42 MB 密文、210 MB EvK、858 mm² 光罩极限、1.67 s BERT 等具体数字建立工程直觉。
- **每篇论文的导读**：`8.1`–`8.5` 分别写 PhantomFHE、Orion、ANT-ACE、BLB、Cinnamon，每篇都有“带什么进去 / 该得到什么 / 坑”。
- **体系结构总表**：第 9 章把“存储墙、Bank Conflict、光罩极限、通信墙”等痛点与软硬对策集中对照。
- **三档自测**：10 个概念题 + 10 个论证题 + 8 个批判题，共 28 题，答案要点覆盖计算、口径和边界。
- **配套关系**：开头明确“数学底座”和“体系结构姐妹篇”，避免把数学教材内容重复塞进体系结构指南。

### 质量门槛

提交前逐项检查：

- [ ] 论文每一节都能在指南中找到对应章节或导读；
- [ ] 所有“必懂”概念都在被依赖概念之前出现；
- [ ] 所有公式符号都有定义；
- [ ] 所有数字都能追溯到论文的节、图或表；
- [ ] 没有把玩具例子参数写成论文真实参数；
- [ ] 检查点有 1–2 句答案；
- [ ] 每个问题有唯一 block ID 和 `🔘 原文` 链接；
- [ ] 每个被引用知识点有 `↩ 检查点回跳`；
- [ ] 术语首次出现时附中文名；
- [ ] 自测题有答案要点；
- [ ] 常见误区和适用边界已写清；
- [ ] 标题链接和 block ID 全部校验通过；
- [ ] `git diff --check` 无空白错误。

### Agent 执行顺序

1. 读论文全文，先产出 `paper map`、`number ledger` 和依赖矩阵，不先写正文。
2. 标记“必懂 / 加分 / 可跳过”，确定本指南不覆盖什么。
3. 设计五分钟版本、三条阅读路线和知识依赖图。
4. 按依赖顺序写知识章节，每章补“论文钩子”。
5. 写检查点答案、原文链接和章节回跳。
6. 写论文逐篇导读、痛点→对策总表、三档自测、误区、术语、延伸阅读和附录。
7. 校验所有标题、block ID、数字出处和公式符号。

### 最小任务提示

```text
请阅读 README 的“论文前置知识学习指南制作规范”和 skills/paper-prerequisite-guide/SKILL.md，
并为论文《<标题>》制作一份中文前置知识学习指南。

要求：
1. 先读论文全文，建立 paper map、number ledger 和依赖矩阵；
2. 按“五分钟版本 → 阅读路线 → 依赖图 → 知识章节 → 论文导读 → 自测/误区/术语/附录”组织；
3. 每章采用“直觉 → 形式/机制 → 论文钩子 → 检查点”；
4. 每个检查点附 1–2 句答案、🔘 原文跳转和 ↩ 检查点回跳；
5. 所有数字、公式、图表结论可追溯到论文；
6. 输出到 精读笔记/<collection>/<论文简称> 前置知识学习指南.md；
7. 完成后校验所有标题链接和 block ID，并报告覆盖了哪些论文章节。
```

## 使用建议

- 如果你是把这些 skill 用于 Codex 或类似代理系统，建议保持当前目录结构不变。
- `zotero-analytical-writer` 使用 `/Volumes/Scholarship/Obsidian/Obsidian&Zotreo/模板/论文精读模板.md`；知识库维护 skill 使用 `/Volumes/Scholarship/Obsidian/Obsidian&Zotreo/模板/知识库模板`。
- 本仓库的 8 个核心 skill 以仓库级方式安装于 `.agents/skills/`，仅对本仓库生效，不影响其他项目；请勿复制到全局技能目录（`~/.codex/skills`）。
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

- ResearchVault / Obsidian vault 根：`/Volumes/Scholarship/Obsidian/Obsidian&Zotreo`
- Zotero 数据目录：`/Volumes/Scholarship/Zotreo/Zotero数据目录`（程序：`/Applications/Zotero.app`）
- MinerU：4.2.0，安装于 `/Volumes/Scholarship/Obsidian/.venvs/mineru-4.2.0`，模型缓存为 `~/.mineru/models`
- Zotero Collections（界面当前可见）：`HIT`、`ICTCAS`、`ICTCAS/付荣亮`
- Zotero 已删除但数据保留：`HIT/付荣亮`、`ICTCAS/USDY`、`USDY`、`USDY/Error Control Coding`、`USDY/未命名`
- Python：`/Volumes/Scholarship/Obsidian/.runtime/bin/python3`（3.12）

如果在别的机器或仓库环境中使用，先修改 `paths.md` 并检查各 SKILL.md 中的绝对路径，而不是直接依赖硬编码默认值。

## 后续可继续补充

- 增加示例输入与输出
- 增加安装说明或依赖说明
- 为每个 skill 单独补充测试样例或演示数据
