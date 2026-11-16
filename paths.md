# 本机路径配置

本文件是人读的路径说明与权威映射；`tools/` 下的脚本运行时读取仓库根 `config.toml`，两者必须保持一致。各 SKILL.md 中的 Windows 绝对路径已按本机环境改写；换机器时先改 `config.toml`，再同步检查各 SKILL.md。

## 目录映射

`<根>` = `/Volumes/Scholarship/Obsidian/Obsidian&Zotreo`

| 用途 | 路径 |
| --- | --- |
| ResearchVault 根 / Obsidian vault 根 | `<根>` |
| 运行时配置 | `<根>\config.toml`（模板：`<根>\config.example.toml`） |
| 目录映射（工具读取 `[layout]`） | 知识库 / 精读笔记 / 全文 / 模板 |
| Knowledge Wiki | `<根>\知识库`（机器元数据：`.meta\claims`、`.meta\gaps`） |
| Analytical Notes | `<根>\精读笔记`（索引：`_index\`） |
| MinerU Fulltext | `<根>\全文\<collection>\<zotero_key>.md`；图片 `images\<zotero_key>\` |
| 学习地图 | `<根>\学习地图\学习地图.md`（只记依赖与进度，不放知识结论） |
| 精读模板 | `<根>\模板\论文精读模板.md` |
| 课件精读模板 | `<根>\模板\课件精读模板.md`（material_type=courseware） |
| 规范手册精读模板 | `<根>\模板\规范手册精读模板.md`（material_type=spec） |
| 知识库模板 | `<根>\模板\知识库模板\` |
| MinerU 暂存区 | `<根>/ResearchVault_Archive/`；转换结果归档并校验后可清理，不保留固定 `mineru-staging/` |
| 批处理与校验脚本 | `<根>\tools\` |

Vault 内部链接统一使用 `/`（例如 `[[精读笔记/HIT/论文标题]]`、`[[全文/HIT/Q22PFLNV]]`）。

## 外部软件

| 软件 | 位置 / 配置 |
| --- | --- |
| Zotero 程序 | `/Applications/Zotero.app` |
| Zotero 数据目录 | `/Volumes/Scholarship/Zotreo/Zotero数据目录`（由 `prefs.js` 的 `extensions.zotero.dataDir` 决定，skill 中动态读取，勿硬编码） |
| MinerU | 4.2.0，可执行文件：`/Volumes/Scholarship/Obsidian/.venvs/mineru-4.2.0/bin/mineru-kit` |
| MinerU 调用参数 | Apple Silicon MPS + llama.cpp；`--tier standard --ocr-mode auto --format zip` |
| MinerU 模型缓存 | `~/.mineru/models` |
| Python | `/Volumes/Scholarship/Obsidian/.runtime/bin/python3`（3.12） |

## Zotero Collections

- 顶层：`HIT`、`ICTCAS`、`USDY`
- 子分类：`USDY`（位于 ICTCAS 下）、`Error Control Coding`（位于 USDY 下）
- skill 示例中的 `<collection>` 使用上述真实分类名；作者示例中的 `创新经济地理` 等旧分类名不得使用。

## 工具

以下脚本已落地（Python 3.11+，仅标准库），统一读取 `<根>\config.toml`：

| 脚本 | 用途 |
| --- | --- |
| `<根>\tools\check_environment.py` | 环境自检（Python、配置、目录、Zotero、MinerU、必需工具） |
| `<根>\tools\run_mineru_production.py` | MinerU 生产调用包装（单篇 PDF → 暂存 → 校验） |
| `<根>\tools\zotero_readonly_fetch.py` | 只读提取 Zotero 条目、附件与全文缓存 |
| `<根>\tools\validate_research_vault_literature_links.py` | Fulltext ↔ Note 双向链接与身份一致性校验（只报告，不删除） |
| `<根>\skills\research-vault-knowledge-maintainer\scripts\validate_research_vault_knowledge.py` | 知识库页面与 `.meta` sidecar 校验 |
| `<根>\tools\check_retrieval_sync.py` | 校验检索 skill 与部署镜像是否一致 |

未提供 `mineru_batch_runner.py`（上游亦未提供）；日常直接调用 `mineru.exe` 或按单篇运行 `run_mineru_production.py`。

## Obsidian

- vault 根 = 仓库根；在 Obsidian 中打开 `/Volumes/Scholarship/Obsidian/Obsidian&Zotreo`。
- 依赖插件：Dataview（`精读笔记\_index\` 与知识库索引依赖它刷新）。

## Skill 安装与作用域

- 7 个 skill 以**仓库级**方式安装在本仓库根目录的 `.agents/skills/` 下；Codex 只在当前仓库内发现并加载它们，**不影响其他任何仓库**。
- 不要把它们复制到全局技能目录（`~/.codex/skills`），否则会对所有项目生效。
- `skills/` 是源目录（随仓库保留）；`.agents/skills/` 是 Codex 实际加载的部署副本。修改 `skills/` 后需同步刷新 `.agents/skills/`。
