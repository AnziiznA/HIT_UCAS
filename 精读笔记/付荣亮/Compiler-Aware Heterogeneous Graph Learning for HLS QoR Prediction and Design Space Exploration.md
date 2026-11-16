---
title: "Compiler-Aware Heterogeneous Graph Learning for HLS QoR Prediction and Design Space Exploration"
aliases:
  - Chariot
  - Compiler-Aware Heterogeneous Graph Learning
tags:
  - literature-note
  - reading-note
created: "2026-11-12"
source: "IEEE TCAD; DOI 10.1109/TCAD.2026.3732102"
author: "Yanlong Huang; Jierui Liu; Yuhan She; Rongliang Fu; Hong Yan; Tsung-Yi Ho; Ray C.C. Cheung"
year: 2026
theme: "如何利用编译器解析出的 pragma-target 语义构建异构程序图，以提升 HLS QoR 预测与设计空间探索？"
study_area: "核级 HLS 设计，包括 PolyBench、MachSuite、CHStone 训练核以及九个未参与训练的 DSE 基准核。"
data_source: "基于 AST 规则引擎生成的 10,667 个 Vitis HLS 设计点，其中 8,814 个有效设计；标签来自 Vitis HLS 2022.1 与后续实现流程。"
methodology: "使用 LLVM 符号映射和 Use-Def 链把 pragma 连接到目标指令或内存对象，构建带 applies_to 关系的异构图，并用多任务 H-GNN 预测失败与 QoR，再作为 DSE 代理模型排序候选设计。"
core_variable: "核心解释结构是 pragma-target 语义关系；预测目标为失败、延迟、LUT、FF、DSP 和 BRAM，DSE 指标包括 ADRS 与 Regret@k。"
key_finding: "编译感知的异构图表征在 QoR 预测和候选排序上优于单图基线，并在九个未见核上把探索时间从约 6.7 天降至平均 8.22 分钟。"
relevance: "为 HLS/EDA 机器学习提供了一条可借鉴路径：不要只增加节点特征，而应把编译器解析出的语义关系显式建模为独立边类型。"
type: literature-note
material_type: "paper"
zotero_key: "FRA9GXLC"
pdf_key: "VN4FSZC4"
doi: "10.1109/TCAD.2026.3732102"
collection: "付荣亮"
note_path: "精读笔记/付荣亮/Compiler-Aware Heterogeneous Graph Learning for HLS QoR Prediction and Design Space Exploration.md"
fulltext_path: "全文/付荣亮/FRA9GXLC.md"
zotero_item: "zotero://select/library/items/FRA9GXLC"
zotero_pdf: "zotero://open-pdf/library/items/VN4FSZC4"
---

# Compiler-Aware Heterogeneous Graph Learning for HLS QoR Prediction and Design Space Exploration

## 基本信息

