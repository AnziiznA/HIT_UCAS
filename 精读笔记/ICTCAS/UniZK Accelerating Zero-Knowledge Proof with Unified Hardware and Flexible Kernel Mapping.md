---
title: "UniZK: Accelerating Zero-Knowledge Proof with Unified Hardware and Flexible Kernel Mapping"
aliases:
  - "UniZK"
  - "UniZK：统一硬件与灵活核映射的 ZKP 加速器"
tags:
  - literature-note
  - reading-note
created: "2026-10-27"
source: "ASPLOS '25（ACM，Volume 1，pp. 1101–1117）"
author: Cheng Wang, Mingyu Gao
year: 2025
theme: "为哈希型零知识证明协议（Plonky2、Starky）设计一款通用加速器：用统一脉动阵列覆盖 NTT、Poseidon 哈希、Merkle 树与多项式运算四类核，并以编译式核映射换取高利用率"
study_area: "现代哈希型 ZKP 的证明生成阶段（含 Plonk 门/复制约束、FRI 的 NTT 与 Merkle 树、PCS），目标域为 64-bit Goldilocks 域、Poseidon 哈希、约 100-bit 猜测安全度"
data_source: "RTL 综合（ASAP 7 nm）与 FN-CACTI 建模 + 周期精确自研模拟器（Ramulator2 建模 DRAM）；基线为双路 Xeon Gold 5218R（80 线程）CPU 与 A100 GPU 上的 Plonky2 CUDA 实现；无硅后实测"
methodology: "体系结构设计 + 静态编译式核映射（多维度 NTT 分解、Poseidon 折叠映射、Merkle 子树片上构造、向量分块与前缀积三级流水）+ 端到端仿真评估与资源缩放敏感性分析"
core_variable: "端到端证明生成时间与对 CPU/GPU 的加速比；解释变量为核类型（NTT / 多项式 / 哈希）、DRAM 带宽利用率与 VSA 逻辑利用率；硬件固定为 32 个 12×12 VSA、8 MB scratchpad、2 路 HBM2e（约 1 TB/s）、1 GHz"
key_finding: "统一阵列方案在 Plonky2 上比 80 线程 CPU 平均快 97×（61–147×）、比 A100 GPU 平均快 46×；Starky+Plonky2 组合最高 267×；加速后瓶颈从哈希转到多项式运算，而 NTT 与多项式阶段 VSA 利用率仅 2–9%"
relevance: "提供了一条与 PipeZK（单协议专用两核）相反的设计路线：用通用数据通路 + 编译映射覆盖多核，可作为 ZKP 硬件加速方向中统一架构与专用架构对照的基线文献"
type: literature-note
material_type: "paper"
zotero_key: "UVZGFDGF"
pdf_key: "4SJZAC3E"
doi: "10.1145/3669940.3707228"
collection: "ICTCAS"
note_path: "精读笔记/ICTCAS/UniZK Accelerating Zero-Knowledge Proof with Unified Hardware and Flexible Kernel Mapping.md"
fulltext_path: "全文/ICTCAS/UVZGFDGF.md"
---

# UniZK: Accelerating Zero-Knowledge Proof with Unified Hardware and Flexible Kernel Mapping

## 基本信息

