# 知识库维护日志

> 只追加，不覆盖历史。

## 2026-09-01

- **来源论文**：CC(561,753) W-CDMA 前向链路卷积码编码项目（Lu Jin、Rui Xu、Weixi Li、Menglei Chen；ELEC5507 课程项目报告，非期刊论文）
- **Zotero**：QIGGUDN2（collection=USDY）
- **全文状态**：有（MinerU，`全文/USDY/QIGGUDN2.md`，page_mapping=unknown）
- **精读笔记状态**：有（`精读笔记/USDY/Project No.5 ... 1. Introduction.md`）
- **知识动作**：新建概念页「卷积码的软判决与硬判决」
- **改动页面**：卷积码的软判决与硬判决.md（新建）
- **claims/gaps**：0（概念页暂不产生 claim/gap sidecar）
- **覆盖统计**：total=1，fulltext-available=1，note-only=0
- **验证结果**：知识页关键结论（软判决 2 dB、编码系统 5.5 dB、增益差 3.01 dB）已定向核对全文第 163、188 行；页面 evidence_status=mixed
- **边界说明**：单源、developing，属有限来源页，不代表跨论文结论。

## 2026-10-27

- **来源论文**：UniZK: Accelerating Zero-Knowledge Proof with Unified Hardware and Flexible Kernel Mapping（Cheng Wang、Mingyu Gao；ASPLOS '25，Volume 1，pp. 1101–1117）
- **Zotero**：新增条目至 ICTCAS 分类（含 PDF 附件）
- **全文状态**：有（MinerU，`全文/ICTCAS/UVZGFDGF.md`，page_mapping=unknown，12 处图片链接全部可解析）
- **精读笔记状态**：有（`精读笔记/ICTCAS/UniZK Accelerating Zero-Knowledge Proof with Unified Hardware and Flexible Kernel Mapping.md`）
- **知识动作**：新建方法页「统一阵列上的 ZKP 多核映射」
- **改动页面**：统一阵列上的ZKP多核映射.md（新建）；index.md（新增方法分区并更新时间）
- **claims/gaps**：0（方法页暂不产生 claim/gap sidecar）
- **覆盖统计**：total=2，fulltext-available=2，note-only=0
- **验证结果**：6 条结论引文逐条回 `全文/ICTCAS/UVZGFDGF.md` 定向核对（均已匹配），页码经原 PDF 逐页定位（第 5、8、11、12 页，partial round 一句跨第 8–9 页）；页面 evidence_status=fulltext_verified
- **边界说明**：单源、developing；结论限于 ASAP 7 nm 综合 + 周期精确仿真，无硅后测量，跨论文结论待后续来源补充。

## 2026-11-12

- **来源论文**：Compiler-Aware Heterogeneous Graph Learning for HLS QoR Prediction and Design Space Exploration（Yanlong Huang 等；IEEE TCAD，2026）
- **全文状态**：有（MinerU 4.2.0，`全文/付荣亮/FRA9GXLC.md`，page_mapping=unknown，17 处正文图片引用全部可解析）
- **精读笔记状态**：有（`精读笔记/付荣亮/Compiler-Aware Heterogeneous Graph Learning for HLS QoR Prediction and Design Space Exploration.md`）
- **知识动作**：新建方法页「编译器感知的 HLS 异构图表征」
- **改动页面**：编译器感知的HLS异构图表征.md（新建）；index.md（新增方法分区并更新时间）
- **claims/gaps**：0（单源方法页暂不产生 claim/gap sidecar；未达到 Synthesis 成熟度门槛）
- **覆盖统计**：本轮 total=1，fulltext-available=1，note-only=0
- **验证结果**：Note ↔ Fulltext 身份、双向路径和图片引用校验通过；知识页关键结论已定向核对全文
- **边界说明**：单源、emerging；结论限于核级 HLS 与 Vitis/Zynq 流程，不能外推到 CNN/Transformer 规模加速器