| 项目 | 内容 |
| --- | --- |
| 作者 | Yanlong Huang; Jierui Liu; Yuhan She; Rongliang Fu; Hong Yan; Tsung-Yi Ho; Ray C.C. Cheung |
| 年份 | 2026 |
| 来源 | IEEE Transactions on Computer-Aided Design of Integrated Circuits and Systems |
| 主题 | 编译感知的异构程序图用于 HLS QoR 预测与设计空间探索 |
| 链接 | [Zotero 条目](zotero://select/library/items/FRA9GXLC) / [PDF](zotero://open-pdf/library/items/VN4FSZC4) / [[全文/付荣亮/FRA9GXLC\|全文 Markdown]] |

## 一句话摘要

> 论文提出 Chariot，用 LLVM 分析把 HLS pragma 与其实际影响的指令或内存对象显式连接成异构图的 `applies_to` 关系，再以多任务 GNN 预测实现后 QoR 并加速未见核上的设计空间探索。

## 研究对象

- **研究对象**：HLS 程序中“C/C++ kernel + pragma 配置”构成的设计点，以及由此产生的失败状态、延迟和资源利用率。
- **核心问题**：现有 GNN 方法多以同质风格处理程序图，不能可靠表达 pragma 对编译后硬件相关实体的作用关系，尤其难以处理 `array_partition`、`array_reshape` 等跨源代码位置生效的内存优化。
- **研究情境/范围**：研究在核级 FPGA HLS 基准上展开。训练设计来自 PolyBench、MachSuite 和 CHStone；DSE 在九个未参与训练的核上验证。论文明确不声称覆盖 CNN 或 Transformer 规模加速器。

## 研究方法

### 方法概述

- **方法类型**：实验研究 / 机器学习方法 / 系统框架。
- **总体思路**：先用 AST 规则生成语义上可行的 pragma 配置；再运行完整 Vitis HLS 与实现流程得到 golden QoR；同时用 Clang 将 kernel 编译到 LLVM IR，通过符号映射和 Use-Def 链追踪 pragma 的真实目标；最后训练 H-GNN 代理模型进行多目标预测与候选排序。
- **为什么用这种方法**：pragma 的硬件效果通常不是源代码层面的局部作用。编译后解析目标，比依据 pragma 在源码中的距离或循环顺序更接近实际硬件语义。

### 方法分析

- **分析单位**：一个 `(program, pragma configuration)` 设计点对应一张异构图和一个多维 QoR 标签。
- **关键变量/概念**：
  - 输入：程序结构与 pragma 配置。
  - 核心结构：由编译器解析得到的 pragma-target 关系。
  - 预测输出：`fail`、latency、LUT、FF、DSP、BRAM。
  - DSE 指标：ADRS、Top-k Regret、探索时间和失败过滤效果。
- **识别/推断逻辑**：论文不是声称某种 pragma 在因果上必然提升硬件质量，而是检验“显式保存 pragma-target 语义的图表示”是否能比单图或弱类型关系更准确地预测实现后结果并保持候选排序。
- **具体步骤**：
  1. 用 `pycparser` 解析 C/C++ kernel，识别函数、循环和数组访问关系。
  2. 依据 HLS 规则生成 pipeline、unroll、array partition/reshape、dataflow 等有效配置，并保留后续仍可能失败的设计。
  3. 将每个设计点运行完整 Vitis HLS 与实现流程，记录失败及实现后 QoR。
  4. 使用 Clang 和 LLVM IR 建立 ProGraML 基础程序图。
  5. 用符号映射把源码变量、数组和循环解析到 LLVM 对象；用自定义 Use-Def Pass 追踪 `getelementptr` 后的 load/store 等目标。
  6. 增加 instruction、variable、pragma 三类节点，并加入带特征的 `applies_to` 有向关系及反向边。
  7. 在 22 类具体边关系上使用关系专用卷积；以分类头预测失败，以回归头预测多类 QoR。
  8. 在未见核上复用基础图，只对候选配置做内存图变异，再由代理模型排序并保留 Pareto 向量。
- **核心公式/指标 1**：设计空间探索的标量排序目标把预测延迟与面积代理量结合，用于 top-k 选择；完整多目标预测向量仍用于 Pareto 分析。

$$
\mathrm{Obj}(\hat{y}) = \hat{y}^{\mathrm{lat}} \cdot \mathrm{Area}(\hat{y}), \tag{9}
$$

- **公式拆解 1**：
  - 这条公式表示什么：把多目标 QoR 压成一个用于候选排序的标量。
  - 其中关键符号分别代表什么：`ŷ_lat` 是预测延迟，`Area(ŷ)` 由 LUT、FF、DSP、BRAM 利用率聚合得到。
  - 这条公式对应方法中的哪一步：代理模型完成多目标预测后的候选排序和 top-k 选择。
- **方法优势**：
  - `applies_to` 是独立关系类型，可以拥有独立卷积参数和 pragma 边特征。
  - 编译感知分析只需在基准层面执行一次，随后候选探索主要是图变异与神经推断。
  - 同时预测失败和多目标 QoR，可在排序前压低明显不可实现的配置。
- **方法局限**：
  - 依赖 LLVM 和特定 HLS 工具链；更换工具或设备需要重新生成 QoR 数据和适配 directive 规则。
  - 任意别名、不规则指针操作或超出目标范围的编译器变换仍可能造成目标解析歧义。
  - 实验只覆盖核级图规模，未验证 CNN/Transformer 规模加速器。

## 数据来源

- **数据类型**：程序图、pragma 配置、完整 HLS 与实现流程生成的实测 QoR 标签。
- **样本来源**：PolyBench、MachSuite、CHStone；跨数据集验证使用公开 GNΩSIS。
- **时间范围**：论文未给出按年份变化的数据时间窗口；数据库由作者通过自动化规则引擎生成。
- **样本量/案例数**：
  - 10 个训练 kernel。
  - 10,667 个抽样设计，其中 8,814 个有效设计。
  - 每个未见 DSE kernel 提供 2.6k–6.3k 个带标签候选。
  - 九个未见核平均有 4,202 个候选，平均 1,346 个独特 QoR 向量，约 226 个 Pareto 设计。
- **数据局限**：
  - 十个训练核中只有两个实例化了片上存储，BRAM 分布明显偏斜，使 BRAM 预测对所有方法都更难。
  - 使用 Vitis 和 Zynq-7020 得到的标签具有工具与设备特异性。
  - 公开数据集的跨设备验证仍使用核级设计，不能替代大规模加速器验证。

## 研究结论

- **主要发现 1**：显式建模 pragma-target 语义并采用关系专用消息传递，比把 pragma 信息作为共享图节点属性更有效；论文报告未见核上平均 top-k 排名质量相对最强基线提升 2.3–4.8 倍。
- **原文引用 1**：

> “improving on the strongest baseline at each budget by factors of 2.3×, 3.0× and 4.8× respectively”  
> 位置：Section IV-D；PDF 页码未验证。

- **主要发现 2**：Chariot 在五个连续 QoR 目标上均取得最低 MAPE。三次随机种子的平均结果为 latency 8.43%、LUT 6.59%、FF 7.21%、DSP 6.26%、BRAM 12.39%，失败分类准确率为 95.38%。
- **原文引用 2**：

> “The results in Table VII show that Chariot attains the lowest error on all five regression targets.”  
> 位置：Section IV-C；PDF 页码未验证。

- **主要发现 3**：四种 pragma 编码方式存在准确率与训练成本权衡。Feature Propagation 明显较弱；Semantic Node Representation 在若干目标上最优；Explicit Node Representation 则在准确率、训练成本和关系可解释性之间取得最佳综合平衡并成为默认方案。
- **原文引用 3**：

> “ENR nonetheless offers the best overall trade-off among accuracy, training cost, and relational interpretability”  
> 位置：Section IV-B；PDF 页码未验证。

- **主要发现 4**：代理模型不仅降低点误差，还保持候选排序和 Pareto 结构。九个未见核上平均 ADRS 为 5.59%，Regret@50/100/500 分别为 15.96%、8.22%、1.50%。
- **原文引用 4**：

> “Chariot reduces Regret@50 to 15.96%, Regret@100 to 8.22% and Regret@500 to 1.50%”  
> 位置：Section IV-D；PDF 页码未验证。

- **主要发现 5**：完整 Vivado 穷举探索在九个核上平均约需 6.7 天，而代理模型探索平均为 8.22 分钟，约三个数量级提速。
- **原文引用 5**：

> “Chariot completes surrogate-based exploration in only 8.22 minutes on average”  
> 位置：Section IV-D Efficiency Analysis；PDF 页码未验证。

- **主要发现 6**：方法在 GNΩSIS 这一不同生成规则、不同 FPGA 设备且使用 post-HLS 标签的数据集上仍取得五个目标的最低误差，支持跨数据集与跨设备泛化的初步证据。
- **原文引用 6**：

> “Chariot again attains the lowest error on all five targets, and the margin holds”  
> 位置：Section IV-C Cross-Dataset Validation；PDF 页码未验证。

- **主要发现 7**：当前证据边界是核级设计，不能外推到大型 CNN/Transformer 加速器。
- **原文引用 7**：

> “we do not claim results on CNN- or Transformer-scale accelerators”  
> 位置：Section IV-E；PDF 页码未验证。

## 关联精读笔记

- 当前 `付荣亮` 分类中尚无已确认的直接关联笔记；未创建无来源的空链接。

## 我的判断

- **最有启发的点**：论文真正改变的是“把何种关系送进消息传递”，而不是单纯把更多 pragma 数值特征附加到节点上。`applies_to` 将编译器语义变成一阶关系，这是比扩大特征维度更强的建模主张。
- **可借鉴的方法**：
  - 对具有跨层作用语义的任务，先用领域编译器或静态分析解析出真实目标，再设计关系专用图边。
  - 代理模型评估应同时看 MAPE、排序 Regret 和 Pareto ADRS，不能只看点预测误差。
  - 保留失败样本，并把失败预测作为候选过滤器，而不是丢弃不可实现配置。
- **可继续追问的问题**：
  - 换到更复杂的 Vitis 版本或其他 HLS 工具时，pragma-target 解析和失败分布会如何变化？
  - 当图规模扩展到 CNN/Transformer 加速器时，关系专用卷积的训练成本和内存开销是否仍可接受？
  - `ENR`、`HTA`、`SNR` 的差异是否会在不同 benchmark 分布或不同预算下保持稳定？
  - 基础图复用依赖配置不改变程序结构；遇到 pragma 触发显著编译器重构时，这一假设是否仍成立？
- **与我的研究关联**：若研究重点是 EDA/HLS 的图学习或代理模型，这篇论文提供了一个可复用的完整范式：编译器分析 → 关系显式化 → 多任务预测 → 排序/探索验证。复现时应优先确认数据标签来源、图边 schema、候选空间规则和排序指标，而不只是比较单一 MAPE。