| 项目  | 内容                                                                                                                                                                       |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 作者  | Cheng Wang（西安交通大学；Institute for Interdisciplinary Information Core Technology）、Mingyu Gao（清华大学；上海期智研究院；Institute for Interdisciplinary Information Core Technology，通讯作者） |
| 年份  | 2025（ASPLOS '25，2025-03-30 至 04-03，Rotterdam）                                                                                                                            |
| 来源  | ASPLOS '25（ACM，Volume 1），17 页，DOI 10.1145/3669940.3707228                                                                                                                |
| 主题  | 哈希型 ZKP 证明生成的通用 ASIC 加速：统一脉动阵列 + 灵活核映射                                                                                                                                   |
| 链接  | 全文 Markdown：[[全文/ICTCAS/UVZGFDGF]]；Zotero 条目：[打开](zotero://select/library/items/UVZGFDGF)；原 PDF：[打开](zotero://open-pdf/library/items/4SJZAC3E)                           |

## 一句话摘要

> 针对哈希型 ZKP（Plonky2、Starky）核种类多且时间占比分散的问题，UniZK 用 32 个 12×12 的向量-脉动阵列（每 PE 为 64-bit Goldilocks 域模乘/模加单元）配少量反向链路与向量模式，再靠编译期映射把 NTT、Poseidon、Merkle 树和多项式运算全部放到同一套硬件上，仿真显示比 80 线程 CPU 平均快 97×、比 A100 GPU 平均快 46×，最高 147×（Starky 组合场景 267×）。

## 研究对象

- **研究对象**：现代哈希型零知识证明协议的证明生成阶段，具体以 Plonky2（Plonkish + Plonk + FRI）为代表，并组合 Starky 做外层压缩。
- **核心问题**：椭圆曲线型 ZKP 只有两个主核（NTT 与 MSM），专用单元路线成立；但哈希型协议的计算核变成 NTT、Poseidon 哈希、Merkle 树、以及大量形态各异的多项式运算，且各核时间占比随负载大幅变动（多项式运算占 11%–25%）。若为每核做专用单元，会同时付出芯片面积、负载不均导致的吞吐失衡、原语换代即过时、以及未覆盖核回落 CPU 带来的 PCIe 往返四类代价。
- **研究情境/范围**：面向约 100-bit 猜测安全度的 Plonky2/Starky 典型配置；数据通路固定为 64-bit Goldilocks 基域（二次扩域按 limb 展开）、Poseidon（state=12，S-box 为 $x^7$，8 full round + 22 partial round）、FRI 的 blowup factor ≥8。不含 arithmetization 前端（可离线完成）。

## 研究方法

### 方法概述

- **方法类型**：实验（体系结构设计 + 周期级仿真评估），属"设计—实现—仿真验证"路线，无流片。
- **总体思路**：先在单线程 CPU 上做证明生成的时间分解（Table 1：Merkle 树/Poseidon 占 57%–69%，NTT 与多项式合计约 35%），用 Amdahl 定律算出"只加速 top-2 核最多不到 7×"，从而把设计目标定为"覆盖尽可能多的核"；接着设计一套不含专用单元的通用阵列（VSA + 向量模式 + 少量反向链路），最后用编译器把每类核映射到该阵列，并以 CPU/GPU/PipeZK 为基线做端到端对比。
- **为什么用这种方法**：证明生成的计算图在给定电路后是静态已知的，因此"如何映射"可以前移到编译期；一旦映射可编译，硬件就不必为每个核固化数据通路，而只需提供足够通用的模运算与数据搬运原语。作者明确类比神经网络加速器用同一套阵列支持卷积、矩阵乘与自注意力。

### 方法分析

- **分析单位**：两层——application 级的端到端证明生成时间；kernel 级的执行时间占比与资源利用率（DRAM 带宽 / VSA 逻辑）。
- **关键变量/概念**：被解释量为端到端时间与加速比；解释量为核类型、内存带宽利用率、VSA 利用率、硬件配置（VSA 个数、scratchpad 容量、带宽）。核心概念是"统一数据通路（VSA）"与"核映射（mapping）"的分离。
- **识别/推断逻辑**：同一协议、同一参数集下比较端到端时间，避免跨协议混淆；用 Table 1 的串行 CPU 分解确立"必须广覆盖"的设计前提；用 Table 4 与 Figure 8/9 把加速比拆到核类型上，解释"为什么 hash 快而多项式慢"（前者计算密集、后者访存零散）；用 Figure 10 单独缩放 scratchpad / VSA 数 / 带宽，验证瓶颈归属（NTT 与多项式受带宽，Merkle 树受 VSA 数）。对 PipeZK 明确承认协议与架构双重不同、只能做 preliminary 比较，改用"CPU 归一化 + ASIC-only 部分"两种口径。
- **具体步骤**：
  1. **量化动机**：单线程 CPU 跑 6 个 Plonky2 负载，得到 Table 1 分解；据此论证专用单元路线在哈希型协议下收益上限低、且负载相关的资源配比无法静态确定。
  2. **硬件模板**：32 个同构 VSA，每个 12×12 PE；PE 内含 1 个 64-bit 模乘、2 个模加/减、64×64 bit 寄存器堆；VSA 之间经双缓冲 8 MB scratchpad 与 DRAM 交互；全局转置 buffer 做布局变换；片上 twiddle factor 生成器在线产生 NTT 旋转因子；2 路 HBM2e PHY（峰值约 1 TB/s），1 GHz。
  3. **通用性改造**：新增"向量模式"（每一列可视为独立向量单元，适配大量逐元素多项式运算）与少量自下而上的反向链路（仅在特定列，保持邻接布线、避免全局连线），用于 Poseidon partial round 的标量广播与向量点积回流。
  4. **四类核映射**：NTT 用多维度分解（SAM）把变长 NTT 拆成定长小 NTT，按 MDC 流水映射到"一行拆两条 6-PE 流水（$n=2^5$）"，两维之间用转置 buffer 串接；Poseidon full round 折叠到 12×8、partial round 用 12×3、pre-partial 用 12×12；Merkle 树按层序布局、子树整体驻留片上、叶节点用 absorb 方式喂入；多项式运算走向量模式 + 向量分块 + LRU 与手写替换策略，商多项式前缀积用"组内串行 + 组间传递"三级流水。
  5. **编译与评估**：前端手工把 ZKP 库函数转成计算图（如 WiresCommitment 拆成 iNTT→NTT→Merkle 树），后端自动生成取数、PE 并行与 PE 间通信的静态调度；用 ASAP 7 nm 综合关键模块（VSA、转置单元、twiddle 生成器）、FN-CACTI 建模存储、Ramulator2 建模 DRAM，搭建并经 RTL 校验的周期精确模拟器。
- **核心公式/指标 1**：用于把复制约束中商多项式 $q(x)$ 的"长顺序依赖"改写成可分块并行的前缀积——先按 8 个系数一块求块内乘积，再做前缀累积。

$$
h[i]=\prod_{j=8i}^{8i+7} q[j]=\prod_{j=8i}^{8i+7}\frac{f[j]}{g[j]},\qquad PP[i]=\prod_{j=0}^{i}h[j]=PP[i-1]\times h[i]
$$

- **公式拆解 1**：
  - 这条公式表示什么：$h[i]$ 是第 $i$ 个 8 元素块的商乘积，$PP[i]$ 是前 $i$ 块乘积的累积（partial product），用来降低商多项式次数。
  - 其中关键符号分别代表什么：$f(x)$、$g(x)$ 为复制约束两侧构造的多项式，$q(x)=f(x)/g(x)$；$q[j]$、$h[i]$、$PP[i]$ 为对应的系数/块值。
  - 这条公式对应方法中的哪一步：对应多项式核里的"商块乘积"映射。$PP[i]$ 依赖 $PP[i-1]$ 是顺序链，硬件上让每个 PE 先算 16 个 $q[j]$ 归约成 2 个 $h[i]$（受寄存器容量限制），再把 $n=32$ 个块编成一组放进一个 PE 的寄存器堆，用"组内前缀积 → 把组末值传给相邻 PE → 乘回本地前缀积"三步消除全局串行。
- **方法优势**：一套数据通路覆盖四类核，避免"每核一单元"的面积浪费与负载失衡；全部核在片上执行，省掉回落 CPU 的 PCIe 往返；映射策略与硬件解耦，换协议时主要改映射而非改硅；同一套映射同时支持 Plonky2 与 Starky。
- **方法局限**：编译器前端仍是手工拆计算图，"通用"目前停留在架构层而非工具链层；映射策略（阵列尺寸、流水切分、折叠方式）由作者针对 Poseidon/NTT 人工设计，迁移到新原语需重新设计；全部结论来自综合与仿真，缺少硅后频率、功耗与良率证据；对 sum-check 等动态规划型原语只给了定性讨论，未实现也未测。

## 数据来源

- **数据类型**：实验（RTL 综合 + 周期精确模拟）；对照基线为真实 CPU/GPU 运行。
- **样本来源**：Plonky2 六个应用——Factorial（$2^{20}$ 阶乘）、Fibonacci（第 $2^{20}$ 项）、ECDSA（256-bit 文件哈希签名）、SHA-256（8000 B 消息 / 126 块）、Image Crop（1024×1024 RGBA 裁剪 512×512）、MVM（3000×3000、16-bit 矩阵）；Starky+Plonky2 三个应用——Factorial、Fibonacci、SHA-256。
- **时间范围**：2024–2025 年完成与发表；实验平台为双路 Intel Xeon Gold 5218R（2.1 GHz，80 线程，8 通道 DDR4，约 200 GB/s）、NVIDIA A100（80 GB，2 TB/s）。
- **样本量/案例数**：6 个 Plonky2 工作负载 + 3 个 Starky 工作负载；2 种协议组合；主配置 1 组（32 VSA / 8 MB / 1 TB/s / 1 GHz），另有 Figure 10 的资源缩放扫描。
- **数据局限**：无硅后测量，面积 57.8 mm²、功耗 96.4 W 均为 ASAP 7 nm 综合 + CACTI 估算；GPU 基线不能独立完成整证明，部分核仍由 CPU 执行，故"46×"不是纯 GPU 对比；与 PipeZK 的比较被作者自己标为 preliminary，两者协议不同、PipeZK 还依赖 CPU 协处理；应用集合偏微基准（除 ECDSA/SHA-256 外多为合成负载），未覆盖真实链上大电路。

## 研究结论

- **主要发现 1**：只加速占比最高的两个核无法带来量级收益——按 Table 1 的时间分解，即使把 Merkle 树与 NTT 完全消除，Amdahl 上限也小于 7×，这正是必须"广覆盖"的定量理由。
- **原文引用 1**（PDF 第 5 页）：

> “only capturing the top-2 kernels (e.g., Merkle tree and NTT) will at most give us less than 7× speedup according to Amdahl’s law”

- **主要发现 2**：在 Plonky2 上，UniZK 相对 80 线程 CPU 的加速比为 61×–147×、平均 97×；Table 3 的六个应用里 Fibonacci 最高（147×，3.373 s → 0.023 s），ECDSA 115×，MVM 124×，Factorial 70×，Image Crop 64×，SHA-256 最低（61×）。
- **原文引用 2**（PDF 第 11 页）：

> “In contrast, UniZK achieves much more significant improvements, from 61× to 147×, and on average 97× over the CPU.”

- **主要发现 3**：用 Starky 生成基础证明、再用 Plonky2 递归压缩后，最高加速比升到 267×（SHA-256 base 阶段，0.8 s → 3 ms）；同应用相比"纯 Plonky2 on UniZK"还有约 61× 的提升，说明协议选型与硬件加速是正交的两层收益。
- **原文引用 3**（PDF 第 12 页）：

> “Table 5 shows that, compared to the CPU, UniZK achieves the maximum speedup of 267×.”

- **主要发现 4**：加速后瓶颈发生转移——NTT 与哈希被压下去之后，杂项多项式运算成为执行时间主体；同时 Table 4 显示 NTT 阶段 DRAM 带宽利用率 47%–56% 而 VSA 利用率仅 4%–5%，哈希阶段 VSA 利用率 95%–97%，多项式阶段两者都低（带宽 13%–25%、VSA 2%–9%）。换言之"统一架构利用率高"只对计算密集的 Poseidon 成立，NTT 受带宽、多项式受零散访存限制。
- **原文引用 4**（PDF 第 11 页）：

> “the miscellaneous polynomial operations now account for the majority of the execution time, and become the bottleneck.”

- **主要发现 5**：Poseidon 这类不规则核确实能被"邻接链路 + 少量反向链路"表达：partial round 用 12×3 个 PE 完成（第一列流水处理 state[0] 的标量运算，第二列用反向链路广播并做点积，第三列做标量-向量乘加），一个 VSA 可并行处理 4 个连续 partial round，4 个 round 总延迟 145 周期，流水后每周期可吞入一个 12 元素 state。
- **原文引用 5**（PDF 第 8–9 页）：

> “In summary, we use 12 × 3 PEs to compute one partial round, and the entire VSA can process four consecutive partial rounds together. The total latency of four partial rounds is 145 cycles, but with systolic pipelining, the array can accept one 12-element state every cycle.”

- **主要发现 6**：与 Groth16 专用加速器 PipeZK 的比较必须分层看：单块场景下两代 ASIC 直接对比只有 3.5×–8.1×；作者给出的 840× 来自"多块批处理"吞吐口径（UniZK 8400 blocks/s vs PipeZK 10 blocks/s），并明确说明这不是公平的直接比较。
- **原文引用 6**（PDF 第 12 页）：

> “If we directly compare the two accelerators, we see 3.5× to 8.1× speedups.”

## 关联精读笔记

本库当前尚无同方向的 ZKP 硬件加速精读笔记（已有笔记为信道编码课程项目与计算机体系结构课件），因此暂不建立笔记间互链；后续若补入 PipeZK、NoCap、cuZK 等，可在"专用两核 / 多单元拼装 / 统一阵列"三条路线上与本篇对照。

若需先补 ZKP、NTT、PLONK/FRI、Poseidon 与体系结构背景，见配套学习指南：[[精读笔记/UCAS/UniZK 前置知识学习指南|UniZK 前置知识学习指南]]。

## 我的判断

- **最有启发的点**：
  1. **把"通用 vs 专用"变成可计算的论证**。先用单线程时间分解拿到各核占比，再用 Amdahl 算出"top-2 核消除也只有 <7×"，这一步把架构选择从直觉变成了带数字的门槛判断，比直接宣称"现代协议核很多"有说服力得多。
  2. **两类"利用率"必须分开讲**。Table 4 把 DRAM 带宽利用率与 VSA 逻辑利用率并列，立刻暴露了统一架构的真实代价：NTT 阶段阵列几乎空转（4%–5%），多项式阶段两头都低。论文正文仍多次使用"high resource utilization"的整体表述，读者需要自己把表读回来。
  3. **低成本改造脉动阵列的思路**。只加"特定列的自下而上反向链路"就实现了 partial round 里的标量广播 + 向量点积回流，而不是上全局互连或换 NoC；这种"在既有阵列上加几条边"的做法很适合作为其他不规则核的改造模板。
  4. **12×12 的尺寸是被算法反推出来的**（对齐 Poseidon state=12）。这既解释了面积效率，也说明"通用"是有边界的通用。
- **可借鉴的方法**：
  1. **多维度 NTT 分解 + MDC 流水 + 半行切分**：把变长 NTT 拆成定长 $n=2^5$ 小 NTT，一行 12 PE 拆成两条 6-PE 流水，配合转置 buffer 把两维流水串起来，寄存器占用被压到每 PE 256 个 64-bit 元素。
  2. **批量转置（$b=16$）处理两种内存布局**：用全局转置 buffer 把 index-major 的批量取数转成 polynomial-major 后喂阵列，同时让布局变换与某个计算核并行，从而"隐式"消掉 layout transform 的开销。
  3. **长依赖链的分组前缀积**：把 $PP[i]=PP[i-1]\times h[i]$ 的串行链拆成"组内串行 + 相邻 PE 传末值 + 本地乘回"三段，这是处理扫描/前缀类运算的通用手法。
  4. **静态编译映射 + 前端人工建图**的分工方式：先把"哪些核、什么顺序"固化，再让后端自动做 PE 级并行与通信调度；对做加速器原型的人来说，这是比"全自动编译器"更现实的工程路径。
- **可继续追问的问题**：
  1. 若按**面积归一化**而非绝对时间比较，UniZK 相对 PipeZK（以及 NoCap）还剩多少优势？论文给了 57.8 mm² 的总面积，但没有给出对手在同等工艺下的面积/功耗，也没有能效（proofs/J 或 J/proof）数字。
  2. NTT 与多项式阶段 VSA 利用率只有 2%–9%，意味着 21.3 mm² 的阵列在大部分时间闲置；能否用"分时复用同一批 PE 做预取/压缩"或动态关断来换取面积或功耗，论文未讨论。
  3. 840× 的吞吐对比建立在 8400 blocks/s 与 10 blocks/s 两个不同协议、不同批处理方式的口径上，作者也承认不严格；这个数字在实际论文引用中极易被当成架构优劣的定量结论，需要警惕。
  4. 编译器前端手工拆图（把 ZKP 库函数人工转成计算图）意味着换一个新协议仍需大量人力；如果目标是"通用 ZKP 加速器"，前端自动化程度可能比后端映射更决定实用性。
  5. 数据通路绑死 64-bit Goldilocks + Poseidon，若要支持 Binius 的 binary tower 域或不同 hash，模乘器位宽、S-box 与状态宽度都要改；论文只给了定性讨论，缺少"改造成本 vs 收益"的量化。
  6. Starky 的 blowup factor 为 2、Plonky2 为 ≥8，两者在 FRI 阶段的 NTT 规模与访存行为不同；论文把两阶段时间直接相加，未拆分 Starky 侧的核级瓶颈。
- **与我的研究关联**：如果研究 ZKP/密码学专用加速器，这篇适合作为"统一数据通路 + 编译映射"路线的代表文献，与 PipeZK（Groth16 双核专用）、NoCap（多类功能单元拼装）构成三种设计哲学的对照三角。它的分析模板——"核时间分解 → Amdahl 上限 → 映射策略 → 核级利用率解释加速比"——可以整体迁移到其他领域专用加速器的论证中；其最薄弱处（面积/能效未归一化、前端手工、仿真代替硅后）也正好是后续工作可以补的空位。
