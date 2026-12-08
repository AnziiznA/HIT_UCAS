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

- [[前置知识指南/UniZK 前置知识学习指南|UniZK 前置知识学习指南]]——读 UniZK 原文前的前置知识（ZKP、NTT、PLONK/FRI、Poseidon、体系结构）；原文与精读笔记仍归档在 ICTCAS。
- [[前置知识指南/FHE 计算机体系结构前置知识学习指南|FHE 计算机体系结构前置知识学习指南]]——FHE、加密 AI、编译器与多芯片扩展的体系结构前置知识。
- [[前置知识指南/格密码数学基础与深度入门：通向PQC与FHE文献之路|格密码数学基础与深度入门]]——PQC 与 FHE 所需的格几何、LWE/RLWE、分圆环、NTT 与 CKKS/TFHE 数学基础。
