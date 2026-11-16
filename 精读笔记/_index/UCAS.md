---
type: index
collection: UCAS
---

# UCAS 精读笔记索引

```dataview
TABLE
  author AS 作者,
  year AS 年份,
  key_finding AS 核心发现
FROM "精读笔记/UCAS"
WHERE type = "literature-note"
SORT file.name ASC
```

## 配套学习指南

- [[精读笔记/UCAS/UniZK 前置知识学习指南|UniZK 前置知识学习指南]]——读 UniZK 原文前的前置知识（ZKP、NTT、PLONK/FRI、Poseidon、体系结构）；原文与精读笔记仍归档在 ICTCAS。
