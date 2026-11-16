---
name: zotero-analytical-writer
description: "使用 Zotero metadata、批注和可访问的全文证据，按材料类型套用当前 Vault 的论文、课件或规范模板创建中文精读笔记，并确保 Zotero 链接、公式与原文引用真实可追溯。"
---

# Zotero Analytical Writer

## Canonical templates

Resolve `vault_root` from the user-specified Vault or the current agent workspace that contains the target Note. 先判定 `material_type`，再读取 `vault_root` 下的对应模板；所有输出路径均为相对 `vault_root` 的真实路径，不写机器绝对路径。

| material_type | 模板（相对 vault_root） | 适用材料 |
| --- | --- | --- |
| `paper` | `模板/论文精读模板.md` | 期刊论文、会议论文、学位论文、研究报告等研究性材料 |
| `courseware` | `模板/课件精读模板.md` | 课件、讲义、幻灯片、课堂材料等教学材料 |
| `spec` | `模板/规范手册精读模板.md` | 标准、协议规范、接口规范、工具手册等规范性材料 |

判定顺序：用户明确指定 → 材料性质（具备研究设计、方法、数据与结论的按 `paper`；以章节讲解、概念定义、推导、例题为主的按 `courseware`；以强制性要求、条款编号、版本约束为主的按 `spec`）→ 仍无法判定时默认 `paper`，并在 `我的判断` 中写明判定不确定。

三类笔记都写入 `精读笔记/<collection>/`，用 frontmatter 的 `material_type` 区分；不要按材料类型另建平行目录。

### 论文模板（material_type: paper）

Keep the visible section order exactly as follows:

`基本信息 → 一句话摘要 → 研究对象 → 研究方法（方法概述 → 方法分析） → 数据来源 → 研究结论 → 关联精读笔记 → 我的判断`

Keep the template's table, field labels, heading levels, and frontmatter fields. Replace every retained placeholder with verified content; remove unused optional formula blocks, surplus finding/quote pairs, and placeholder related-note links. Do not add legacy headings such as `研究对象与问题`, `整体流程`, `数据与证据定位`, `局限与后续问题`, or `Zotero信息`. Put limitations only in `方法局限`、`数据局限` and `我的判断`.

### 课件模板（material_type: courseware）

Keep the visible section order exactly as follows:

`基本信息 → 一句话摘要 → 本讲内容框架 → 核心概念与定义 → 推导、公式与方法（可选） → 例题与案例（可选） → 结论要点 → 我的判断`

`推导、公式与方法` 与 `例题与案例` 为可选章节，材料中没有对应内容时整节删除，不留占位符。`结论要点` 采用“要点 n + 原文引用 n”的成对结构；引用可来自幻灯片原文，页码或幻灯片编号不可靠时写“页码未验证”，不得编造。课件笔记不写 `研究方法`、`数据来源` 这类论文专属章节，也不要套用论文模板的字段。

### 规范 / 手册模板（material_type: spec）

Keep the visible section order exactly as follows:

`基本信息 → 一句话摘要 → 适用范围与规范性 → 核心术语与定义 → 条款结构地图 → 强制要求与一致性检查点 → 关键参数与时序（可选） → 与其他规范的关系 → 疑点与待查 → 我的判断`

`关键参数与时序` 为可选章节，没有参数表或时序图时整节删除。要求条目必须带条款号与强制级别（MUST / SHALL / SHOULD / MAY），不确定时保留规范原文措辞，不得改写强制强度。规范版本与状态（现行 / 已被取代 / 草案）必须写清；引用一律标条款号，不标页码。

## 职责与语料顺序

Writer 只负责分析层：`metadata + annotations + MinerU Fulltext + 必要时 PDF → 中文 analytical note`。

- Fulltext 是原文证据，分析笔记是中文理解层；不得把二者混为一谈。
- 仍保留现有的 `theme`、`study_area`、`data_source`、`methodology`、`core_variable`、`key_finding`、`relevance`、中文逻辑重构、学术垃圾过滤、公式防乱码、Zotero URI 和 Dataview 刷新逻辑。
- 不负责 PDF→MinerU；缺全文时交给 `zotero-fulltext-archiver`，不要自行伪造原文。
- 若已有正式 Fulltext，先复用并校验，不因 Note 模板修整而重新运行 MinerU。

## Knowledge handoff contract

The Analytical Note is the structural-library layer for later Knowledge synthesis; it is not a substitute for the Knowledge Page template. Preserve machine-readable fields and make the following handoff explicit whenever the Note will feed Knowledge:

