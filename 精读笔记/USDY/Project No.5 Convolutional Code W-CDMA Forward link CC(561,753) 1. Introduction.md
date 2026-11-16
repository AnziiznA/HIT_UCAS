---
title: "Project No.5 Convolutional Code W-CDMA Forward link CC(561,753) 1. Introduction"
aliases:
  - "CC(561,753) W-CDMA Forward Link Project"
  - "ELEC5507 Project No.5"
tags:
  - literature-note
  - reading-note
created: "2026-09-01"
source:
author: Lu Jin, Rui Xu, Weixi Li, Menglei Chen
year:
theme: "3G W-CDMA 前向链路码率 1/2 卷积码 CC(561,753) 的编码器/译码器设计与 AWGN、BSC 信道下的误码率（BER）仿真"
study_area: "ELEC5507 课程项目：W-CDMA 前向链路卷积码的 Matlab 设计与仿真（学生项目报告，非期刊论文）"
data_source: "Matlab 仿真与转移函数理论计算：每组 500 bit，AWGN 取 Eb/No 0–10，BSC 取 p 0–0.5；无实测数据"
methodology: "理论计算（转移函数/union bound 硬软判决 BER 公式）与 Matlab 仿真（Viterbi 译码）曲线对比"
core_variable: "BER、Eb/No、BSC 翻转概率 p、编码增益 G；编码参数 CC(561,753)，m=8、n=2、k=1、K=9，g0(D)=1+D^2+D^3+D^4+D^8，g1(D)=1+D+D^2+D^3+D^5+D^7+D^8"
key_finding: "编码系统在 Eb/No ≥ 5.5 dB 时优于未编码系统，软判决自 Eb/No=2 dB 起始终优于硬判决；理论计算与仿真曲线整体接近但部分点差异明显"
relevance: "可作 3GPP TS 25.222 码率 1/2 卷积码（约束长度 9）参数与硬/软判决 BER 仿真流程的参考案例"
type: literature-note
zotero_key: "QIGGUDN2"
pdf_key: "WKD93W3F"
doi: ""
collection: "USDY"
note_path: "精读笔记/USDY/Project No.5 Convolutional Code W-CDMA Forward link CC(561,753) 1. Introduction.md"
fulltext_path: "全文/USDY/QIGGUDN2.md"
---

# Project No.5 Convolutional Code W-CDMA Forward link CC(561,753) 1. Introduction

## 基本信息