- distinguish author-reported findings, methods, limitations, and the writer's interpretation;
- retain the exact `zotero_key`, `note_path`, `fulltext_path`, formulas, quotations, and PDF/Fulltext entry points;
- record which conclusions were checked against Fulltext and which remain Note-only;
- never mark a Knowledge claim as `fulltext_verified` merely because the Note contains a summary;
- if a field or conclusion cannot be located in the Note or Fulltext, write “未在当前材料中定位到可核验原文”，not a reconstructed quote or inferred page number.

When a later Knowledge task asks for “all papers”, the Knowledge Maintainer must read the Note's structured fields and the linked Fulltext independently; the Writer must not collapse the two layers into a single unsupported summary.

## Frontmatter 与稳定身份

Keep the selected template's frontmatter fields and replace its placeholders with verified values. 论文模板用 `author`、`year`、`theme`、`study_area`、`data_source`、`methodology`、`core_variable`、`key_finding`、`relevance`；课件模板用 `course`、`instructor`、`term`、`lecture`、`topic`、`scope`、`core_concepts`、`methods_tools`、`key_takeaway`、`relevance`；规范模板用 `spec_name`、`spec_version`、`spec_status`、`org`、`scope`、`key_requirements`、`relevance`。Add the following identity and navigation fields after the template fields when the values are known:

```yaml
type: literature-note
material_type: "paper"        # 论文 paper / 课件 courseware / 规范 spec
zotero_key: "Q22PFLNV"
pdf_key: "4RMSR7ZR"
doi: "..."
collection: "USDY"
note_path: "精读笔记/USDY/论文标题.md"
fulltext_path: "全文/USDY/Q22PFLNV.md"
```

New Analytical Notes are written only to `精读笔记/<collection>/<paper>.md`; new Fulltext records are written only to `全文/<collection>/<zotero_key>.md`. Historical `note/` and `论文库/` files may be read during migration, but are never destinations for new files. Historical `fulltext/` links may be resolved as a read fallback; normalize a path only when updating that same Note.

## 原文引用规则

- “主要发现 + 原文引用”中的原文必须真实出现在 MinerU Fulltext 或 Original PDF。
- 严禁根据中文摘要反向生成英文 quote；定位不到时写“未在当前全文中定位到可核验原句”。
- 引用要保留必要上下文，检查否定、条件、稳健性限定、假设和局限。
- PDF 页码只有在可靠映射或实际 PDF 验证后才写入 `zotero://open-pdf/...?...page=` 或写入“PDF 第 n 页”；否则保留 Fulltext 链接并写“PDF 页码未验证”。不能因为 Fulltext 的 `page_mapping: unknown` 就猜页码，也不能因为页码未知而阻止通过原 PDF 直接核验引文。
- 结论区每一条“主要发现”都要紧邻至少一条真实原文引用；先在 MinerU Fulltext 定位，再在 Original PDF 核对上下文、否定、条件、稳健性和页码。找不到原句时明确写“未在当前全文中定位到可核验原句”，不得反向生成 quote。

## 内容与格式约束

- 论文：`theme` 概括研究问题；`study_area`、`data_source`、`methodology`、`core_variable`、`key_finding`、`relevance` 必须来自真实材料。课件：`topic`、`scope`、`core_concepts`、`methods_tools`、`key_takeaway`、`relevance` 必须来自真实材料。规范：`spec_version`、`spec_status`、`scope`、`key_requirements` 必须与规范原文一致，且引用条款号必须真实存在。三类都不得复制大段原文。
- 过滤作者地址、单位、邮编、邮箱、基金号和排版垃圾；数据与方法缺失时如实说明。
- 公式仅在原文可靠时保留；乱码或残片不强行解释，也不为占位符生成符号拆解。
- 写入前检查 YAML、美元符号配对、`zotero://select/...` 和 PDF/Fulltext 入口。
- 写入前检查标题层级、模板占位符是否清除、结论是否成对、公式是否闭合，以及 `fulltext_path` 与 Note↔Fulltext 双向入口是否存在。
- `关联精读笔记` 只保留与研究问题、方法或结论存在直接关系的真实 Note；没有可确认的关联时，保留章节说明但移除示例链接。

## 写入与索引

1. 先判定是新建还是更新指定 Note；两种情况都先读取当前 Vault 模板或仓库随附模板。更新时允许重排正文以匹配模板，但不得改变稳定身份或制造重复 Note。
2. 在基本信息区的链接行加入 `全文 Markdown：[[全文/<collection>/<zotero_key>]]`（路径存在时），并保留可验证的 Zotero 入口。
3. 新建笔记时才刷新四个根 Dataview 索引；更新既有 Note 不触发全库批量重写，但若标题、路径或索引字段变化，定向刷新受影响索引。