| 项目 | 内容 |
| --- | --- |
| 作者 | Lu Jin、Rui Xu、Weixi Li、Menglei Chen（ELEC5507 课程项目组，报告封面另列学号） |
| 年份 | 未标注（Zotero 无年份；正文引用的 3GPP TS 25.222 v7.1.0 发布于 2006-09） |
| 来源 | Zotero USDY 分类中的课程项目报告（PDF），非期刊论文 |
| 主题 | W-CDMA 前向链路 CC(561,753) 卷积码的编码/译码设计及 BER 仿真 |
| 链接 | 全文 Markdown：[[全文/USDY/QIGGUDN2]]；Zotero 条目：[打开](zotero://select/library/items/QIGGUDN2)；原 PDF：[打开](zotero://open-pdf/library/items/WKD93W3F) |

## 一句话摘要

> 该项目针对 3G W-CDMA 前向链路，采用码率 1/2、约束长度 9 的 CC(561,753) 卷积码，在 Matlab 中实现编码器与 Viterbi 译码器，并用转移函数理论计算与仿真对比 AWGN（BER–Eb/No）与 BSC（BER–p）信道下的硬/软判决误码性能。

## 研究对象

- **研究对象**：码率 1/2 的 CC(561,753) 卷积码（约束长度 K=9）在 W-CDMA 前向链路中的编码、译码与误码性能。
- **核心问题**：如何按标准实现编码器/译码器，并比较硬判决、软判决与未编码系统在 AWGN 与 BSC 信道下的 BER。
- **研究情境/范围**：3GPP TS 25.222 Release 7 规定的 W-CDMA 前向链路；Matlab 仿真，输入每组 500 bit；AWGN 取 Eb/No 0–10，BSC 取 p 0–0.5。

## 研究方法

### 方法概述

- **方法类型**：实验/仿真 + 理论计算（混合）
- **总体思路**：先按标准确定码率 1/2 编码参数与生成多项式，用文献转移函数 A(X) 计算硬/软判决 BER 理论值；再在 Matlab 中实现编码、加信道噪声、Viterbi 译码与 BER 统计，将理论曲线与仿真曲线对比。
- **为什么用这种方法**：课程项目旨在验证卷积码 BER 理论（union bound），并练习 Viterbi 译码的工程实现。

### 方法分析

- **分析单位**：单个编码数据块（500 bit 输入 + 8 个 0 尾比特）；BER 是每个 Eb/No 或 p 点上的错误率统计量。
- **关键变量/概念**：自变量 Eb/No（AWGN）与翻转概率 p（BSC）；因变量 BER；判决方式（硬/软判决）；编码增益 G。
- **识别/推断逻辑**：不是计量识别；直接将仿真 BER 与基于转移函数的理论 BER 曲线对比，验证译码实现与理论的一致性。
- **具体步骤**：
  1. 按 3GPP TS 25.222 确定编码参数：码率 1/2、约束长度 9、生成多项式 g0/g1、编码前补 8 个 0 尾比特、移位寄存器初值全 0（PDF 第 1–3 页）。
  2. 理论计算：AWGN 硬判决 X=√(2e^(−0.5REb/No))、软判决 X=e^(−REb/No)，代入 A(X) 除以 k 得 BER；BSC 用 X=2√(p(1−p))（PDF 第 3–4 页）。
  3. Matlab 仿真：生成 500 bit 随机输入，分别与 g1、g2 卷积得到 C1、C2，交织成码字 C，加信道噪声后用 Viterbi 译码，用 (total error/count number/bit number) 计算 BER；用 while 循环降低离群值影响（PDF 第 5–7 页）。
  4. 比较硬/软判决与未编码曲线，估计编码增益并与公式计算值对照（PDF 第 7、9 页）。
- **核心公式/指标 1**：码率 1/2 卷积码的生成多项式与编码参数（决定编码器抽头结构；PDF 第 3 页）。

$$
g_0(D) = 1 + D^2 + D^3 + D^4 + D^8, \quad g_1(D) = 1 + D + D^2 + D^3 + D^5 + D^7 + D^8
$$

- **公式拆解 1**：
  - 这条公式表示什么：CC(561,753) 的生成多项式对应的抽头配置，决定 1 个输入比特如何卷积成 2 个输出序列。
  - 其中关键符号分别代表什么：D 为延迟算子；g0、g1 分别为两个生成多项式；m=8、n=2、k=1、K=m+1=9。
  - 这条公式对应方法中的哪一步：编码器实现的第一步，即按标准设定抽头。
- **核心公式/指标 2**：文献给出的转移函数（用于 union bound BER 理论计算；PDF 第 3 页）。

$$
A(X) = 11X^{12} + 50X^{14} + 286X^{16} + \cdots
$$

- **公式拆解 2**：
  - 这条公式表示什么：码的转移函数/距离谱，X 的指数对应错误事件距离，系数为对应距离的错误事件数。
  - 其中关键符号分别代表什么：A(X) 为转移函数；X 为与 Eb/No 或 p 有关的变量（见公式 3、4）。
  - 这条公式对应方法中的哪一步：理论 BER 计算的输入，代入 X 后除以 k=1 得到 BER。
- **核心公式/指标 3**：AWGN 信道硬/软判决下 X 的取值（PDF 第 3 页）。

$$
X_{\text{hard}} = \sqrt{2e^{-0.5 R E_b/N_0}}, \qquad X_{\text{soft}} = e^{-R E_b/N_0}
$$

- **公式拆解 3**：
  - 这条公式表示什么：将信道参数 Eb/No 折算成转移函数变量 X。
  - 其中关键符号分别代表什么：R 为码率（1/2）；Eb/No 为每比特信噪比；Xhard、Xsoft 分别用于硬、软判决。
  - 这条公式对应方法中的哪一步：理论计算第 2 步，代入 A(X) 求 BER。
- **核心公式/指标 4**：BSC 信道硬判决的 X（PDF 第 4 页）。

$$
X = 2\sqrt{p(1-p)}
$$

- **公式拆解 4**：
  - 这条公式表示什么：把 BSC 翻转概率 p 折算成转移函数变量 X。
  - 其中关键符号分别代表什么：p 为比特翻转概率；X 为代入 A(X) 的变量。
  - 这条公式对应方法中的哪一步：BSC 信道理论 BER 计算。
- **核心公式/指标 5**：BER 统计与编码增益公式（PDF 第 5、9 页）。

$$
BER = \frac{\text{total error}}{\text{count number} \times \text{bit number}};\quad G_{\text{hard}} = 10\log\left(\frac{R \cdot d_{free}}{2}\right)=4.77\,\text{dB};\quad G_{\text{soft}} = 10\log(R \cdot d_{free})=7.78\,\text{dB}
$$

- **公式拆解 5**：
  - 这条公式表示什么：仿真 BER 的定义，以及硬/软判决编码增益的理论公式。
  - 其中关键符号分别代表什么：R 为码率 1/2；dfree 为自由距离；total error 为译码错误比特总数；count number 为统计次数。
  - 这条公式对应方法中的哪一步：BER 统计（仿真收尾）与编码增益对照（分析 Q6）。
- **方法优势**：把理论曲线与仿真曲线成对绘制，能直观检验 Viterbi 译码实现是否正确；软/硬判决对比可量化判决方式差异。
- **方法局限**：报告未给出 dfree 明确取值与转移函数截断项数；未报告仿真重复次数、随机种子与置信区间；Q4 的 BSC 表述（用 Eb/N0 描述 BER–p 图）与图 5.1 不完全一致，说明分析部分存在笔误/混淆；正文多处拼写错误（如 "outline"、"BRE"、"devision"），数据表与正文的一致性需谨慎对待。

## 数据来源

- **数据类型**：仿真数据（Matlab 生成）+ 理论计算数据（转移函数）
- **样本来源**：无外部数据集；输入为 Matlab 随机生成的 0/1 序列（每组 500 bit），噪声模型为 AWGN 与 BSC
- **时间范围**：未标注（报告引用的标准为 3GPP TS 25.222 v7.1.0，2006-09 发布）
- **样本量/案例数**：每组 500 bit；AWGN 取 Eb/No 0–10 共 10 个点（软判决图 9 个点），BSC 取 p 0–0.5 共 10 个点
- **数据局限**：纯仿真、无实测信道数据；离群值靠循环压制但未量化；未附代码与随机种子，结果难以复现

## 研究结论

- **主要发现 1**：项目成功在 Matlab 中完成 CC(561,753) 码率 1/2 卷积码的编码器与译码器（Viterbi 硬/软判决）。
- **原文引用 1**：

> "In conclusion, the group finished the encoder and decoder of the convolutional code successfully in Matlab."（PDF 第 9 页）

- **主要发现 2**：AWGN 信道下，Eb/No 低于 3.8 dB 时未编码系统更优，Eb/No 达到并超过 5.5 dB 后编码系统更优；软判决自 Eb/No=2 dB 起始终优于硬判决，二者在 BER=0.5 处接近。
- **原文引用 2**：

> "Before Eb/N0 equals to 3.8db, the performance of uncoded system is better than encoded system and when and after Eb/N0 equals to 5.5db, encoded system performs better than uncoded system. Soft decision decoding is always better than hard decision decoding from Eb/N0=2db."（PDF 第 7 页）

- **主要发现 3**：理论计算与仿真的硬/软判决曲线整体形状接近，但若干计算点与仿真结果偏差较大。
- **原文引用 3**：

> "By observing the comparison above, it found that the overall shape of both hard and soft decision are very similar. However, there are several points are from calculation are far different from simulation results."（PDF 第 9 页）

- **主要发现 4**：BER=10⁻⁵ 处估计的硬、软判决编码增益分别为 11 dB 与 8.5 dB；按 G=10log(R·dfree/2) 与 G=10log(R·dfree) 计算得 4.77 dB 与 7.78 dB，二者相差 3.01 dB，报告称计算值与估计值"相当接近"。
- **原文引用 4**：

> "The estimated coding gains for hard and soft decision decoding in AWGN channel at BER=10⁻⁵ are 11 and 8.5 db. The formula which was used to calculate the hard decision coding gain is G=10log(Rdfree/2), G=4.77db. For soft decision, G=10log(Rdfree), G=7.78db. 7.78-4.77=3.01db. The difference between the calculated value and estimated value are fairly close."（PDF 第 9 页）

- **主要发现 5**：BSC 信道下 Eb/No 在 0–0.2 区间 BER 急剧上升，报告认为只有在 Eb/No 极小时 BSC 才具有良好性能（注：图 5.1 标注为 BSC 信道 BER–p 图，正文却用 Eb/N0 表述，二者口径不一致，引用保留原文）。
- **原文引用 5**：

> "Q4.Figure 5.1 shows the coding system in BSC channel. When Eb/N0 between 0 and 0.2, the value of BER increases dramatically. In conclusion, if and only if the value of Eb/N0 is extremely small, BSC channel will have good performance"（PDF 第 7 页）

> 以上引用均在 MinerU Fulltext（[[全文/USDY/QIGGUDN2]]）与原 PDF 中逐字核验，PDF 页码通过 pdfplumber 对原 PDF 逐页比对确认。

## 关联精读笔记

当前 ResearchVault 中暂无其他已确认的精读笔记可建立直接关联。

## 我的判断

- **最有启发的点**：软判决与硬判决编码增益计算值相差 3.01 dB，与"软判决比硬判决好约 3 dB"的理论预期一致，是检验实现正确性的简洁判据。
- **可借鉴的方法**：理论曲线与仿真曲线成对绘制的验证流程；用循环/重复统计压制离群值。
- **可继续追问的问题**：估计增益（11/8.5 dB）与公式计算值（4.77/7.78 dB）实际差距较大，需核对 dfree 取值、转移函数截断与仿真点数；BSC 分析中"Eb/N0"与 BER–p 图的口径需向原文/代码核实；报告未提供代码与种子，无法复现具体数值。
- **与我的研究关联**：若涉及 3GPP TS 25.222 码率 1/2 卷积码（CC(561,753)、约束长度 9）的实现或误码性能评估，本报告提供可直接对照的编码参数、BER 公式与软/硬判决对比流程。
