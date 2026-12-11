---
title: 看懂 FHE 体系结构与加密 AI 论文的前置知识：从存储墙到多芯片扩展
aliases:
  - FHE 体系结构前置知识
  - FHE 计算机体系结构学习指南
  - Encrypted AI 体系结构指南
subtitle: 为《Cinnamon》《Orion》《ANT-ACE》《PhantomFHE》《BLB》五篇核心文献准备的完整体系结构与系统知识集
type: study-guide
tags:
  - study-guide
  - fhe
  - computer-architecture
  - encrypted-ai
  - hardware-accelerator
  - compiler
  - literature-support
created: 2026-12-08
target_papers:
  - "Cinnamon: A Framework for Scale-Out Encrypted AI (ASPLOS '25, CMU)"
  - "Orion: A Fully Homomorphic Encryption Framework for Deep Learning (ASPLOS '25, NYU)"
  - "ANT-ACE: An FHE Compiler Framework for Automating Neural Network Inference (CGO '25, Ant Research)"
  - "PhantomFHE: A CUDA-Accelerated Homomorphic Encryption Library (IEEE TDSC '24, Encryptorion Lab)"
  - "Breaking the Layer Barrier: Remodeling Private Transformer Inference with Hybrid CKKS and MPC (USENIX Security '25, PKU et al.)"
target_reader: 刚进入 FHE × 计算机体系结构 / AI 编译器 / 系统安全交叉领域，希望读完后能独立读懂顶会论文每一节的研究者
collection: UCAS
companion_files:
  - "[[前置知识指南/格密码数学基础与深度入门：通向PQC与FHE文献之路]]"
  - "[[前置知识指南/UniZK 前置知识学习指南]]"
---

# 看懂 FHE 体系结构与加密 AI 论文的前置知识

> [!info] 配套知识库定位
> - **数学底座**：[[前置知识指南/格密码数学基础与深度入门：通向PQC与FHE文献之路|格密码数学基础与深度入门]]（负责格几何、LWE/RLWE、分圆环、NTT 与 CKKS/TFHE 数学原理）
> - **体系结构姐妹篇**：[[前置知识指南/UniZK 前置知识学习指南|UniZK 前置知识学习指南]]（ZKP 硬件加速视角；可对比学习“密码原语 → 硬件映射”方法论）
> - **本文档目标**：**读完之后，你打开《PhantomFHE》《Orion》《ANT-ACE》《Breaking the Layer Barrier》《Cinnamon》这五篇论文以及经典的 FHE 加速器（F1 / CraterLake / BTS / ARK），从 Abstract 到 Evaluation，每一段都知道它在解决什么系统瓶颈、硬件/编译器做了什么权衡、数字从哪来。**

---

## 0. 怎么用这份文档

### 0.1 先看这个"五分钟版本"

如果你现在只有五分钟，记住下面五句话，它们就是整个 **FHE × 体系结构与加密 AI** 方向的骨架：

1. **FHE<span style="color:#CC878E">（Fully Homomorphic Encryption，全同态加密）</span> 在 CPU 上慢 $10^4\sim 10^6$ 倍，根源不是算力不够，而是“内存墙”**：一次格密码加密把几字节明文膨胀成十几到几十 MB 的多项式张量，辅助密钥<span style="color:#CC878E">（Evaluation Key，评估密钥，EvK）</span>更是动辄数百 MB 到数 GB；计算时数据刚进片上就被置换或消耗，**片外带宽（DRAM/HBM）被瞬间打满**。
2. **所有算子都能拆解为四大底层微内核**：大点数数论变换 **NTT/iNTT**<span style="color:#CC878E">（Number Theoretic Transform / Inverse NTT，数论变换/逆数论变换）</span>、RNS 基转换 **BConv**<span style="color:#CC878E">（Base Conversion，基转换）</span>（本质是矩阵乘）、密文槽旋转 **Automorphism**<span style="color:#CC878E">（Automorphism，自同构）</span>（导致不规则访存与片上 Bank Conflict）、逐元素模运算 **Elem-wise**<span style="color:#CC878E">（Element-wise，逐元素）</span>；而周期性刷新噪声的**自举**<span style="color:#CC878E">（Bootstrapping，自举）</span>会把这四类操作连环触发几十次。
3. **软件/GPU<span style="color:#CC878E">（Graphics Processing Unit，图形处理器）</span> 加速靠“减少显存往返”与“自动化映射”**：**PhantomFHE** 用 CUDA<span style="color:#CC878E">（Compute Unified Device Architecture，统一计算设备架构）</span> Kernel Fusion 把多个小算子融成单次读写，榨干 NVIDIA GPU 的 Shared Memory 与显存带宽；**Orion** 与 **ANT-ACE** 用编译器把 PyTorch/ONNX 网络自动打包成 CKKS 槽向量、安排旋转路径并调度自举，替代极易出错的手工密码工程。
4. **纯 FHE 处理大模型时，单芯片（Monolithic）ASIC<span style="color:#CC878E">（Application-Specific Integrated Circuit，专用集成电路）</span> 撞上了“光罩极限与容量墙”**：早期加速器（F1、CraterLake、BTS、ARK）靠塞进 256–512 MB 片上 SRAM 硬扛内存墙，但加密 BERT/ResNet-50 需要数十 GB 工作集；**Cinnamon** 改用多颗高性价比小芯片做 **Scale-Out 横向扩展**，以多级并行拆分替代巨型单芯片，把性能美元比（`Perf/$`）提升数倍。
5. **纯 FHE 算非线性层太贵时，“CKKS + MPC 混合推理”切走另一半代价**：**Breaking the Layer Barrier (BLB)** 用 CKKS<span style="color:#CC878E">（Cheon-Kim-Kim-Song，CKKS 近似算术全同态加密方案）</span> 算线性层、用多方安全计算<span style="color:#CC878E">（Multi-Party Computation，MPC）</span>算 Softmax/GeLU/LayerNorm，并用 CKKS 的原生 Rescaling 打破逐层截断壁垒，将通信瓶颈压缩一个数量级以上。

### 0.2 三条阅读路线

| 路线 | 适合人群 | 建议阅读章节 | 预计耗时 |
| :--- | :--- | :--- | :--- |
| **A. 速通路线** | 想先听懂组会、快速理清五篇论文脉络与分工 | 第 0、1、2.1–2.3、3.4、4.3、5.2、6.2、7.3、8 章 | 3–4 小时 |
| **B. 标准路线** | 准备独立精读五篇目标文献并写精读笔记/开题综述 | 第 1–9 章全读，跳过带 `☆` 的小节 | 2–3 天（每天 3–4 小时） |
| **C. 科研深潜路线** | 计划做 FHE GPU 优化、FHE 编译器或硬件加速器研究 | 全文精读 + 第 10 章三档自测题 + 第 13 章延伸阅读 | 1–2 周 |

> [!tip] 星级标记说明
> 小节标题末尾带 `★` / `★★` / `★★★` 表示重要程度（`★★★` 为读懂论文的绝对核心），带 `☆` 表示进阶拓展内容，第一遍可先跳过。

### 0.3 知识依赖图

```
                 ┌────────────────────────────────────────┐
                 │  1. FHE × 体系结构全景                 │
                 │  (为什么慢 / RNS-CKKS密文体量 / 五大核) │
                 └───────────────────┬────────────────────┘
                                     │
                                     ▼
                 ┌────────────────────────────────────────┐
                 │  2. 计算机体系结构基础语言              │
                 │  (存储层次 / Roofline / Amdahl / 评估) │
                 └───────────────────┬────────────────────┘
                                     │
                                     ▼
                 ┌────────────────────────────────────────┐
                 │  3. FHE 核心微架构算子                 │
                 │  (模乘 / 4-Step NTT / BConv / KeySwitch)│
                 └──────┬────────────┬────────────┬───────┘
                        │            │            │
          ┌─────────────▼──┐    ┌────▼─────┐    ┌─▼───────────────┐
          │ 4. GPU 与 CUDA │    │ 5. ASIC  │    │ 6. FHE 编译器与 │
          │ (PhantomFHE)   │    │ 到ScaleOut│   │ 深度学习映射    │
          └───────┬────────┘    │(Cinnamon)│    │(Orion / ANT-ACE)│
                  │             └────┬─────┘    └─┬───────┬───────┘
                  │                  │            │       │
                  │                  │            │       ▼
                  │                  │            │  ┌─────────────────┐
                  │                  │            │  │ 7. CKKS + MPC   │
                  │                  │            │  │ 混合推理 (BLB)  │
                  │                  │            │  └────────┬────────┘
                  └──────────────────┴────────────┴───────────┘
                                     │
                                     ▼
                 ┌────────────────────────────────────────┐
                 │  8–9. 五篇文献逐篇导读 & 痛点-对策总表 │
                 └────────────────────────────────────────┘
```

**关键依赖只有三条**：

- **不懂 RNS-CKKS 的密文大小与 `dnum` 权衡（1.2、3.4）**，就看不懂为什么 FHE 是极端 **Memory-Bound**，也看不懂芯片里为什么塞几百 MB SRAM。
- **不懂 Roofline 模型与光罩极限（2.2、2.4）**，就看不懂论文的 Bandwidth Utilization、SM Occupancy、以及为什么单芯片做不下加密 BERT 必须转向 Scale-Out。
- **不懂 SIMD 槽打包、Rotation 与 Rescaling（6.2–6.3）**，就看不懂 Orion 的 Multiplexed Packing、ANT-ACE 的类型系统，以及 BLB 为什么非要从 BFV 换成 CKKS。

### 0.4 每章的统一结构

为了便于跳读与复盘，正文各章保持统一节奏：

- **直觉**：先用数字算账、生活类比或 ASCII 图把核心工程矛盾说透。
- **形式 / 机制**：给出必要的数据布局、硬件流水图、公式和对比表格。
- **论文钩子**：明确列出本章知识分别对应五篇文献及经典加速器中的哪一节。
- **检查点**：2–4 个自检问题与折叠/引用答案，支持**正文 ↔ 检查点双向跳转**。

---

## 1. FHE × 体系结构全景：论文到底在加速什么

> 数学课关心的是“同态加密能不能算对、够不够安全”；体系结构课关心的是“**把一个张量变成密文后，数据体积膨胀了多少万倍、片外内存总线会不会爆、算力单元是不是在干等数据**”。

### 1.1 为什么 FHE 在 CPU 上慢 $10^4\sim 10^6$ 倍 ★

在明文深度学习里，两个 `FP16`（16-bit）数字做一次乘加只需 1 个时钟周期、占 2 字节内存；但在主流全同态加密方案 **RNS-CKKS** 中，同态乘法发生了四重暴涨：

1. **向量化冗余与密文维度膨胀**：单个标量往往要放进包含 $N=2^{15}\sim 2^{16}$ 个系数的两个环多项式 $(c_0, c_1) \in R_Q^2$ 中（哪怕只加密一个数，底盘也是这么大；当然可通过 SIMD 槽位打包摊薄）。
2. **超大模数位宽**：为了支持多层乘法的噪声预算和缩放因子，模数 $Q$ 往往高达 **600–1800 bits**，必须通过剩余数系统（RNS）拆成 $L = 10\sim 30$ 个甚至更多 64-bit 素数通道（Limbs）分别计算。
3. **单次密文乘法的连锁反应**：一次密文乘法不只是点乘，它会产生 $s^2$ 交叉项，必须紧跟着做 **重线性化（Relinearization / Key-Switching）** 和 **重缩放（Rescaling）**。单是 Key-Switching 就要做一次 **ModUp（基扩展）→ 多组 NTT → 乘以数百 MB 的评估密钥 → 多组 iNTT → ModDown**，算力开销是纯点乘的几十倍。
4. **自举（Bootstrapping）定期“大扫除”**：每计算十几层后，噪声逼近上限、RNS 层数消耗殆尽，必须执行一次 **Bootstrapping** 把密文层数恢复。一次 Bootstrapping 包含几十次密文旋转与矩阵乘，往往耗费**秒级 CPU 时间**。

> **量级感**：在多核服务器 CPU 上跑一次明文 ResNet-20 推理只需几毫秒；用未加速的 CPU 跑纯 FHE ResNet-20 需要数分钟，跑加密 BERT 则需要**十几小时**（Cinnamon 论文实测 CPU 基线高达 ~17 小时）。

> **↩ 检查点回跳**：[[#^q-1-6-1|1.6-1]]

### 1.2 从硬件存储视角解剖一个 RNS-CKKS 密文 ★★★

> **这一节是理解所有 FHE 体系结构论文的基石。** 请在脑海里建立“字节账本”——硬件设计师看到的不是多项式 $c(X)$，而是一块巨型多维整数数组。

#### 1. 一个密文有多大？

在 RNS-CKKS 中，安全级别（如 128-bit 后量子安全）固定了环维度 $N$ 与总模数位宽 $\log_2 Q$ 的比例约束（通常需要 $\log_2 Q \lesssim N / 36 \sim N/40$ 左右，具体由 Lattice Estimator 定）。为了留出足够的乘法深度以容纳深度神经网络和 Bootstrapping，常见参数如下：

- **环维度（Ring Dimension）**：$N = 2^{16} = 65536$（或 $2^{15}=32768$），支持 $N/2 = 32768$ 个复数 SIMD 槽位。
- **最高层级（Max Level / RNS Limbs 数）**：设初始有 $L+1 = 30$ 到 $60$ 个 64-bit 素数模数 $q_0, q_1, \dots, q_L$（每通道约 50–60 bit，存在 64-bit `uint64_t` 字中）。
- **单密文包含多项式数**：通常为 $2$ 个多项式 $(c_0, c_1)$。

**计算单个新鲜密文的内存占用**（以 $N=2^{16}$、$L+1=40$ 为例）：

$$
\text{Size}(ct) = 2 \times (L+1) \times N \times 8\text{ Bytes} = 2 \times 40 \times 65536 \times 8\text{ B} \approx 41.9\text{ MB}
$$

对比一下现代芯片的片上缓存：
- **CPU L3 Cache**：通常 32–128 MB → **仅仅一两个密文就把整个 CPU 三级缓存塞满了**！
- **GPU A100 L2 Cache**：40 MB → **刚好只够装 1 个完整最高层级密文**！

#### 2. 更恐怖的隐形巨兽：评估密钥（Evaluation Key, EvK）

密文相乘需要**重线性化密钥（RelinKey）**，密文循环移位（Rotation）需要**旋转密钥（Galois Key / Rotation Key）**。它们在内存里同样是 RNS 多项式矩阵：

- 每个旋转步长 $r$ 都需要**一把独立的 Galois Key**（或者用 2 的幂次步长组合，仍需要约 $\log_2 N \approx 16\sim 32$ 把密钥）。
- 在 Hybrid Key-Switching（见 3.4 节）中，若把 $L+1$ 个 Limb 分成 $\text{dnum}$ 个数字块（Digits），并引入 $K$ 个辅助模数 $p_j$，则**单把**密钥的大小约为：

$$
\text{Size}(\text{1 Key}) \approx 2 \times \text{dnum} \times (L + 1 + K) \times N \times 8\text{ Bytes}
$$

代入 $N=2^{16}, L+1=40, K=10, \text{dnum}=4$：

$$
\text{Size}(\text{1 Key}) \approx 2 \times 4 \times 50 \times 65536 \times 8\text{ B} \approx 210\text{ MB}
$$

如果一个神经网络（如 ResNet-50 或 BERT）需要 20–50 种不同步长的 Rotation Key，**仅密钥工作集就高达 4–10 GB**！如果密钥没法缓存在片上，每次 Rotation 都从片外 DRAM/HBM 把 210 MB 的密钥流式读进芯片，算力单元只能绝望地等待。

#### 3. ASCII 数据布局：硬件眼中的密文张量

在内存和片上 SRAM 中，RNS-CKKS 密文是一个三维张量 `[Poly(2), Limb(L+1), Coeff(N)]`：

```
密文 ct = (c0, c1)
┌─────────────────────────── c0 ───────────────────────────┐
│ Limb 0 (mod q0): [ a0, a1, a2, ..., a_{N-1} ]  (N×64bit) │ ──▶ 每个 Limb 独立做 NTT!
│ Limb 1 (mod q1): [ ...                      ]  (N×64bit) │
│   ...                                                    │
│ Limb L (mod qL): [ ...                      ]  (N×64bit) │
└──────────────────────────────────────────────────────────┘
┌─────────────────────────── c1 ───────────────────────────┐
│ Limb 0 ~ Limb L:  同上                                   │
└──────────────────────────────────────────────────────────┘
         ▲
         │ 跨 Limb 交互只在 BConv（ModUp/ModDown）时发生！
         │ 其余时间（NTT / 逐点乘加 / 自同构）各 Limb 完全并行独立！
```

> **体系结构核心洞察**：
> 1. **Limb 内（Intra-Limb）**：做 **NTT / iNTT** 和 **Automorphism** 时，只在单个长度为 $N$ 的向量内交叉存取，**互不干扰其他 Limb**。
> 2. **跨 Limb（Inter-Limb）**：做 **BConv（基转换）** 时，需要收集同一个系数位置 $j$ 上所有 $L+1$ 个 Limb 的值做矩阵乘，**互不干扰其他系数位置 $j'$**。
> 这两种**正交的数据访问方向**，正是 GPU 算子布局（PhantomFHE）和 Scale-Out 并行划分（Cinnamon）的核心难题！

> **↩ 检查点回跳**：[[#^q-1-6-2|1.6-2]]

### 1.3 FHE 的五类核心计算核（Kernels）★★

无论上层运行的是隐私 ResNet、YOLO 还是加密 BERT，落到底层硬件全部归约为下面五类计算核：

| 计算核 | 核心运算模式 | 数据局部性 / 访存特性 | 计算 vs 访存倾向 |
| :--- | :--- | :--- | :--- |
| **1. NTT / iNTT** | 长度 $N$ 的蝶形变换（$\log_2 N$ 级），跨步访问 + 旋转因子模乘 | 局部步长从 $N/2$ 到 $1$，易破坏缓存行与合并访存 | 极端 **Memory-Bound** |
| **2. BConv（基转换）** | $(L_{\text{in}}) \times (L_{\text{out}})$ 系数级矩阵向量乘（ModUp / ModDown） | 按相同系数下标跨 Limb 聚合，可对大量 $N$ 复用固定基矩阵 | 偏 **Compute-Bound**（但依赖访存转置） |
| **3. Automorphism（自同构）** | 下标重排 $i \mapsto i \cdot 5^k \bmod 2N$（伴随符号翻转） | 伪随机/跨步跳跃索引，极易触发 SRAM Bank Conflict | **访存/片上互联受限** |
| **4. 逐元素模运算（Elem-wise）** | $c_i[j] + c'_i[j]$、$c_i[j] \cdot p_i[j] \bmod q_i$（HAdd / HMult / CMult） | 顺序流式读取，算一次就丢，算术强度极低 | 极端 **Memory-Bound** |
| **5. Bootstrapping 复合核** | `CoeffsToSlots` → `EvalMod`（多项式逼近）→ `SlotsToCoeffs` | 密集触发线性变换（大量 Rotation + KeySwitch）+ 深层乘法 | 极度消耗 **EvK 带宽与片上容量** |

> **一句话总结**：FHE 加速器的设计难点，不像 AI 芯片那样只加速一种规则的通用矩阵乘（GEMM）；它必须在同一块硅片上同时伺候好 **高重用矩阵乘（BConv）**、**跨步蝶形（NTT）**、**随机重排（Automorphism）** 和 **流式吞吐（Elem-wise + EvK 读取）**。

### 1.4 五篇推荐文献的全栈坐标 ★

合作老师推荐的五篇文献，自底向上恰好覆盖了当代 **Encrypted AI（加密 AI）** 完整的五层技术栈：

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 应用与协议层：隐私推理怎么切分？                                         │
│   ★ Breaking the Layer Barrier (USENIX Security '25)                    │
│     → 用 CKKS 算跨层融合线性运算 + MPC 算非线性激活，打破按层切换壁垒       │
├─────────────────────────────────────────────────────────────────────────┤
│ 深度学习框架与前端映射层：PyTorch / ONNX 如何变成高效密文计算图？          │
│   ★ Orion (ASPLOS '25)              ★ ANT-ACE (CGO '25)                 │
│     → PyTorch 自动编译、Multiplexed   → ONNX 端到端自动编译、FHE 领域类型 │
│       卷积打包、自动 Bootstrapping      系统、生成高度优化 C++ 代码        │
├─────────────────────────────────────────────────────────────────────────┤
│ 底层软件库与 GPU 加速层：如何在现成显卡上榨干性能？                        │
│   ★ PhantomFHE (IEEE TDSC '24)                                          │
│     → CUDA 统一加速 BFV/BGV/CKKS、Kernel Fusion 融合、优化 Hybrid KeySwitch│
├─────────────────────────────────────────────────────────────────────────┤
│ 专用硬件与多芯片系统层：如何突破单芯片面积与内存墙？                        │
│   ★ Cinnamon (ASPLOS '25)                                               │
│     → Scale-Out 多芯片协同框架（编译器+模拟器+RTL），跑通加密 BERT 至 1.67s│
└─────────────────────────────────────────────────────────────────────────┘
```

**阅读定位建议**：
- 读 **PhantomFHE** 时，眼睛盯着**显存带宽与 CUDA Kernel 边界**（第 4 章）。
- 读 **Orion / ANT-ACE** 时，眼睛盯着**Rotation 次数、Level/Scale 调度与张量打包**（第 6 章）。
- 读 **BLB** 时，眼睛盯着**通信量（Communication）、轮次（Rounds）与 CKKS 融合范围**（第 7 章）。
- 读 **Cinnamon** 时，眼睛盯着**单芯片面积/良率极限、多芯片通信开销与 `Perf/$`**（第 5 章）。

> **↩ 检查点回跳**：[[#^q-1-6-3|1.6-3]] · [[#^q-1-6-4|1.6-4]]

### 1.5 论文钩子

| 本章知识 | 在五篇文献与经典文献中的出现位置 |
| :--- | :--- |
| FHE 的 $10^4\sim 10^6\times$ 减速来源 | 五篇论文的 Section 1 (Introduction) 动机部分 |
| RNS-CKKS 密文张量与数百 MB EvK | PhantomFHE Sec. 2–3；Cinnamon Sec. 2 (Motivation on Working Set Size) |
| 五类计算核与正交并行维度 | PhantomFHE Sec. 3–4；F1 / CraterLake / BTS / ARK 架构背景节 |
| 五层全栈坐标与纯 FHE vs HE+MPC | Orion / ANT-ACE (纯 FHE 端到端) vs BLB (混合 CKKS+MPC) |

### 1.6 检查点

- 为什么把一个 16-bit 明文加密成 CKKS 密文后，只看单次“乘法”也会慢成千上万倍？ ^q-1-6-1
  > **答**：一方面数据膨胀为两个 $N$ 阶大模数多 Limb 多项式（几十 MB）；另一方面每次密文乘法都会引发 Key-Switching（包含 ModUp、多次 NTT/iNTT、读取百 MB 级评估密钥和 ModDown）与 Rescaling，以及周期性 Bootstrapping。
  >
  > **[[#1.1 为什么 FHE 在 CPU 上慢 $10^4\sim 10^6$ 倍 ★|🔘 原文：1.1]]**
- 在 $N=2^{16}$、$40$ 个 64-bit RNS Limb 的配置下，一个密文大约占多大内存？它和评估密钥（EvK）相比谁更吓人？ ^q-1-6-2
  > **答**：单密文约 $2 \times 40 \times 65536 \times 8\text{ B} \approx 41.9\text{ MB}$，已接近撑满 CPU L3 或 GPU L2 缓存；而单把 Hybrid Key-Switching 密钥就高达 ~210 MB，几十个旋转步长的 EvK 总工作集可达数 GB，远超单密文体积。
  >
  > **[[#1.2 从硬件存储视角解剖一个 RNS-CKKS 密文 ★★★|🔘 原文：1.2]]**
- 为什么说 RNS-CKKS 的 NTT 与 BConv 具有“正交的数据访问方向”？ ^q-1-6-3
  > **答**：NTT 在单个 Limb 内部跨 $N$ 个系数交叉计算，各 Limb 相互独立；BConv 则在同一个系数位置 $j$ 上收集所有 $L+1$ 个 Limb 的值做矩阵乘，各系数位置相互独立。
  >
  > **[[#1.2 从硬件存储视角解剖一个 RNS-CKKS 密文 ★★★|🔘 原文：1.2]]**
- 老师推荐的五篇论文中，哪两篇偏编译器/前端映射，哪两篇偏底层硬件与 GPU，哪一篇偏混合密码协议？ ^q-1-6-4
  > **答**：Orion 与 ANT-ACE 偏深度学习编译与映射；PhantomFHE 偏 GPU CUDA 底层加速库，Cinnamon 偏 Scale-Out 专用硬件与软硬协同；Breaking the Layer Barrier (BLB) 偏 CKKS+MPC 混合推理协议。
  >
  > **[[#1.4 五篇推荐文献的全栈坐标 ★|🔘 原文：1.4]]**

---

## 2. 计算机体系结构基础语言：存储墙、Roofline 与评估方法学

> 这一章补齐计算机体系结构的通用分析工具。读 ASPLOS / ISCA / CGO 论文时，作者甩出一张 Roofline 图或面积功耗表，你得一眼看出他在论证什么、又藏了什么边界条件。

### 2.1 存储层次：寄存器、SRAM/Scratchpad、Cache 与 HBM ★★★

在现代计算芯片中，**搬运数据消耗的时间与能量，远远超过做一次整数乘法**（一次 64-bit 整数乘约 1–3 pJ，而从片外 DRAM 读 64-bit 数据高达数百 pJ，相差两个数量级）。

```
速度最快 / 面积最贵 / 容量最小
  ┌──────────────────────────────────────────────────────┐
  │ 1. 寄存器堆 (Register File, RF)                        │  ~KB 级/核，1 周期访问
  ├──────────────────────────────────────────────────────┤
  │ 2. 片上 SRAM (硬件 Cache 或 软件管理 Scratchpad)        │  几 MB ~ 几百 MB，几个周期，~10–50 TB/s
  ├──────────────────────────────────────────────────────┤
  │ 3. 片外高带宽内存 (HBM2e / HBM3，通过硅中介层紧贴芯片)     │  16–128 GB，~1–4 TB/s，百纳秒级延迟
  ├──────────────────────────────────────────────────────┤
  │ 4. 普通片外内存 (DDR5) / PCIe 总线到主机内存             │  数百 GB，~100–300 GB/s (PCIe 仅 ~32–64 GB/s)
  └──────────────────────────────────────────────────────┘
容量最大 / 速度最慢 / 延迟最高
```

读懂 FHE 硬件论文必须分清 **Cache** 和 **Scratchpad** 的区别：

| 对比维度 | 硬件管理 Cache（CPU / GPU L1/L2） | 软件管理 Scratchpad（ASIC 片上 SRAM / GPU Shared Mem） |
| :--- | :--- | :--- |
| **谁决定留谁踢谁** | 硬件替换策略（如 LRU），对程序员透明 | **编译器或程序员显式 DMA 指令**搬入搬出 |
| **硬件开销** | 需要 Tag 阵列、比较器、一致性逻辑，占面积功耗 | **无 Tag 开销**，几乎全部面积用来存纯数据 |
| **对 FHE 的适应性** | 密文比 Cache 大，且 NTT 跨步访存易导致 **Cache Thrashing（颠簸抖动）** | FHE 计算图是静态确定的（数据大小、步长全已知），**完美契合编译器静态调度** |

**双缓冲（Double Buffering）隐藏延迟**：
因为 HBM 访问有百纳秒级延迟，FHE 加速器与高性能 CUDA 程序都会把片上 Scratchpad 劈成 A、B 两半：

```
时间周期 T1: 计算单元处理 [Buffer A 中的 Limb 0]  ‖  DMA 后台从 HBM 预取 [Limb 1 进 Buffer B]
时间周期 T2: 计算单元处理 [Buffer B 中的 Limb 1]  ‖  DMA 后台把 [Buffer A 写回 HBM] 并预取 [Limb 2]
```

只要“计算时间 ≥ DMA 搬运时间”，片外内存的延迟就被完全藏在了计算背后。

> **↩ 检查点回跳**：[[#^q-2-7-1|2.7-1]]

### 2.2 算术强度与 Roofline 模型：为什么 FHE 是极端 Memory-Bound ★★★

体系结构论文用来判定“瓶颈到底在算力还是在内存”的黄金工具是 **Roofline 模型**<span style="color:#CC878E">（Roofline Model，性能屋顶模型）</span>（Williams et al., 2009）。

#### 1. 核心指标：算术强度<span style="color:#CC878E">（Arithmetic Intensity，算术强度，AI）</span>

$$
\text{AI} = \frac{\text{总计算操作数（Ops）}}{\text{片外内存（HBM/DRAM）访存字节数（Bytes）}} \quad [\text{Ops/Byte}]
$$

#### 2. 性能上限公式

一块芯片的实际吞吐，永远撞在**峰值算力天花板**和**带宽斜坡**中较矮的那一根上：

$$
\text{Attainable Performance} \le \min\bigl(\text{Peak Compute},\ \text{Memory Bandwidth} \times \text{AI}\bigr)
$$

拐点（Ridge Point）出现在 $\text{AI}_{\text{ridge}} = \frac{\text{Peak Compute}}{\text{Memory Bandwidth}}$。以一块拥有 20 TOps/s 模乘算力和 2 TB/s HBM 带宽的 FHE 芯片为例，$\text{AI}_{\text{ridge}} = 10\text{ Ops/Byte}$。

```
实际性能 (TOps/s) ▲
                 │                       _____________________ 峰值算力天花板
                 │                     ╱  (Compute-Bound 区域)
                 │                   ╱● BConv (较高 AI, 适合复用)
                 │                 ╱
                 │               ╱  ← 斜率 = HBM 带宽
                 │             ╱
                 │           ╱● 片外 NTT (AI ~ 1–2 Ops/Byte)
                 │         ╱
                 │       ╱● KeySwitch (若 EvK 无法片上复用, AI < 1!)
                 │     ╱● Elem-wise 密文加乘 (AI ≈ 0.08 Ops/Byte)
                 └─────┴────────────────────────────────────────▶ 算术强度 AI (Ops/Byte)
                      ▲ 拐点 (Ridge Point)
```

#### 3. 为什么 FHE 是极端的 Memory-Bound？

算一笔简单的账就明白了：
- **普通明文矩阵乘（GEMM）**：两个 $1024\times 1024$ 矩阵相乘，只读 $2\times 1024^2$ 个数，要做 $2\times 1024^3$ 次乘加，$\text{AI}$ 高达数百 Ops/Byte，轻松顶到算力天花板。
- **FHE 密文逐点乘或旋转 Key-Switch**：如果片上装不下 210 MB 的评估密钥，每从 HBM 读入 8 字节（1 个 64-bit 系数）密钥和 8 字节密文，只能做 1 次模乘加（~2 Ops）。算术强度仅有 $\text{AI} \approx \frac{2}{16} = 0.125\text{ Ops/Byte}$！
- **后果**：哪怕芯片上堆了几千个模乘器，**90% 以上的硬件算力都在空转等 HBM 喂数**！

> **读懂所有 FHE 加速器的总纲**：
> 一切优化（PhantomFHE 的 Kernel Fusion、F1/BTS 的巨型片上 SRAM、Cinnamon 的多芯片分布存储）本质上只有一个目的——**把分母（片外访存 Bytes）降下来，强行提高有效算术强度 AI，把工作点往 Roofline 右上方推！**

> **↩ 检查点回跳**：[[#^q-2-7-2|2.7-2]]

### 2.3 Amdahl 定律、利用率与“瓶颈转移” ★★

**Amdahl 定律**告诉我们，如果一个程序里有 $p$ 比例的时间被加速了 $s$ 倍，总加速比上限为：

$$
S_{\text{total}} = \frac{1}{(1 - p) + \frac{p}{s}}
$$

这在 FHE 体系结构里直接引发了两大著名陷阱：

1. **“回落 CPU（CPU Fallback）灾难”**：
   假设你的 FPGA/GPU/ASIC 把 NTT 和点乘（占总时间 95%）加速了 1000 倍，但把占 5% 时间的 Automorphism 或 Bootstrapping 中某步扔回 CPU 处理——不仅那 5% 成了 $S_{\text{total}} \le 20\times$ 的死上限，**通过 PCIe 总线（仅 ~32–64 GB/s）在 CPU 和加速器间来回搬运几十 MB 的密文，开销甚至会吃光所有加速收益**。因此现代 FHE 框架（PhantomFHE、Orion、Cinnamon）都极度强调**端到端全部驻留加速端（End-to-End Offloading）**。
2. **瓶颈转移（Bottleneck Shifting）**：
   过去算术逻辑慢时，NTT 占大头；当硬件把 NTT 和乘法做快 100 倍后，Key-Switching 读密钥、Automorphism 数据重排、甚至网络芯片间同步通信（Cinnamon 里）会瞬间变成新的 70% 主导瓶颈。看论文 Evaluation 的时间分解图（Breakdown）时，一定要对比“优化前 vs 优化后”各核占比的迁移。

### 2.4 面积、功耗、工艺与光罩极限（Reticle Limit）★★

阅读 **Cinnamon** 以及对比 F1 / CraterLake / BTS / ARK 时，你一定会频繁看到 `nm`、`mm²`、`W` 和 **Reticle Limit（光罩极限）** 这些词。

1. **光刻机光罩极限（~858 mm²）**：
   现代极紫外（EUV）或深紫外光刻机一次曝光能制造的最大单颗硅片（Monolithic Die）面积大约在 **$858\text{ mm}^2$** 左右（例如 NVIDIA H100/B100 单颗 Die 就贴近这一极限）。超过这个面积，单芯片物理上就做不出来，或者即使接近它，制造缺陷也会导致**晶圆良率（Yield）呈指数级暴跌、单颗芯片成本天价**。
2. **SRAM 密度停止缩放陷阱**：
   在 7nm → 5nm → 3nm 工艺演进中，逻辑晶体管越来越小，但 **SRAM 内存单元的缩微速度已经严重放缓**（TSMC 3nm 几乎没怎么缩小 SRAM 面积）。在 CraterLake / BTS / ARK 这类单芯片 FHE 加速器中，**256–512 MB 片上 SRAM 往往独占超过 50%–65% 的芯片面积**（动辄达到 $300\sim 470\text{ mm}^2$）！
3. **HBM PHY 的隐形面积**：
   芯片边上接 HBM2e/HBM3 内存栈的物理接口（HBM PHY）面积极大且难以随工艺等比缩小（一个 HBM2e PHY 就约占 $10\sim 15\text{ mm}^2$ 和十余瓦功耗）。想堆更高带宽（比如 4–8 个 HBM 栈），芯片周长和面积也会被接口彻底塞满。

> **为什么 Cinnamon 一定要算 `Perf/$`（每美元性能）？**
> 因为制造一颗 $400\text{ mm}^2$ 的巨型单芯片的成本，远高于制造 4 颗 $100\text{ mm}^2$ 小芯片成本之和的 4 倍（良率曲线是非线性的，面积越大坏片率越高）。这就是第 5 章要讲的 Scale-Out 经济账与物理账。

> **↩ 检查点回跳**：[[#^q-2-7-3|2.7-3]]

### 2.5 体系结构论文的评估方法学：没有流片怎么让人信服 ★★

ASPLOS / ISCA 的硬件论文绝大部分不会花几百万美元真去台积电流片，它们采用一套标准化的**“综合 + 存储建模 + 周期精确仿真”**方法学：

| 工具环节 | 常用代表工具 | 产出什么指标 | 审稿人看它的注意点（坑） |
| :--- | :--- | :--- | :--- |
| **RTL 硬件描述与逻辑综合** | Chisel / SystemVerilog + Synopsys Design Compiler (ASAP 7nm / FreePDK 45nm / 商业 12nm 库) | 关键算子（PE、NTT 单元、Crossbar）的**真实面积、主频与动态/静态功耗** | 很多论文只给关键部件写了 RTL，片上网络或控制逻辑可能按经验比例估算 |
| **SRAM 存储建模** | **CACTI / FinCACTI / PCACTI** | 大容量片上 Scratchpad 的读写延迟、面积与泄漏功耗 | FinCACTI 建模较准，但多端口并发 Bank Conflict 需模拟器配合 |
| **片外 DRAM/HBM 时序建模** | **Ramulator / Ramulator 2 / DRAMSim3** | 真实模拟 HBM Bank 冲突、刷新、预充电与通道争抢延迟 | 千万不能用“理想固定 1 TB/s”假定，必须挂真实内存控制器模拟器 |
| **全系统性能仿真** | **周期精确模拟器（Cycle-Accurate Simulator）**（C++/Python 自研，并与 RTL 对拍） | 端到端推理延迟、各 Kernel 占比、算力/带宽利用率 | 跑一次大模型可能极其缓慢，作者有时用“算子级解析模型 + 微基准校准”代替全周期仿真，需留意附录或方法学说明 |
| **经济成本建模** | 晶圆良率模型（Murphy / Bose-Einstein 良率公式） | `Perf/$`（Performance per Dollar）或硅片制造成本 | 高度依赖设定的晶圆单价和缺陷密度参数 $D_0$ |

> **区分软件库论文（PhantomFHE / Orion / ANT-ACE / BLB）的评估口径**：
> 软件/编译器论文通常是在**真实物理机器**（如 NVIDIA RTX 4090 / A100 / H100，或双路 Xeon CPU）上直接实测时间与内存/通信量。读论文时注意比对基线：**基线是不是开满多线程？GPU 有没有对比同样支持优化的底层库？安全参数（如 $N, \log_2 Q, \lambda=128$-bit）是否对齐？**

> **↩ 检查点回跳**：[[#^q-2-7-4|2.7-4]]

### 2.6 论文钩子

| 本章知识 | 在五篇文献与经典文献中的出现位置 |
| :--- | :--- |
| 片上 Scratchpad、双缓冲与存储墙 | Cinnamon Sec. 2–3；F1 / BTS / ARK 架构设计节 |
| 算术强度与 Roofline（Memory-Bound） | PhantomFHE Sec. 1 & 4 (显存带宽分析)；BTS Sec. 2 (Roofline 论证) |
| CPU Fallback 与端到端卸载 | PhantomFHE Sec. 1 & 5；Orion / ANT-ACE 端到端编译动机 |
| 光罩极限、SRAM 缩放与 `Perf/$` | Cinnamon Sec. 1–2 & Sec. 6 (成本与良率对比) |
| RTL 综合 + CACTI + Ramulator 方法学 | Cinnamon Sec. 5 (Methodology)；F1 / CraterLake / ARK 评估节 |

### 2.7 检查点

- 为什么 FHE 加速器偏爱软件管理的 Scratchpad，而不是像通用 CPU 那样依赖硬件自动管理的多级 Cache？ ^q-2-7-1
  > **答**：硬件 Cache 需要 Tag 阵列消耗面积，且密文体积远超 Cache 容量、NTT 跨步访存极易造成 Cache 抖动（Thrashing）；而 FHE 计算图与步长在编译期完全静态已知，编译器可直接用 Scratchpad + 双缓冲 DMA 精准预取与复用，零 Tag 浪费且无抖动。
  >
  > **[[#2.1 存储层次：寄存器、SRAM/Scratchpad、Cache 与 HBM ★★★|🔘 原文：2.1]]**
- 从 Roofline 模型的角度解释：为什么“简单往芯片里多堆几千个模乘器”往往不能让 FHE 变快多少？ ^q-2-7-2
  > **答**：当片上装不下数百 MB 的评估密钥或长密文时，FHE 的算术强度极低（有时 $<1\text{ Ops/Byte}$），落在 Roofline 左侧斜坡的 Memory-Bound 区域；增加峰值算力只抬高水平天花板，性能仍被片外带宽 $\times$ AI 死死卡住。
  >
  > **[[#2.2 算术强度与 Roofline 模型：为什么 FHE 是极端 Memory-Bound ★★★|🔘 原文：2.2]]**
- 既然增大片上 SRAM 能缓解内存墙，为什么单芯片（Monolithic）不能无限做大 SRAM（比如塞进 2 GB）？ ^q-2-7-3
  > **答**：受限于光刻机光罩极限（~858 mm²）以及先进工艺下 SRAM 面积缩放停滞，几百 MB SRAM 就已吞噬超半数芯片面积；面积越大良率呈指数级下跌、单芯片成本暴涨，无法承载几 GB 级别的加密大模型工作集。
  >
  > **[[#2.4 面积、功耗、工艺与光罩极限（Reticle Limit）★★|🔘 原文：2.4]]**
- 阅读一篇没流片的 ASIC 论文（如 Cinnamon）和一篇跑在真卡上的 CUDA 论文（如 PhantomFHE）时，评估方法的最大差异是什么？ ^q-2-7-4
  > **答**：ASIC 论文通过 RTL 综合（面积/功耗/频率）+ CACTI（SRAM）+ Ramulator（DRAM/HBM）+ 周期精确模拟器估算性能与成本；CUDA 软件论文直接在物理 GPU 上实测延迟与带宽，需重点核对基线库版本、安全参数和端到端口径。
  >
  > **[[#2.5 体系结构论文的评估方法学：没有流片怎么让人信服 ★★|🔘 原文：2.5]]**

---

## 3. FHE 核心微架构算子：NTT、BConv、Automorphism 与 Key-Switching

> 第 1 章把 FHE 拆成了五个核，这一章把这五个核塞进硅片里——**看清每一个算子在硬件和内存眼里到底长什么样，哪一步最占面积、哪一步最堵总线**。

### 3.1 64-bit 模乘与归约电路（Barrett / Montgomery / NTT 友好素数）★★

#### 1. 为什么必须用 RNS 把上千位大整数拆成 64-bit？

在全同态加密中，一个多项式系数的模数 $Q$ 往往有 600–1800 bits。如果硬件直接造一个 **1200-bit $\times$ 1200-bit 乘法器**，其面积复杂度是位宽平方 $O(w^2)$，组合逻辑延迟极大、主频跑不上去，而且进位链会把时序拖垮。

借助中国剩余定理（CRT），只要选 $Q = \prod_{i=0}^{L} q_i$，其中每个 $q_i$ 都是互素的 **NTT 友好素数**（通常 $< 2^{60}$，满足 $2N \mid (q_i - 1)$），所有大整数加法与乘法就能拆成 $L+1$ 条完全独立的 **64-bit 通道（RNS Limbs）** 并行计算，硬件复杂度立刻从 $O(w^2)$ 降到 $O(L \cdot 64^2)$！

#### 2. 64-bit 模乘为什么依然比普通乘法贵很多？

两个 64-bit 无符号整数相乘得到 **128-bit 中间积 $z$**，再计算 $z \bmod q_i$。硬件上**绝不能用通用除法器**（延迟几十个周期、面积巨大），而是采用两类经典“无除法归约”电路：

| 归约算法 | 核心思想 | 硬件代价（相对于一次 64-bit 普通乘法） | 在 FHE 里的典型用法 |
| :--- | :--- | :--- | :--- |
| **Barrett 归约** | 预存 $\mu = \lfloor 2^{2k}/q_i \rfloor$，用两次高位乘法近似商并减掉 $q_i$ | **1 次主乘 + 2 次近似半/全乘法** + 几次加减比较 | 通用任意素数模乘（特别是常量或普通向量乘） |
| **Montgomery 归约** | 把数转进蒙哥马利域 $x R \bmod q_i$（$R=2^{64}$），利用 $q_i^{-1} \bmod 2^{64}$ 把模 $q_i$ 变成加 $m\cdot q_i$ 后直接丢弃低 64 bit（右移） | **1 次主乘 + 2 次 64-bit 乘** + 低位截断 | 连续多层乘法（如 NTT 蝶形内部，进出只转换一次域） |
| **特殊素数 / Goldilocks** | 形如 $q = 2^{64} - 2^{32} + 1$ 或局部 $2^a - 2^b + 1$（WL-Montgomery） | **几乎零额外乘法**，只需几次移位加减 | 若协议不锁定任意素数链时极省面积；RNS-CKKS 需几十个不同素数，常把低位固定为特定字长特征的素数来简化部分乘法 |

> **硬件面积直觉**：在 7nm ASIC 下，1 个 64-bit 模加器只需约几百平方微米、1 个周期即可完成；而 1 个全流水化的 64-bit 模乘器（含 Barrett/Montgomery 归约）需要 **3–4 个 64-bit 乘法器等效面积**、**3–6 级流水延迟**。因此“省一次模乘比省十次模加更有价值”（例如把 NTT 里的旋转因子和后续缩放系数提前合并预乘）。

> **↩ 检查点回跳**：[[#^q-3-7-1|3.7-1]]

### 3.2 硬件上的大点数 NTT：4-Step 分解、片上转置与 Twiddle 实时生成 ★★★

FHE 里的环维度通常是 **$N = 2^{15} = 32768$ 或 $N = 2^{16} = 65536$**。一个包含 65536 个 64-bit 元素的 Limb 仅自身就占 **512 KB**——这已经超过了普通单核 L1/L2 Cache 或单个 CUDA Thread Block 的 Shared Memory（48–164 KB）。

#### 1. 为什么直接做“扁平 $2^{16}$ 点 NTT”会惨败？

如果按 16 级蝶形直接从头扫到尾：
- 前几级蝶形跨度高达 $32768, 16384, 8192$ 个元素；
- 每次读写跨距超过几百 KB，必须反复把整个 512 KB Limb **吞吐进出片外 DRAM/HBM 16 次**！总访存量高达 $16 \times 2 \times 512\text{ KB} = 16\text{ MB}$/Limb，性能彻底崩盘。

#### 2. 硬件标准解法：4-Step（二维分解）NTT 流水线

把长度为 $N = N_1 \times N_2$ 的一维向量（例如 $65536 = 256 \times 256$）重排成一个 $N_1 \times N_2$ 的二维矩阵，大 NTT 立刻拆成两步“装得进片上小缓存”的小 NTT：

```
输入向量 (长度 N = N1 × N2, 例如 65536 = 256 × 256)
  │
  ▼  ① 按列读取（每列仅 256 个元素 = 2 KB! 轻松塞进寄存器/Shared Mem）
┌──────────────────────────────────────────────────────────┐
│ Step 1: 对 N2 列并行做长度 N1 (256点) 的小 NTT            │  ◀── 8 级蝶形全部在寄存器/小 SRAM 内完成！
└─────────────────────────┬────────────────────────────────┘
                          ▼
┌──────────────────────────────────────────────────────────┐
│ Step 2: 逐元素乘“维度间胶水旋转因子” ω_N^{i·j}             │
└─────────────────────────┬────────────────────────────────┘
                          ▼
┌──────────────────────────────────────────────────────────┐
│ Step 3: 片上转置 (Matrix Transpose)                      │  ◀── 在片上 SRAM / Shared Mem 块内完成行列互换
└─────────────────────────┬────────────────────────────────┘
                          ▼
┌──────────────────────────────────────────────────────────┐
│ Step 4: 对 N1 行并行做长度 N2 (256点) 的小 NTT            │  ◀── 又是 8 级纯片上小 NTT，直接写回！
└──────────────────────────────────────────────────────────┘
```

**收益算账**：原本需要 16 次全量片外访存，现在只需 **2 次（或者片上全能装下时仅 1 次进、1 次出）**！片外带宽需求立降 **8 倍**。

#### 3. 旋转因子（Twiddle Factor）的“存储墙”与实时生成

一个完整的 65536 点 NTT（加上 iNTT）若为 40 个 Limb 各自存一套旋转因子表：

$$
40\text{ Limbs} \times 65536 \times 8\text{ B} \times 2\text{ (NTT+iNTT)} \approx 41.9\text{ MB}
$$

光旋转因子就要吃掉 **42 MB 片上 SRAM**！
因此现代 FHE 硬件（如 F1、CraterLake、BTS、ARK）与 GPU 库都会采用 **On-the-fly Twiddle Generation（旋转因子实时生成）**：
- 只在片上存极少量的种子基根（比如在 4-Step 中，存 $\omega^{i}$ 和 $\omega^{j}$ 各几百个根，或每级仅存 1 个步进乘子）；
- 通过几个廉价的步进模乘器实时递推出 $\omega^{k+1} = \omega^k \cdot \omega$，把 **42 MB 的存储砍到几百 KB**，用微小的计算换取巨额 SRAM 面积节省。

> **↩ 检查点回跳**：[[#^q-3-7-2|3.7-2]]

### 3.3 RNS 基转换（BConv）：隐藏在 FHE 里的矩阵乘 ★★★

在密钥切换（Key-Switching）和重缩放（Rescaling）时，我们需要把多项式从一组模数基 $\mathcal{B}_1 = \{q_0, \dots, q_{l}\}$ 转换到另一组模数基 $\mathcal{B}_2 = \{p_0, \dots, p_{k-1}\}$（**ModUp / Fast Base Conversion**），或者再转回来（**ModDown**）。

#### 计算结构为什么是“矩阵乘法”？

把一个多项式 $a$ 写成 `[L_in, N]` 的二维矩阵（行是输入 RNS Limb，列是 $N$ 个系数位置）。BConv 的公式对第 $j$ 个系数位置做如下变换：

$$
a^{(p_r)}[j] = \left( \sum_{i=0}^{L_{\text{in}}-1} \underbrace{\Bigl(a^{(q_i)}[j] \cdot \hat{q}_i^{-1} \bmod q_i\Bigr)}_{\text{按输入 Limb 缩放}} \cdot \underbrace{\hat{q}_i \bmod p_r}_{\text{固定预计算基矩阵 } M[r][i]} \right) \bmod p_r
$$

把目光聚焦在整体张量形状上，这就等价于一个标准的模运算矩阵乘法（GEMM）：

$$
\underbrace{A_{\text{out}}}_{[L_{\text{out}} \times N]} \equiv \underbrace{M_{\text{BConv}}}_{[L_{\text{out}} \times L_{\text{in}}]} \times \underbrace{\tilde{A}_{\text{in}}}_{[L_{\text{in}} \times N]} \pmod{\text{各行对应模数 } p_r}
$$

**体系结构视角的关键特点**：
1. **极高的数据复用与算术强度**：基转换矩阵 $M_{\text{BConv}}$ 只有几十 $\times$ 几十大小（几 KB），是完全固定的常数，加载一次可以横扫整整 $N=65536$ 个系数！因此 BConv 是 FHE 里**算术强度最高、最偏 Compute-Bound** 的核，非常适合脉动阵列（Systolic Array）或 GPU 寄存器/共享内存分块矩阵乘。
2. **与 NTT 的布局冲突**：NTT 希望内存里同一个 Limb 的 $N$ 个系数连续（`[Limb, Coeff]`）；而 BConv 在同一个系数位置 $j$ 上需要同时拿到所有 Limb 的值。这导致 GPU 和 ASIC 设计中要么做**数据布局重排/片上转置**，要么依靠高并行寄存器聚合。

> **↩ 检查点回跳**：[[#^q-3-7-3|3.7-3]]

### 3.4 密文旋转（Automorphism）与混合密钥切换（Hybrid Key-Switching / `dnum`）★★★

#### 1. Automorphism：片上 SRAM Bank Conflict 的万恶之源

CKKS 里把 32768 个数据打包进一个密文槽向量后，要做矩阵乘或卷积，必须把槽向量向左或向右循环移位 $r$ 格（称为 **Rotation**）。在数学上，槽旋转对应多项式上的**自同构置换（Automorphism）**：

$$
X \longmapsto X^{5^r} \pmod{X^N + 1}
$$

落实到硬件内存里，即第 $i$ 个系数被搬移到新下标 $i' = (i \cdot 5^r) \bmod N$（若跨过 $N$ 则系数取反）。
- 对一个按顺序存放在片上 $B$ 个 SRAM Bank（例如 64 个 Bank）里的多项式，一旦乘上奇数 $5^r$，原本连续的 $0, 1, 2, \dots, 63$ 号元素的新地址极易撞进**同一个 SRAM Bank**，或者在片上网络（NoC / Crossbar）引起严重的**全互联拥塞（All-to-All Routing Bottleneck）**！
- 在 F1 / CraterLake / ARK 等 ASIC 论文中，专门花了整节设计无冲突重排网络（如基于 Benes 网络或分块转置的多路交织写入）；而在 GPU（PhantomFHE）中，Automorphism 甚至不独立当成一个 Kernel，而是直接和后续的 ModUp 算子**融合在一起算索引**，彻底省掉一次全显存写回与重读。

#### 2. Hybrid Key-Switching 与 `dnum` 参数的硬件大权衡

密文乘法（Relin）和密文旋转（Rotate）的下半场都是 **Key-Switching**。它的目的是把新密钥 $s'$（如 $s^2$ 或 $s(X^{5^r})$）下的密文切换回原始私钥 $s$。为了压低 Key-Switching 引入的噪声，现代主流（OpenFHE、SEAL、PhantomFHE、Cinnamon）全部使用 **Hybrid Key-Switching**：

把当前活跃的 $L+1$ 个 Limb 均匀切成 **$\text{dnum}$（Digit Number）组**，每组只含 $\alpha = \lceil (L+1)/\text{dnum} \rceil$ 个 Limb，并额外挂载 $K \approx \alpha$ 个辅助大模数 $P = \prod_{j=0}^{K-1} p_j$：

```
Hybrid Key-Switching 流程（输入 c1，当前有 L+1 个 Limb，分成 dnum 组）:
  1. Decompose: 把 c1 拆成 dnum 个小多项式切片 d_0, d_1, ..., d_{dnum-1}
  2. 对每组 d_u (仅含 α 个 Limb) 并行做:
     - iNTT (转回系数域，因为 BConv 只能在系数域做!)
     - ModUp (BConv): 把 α 个 Limb 扩展补全到完整的 (L+1 + K) 个 Limb
     - NTT (再转回点值域!)
     - 乘以评估密钥 EvK[u] 并跨 u 累加   ◀── 读取巨型 EvK 的主战场！
  3. ModDown:
     - iNTT → BConv 把 K 个辅助模数消掉并除 P → 再 NTT 回 (L+1) 个 Limb
```

**读论文必看的 `dnum` 权衡公式**：

| 参数趋势 | 辅助模数个数 $K \approx \frac{L+1}{\text{dnum}}$ | **评估密钥 EvK 体积** ($\propto \text{dnum}\cdot(L+1+K)$) | **NTT / BConv 总计算量** | 安全性影响（模数总比特 $\log_2(QP)$） |
| :--- | :--- | :--- | :--- | :--- |
| **`dnum` 很小**（例如 `dnum = 1` 或 `2`） | **很大**（最高需翻倍成 $2L$） | **较小**（或适中） | **较省 NTT 次数** | $\log_2(QP)$ 变大，可能逼迫环维度 $N$ 升一级（如 $2^{15}\to 2^{16}$），或吃掉大量可用乘法深度！ |
| **`dnum` 很大**（例如 `dnum = L+1`，即 BV 路线） | **极小**（$K=1$） | **爆炸增长**（大几倍到十几倍） | **每个 Digit 都要一整套 iNTT+ModUp+NTT，计算暴涨** | $\log_2(QP)$ 很紧凑，允许保留更多乘法层级 |
| **折中黄金点**（`dnum = 3 ~ 6`） | **适中**（$K \approx \frac{1}{4}L$） | **数百 MB 级别** | **均衡** | 最常被 Orion / PhantomFHE / Cinnamon 采用 |

> **体系结构金句**：调节 `dnum`，本质上是在**“多算几次 NTT（算力）”**、**“从 HBM 多读多少 MB 密钥（带宽）”**与**“总模数位宽限制了多少深度（算法容量）”**三者之间走钢丝。

> **↩ 检查点回跳**：[[#^q-3-7-4|3.7-4]]

### 3.5 CKKS 自举（Bootstrapping）的体系结构视角 ★★

当密文从 $L=40$ 层一路消耗到只剩几层时，如果不做 Bootstrapping，后续计算就会出错。CKKS Bootstrapping 的本质是在密文态同态计算近似解码与模归约，包含三大阶段：

```
残余层数 (例如剩 3 层) ──▶ [ModRaise: 强行把模数恢复到最高层 L_max (此时密文含明文 m + q·I 整数倍干扰)]
  │
  ├──▶ 1. CoeffsToSlots (线性变换): 把多项式系数搬进 SIMD 槽 (消耗 ~3–4 层, 触发大量 Rotation!)
  │
  ├──▶ 2. EvalMod (非线性三角逼近): 用高次切比雪夫/泰勒多项式把 q·I 周期消去 (消耗 ~8–12 层)
  │
  └──▶ 3. SlotsToCoeffs (线性变换): 把槽值搬回多项式系数 (消耗 ~3–4 层, 再次触发大量 Rotation!)
  │
  ▼
输出刷新后的高水位密文（如恢复到剩 15–20 层可用深度，实际有效可用层数 = L_max - 自举开销）
```

**为什么体系结构论文把 Bootstrapping 视为终极 BOSS？**
1. **旋转密钥风暴**：`CoeffsToSlots` 和 `SlotsToCoeffs` 本质是同态 DFT，即使使用 Baby-Step Giant-Step 优化，单次 Bootstrapping 仍需执行 **几十到上百次密文旋转（Rotation）**，瞬间拉入数 GB 级累计 EvK 带宽。
2. **吞吐吞噬**：Bootstrapping 自身就吃掉大约 **15–20 个 Level**！也就是说，如果最高水位只开到 25 层，自举一次后只剩 5 层可用，马上又得自举——这称为低“可用深度比例”。因此前沿纯 FHE 加速器（CraterLake、ARK、Cinnamon）普遍需要把最高层级拉高到 $L_{\max} \approx 35\sim 60$（模数长达 1500–2000 bits，对应 $N=2^{16}$），一次性买大底盘来摊薄自举开销。

### 3.6 论文钩子

| 本章知识 | 在五篇文献与经典文献中的出现位置 |
| :--- | :--- |
| RNS 拆分与模乘归约优化 | PhantomFHE Sec. 3.1 (WL-Montgomery / Barrett 选型)；F1 / BTS 模算术单元节 |
| 4-Step NTT、片上转置与 Twiddle 实时生成 | PhantomFHE Sec. 3.2 (Hierarchical NTT)；Cinnamon Sec. 4 (NTT Pipeline) |
| BConv 矩阵化结构与高算术强度 | BTS / ARK / Cinnamon 的 BConv MAC 阵列设计；PhantomFHE Sec. 3.3 |
| Automorphism 冲突与 `dnum` 权衡 | PhantomFHE Sec. 3.4 (Enhanced Hybrid Key-Switching)；Orion Sec. 3–4 |
| CKKS Bootstrapping 三阶段与高水位代价 | Orion Sec. 4 (Bootstrap Placement)；Cinnamon Sec. 2 (BERT 工作集激增原因) |

### 3.7 检查点

- 为什么 RNS 能把原本需要 $O(w^2)$ 面积的千位大整数乘法变成硬件可接受的并行结构？模乘和模加谁的面积延迟大得多？ ^q-3-7-1
  > **答**：RNS 利用中国剩余定理把 600–1800 bit 模数拆成几十个独立的 64-bit 素数通道（Limbs），硬件只需并行做 64-bit 运算；但 64-bit 模乘需要乘出 128-bit 再经 Barrett/Montgomery 归约（等效 3–4 个普通乘法器），比只需 1 个周期的模加贵得多。
  >
  > **[[#3.1 64-bit 模乘与归约电路（Barrett / Montgomery / NTT 友好素数）★★|🔘 原文：3.1]]**
- 4-Step NTT（二维分解）和 Twiddle 实时生成分别解决了什么硬件瓶颈？ ^q-3-7-2
  > **答**：4-Step NTT 把长达 $2^{16}$ 的大 NTT 拆成能装进片上 SRAM/Shared Memory 的两步 256 点小 NTT 加片上转置，将片外读写从十几次降到约 2 次（解决带宽墙）；Twiddle 实时生成用几个步进模乘器代替存储全量旋转因子表，省掉数十 MB 的片上 SRAM 面积。
  >
  > **[[#3.2 硬件上的大点数 NTT：4-Step 分解、片上转置与 Twiddle 实时生成 ★★★|🔘 原文：3.2]]**
- 为什么说 BConv（基转换）本质上是矩阵乘法，且具有较高的算术强度？ ^q-3-7-3
  > **答**：BConv 在每个系数位置 $j$ 上对所有输入 RNS Limb 做线性加权求和，整体等价于固定小基矩阵 $[L_{\text{out}}\times L_{\text{in}}]$ 乘以密文系数矩阵 $[L_{\text{in}}\times N]$；基矩阵只有几 KB，加载一次可复用整整 $N$ 个系数，因此算术强度远高于普通点乘或 NTT。
  >
  > **[[#3.3 RNS 基转换（BConv）：隐藏在 FHE 里的矩阵乘 ★★★|🔘 原文：3.3]]**
- 简述 Hybrid Key-Switching 中增大 `dnum` 对“评估密钥体积”和“NTT 计算量”的影响方向。 ^q-3-7-4
  > **答**：增大 `dnum` 会把密文切成更多小组，虽然减少了辅助模数个数 $K$、腾出了可用乘法深度，但会直接成倍增大单把评估密钥（EvK）的体积，并且每组切片都要独立走一遍 iNTT + ModUp + NTT，导致计算量显著上升。
  >
  > **[[#3.4 密文旋转（Automorphism）与混合密钥切换（Hybrid Key-Switching / `dnum`）★★★|🔘 原文：3.4]]**

---

## 4. GPU 体系结构与 CUDA 加速 FHE（精读 PhantomFHE 必备）

> 专用 ASIC 芯片虽快，但大多停留在“模拟器论文”阶段；今天学术界和工业界真正跑得起大规模 FHE 实验的通用主力平台，依然是 **NVIDIA GPU**。读懂 **PhantomFHE (IEEE TDSC '24)** 需要先看透 GPU 的脾气。

### 4.1 NVIDIA GPU 硬件执行模型：SM、Warp、Shared Memory 与合并访存 ★★★

GPU 不是“核心多一点的 CPU”，它是一个为**高吞吐并行线程束**设计的流处理器集群。理解 CUDA 优化只需盯紧四张牌：

```
┌──────────────────────────────────────────────────────────────────────┐
│ NVIDIA GPU 芯片 (如 RTX 4090 / A100 / H100)                           │
│                                                                      │
│  ┌─────────────────────┐  ┌─────────────────────┐                    │
│  │ SM 0 (流式多处理器)  │  │ SM 1                │  ... (共几十~百余个)│
│  │ ┌─────────────────┐ │  │ ┌─────────────────┐ │                    │
│  │ │ Warp 调度器      │ │  │ │ 寄存器堆 (256 KB)│ │ ◀── 最快，但单线程 │
│  │ │ (32 线程锁步执行) │ │  │ └─────────────────┘ │     用太多会降并发 │
│  │ └─────────────────┘ │  │ ┌─────────────────┐ │                    │
│  │ ┌─────────────────┐ │  │ │ Shared Mem / L1 │ │ ◀── 48–228 KB/SM   │
│  │ │ INT32 / FP32/64 │ │  │ │ (32 个 Bank!)    │ │     线程块内共享   │
│  │ └─────────────────┘ │  │ └─────────────────┘ │                    │
│  └──────────┬──────────┘  └──────────┬──────────┘                    │
│             └────────────┬───────────┘                               │
│                          ▼                                           │
│             ┌─────────────────────────┐                              │
│             │   统一 L2 Cache (几十MB) │                              │
│             └────────────┬────────────┘                              │
│                          ▼                                           │
│             ┌─────────────────────────┐                              │
│             │ 全局显存 (Global Memory) │  GDDR6X (~1 TB/s) 或         │
│             │ (容量 24–80 GB)          │  HBM2e/HBM3 (~2–3.35 TB/s)  │
│             └─────────────────────────┘                              │
└──────────────────────────────────────────────────────────────────────┘
```

1. **Warp 与 SIMT 锁步执行**：
   CUDA 线程每 **32 个**组成一个 **Warp**，同一瞬间执行同一条指令。如果代码里写了 `if/else` 分支且同一 Warp 内线程走向不同，就会发生 **Warp Divergence（分支发散）**，串行执行两遍降低效率。
2. **Global Memory Coalescing（全局显存合并访存）**：
   这是 GPU 性能的第一生命线！当一个 Warp 里的 32 个线程同时去读 Global Memory 时，如果它们访问的是**连续的 32 个相邻地址**（如 `threadIdx.x` 访问连续的 `uint64_t`），显存控制器能将 32 次请求**合并成 1–2 次宽总线突发事务（Transaction）**；如果这 32 个线程跨步几千个位置去读（如大跨步 NTT 或 Automorphism），就会拆成 **32 次独立显存事务**，有效带宽暴跌 10 倍以上！
3. **Shared Memory 与 Bank Conflict（存储体冲突）**：
   每个线程块（Thread Block）可以独占几十 KB 极高速的片上 **Shared Memory**。它被均匀条带化切分成 **32 个 Bank**（每 4 字节轮转一次，相邻的 64-bit `uint64_t` 横跨 2 个 Bank）。如果同一 Warp 的线程在共享内存里访问跨步刚好是 32 的倍数，全部撞上同一 Bank，访问就会被迫串行化排队——这就是 **Bank Conflict**。
4. **占用率（Occupancy）与寄存器压力**：
   一个 SM 的寄存器总量固定（如 65536 个 32-bit 寄存器）。每个 64-bit FHE 变量要占 2 个 32-bit 寄存器；如果一个 Kernel 写得太复杂、单线程吃掉上百个寄存器，SM 上能同时驻留的 Warp 数就会骤降（Low Occupancy），导致无法通过切换 Warp 来隐藏数百周期的显存延迟。

> **↩ 检查点回跳**：[[#^q-4-6-1|4.6-1]]

### 4.2 为什么朴素 GPU 跑 FHE 加速很差？★★

早期将 CPU 库（如 Microsoft SEAL / OpenFHE）直接“逐函数搬运”成 CUDA Kernel 时，性能往往大失所望，核心原因有四条：

1. **大点数 NTT 触发海量 Global Memory 往返**：
   如果按层（Stage-by-Stage）启动 $\log_2 N = 16$ 个独立 CUDA Kernel，每层算完都要写回 Global Memory 再被下一层读出，不仅启动 16 次 Kernel Launch 开销大，而且前几层大跨步蝶形彻底破坏了合并访存。
2. **“逐小算子拆 Kernel”造成严重的带宽浪费**：
   Key-Switching 流程里包含了 `Automorphism → Decompose → iNTT → ModUp → NTT → MultAcc → iNTT → ModDown → NTT`。如果每一步写成一个独立 CUDA Kernel，中间那几组几十 MB 的 RNS 多项式要在 **SM 与 Global Memory 之间往返搬运十几次**，而 GPU 显存带宽早就见顶。
3. **GPU 对 64-bit 整数（INT64）并不是强项**：
   AI GPU（如 A100/H100/RTX 4090）为了刷爆大模型算力，硅片面积主要堆在了 `FP16/BF16/INT8 Tensor Core` 和 `FP32` 单元上；**原生 64-bit 整数乘法器数量极少**（在现代消费级或计算卡上，INT64 / 32-bit IMAD 模拟乘法的吞吐往往只有 FP32 的 $1/2 \sim 1/32$！）。甚至有一些前沿技巧尝试把 64-bit 模数拆分重组以蹭 FP64 或 INT32/Tensor Core 算力，而 PhantomFHE 则专注把原生整数指令和归约流水挤到极致。
4. **CPU ↔ GPU PCIe 搬运与频繁显存 `cudaMalloc`**：
   如果在计算中途动态申请/释放几十 MB 显存，或者把某些层踢回 CPU，都会被异步流同步和 PCIe 带宽拖死。

> **↩ 检查点回跳**：[[#^q-4-6-2|4.6-2]]

### 4.3 CUDA 加速 FHE 的三大关键优化（PhantomFHE 拆解）★★★

**PhantomFHE**（IEEE TDSC 2024）是目前非常代表性的开源 CUDA 同态加密库，它之所以能大幅领先早期 GPU FHE 库（如 cuHE、100x 的基线等），全靠以下三板斧：

#### 优化一：激进的算子融合（Kernel Fusion）
把“读显存 → 算一小步 → 写显存”的多段流水线，尽可能焊死在**同一个 CUDA Kernel** 内部，中间结果全留在片上寄存器和 Shared Memory 里不落地：

```
【传统未融合】：
  Global Mem ──▶ [Kernel 1: Automorphism] ──▶ Global Mem ──▶ [Kernel 2: ModUp] ──▶ Global Mem ... (多次全局读写)

【PhantomFHE 算子融合】：
  Global Mem ──▶ [Fused Kernel: 读数时顺便算旋转重排下标 + 寄存器做 BConv ModUp] ──▶ Global Mem
                  └─ 省掉中间整整一次甚至多次 Global Memory 读写！
```

典型融合点包括：
- **Automorphism + KeySwitch/ModUp 融合**：旋转本质只是重排系数下标并可能乘以 $-1$，根本不需要一个单独的 Kernel 把几百兆内存搬一遍再交给下一关；直接在读取输入做 ModUp 时按旋转后的索引取数即可。
- **ModDown + Rescaling 融合**：都是除以一组子模数并做基转换，数学形态高度对称，合二为一减少访存与多次 NTT 往返。
- **点乘累加（Mult-Accumulate）融合**：在乘以评估密钥的 `dnum` 循环内，利用寄存器累积完再一次性写回，不把部分和写进显存。

#### 优化二：分层 4-Step NTT + Warp Shuffle / Shared Memory
为了避免跨步访存并吃满 Shared Memory：
- 将 $N=2^{15}$ 或 $2^{16}$ 拆分为两阶段（如 $256 \times 256$ 或 $128 \times 256$）的 **Hierarchical NTT Kernel**；
- 在每个 Thread Block 内，线程通过 `Shared Memory`（加 Padding 避开 Bank Conflict）和极速寄存器级 **`__shfl_xor_sync`（Warp Shuffle）** 指令直接交换蝶形配对元素，整整 7–8 级小蝶形**零 Global Memory 访存**一次算完；
- 在相邻两个子阶段之间配合合并访存排列，确保每一次从 Global Memory 取数都是**连续 128 字节事务**。

#### 优化三：统一 RNS 内存池与增强型 Hybrid Key-Switching
- **统一 BFV / BGV / CKKS 底层接口**：将 RNS 基管理、预先算好的缩放常量（如 $\hat{q}_i^{-1} \bmod q_i$）、辅助模数表全部在初始化时驻留 GPU 显存池（Memory Pool），运行时**零 `cudaMalloc`**。
- **利用 CUDA Streams 掩盖多密文/多步开销**：虽然单个密文极大，但神经网络常有 Batch 或并行旋转分支，通过异步 CUDA Stream 重叠部分数据预取与计算。

> **↩ 检查点回跳**：[[#^q-4-6-3|4.6-3]]

### 4.4 GPU vs ASIC vs FPGA 在 FHE 上的工程定位 ★

| 对比维度 | GPU（如 PhantomFHE on A100/4090） | FPGA（如 FAB / Poseidon FPGA） | 专用 ASIC（如 F1 / BTS / Cinnamon） |
| :--- | :--- | :--- | :--- |
| **开发成本与可用性** | **极低、现成买得到**，C++/Python 生态极成熟 | 中等（Verilog/HLS 调试周期长），片上 BRAM/URAM 仅几十 MB | **极高**（数百万美元流片，论文多停留在模拟器验证） |
| **64-bit 模乘效率** | 较低（缺乏专用大整数模乘部件，依赖 INT32 拼装） | 中高（可调用大量 DSP48 单元搭建专用模乘流水） | **极高**（原生 64-bit Barrett/Montgomery 流水线） |
| **片上内存容量** | L2 约 40–50 MB，Shared Mem 仅几百 KB/SM，易撞带宽墙 | URAM/BRAM 总计仅 ~30–60 MB | 可定制 **256–512 MB SRAM** 或多芯分布片上存储 |
| **与上层 AI 融合** | **天然优势**：Orion / BLB 等混合推理可直接让 GPU 同时跑明文/MPC/FHE（如 GPU-MPC） | 需走 PCIe 与主机端频繁交互 | 通用性受限于支持的计算核范围 |

### 4.5 论文钩子

| 本章知识 | 在五篇文献与相关工作中的出现位置 |
| :--- | :--- |
| SM / Shared Memory / 合并访存与 Bank Conflict | PhantomFHE Sec. 3.2 (Hierarchical NTT Implementation) |
| Kernel Fusion 融合 Automorphism/ModUp/ModDown | PhantomFHE Sec. 3.3–3.4 (Kernel Fusion & Enhanced Hybrid KS) |
| 内存池与无动态分配设计 | PhantomFHE Sec. 4 (Unified Framework & Memory Management) |
| GPU 与 CKKS 编译器结合的运行底座 | Orion Sec. 5 (支持 GPU 后端评估时常基于 PhantomFHE/GPU 库对比) |

### 4.6 检查点

- 什么是 NVIDIA GPU 的“合并访存（Coalescing）”？为什么跨步很大的传统 NTT 会把它彻底破坏？ ^q-4-6-1
  > **答**：合并访存指同一 Warp 的 32 个线程访问连续显存地址时，控制器能把它们合并为极少数宽总线事务；传统 NTT 前几级跨步高达数千上万个元素，导致 32 个线程的访问散落各处，被迫拆成 32 次独立事务，显存有效带宽骤降一个数量级。
  >
  > **[[#4.1 NVIDIA GPU 硬件执行模型：SM、Warp、Shared Memory 与合并访存 ★★★|🔘 原文：4.1]]**
- 为什么把 CPU 版 FHE 库的每个函数一对一改写成 CUDA Kernel，通常依然跑得很慢？ ^q-4-6-2
  > **答**：除缺少专用 64-bit 模乘单元外，关键原因是每个小操作（如 Automorphism、ModUp、NTT、Mult）各起一个 Kernel 会导致几十上百 MB 的中间密文在 SM 和 Global Memory 间往返读写十几次，彻底被显存带宽卡死。
  >
  > **[[#4.2 为什么朴素 GPU 跑 FHE 加速很差？★★|🔘 原文：4.2]]**
- PhantomFHE 是如何优化 Automorphism 和 Key-Switching 访存瓶颈的？ ^q-4-6-3
  > **答**：通过激进的 Kernel Fusion（算子融合），把 Automorphism 的下标重排直接融进读取输入做 ModUp 的过程，省去一次全显存读写；同时在分层 4-Step NTT 中结合 Shared Memory（加 Padding 避 Bank Conflict）和 Warp Shuffle 减少全局访存。
  >
  > **[[#4.3 CUDA 加速 FHE 的三大关键优化（PhantomFHE 拆解）★★★|🔘 原文：4.3]]**

---

## 5. 专用 FHE 硬件加速器演进：从单芯片巨兽到 Scale-Out（精读 Cinnamon 必备）

> 这一章讲清楚硬件路线在 2021–2025 年间发生的一次**范式大转折**——理解了这段演进史，你就一眼看穿了 **Cinnamon (ASPLOS '25)** 的立论根基。

### 5.1 单芯片 FHE 加速器演进史：F1 → CraterLake → BTS → ARK → SHARP ★★

为了彻底摆脱 GPU 缺乏专用模乘器和 Shared Memory 太小的限制，体系结构顶会（ISCA / MICRO / ASPLOS）自 2021 年起掀起了一波 ASIC 设计浪潮，其演进遵循一条清晰的脉络：**“越来越大的片上 SRAM + 越来越精细的数据重排”**：

| 年份/会议 | 典型代表 | 核心设计思想与片上存储规模 | 局限性 |
| :--- | :--- | :--- | :--- |
| **2021 (MICRO)** | **F1** (MIT) | 首个可编程 FHE ASIC；配 **64 MB** 向量寄存器/Scratchpad + 向量化 NTT/Automorphism 单元 | 仅支持有限层级，**无法高效支持全深度 Bootstrapping** |
| **2022 (ISCA)** | **CraterLake** | 为撑起 Bootstrapping 与深层 ResNet-20，把片上 Scratchpad 暴涨到 **256 MB**，引入专用密钥切换流水与 K-CRU 单元 | 芯片面积逼近 **472 mm²**（12nm/14nm 等效），SRAM 占面积大头，仍依赖频繁 HBM 访问 |
| **2022 (ISCA)** | **BTS** (SNU) | 提出按 **Coefficient-level 网格划分**，塞入高达 **512 MB** 片上 SRAM，试图把整套 EvK 与密文尽数留片上，用片上 NoC 换 HBM 带宽 | **512 MB SRAM 在先进工艺下面积爆炸（~373 mm² @ 7nm）**，制造良率极低且难以扩展到大模型 |
| **2022 (MICRO)** | **ARK** (SNU) | 结合算法-硬件协同优化：**简化 Bootstrapping 线性变换、实时动态生成关键密钥减少 EvK 占存**，SRAM 压回到 ~256 MB 但支持更高算力密度 | 依然是**单芯片（Monolithic）边界**，面对 BERT/LLM 时密钥与激活工作集溢出，性能骤降 |
| **2023 (ISCA)** | **SHARP** | 把默认位宽从 64-bit 缩减到更贴合 CKKS 精度的 **36-bit** 模数，削减模乘与 SRAM 面积 | 同理，单颗芯片仍无法容纳十亿级参数加密大模型 |

> **一句话总结上一代架构的共性**：F1 到 ARK 都在回答同一个问题——**“我能不能在一颗芯片里面塞进足够多的 SRAM，让 Key-Switching 和 Bootstrapping 的数据别老跑去片外 HBM？”**

> **↩ 检查点回跳**：[[#^q-5-6-1|5.6-1]]

### 5.2 为什么单芯片（Monolithic）撑不住加密大模型（如 BERT）？★★★

当目标工作负载从 20 万参数的 ResNet-20 升级到 **上亿参数的 BERT / ViT / 大语言模型** 时，单芯片“巨无霸”路线同时撞上了三堵死墙：

1. **物理面积墙与晶圆良率雪崩**：
   - 如第 2.4 节所述，单芯片受限于 **~858 mm² 光罩极限**；且先进工艺下 SRAM 面积缩放停滞，仅 512 MB SRAM 就已吃掉半壁江山。
   - 根据半导体良率模型（如 Murphy 模型），缺陷密度不变时，**面积翻倍会导致单颗完好芯片的成本远超 2 倍**（大芯片坏一点就整颗报废）。堆出一颗 400–500 mm² 的 FHE 巨芯片，商业上极不划算（`Perf/$` 极低）。
2. **工作集规模彻底溢出单芯片容量**：
   - 跑一次加密 BERT-Base 推理，哪怕经过精密打包，仅中间密文激活张量与几十种步长的 Rotation Key，**总工作集（Working Set）就轻松达到 10–30 GB**！
   - 无论单芯片里塞 256 MB 还是 512 MB SRAM，装不下的东西还是得扔回片外 HBM，于是单芯片瞬间**再次退化为被单芯片那几 TB/s HBM 带宽死锁的 Memory-Bound 系统**。
3. **单芯片 HBM 引脚与堆叠上限**：
   一颗单芯片周边能接的 HBM2e/HBM3 栈数量有限（通常 2–6 个栈，带宽上限 ~2–6 TB/s）。如果想把 BERT 的 17 小时 CPU 延迟压进 **1–2 秒级**，单靠一颗芯片的算力和几 TB/s 带宽物理上做不到。

> **↩ 检查点回跳**：[[#^q-5-6-2|5.6-2]]

### 5.3 Chiplet 与 Scale-Out（横向扩展）体系结构核心机制 ★★★

既然“把一颗芯片做大”（Scale-Up）已经撞墙，计算机体系结构的标准出路就是 **Scale-Out（横向扩展）**：**用多颗面积适中、良率极高、成本低廉的小芯片（Chiplets 或独立加速卡节点），通过高速互联网络拼成一个分布式计算集群**。

但这立刻引出了一个极难的并行切分问题——**多颗芯片之间怎么分活干？**

```
                       [多芯片 Scale-Out 的三个并行拆分维度]
  维度 A: 密文/批次并行 (Ciphertext / Batch Parallelism)
    ──▶ Chip 0 算密文 ct_0, Chip 1 算密文 ct_1 ...
    ──▶ 优点：几乎零通信！缺点：单个推理往往没有足够多独立密文（例如 BERT Batch=1 时延迟降不下来）

  维度 B: RNS Limb 并行 (Limb-Level / Tower Parallelism)
    ──▶ Chip 0 管 Limb 0..7, Chip 1 管 Limb 8..15 ...
    ──▶ 优点：NTT 和逐点运算各芯片完全独立；且每个芯片只存自己那几个 Limb 的 EvK（EvK 内存均摊！）
    ──▶ 缺点：一到 BConv（ModUp/ModDown）就需要跨所有芯片做 All-to-All 通信！

  维度 C: 槽位/多项式内部切分 (Intra-Ciphertext / Coeff Parallelism)
    ──▶ 单 Limb 的 65536 个系数切分到多芯片
    ──▶ 缺点：一做 4-Step NTT 的跨维转置或 Automorphism 就产生片间高带宽全互联流量
```

**Scale-Out 的核心矛盾**：
- 切分得太粗（仅靠 Batch/多密文并行），**单样本延迟（Latency）依然降不下来**（BERT 一层内只有少数几个密文在做乘法）。
- 切分得太细（按 Limb 或系数拆分），虽然每颗芯片只需保存 $1/M$ 的评估密钥（**完美解决了单芯片装不下巨型 EvK 的问题！**），但到了 **BConv 和 Automorphism** 时，会产生频繁的片间集体通信（**All-to-All / All-Reduce**），如果片间互联带宽（如 UCIe / NVLink / 定制 SerDes）不够宽、或者调度没有把计算和通信重叠起来，多芯片很快就会被**“网络墙（Communication Wall）”**卡死！

> **↩ 检查点回跳**：[[#^q-5-6-3|5.6-3]]

### 5.4 Cinnamon 的软硬协同设计思路 ★★

**Cinnamon (ASPLOS '25, CMU)** 正是瞄准“单芯片已死、Scale-Out 怎么才高效”而生的标杆工作。它的核心设计包含四个相互咬合的齿轮：

1. **高性价比小芯片节点（Chiplet/Chip 设计哲学）**：
   放弃动辄 400–500 mm²、塞满半 GB SRAM 的昂贵单芯片，采用更紧凑、片上 SRAM 适中、良率极高的模块化芯片设计，支持多芯片组网扩展。
2. **多级混合并行与算法协同（Multi-Level Parallelism）**：
   不能死守单一并行维度！Cinnamon 的编译器自动分析计算图，在**运算操作级（Op-level）、密文级（Ciphertext-level）与 RNS Limb 级**之间动态切换或组合分配任务。特别是通过拆解 Key-Switching、利用 BConv 的中间结果分解，**最小化跨芯片的 All-to-All 通信字节数**。
3. **计算-通信重叠（Compute-Communication Overlap）与流水调度**：
   借助对计算图先验静态已知的优势，编译器把一片密文的片间通信（如前一半 Limb 传往他芯片做 BConv 汇总）和另一片密文的本地 NTT 算力**严丝合缝地流水重叠**，大幅隐藏互联延迟。
4. **全栈工具链闭环**：
   团队不仅提出了架构，还开源了 **Compiler + Emulator + Cycle-Accurate Simulator + Accelerator RTL**，以 **BERT-Base** 推理为靶子，将 CPU 的 ~17 小时压到了 **1.67 秒**，并在相同或更低的晶圆总美元成本下，相对于前代单芯片巨无霸（如 CraterLake / ARK）实现了高达 **5× 的性能美元比（`Perf/$`）提升**（相对于一般 chiplet 方案也达 2.68×）。

> **↩ 检查点回跳**：[[#^q-5-6-4|5.6-4]]

### 5.5 论文钩子

| 本章知识 | 在五篇文献与经典文献中的出现位置 |
| :--- | :--- |
| 单芯片（F1/CraterLake/BTS/ARK）的 SRAM 墙 | Cinnamon Sec. 1 & 2 (Background and Motivation) |
| 光罩极限、良率损失与 `Perf/$` 建模 | Cinnamon Sec. 2 & Sec. 6 (Yield & Cost Analysis) |
| Limb 级并行 vs BConv 通信的矛盾 | Cinnamon Sec. 3–4 (Scale-Out Parallelism & Collective Comm.) |
| 加密 BERT 端到端 1.67s 评估与 RTL/模拟器 | Cinnamon Sec. 5–6 (Evaluation) |

### 5.6 检查点

- 为什么从 F1 到 CraterLake 到 BTS，各代单芯片 FHE 加速器的片上 SRAM 一路从 64 MB 飙升到 512 MB？ ^q-5-6-1
  > **答**：为了支持深层计算和频繁触发的 Bootstrapping，避免每次 Key-Switching 从片外 HBM 重复读取数百 MB 评估密钥和密文，因此只能拼命把片上 SRAM 做大以留住工作集、提升有效算术强度。
  >
  > **[[#5.1 单芯片 FHE 加速器演进史：F1 → CraterLake → BTS → ARK → SHARP ★★|🔘 原文：5.1]]**
- 为什么单芯片（Monolithic）路线在面对加密 BERT 等大模型时注定遇到经济和物理双瓶颈？ ^q-5-6-2
  > **答**：物理上受限于 ~858 mm² 光罩极限和先进工艺下 SRAM 密度缩放停滞，且 BERT 的密文与 EvK 工作集高达数十 GB 远超单芯片承载力；经济上芯片面积越大缺陷良率暴跌，导致单位美元性能（`Perf/$`）极差。
  >
  > **[[#5.2 为什么单芯片（Monolithic）撑不住加密大模型（如 BERT）？★★★|🔘 原文：5.2]]**
- 在多芯片 Scale-Out 架构中，按 **RNS Limb** 切分任务能均摊巨大的评估密钥存储，但它会在哪一个算子上引发剧烈的片间通信？ ^q-5-6-3
  > **答**：按 Limb 切分时，NTT 和逐点运算在各芯片内完全独立，但一进入 **BConv（ModUp / ModDown）** 需要跨所有 Limb 求和时，就会触发跨越所有芯片的 All-to-All 集体通信。
  >
  > **[[#5.3 Chiplet 与 Scale-Out（横向扩展）体系结构核心机制 ★★★|🔘 原文：5.3]]**
- Cinnamon 如何衡量自己不仅“跑得快”，而且比单芯片和传统 Chiplet“更划算”？ ^q-5-6-4
  > **答**：Cinnamon 引入了基于晶圆良率模型的性能美元比（`Perf/$`）指标：通过将工作集拆分到多颗良率更高的中等面积芯片，并用编译器多级并行调度与计算-通信重叠压低互联开销，取得了相对单芯片 5× 的 `Perf/$` 优势。
  >
  > **[[#5.4 Cinnamon 的软硬协同设计思路 ★★|🔘 原文：5.4]]**

---

## 6. FHE 编译器与深度学习映射（精读 Orion & ANT-ACE 必备）

> 就算有了世界上最快的 GPU 库（PhantomFHE）或 ASIC 芯片（Cinnamon），普通 AI 工程师面对 FHE 依然写不出代码——**因为把一个 PyTorch 神经网络翻译成 FHE 计算图，比手写汇编还要反人类十倍**。这正是 **Orion (ASPLOS '25)** 和 **ANT-ACE (CGO '25)** 存在的意义。

### 6.1 为什么手写 FHE 神经网络几乎不可行 ★

在 PyTorch 里写一个卷积层加残差连接只需要两行代码：`y = conv(x) + shortcut(x)`。但在 CKKS 里手工实现它，你必须同时操心五件互相打架的事：

1. **没有“多维张量”概念，只有一维槽向量**：你的 4D 图像张量 `[B, C, H, W]` 必须拍扁、复用填进 32768 个一维槽位里；如果某一步要跳过偶数行（如 `stride=2` 卷积），留下的空槽位就会白白浪费后面所有层的算力。
2. **没有随机索引，只有全向量平移（Rotation）**：想把第 5 个槽和第 0 个槽相加，你不能直接写 `x[0] + x[5]`，必须把整条 40 MB 的密文做一次昂贵的 `Rotate(x, 5)` 再相加。
3. **两个密文相加前，Level 和 Scale 必须严格相等**：在残差网络（ResNet）里，主干路径过了两个卷积（消耗了 2 个 Level），而短路（Shortcut）分支一层没走——两者在 `+` 号汇合时层级对不上，手工管理稍有不慎就直接解密报错！
4. **Bootstrapping 放在哪决定成败**：自举一次吃掉几秒钟（CPU/GPU）和十几个层级；放早了浪费剩余层级、总自举次数暴增；放晚了层级归零算不动；在多分支网络里，一个节点自举还可能牵连所有分支重新对齐。
5. **非线性的近似区间陷阱**：用切比雪夫多项式逼近 ReLU 时，输入值一旦超出预设区间 $[-B, B]$，多项式输出会瞬间发散炸毁结果。

> **结论**：深度学习需要**自动化 FHE 编译器**，就像高级语言需要 GCC/LLVM、深度学习需要 TVM/XLA 一样。

### 6.2 CKKS SIMD 打包与线性代数映射（BSGS 与卷积打包）★★★

理解 **Orion** 和 **ANT-ACE** 的算法映射，只需彻底掌握三大核心套路：

#### 1. 树状旋转求和（Rotate-and-Sum）
当 8 个数 `[a0, a1, ..., a7]` 存在连续 8 个槽里，要求它们的和 $\sum_{i=0}^7 a_i$ 并放在第 0 个槽，不需要旋转 7 次，只需 **$\log_2 8 = 3$ 次**树状折叠：

```
初始:    [a0,   a1,   a2,   a3,   a4,   a5,   a6,   a7  ]
Rot(4):  [a4,   a5,   a6,   a7,   ..                  ]  ──▶ 相加得 [a0+a4, a1+a5, a2+a6, a3+a7, ...]
Rot(2):  [a2+a6,a3+a7, ..                             ]  ──▶ 相加得 [a0+a2+a4+a6, a1+a3+a5+a7, ...]
Rot(1):  [a1+a3+a5+a7, ..                             ]  ──▶ 相加得 [总和, ...]
```

对于 $d$ 维向量内积，Rotation 次数从 $O(d)$ 降到了 $O(\log_2 d)$。

#### 2. 对角线矩阵乘与 BSGS（Baby-Step Giant-Step）
在全连接层或 Attention 中，计算明文权重矩阵 $W_{d\times d}$ 乘密文向量 $x_d$（$y = W x$）：

- **朴素对角线法（Halevi–Shoup）**：把矩阵 $W$ 按对角线抽取成 $d$ 条明文向量 $w^{(0)}, w^{(1)}, \dots, w^{(d-1)}$，则：
  $$y = \sum_{k=0}^{d-1} w^{(k)} \odot \text{Rot}(x, k)$$
  代价：需要 **$d$ 次极贵的密文旋转（Rotation）**（伴随 $d$ 次 Key-Switching）！对于 $d=768$ 的 BERT 线性层，这简直是灾难。
- **BSGS 优化（把 $O(d)$ 压到 $O(\sqrt{d})$）**：将 $k$ 写成二维索引 $k = i \cdot n_1 + j$（其中 $n_1 \approx \sqrt{d}$，$0 \le j < n_1$，$0 \le i < n_2$），利用旋转满足分配律提公因式：
  $$y = \sum_{i=0}^{n_2-1} \text{Rot}\Biggl(\underbrace{\sum_{j=0}^{n_1-1} \tilde{w}^{(i,j)} \odot \underbrace{\text{Rot}(x, j)}_{\text{Baby-Step (只有 }\sqrt{d}\text{ 次!)}}}_{\text{纯明密文点乘累加，无旋转!}},\ \underbrace{i \cdot n_1}_{\text{Giant-Step (只有 }\sqrt{d}\text{ 次!)}}\Biggr)$$
  - **Baby-Step**：提前算出 $x$ 旋转 $0, 1, \dots, n_1-1$ 步的密文并缓存（共 $n_1$ 次 Rotation）。
  - **内部累加**：把旋转后的明文对角线 $\tilde{w}^{(i,j)}$ 分别点乘上去后相加（不涉及任何旋转！）。
  - **Giant-Step**：把每个大块的累加和旋转 $i \cdot n_1$ 步归位（共 $n_2$ 次 Rotation）。
  - **惊人收益**：总 Rotation 次数从 $d$ 暴降为 **$2\sqrt{d}$**（比如 $d=768$ 时，从 768 次降到约 **56 次**，暴快十倍以上！）。注意：**Orion、Cinnamon、BLB 里所有的矩阵乘几乎都在用 BSGS 及其变体**。

#### 3. 卷积层的多路复用打包（Multiplexed Packing — Orion 核心之一）
早期的 FHE 卷积（如 SISO 单通道占满密文）在做 `stride=2` 卷积降采样或深层特征图时，有效数据在 32768 个槽里稀疏得像筛子，90% 以上槽位填着无用的 `0`（低 **Slot Utilization**）。

**Orion (ASPLOS '25)** 推广并自动化了 **Single-Shot Multiplexed Packing**：
- 当图像空间尺寸缩小（例如从 $32\times 32$ 下采样到 $16\times 16$）时，原本空出来的相邻间隙正好用来**交织塞入多个不同的输出通道（Channels）**；
- 使得即便在深层 ResNet-50 或 YOLO-v1 这种高通道、多尺度交错的网络中，单密文的**槽位利用率（Slot Packing Density）依然接近 100%**，从而把 ResNet-20 的推理压快 $2.38\times$ 并首次以纯 FHE 跑通 1.39 亿参数的 YOLO-v1。

> **↩ 检查点回跳**：[[#^q-6-7-1|6.7-1]] · [[#^q-6-7-2|6.7-2]]

### 6.3 缩放管理（Scale Management）、层级对齐与自动 Bootstrapping 放置 ★★★

CKKS 是**定点数近似计算**系统。明文实数 $m$ 编码为整数多项式时必须乘以一个缩放因子 $\Delta$（例如 $\Delta = 2^{40}$）。

1. **为什么每次乘法都要 Rescale？**
   - 两个缩放因子为 $\Delta$ 的密文相乘后，明文变成 $m_1 m_2 \cdot \Delta^2$，缩放因子平方了！
   - 若不处理，连乘 3 次就变成 $\Delta^8 = 2^{320}$，瞬间溢出模数。
   - **Rescale** 操作把密文整体除以最后一个 RNS 素数 $q_l$（要求 $q_l \approx \Delta$），把缩放因子拉回 $\Delta$，代价是**永久消耗掉 1 个 RNS Limb（Level 减 1）**。
2. **多分支网络的对齐约束（Level & Scale Matching）**：
   假设计算图中有残差相加 `z = x + y`：
   - 如果 `x` 处于 Level 10、Scale $= \Delta$，`y` 处于 Level 12、Scale $= \Delta$；
   - 编译器必须自动插入 **ModDrop / LevelAlign**（直接丢弃 `y` 最高那 2 个无用 RNS Limb，开销极小）把 `y` 降到 Level 10，并做精确的尺度对齐微调（Scale Aligning），才能安全执行同态加法。
3. **自动 Bootstrapping 放置算法（Orion 的核心贡献之一）**：
   何时对哪条边插 Bootstrapping？
   - **贪心策略（Naive）的缺陷**：一直算到 Level=1 才被迫插自举，有时一条干路刚自举完，旁边的残差分支早就在几层前也自举了一次，造成**双重冗余自举**！
   - **全图优化策略（Orion）**：把计算图看作有向无环图（DAG），将“每条边在什么 Level 执行、何处插入 Bootstrapping”建模为**最小化总计算延迟（或总自举次数）的动态规划 / 最短路 / ILP 整数规划问题**，同时协同搜索合适的 `dnum`、可用层数水位以及融合 Rescale 位置。结果是在 ResNet-50 和复杂多分支检测网络里大幅削减 Bootstrapping 次数。

> **↩ 检查点回跳**：[[#^q-6-7-3|6.7-3]]

### 6.4 现代 FHE 编译器栈：前端、分层 IR、领域类型系统与代码生成 ★★

现代 FHE 编译器（代表作：**ANT-ACE (CGO '25)**、**Orion (ASPLOS '25)**、**Google HEIR (基于 MLIR)**、**EVA / HECATE**）与深度学习编译器 TVM 高度相似，普遍采用**分层中间表示（Multi-Level IR）**向下逐级下降（Lowering）：

```
[用户前端]  PyTorch 模型 (Orion)  /  ONNX 模型图 (ANT-ACE)
                │
                ▼
[第 1 层：密文张量 IR (Tensor-level FHE IR)]
  · 负责：决定张量如何切块、打包进 SIMD 槽（Multiplexed / Row-major / Diagonal）
  · 负责：明文权重预编码、卷积转矩阵乘、插入 BSGS 旋转模式
                │
                ▼
[第 2 层：密文原语 IR (Ciphertext-level IR + 领域类型系统)]  ◀── ANT-ACE 核心创新所在！
  · 每个 SSA 变量携带强类型元数据：<Scheme, Level, Scale, NoiseBound, PackingLayout>
  · 编译器 Pass 自动完成：Scale 管理、Level 对齐、Rescale 延迟/提前调度、自动 Bootstrapping 插入
                │
                ▼
[第 3 层：RNS 多项式 IR (Polynomial / Kernel IR)]
  · 负责：把 Rotate/Mult 展开为 NTT / iNTT / BConv / Automorphism 循环
  · 负责：算子融合、循环分块、Buffer 生命周期分析（为后端留出复用窗口）
                │
                ▼
[后端代码生成]  C++ 调用 OpenFHE/SEAL/自研库 (ANT-ACE) | CUDA (PhantomFHE) | 专用指令 (Cinnamon)
```

**对比看清 Orion 与 ANT-ACE 的侧重点差异**：
- **Orion (ASPLOS '25)** 更偏**“深度学习算法–FHE 协同框架”**：紧贴 **PyTorch** 生态，重点攻克深层网络（ResNet-50、YOLO-v1）的高密度卷积打包（Single-Shot Multiplexed Packing）、最小化自举放置图优化以及大规模多项式激活逼近精度校准。
- **ANT-ACE (CGO '25)** 更偏**“经典编译原理与软件工程基础设施”**：紧贴工业标准的 **ONNX** 格式，从编程语言与编译器设计角度构建**面向 FHE 的领域特定类型系统（Domain-Specific Type System）**，自动验证密文层级与噪声安全、自动完成向量化打包与代码优化，**端到端吐出服务端和客户端双端可编译的高性能 C/C++ 代码**（相比部分人工专家调优实现仍取得 $2.24\times$ CPU 加速）。

> **↩ 检查点回跳**：[[#^q-6-7-4|6.7-4]]

### 6.5 非线性激活函数的纯 FHE 逼近（Chebyshev / Minimax）☆

纯 FHE（不含 MPC）只能做多项式加法和乘法，**不能直接算 `if (x > 0)` 比较指令**（如 ReLU、MaxPool、Softmax）。标准做法是：
1. **多项式逼近**：用**切比雪夫多项式（Chebyshev）**或 **Minimax（Remez 算法）**在特定输入区间（如 $[-1, 1]$）拟合 `ReLU(x)` 或 `GELU(x)`；
2. **复合低次逼近（Composite Polynomial Approximation）**：一个 27 次的单一多项式要消耗 5 层深度且数值稳定性差；实际常写成 $p_3(p_2(p_1(x)))$（例如 3 个低次多项式嵌套复合，用极少乘法次数逼近阶跃函数 `sign(x)`，从而构造高精度 `ReLU`）。
3. **对体系结构的冲击**：虽然激活函数在明文里只占不到 1% 计算量，在纯 FHE 里却因为高达 10–15 层的嵌套乘法，**直接吃光大半可用的乘法深度，并成为触发 Bootstrapping 的最主要元凶**！为了尽量少吃层级，研究者也会探索训练期用低次平滑激活函数（如 $x^2$、低次 Swish/GELU）替换 ReLU（加密感知训练，Crypto-Aware Training）。

### 6.6 论文钩子

| 本章知识 | 在五篇文献中的出现位置 |
| :--- | :--- |
| 对角线矩阵乘与 BSGS | Orion Sec. 3；Cinnamon Sec. 2 (BERT 线性层映射)；BLB Sec. 4 |
| Single-Shot Multiplexed Packing | Orion Sec. 3 (Automated Tensor Packing for Deep Conv) |
| Scale 管理、Level 对齐与自举放置 | Orion Sec. 4 (Bootstrap Placement)；ANT-ACE Sec. 3–4 |
| ONNX → 领域类型系统 → 双端 C++ 生成 | ANT-ACE Sec. 3–5 (Type System, IR, Codegen & Evaluation) |
| 切比雪夫复合逼近 ReLU | Orion Sec. 2 & 5 (ResNet-50 / YOLO 激活处理) |

### 6.7 检查点

- 在 CKKS 中做 $d\times d$ 矩阵向量乘时，Baby-Step Giant-Step (BSGS) 算法把最昂贵的密文旋转（Rotation）次数从什么量级降到了什么量级？ ^q-6-7-1
  > **答**：从朴素对角线法的 $O(d)$ 次（每次对角线都旋转一次），通过将索引分解为 $i \cdot n_1 + j$ 并对公共旋转项合并分配，降到了 $O(\sqrt{d})$ 次（约 $2\sqrt{d}$ 次）。
  >
  > **[[#6.2 CKKS SIMD 打包与线性代数映射（BSGS 与卷积打包）★★★|🔘 原文：6.2]]**
- 什么是 Orion 强调的 Multiplexed Packing（多路复用打包）？它主要解决深度学习卷积里的什么浪费？ ^q-6-7-2
  > **答**：当卷积降采样（如 `stride=2`）导致密文槽里出现大量空隙时，Multiplexed Packing 将多个不同通道的交错像素巧妙塞入这些空隙，使深层网络中的密文槽利用率保持接近 100%，避免大量无效 `0` 槽浪费后续算力。
  >
  > **[[#6.2 CKKS SIMD 打包与线性代数映射（BSGS 与卷积打包）★★★|🔘 原文：6.2]]**
- 为什么在残差网络里直接把跳过卷积层的分支和经过卷积层的主干相加会报错？编译器怎么解决？ ^q-6-7-3
  > **答**：因为主干路径经过乘法和 Rescale 后 Level 降低（模数变小），而短路分支 Level 更高，直接相加会因模数和缩放因子不匹配而解密失败；编译器通过类型/元数据追踪自动插入低开销的 ModDrop（Level 对齐）与缩放对齐操作。
  >
  > **[[#6.3 缩放管理（Scale Management）、层级对齐与自动 Bootstrapping 放置 ★★★|🔘 原文：6.3]]**
- 从生态定位和编译机制看，Orion (ASPLOS '25) 和 ANT-ACE (CGO '25) 最核心的差异在哪里？ ^q-6-7-4
  > **答**：Orion 扎根 PyTorch 生态，强项在深度卷积/检测网络的多路复用打包和全局最小自举放置优化；ANT-ACE 扎根 ONNX 与传统编译基础设施，核心在于构建了带 Level/Scale/Noise 约束的 FHE 领域特定类型系统与端到端双端 C/C++ 代码生成。
  >
  > **[[#6.4 现代 FHE 编译器栈：前端、分层 IR、领域类型系统与代码生成 ★★|🔘 原文：6.4]]**

---

## 7. 混合隐私推理架构：CKKS + MPC 协同设计（精读 BLB 必备）

> 读完前面六章，你可能会问：既然纯 FHE 做非线性激活（ReLU、Softmax、LayerNorm）既要多项式高次逼近，又要频繁触发几秒一次的 Bootstrapping，**能不能“好钢用在刀刃上”——线性层归 FHE，非线性层找个帮手？** 这就是第五篇文献 **Breaking the Layer Barrier (USENIX Security '25)** 的技术路线。

### 7.1 为什么 Transformer 隐私推理催生“混合 HE + MPC”路线 ★★

在**两方安全推理<span style="color:#CC878E">（Private Inference，两方安全推理，2PC）</span>**场景下（客户端持有隐私输入 $x$，服务器持有专有模型权重 $W$，目标是客户端只拿到最终推理结果，互相不泄露输入和权重）：

- **纯 FHE 路线的问题**：
  1. 客户端算力极轻（只需加密上传、最后解密，甚至可以离线等待）；
  2. 但服务端面对 Transformer（如 BERT / GPT）中的 **`Softmax`（指数 + 求和倒数）、`LayerNorm`（均值方差 + 平方根倒数）、`GELU`** 时，这些复杂非线性函数在纯 FHE 里必须展开成极高次多项式逼近，吃掉海量深度和 Bootstrapping 时间，甚至容易引入精度漂移。
- **混合 HE + MPC（Hybrid HE/MPC）路线（代表作：Gazelle, CrypTFlow2, Cheetah, Iron, BumbleBee, BLB）**：
  既然客户端和服务器本来就是两方交互，不如**各取所长**：
  - **线性层（Linear / MatMul / Conv）**：由 **HE（同态加密）** 计算——客户端几乎不通信，直接利用 HE 的海量密文-明文向量并行性把大规模乘加算完（**无交互通信**，避免传统 MPC 用 Beaver 三元组做大矩阵乘带来的数 GB 通信！）。
  - **非线性层（Softmax / GeLU / LayerNorm / ReLU）**：在进入非线性前，把加密结果安全转成**两方加法秘密分享（Additive Secret Sharing, $\langle x \rangle_0 + \langle x \rangle_1 = x$）**，由客户端与服务器用 **MPC 协议**（如混淆电路 Garbled Circuits / 不经意传输 OT / 秘密分享）**精确计算非线性函数**，算完再加密送回下一层 HE！

> **系统瓶颈的转移**：在混合路线中，因为不需要复杂的 FHE Bootstrapping 和深层多项式逼近，**计算墙大幅缓解**；取而代之的头号杀手变成了 **“通信墙（Communication Overhead）”**——即每次在 HE 和 MPC 之间来回切换、以及定点数截断（Truncation）所发出的网络带宽（GB 级）与往返延迟（RTT）。

> **↩ 检查点回跳**：[[#^q-7-6-1|7.6-1]]

### 7.2 加法秘密分享与 HE ↔ MPC 协议转换的开销来源 ★★★

为什么早期混合 Transformer 推理框架（如 Iron、Bolt、BumbleBee）跑一次 BERT 往往要发 **几十 GB 的网络流量**、耗时数十秒？根源在于两个高频且昂贵的转换步骤：

#### 1. HE ↔ MPC 转换（Conversion）的本质
假设服务器手里算完了线性层密文 $\text{Enc}(W x)$，想切到 MPC 算 `GELU`：
1. 服务器生成一个随机掩码 $r$，用同态减法算出 $\text{Enc}(Wx - r)$，把这份密文通过网络**发给客户端**（这里产生密文传输流量！）；
2. 客户端解密得到 $\langle y \rangle_C = Wx - r$，而服务器手里留着 $\langle y \rangle_S = r$——两人恰好持有了 $Wx$ 的一对**加法秘密分享**，谁也不知道真实值 $Wx$；
3. 两方跑完 MPC 非线性算子后，客户端把结果的秘密分享重新加密发送回服务器，还原为下一个线性层的 HE 密文。

#### 2. 定点数乘法的位宽膨胀与“强制截断（Truncation）”
在传统基于整数模环 **BFV**（或 LWE）的混合推理协议（如 Cheetah、Iron、Bolt）中，实数模型参数要放大 $2^f$ 倍转为定点数（比如 $f=12$ bit 小数位）。
- 只要做一次定点数乘法，小数位宽就翻倍成 $2f$ bit；如果**连续融合作两三个线性操作**（例如缩放 $\times$ Attention 矩阵乘 $\times$ 权重矩阵乘），有效数值位宽就会膨胀到 $3f, 4f$ bit！
- 因为 BFV 必须保证明文绝对不能溢出明文模数 $t$，且为了把高 bit 密文安全转成低环（如 $\mathbb{Z}_{2^\ell}$）的秘密分享，**老方案每算完一个线性层就被迫立刻做一次截断（Truncation）或切回 MPC 降位宽**！

这就是所谓 **“层壁垒（Layer Barrier）”** 的由来：
由于 BFV 没法在密文态优雅地做高精度除法截断，开发者被迫“**画地为牢，按层切分**”——刚把一组算子算完就赶紧发给客户端转 MPC、做昂贵的 2PC 截断协议，然后再加密传回来。**Transformer 几十层里密密麻麻的 HE↔MPC 往返，制造了天价网络通信开销！**

> **↩ 检查点回跳**：[[#^q-7-6-2|7.6-2]]

### 7.3 为什么把 BFV 换成 CKKS 能“打破层壁垒”？（BLB 核心拆解）★★★

**Breaking the Layer Barrier (BLB, USENIX Security '25)** 的神来之笔，在于它敏锐地抓住了 **CKKS** 与 **BFV** 的一个根本差异，并将编译器级别的算子融合思想引入了密码协议层：

```
【传统 BFV 混合推理（被层壁垒锁死）】：
  线性算子1(HE) ──▶ [HE→MPC转换 + 昂贵MPC截断] ──▶ 线性算子2(HE) ──▶ [HE→MPC转换 + 截断] ──▶ 非线性(MPC)
                    ▲ 通信爆炸!                                      ▲ 通信爆炸!

【BLB 的 CKKS + FineGrainFusion（打破层壁垒）】：
  [细粒度线性算子1 → CKKS原生Rescale(零通信!) → 细粒度线性算子2 → Rescale → ...] ──▶ 仅在真正遇到非线性时才切 MPC！
```

BLB 的核心突破可以拆成三块来读：

1. **用 CKKS 的原生 Rescaling 替代昂贵的 MPC 截断（打破层壁垒的钥匙）**：
   - 在 **CKKS** 中，每次定点数/实数乘法后，只要在本地执行一次纯本地计算的 **Rescaling**（除以一个 RNS 素数 $q_i$），缩放因子直接自动除回 $\Delta$，**零网络通信、零 MPC 协议参与**！
   - 借助 CKKS 的这个物理特性，BLB 提出了 **`FineGrainFusion`（细粒度算子融合）**：不再把 Transformer 当作一个个“黑盒层”来看待，而是把相邻的放缩、转置、残差相加、逐元素乘、矩阵乘等**细粒度线性算子一路跨层串联融合到底**，直到遇到无法用线性计算表达的非线性函数时，才做唯一一次 HE↔MPC 切换！
2. **统一“空间优先（Spatial-First）”打包格式 + 旋转友好的 CC-MatMul**：
   - 过去不同层之间需要换打包格式（Packing Re-layout），被迫回退 MPC 重排；BLB 强制跨算子维持统一的 **Spatial-First** 打包格式。
   - 在 Transformer 的 Self-Attention 中，需要计算 $Q \times K^\top$（**两个加密密文之间的矩阵乘法，Ciphertext-Ciphertext MatMul**，比常规权重明文矩阵乘更难！）。BLB 利用对角线特性设计了只需要**对数级（$O(\log d)$）旋转次数**的专属 CC-MatMul 协议，连带砍掉了计算延迟。
3. **安全的 CKKS ↔ MPC 转换协议**：
   - CKKS 密文本身带近似计算误差（噪声）。BLB 设计了专门针对 CKKS 特性的安全秘密分享转换协议（需防范第 1 次对话提到的 `IND-CPA^D` 噪声泄露，因此需仔细设计掩码噪声淹没界），最终在真实 Transformer 模型上实现了**最高 $21\times$ 的通信量削减**。

> **↩ 检查点回跳**：[[#^q-7-6-3|7.6-3]]

### 7.4 体系结构视角对比：纯 FHE 加速 vs 混合 HE+MPC ★

把第 5、6 章的**纯 FHE（Orion / ANT-ACE / Cinnamon）**和第 7 章的**混合 HE+MPC（BLB）**放在一张表里对比，你会彻底看清整个研究版图：

| 维度 | 纯 FHE 路线（Orion / ANT-ACE / Cinnamon） | 混合 CKKS + MPC 路线（BLB） |
| :--- | :--- | :--- |
| **客户端角色** | 极轻：**加密发过去，坐等结果回来解密**（推理全程无需客户端在线配合） | **必须实时在线参与多轮交互**：每个非线性层都要客户端跑 MPC（Garbled Circuit / OT） |
| **非线性层处理** | 高次多项式逼近（牺牲一定深度与精度） | **MPC 精确计算**（Softmax/GeLU 几乎零精度损失） |
| **需不需要 Bootstrapping** | **必须**（深层网络离不开，且是主要耗时源） | **通常不需要**（每次切回 MPC 重新加密相当于天然“免费”刷新了噪声和层级！） |
| **系统第一瓶颈** | **片外显存/HBM 带宽、EvK 容量、Bootstrapping 算力** | **广域网/局域网通信流量（GB）与网络 RTT 延迟**，其次是 HE 旋转次数 |
| **典型硬件加速归宿** | 服务端 GPU（PhantomFHE）或大型 ASIC/Scale-Out 集群（Cinnamon） | GPU 协同加速（同时跑 HE 和 GPU-MPC）+ 高速网络 |

> **↩ 检查点回跳**：[[#^q-7-6-4|7.6-4]]

### 7.5 论文钩子

| 本章知识 | 在五篇文献中的出现位置 |
| :--- | :--- |
| Transformer 隐私推理与 BFV 粗粒度局限 | BLB Sec. 1 & 2 (Motivation: Layer Barrier & Truncation Overhead) |
| CKKS 替代 BFV 实现跨层细粒度融合 (`FineGrainFusion`) | BLB Sec. 3 & 4 (Breaking the Layer Barrier & FineGrainFusion) |
| Spatial-First 打包与对数旋转 CC-MatMul | BLB Sec. 4–5 (Protocol Design & Rotation Optimization) |
| 通信量降 21× 的评估与对比基线（Iron/BumbleBee/Bolt） | BLB Sec. 6–7 (Security Proof & Evaluation) |

### 7.6 检查点

- 在混合 HE+MPC 隐私推理中，为什么非线性层要切给 MPC，而线性层要留给 HE？ ^q-7-6-1
  > **答**：HE 计算大矩阵乘等线性层不需要两方交互通信、并行度极高，而用纯 HE 逼近 Softmax/GeLU 需要极深乘法与自举；相反，MPC 擅长精确处理分段比较/指数等非线性算子，却受限于大矩阵乘的巨额三元组通信，两者刚好互补。
  >
  > **[[#7.1 为什么 Transformer 隐私推理催生“混合 HE + MPC”路线 ★★|🔘 原文：7.1]]**
- 为什么早期基于 BFV 的混合框架会在每一层线性计算结束后产生“层壁垒”，被迫频繁切换 MPC？ ^q-7-6-2
  > **答**：BFV 下的定点数乘法会导致小数位宽成倍膨胀，而 BFV 无法在密文态高效低成本地执行定点截断（Truncation）；若跨层融合多个线性算子就会撑爆明文模数位宽，被迫每层切回 MPC 做昂贵的秘密分享截断与降位。
  >
  > **[[#7.2 加法秘密分享与 HE ↔ MPC 协议转换的开销来源 ★★★|🔘 原文：7.2]]**
- BLB 如何利用 CKKS 的特性打破“层壁垒”？为什么这样能把通信量狂降 21 倍？ ^q-7-6-3
  > **答**：CKKS 支持在服务端纯本地用 Rescaling 消去多余缩放因子（零网络通信），从而允许 `FineGrainFusion` 跨越多层一路融合细粒度线性算子；再配合统一的 Spatial-First 打包和低旋转 CC-MatMul，彻底删去了大量的中间 HE↔MPC 转换与截断通信。
  >
  > **[[#7.3 为什么把 BFV 换成 CKKS 能“打破层壁垒”？（BLB 核心拆解）★★★|🔘 原文：7.3]]**
- 如果场景要求“用户手机提交加密图片后直接锁屏关机，云端跑完一整晚再返回结果”，应该选纯 FHE 还是混合 HE+MPC？为什么？ ^q-7-6-4
  > **答**：必须选纯 FHE（如 Orion/ANT-ACE/Cinnamon）。因为混合 HE+MPC 要求客户端在每一个非线性层实时在线与服务器互动计算秘密分享，客户端离线则整个协议卡死。
  >
  > **[[#7.4 体系结构视角对比：纯 FHE 加速 vs 混合 HE+MPC ★|🔘 原文：7.4]]**

---

## 8. 五篇推荐文献逐篇导读（读论文时的随身地图）

> 按最省力的认知坡度排序。读每一篇之前，先扫一眼这里的 **“带什么进去 / 该得到什么 / 坑在哪”**。

### 8.1 第 1 篇：PhantomFHE (IEEE TDSC '24)
*全称：《Phantom: A CUDA-Accelerated Word-Wise Homomorphic Encryption Library》*

- **带什么知识进去**：第 1.2 节（RNS 张量）、第 3 章全部（NTT/BConv/Hybrid KS）、第 4 章全部（CUDA 合并访存与 Kernel Fusion）。
- **读完该得到什么**：
  1. 怎样把 BFV / BGV / CKKS 三种词级方案统一收口到底层同一套 RNS 原语上。
  2. 如何用 4-Step 分层 NTT + Shared Memory + Warp Shuffle 吃满显存带宽。
  3. 为什么增强型 Hybrid Key-Switching 与 Kernel Fusion（尤其消除独立 Automorphism 读写）能决定 GPU 实测胜负。
- **读论文的坑在哪**：
  - **不支持 Bootstrapping**：PhantomFHE 本论文版本专注 Leveled FHE（BFV/BGV/CKKS 无自举）；后面若接深层网络（如 Orion 用 GPU 跑自举），需要额外看后续扩展仓库或开源社区补丁，不要误以为原版论文直接解决了 GPU Bootstrapping。
  - 对比 CPU 基线（如 SEAL）时要注意是否对齐了多线程 CPU 配置与 GPU 显存池预分配口径。

### 8.2 第 2 篇：Orion (ASPLOS '25)
*全称：《Orion: A Fully Homomorphic Encryption Framework for Deep Learning》*

- **带什么知识进去**：第 1.2 节、第 3.5 节（Bootstrapping 水位）、第 6 章（BSGS、Multiplexed Packing、Scale 管理与切比雪夫逼近）。
- **读完该得到什么**：
  1. PyTorch 模型是如何免除手写密码学细节、全自动转化为带自举调度的 FHE 程序的。
  2. **Single-Shot Multiplexed Packing** 怎样解决不同步长卷积、残差跳连导致的槽位稀疏浪费问题。
  3. 如何把“在哪些边插入 Bootstrapping”转化成自动图优化问题，从而第一次跑通纯 FHE **ResNet-50** 和 **1.39 亿参数 YOLO-v1**。
- **读论文的坑在哪**：
  - 关注“端到端实测硬件平台”与“近似精度影响”：跑 ResNet-50 / YOLO-v1 在 GPU 或多核 CPU 上的绝对耗时依然是分钟到小时量级（Orion 解决的是“自动化、深度扩展性与相对前代框架的 $2.38\times$ 加速”，硬件算力本身还是靠底层库），读的时候要区分“编译器层提速”和“绝对硬件时间”。

### 8.3 第 3 篇：ANT-ACE (CGO '25)
*全称：《ANT-ACE: An FHE Compiler Framework for Automating Neural Network Inference》*

- **带什么知识进去**：第 6.3–6.4 节（编译器 IR 分层、Scale/Level 类型系统、代码生成）。
- **读完该得到什么**：
  1. 工业界（蚂蚁研究院）如何用 **ONNX 前端 + 领域特定类型系统（Domain-Specific Type System）** 来消除手工管理密文 Level、Scale 和噪声界的出错风险。
  2. 编译期优化（如数据打包布局推导、Rescale 调度、公共子表达式或旋转合并）如何在生成 C/C++ 双端代码前榨出相比人类专家手写高 $2.24\times$ 的 CPU 性能。
- **读论文的坑在哪**：
  - CGO 是**代码生成与编译优化顶会**，不像 ASPLOS 讲硬件电路，它的主战场在 **IR 设计、类型检查规则、Pass 编排与编译生成代码效率**；重点看第 3–4 节的编译器架构与优化 Pass，对比它与 Orion（偏深度学习算子/自举映射）的互补点。

### 8.4 第 4 篇：Breaking the Layer Barrier / BLB (USENIX Security '25)
*全称：《Breaking the Layer Barrier: Remodeling Private Transformer Inference with Hybrid CKKS and MPC》*

- **带什么知识进去**：第 6.2 节（对角线矩阵乘）、第 7 章全部（混合 HE+MPC、BFV 截断痛点、CKKS Rescale 融合）。
- **读完该得到什么**：
  1. 传统基于 BFV 的混合作法（Iron、Bolt、BumbleBee）为什么卡在按层切分的“通信壁垒”上。
  2. BLB 如何用 **CKKS 替代 BFV**，凭借本地 Rescale 实现跨层细粒度融合（`FineGrainFusion`）、统一 Spatial-First 打包以及对数旋转 CC-MatMul。
  3. 安全论文（USENIX Security）标准的威胁模型（Semi-Honest 两方安全）与 **CKKS 噪声安全处理**（防止加密/分享转换泄密）。
- **读论文的坑在哪**：
  - **别把通信加速比当成纯算力对比**：BLB 最大的数字是通信量降低最高 **21×**；由于它在广域网（WAN）和局域网（LAN）环境下跑，不同网络带宽预设下，端到端时间里“网络传输”和“HE 本地算力”的占比会剧烈变化，读 Evaluation 时要盯紧网络带宽设定（如 LAN 10 Gbps vs WAN 100 Mbps）。

### 8.5 第 5 篇：Cinnamon (ASPLOS '25)
*全称：《Cinnamon: A Framework for Scale-Out Encrypted AI》*

- **带什么知识进去**：第 2 章全部（Roofline、光罩极限、评估方法学）、第 3 章（RNS、BConv、Key-Switching）、第 5 章全部（单芯片演进到 Scale-Out 多芯片）。
- **读完该得到什么**：
  1. F1 / CraterLake / BTS / ARK 这些单芯片加速器为什么到了 BERT 规模集体失效（良率 + 面积墙 + 工作集爆炸）。
  2. Cinnamon 如何在多个并行层级（Ciphertext / Op / Limb）拆分计算图、压低跨芯片 BConv 通信，并用编译器隐藏通信延迟。
  3. 怎样读懂它跑通加密 BERT 到 **1.67 秒**（相对 CPU 提速 **36,600×**）以及相对单芯片 **5× `Perf/$`** 的论证逻辑。
- **读论文的坑在哪**：
  - **这是仿真 + 综合研究，不是流片实物**：1.67 秒和 5× `Perf/$` 依赖它设定的多芯片网络带宽、晶圆成本模型与加速器模拟器；看论文时务必检查第 5–6 节的芯片面积/SRAM 配置、片间互联带宽假设，以及它与单芯片对比时是否拉平了总硅片面积或总美元成本。

---

## 9. FHE 体系结构“不规则性/痛点 → 软硬对策”全景总表

> 读完前面所有技术细节后，这张总表能帮你一眼看穿：**任何一篇 FHE 系统或硬件论文，究竟在对抗哪一个底层痛点、又是从哪一层下的手。**

| 底层痛点 / 不规则性 | 痛点根源 | 编译器与算法对策（Orion / ANT-ACE / BLB） | GPU / 专用硬件对策（PhantomFHE / Cinnamon） |
| :--- | :--- | :--- | :--- |
| **1. 千位大整数乘法太慢太费面积** | 模数 $Q$ 达 600–1800 bit，直接乘是 $O(w^2)$ 复杂度 | 选择 NTT 友好素数链，严格追踪 Level | 用 **RNS** 拆成几十个 64-bit 通道；ASIC 用原生 Barrett/Montgomery 流水线，SHARP 等缩窄至 ~36 bit |
| **2. 大点数 NTT 破坏带宽与合并访存** | $N=2^{16}$ 跨步极大，吃光片上 Cache 并反复读写 DRAM | 减少冗余转换，合并相邻缩放与常数乘 | **4-Step 二维分解** + 片上转置缓冲 + **Twiddle 实时生成**（省几十 MB SRAM）；GPU 用 Shared Mem + Warp Shuffle |
| **3. 旋转（Rotation）算一次送一次巨型密钥** | 每次旋转都要做 Key-Switching，读取几百 MB EvK | **BSGS** 将矩阵乘旋转从 $O(d)$ 压到 $O(\sqrt{d})$；**Multiplexed Packing** 塞满槽位 | 调优 **`dnum`** 折中；PhantomFHE 把 **Automorphism 融进 ModUp** 省去独立内核读写；Cinnamon 按 Limb 切分均摊 EvK |
| **4. NTT 与 BConv 的数据布局互相打架** | NTT 要单个 Limb 连续，BConv 要同一系数跨 Limb 连续 | 编译器做布局感知调度与张量排布规划 | 片上专用 **Transpose Buffer**；GPU 借助高寄存器聚合与统一 RNS 内存池 |
| **5. 逐元素运算与 KeySwitch 极端 Memory-Bound** | 算术强度 $< 1\text{ Ops/Byte}$，算力单元饿死 | 算子融合减少中间密文驻留时间 | **Kernel Fusion（PhantomFHE）** 把中间变量锁死在寄存器；ASIC 配大容量 **Scratchpad + 双缓冲 DMA** |
| **6. 深度学习残差跳连与深度限制** | 分支 Level/Scale 错位；自举吃掉十余层级且极其缓慢 | **领域类型系统（ANT-ACE）**自动插入 ModDrop/Align；**全局图优化自动放 Bootstrapping（Orion）** | 提高芯片最大位宽容量或采用 Scale-Out 容纳高水位大模数密钥 |
| **7. 单芯片塞不下大模型（如 BERT）工作集** | 10–30 GB 工作集溢出 512 MB SRAM；单芯片贴近光罩极限良率雪崩 | 多级并行切分（Ciphertext/Op/Limb）+ 计算通信重叠调度 | **Scale-Out 多芯片架构（Cinnamon）**，用多颗高良率小芯片互联替代昂贵单芯片巨兽 |
| **8. 非线性层（Softmax / GELU）纯 FHE 逼近极重** | 必须展开成十余级高次切比雪夫多项式并密集触发自举 | 改走 **CKKS + MPC 混合推理**，用 **CKKS 原生 Rescaling** 支撑 `FineGrainFusion` 打破按层通信壁垒（BLB） | 服务端用 GPU 同时加速 HE 线性算子与 GPU-MPC 非线性算子，搭配高速网络互联 |

---

## 10. 三档自测题与答案要点

> 检验自己是否真正看懂这套体系结构知识：第一档测“概念”，第二档测“系统论证”，第三档测“审稿人级批判思维”。先自己默答，再核对 10.4 节答案要点。

### 10.1 第一档：概念（10 题）

1. 在 $N=2^{16}$、40 个 64-bit RNS Limb 的配置下，一个普通 CKKS 密文 $(c_0, c_1)$ 占多少 MB？
2. 什么是评估密钥（Evaluation Key, EvK）？为什么它的体积比单条密文大得多？
3. Roofline 模型里的“算术强度（Arithmetic Intensity）”怎么算？Memory-Bound 和 Compute-Bound 分别在 Roofline 图的哪一边？
4. CPU 的硬件管理 Cache 和 ASIC 里的软件管理 Scratchpad 有什么本质区别？
5. RNS-CKKS 里的 BConv（ModUp / ModDown）在计算形态上等价于什么经典线性代数运算？
6. 密文旋转（Automorphism）对应多项式系数下标的什么变换？为什么它容易引发片上 SRAM Bank Conflict？
7. 什么是 NVIDIA GPU 的 Global Memory Coalescing（合并访存）？
8. 什么是 Baby-Step Giant-Step (BSGS)？它优化了密文矩阵乘里的哪个最贵操作？
9. 什么是 CKKS 里的 Rescaling？它和 Level 消耗之间是什么关系？
10. 在混合 HE+MPC 隐私推理中，为什么常常说“切换回 MPC 反而省掉了 FHE 的 Bootstrapping”？

### 10.2 第二档：论证（10 题）

11. 用 Roofline 模型解释：为什么只是往一块 FHE 加速卡里硬塞更多 64-bit 模乘器，往往换不来等比例的性能提升？
12. 解释“4-Step 二维分解”是如何把原本需要反复读写片外 HBM 十几次的大点数 NTT 压缩到约 2 次读写的？
13. 为什么 FHE 芯片不把所有 $N=65536$ 点、40 个 Limb 的旋转因子（Twiddle Factors）全存在片上 SRAM 里，而要专门设计实时生成器？
14. 在 Hybrid Key-Switching 中，如果把 `dnum` 从 `2` 调大到 `8`，评估密钥（EvK）体积、辅助模数个数 $K$、以及 NTT/BConv 计算量各自怎么变？
15. 用**端到端 Amdahl 定律 + PCIe 带宽**解释：为什么哪怕只把占原始 CPU 时间 5% 的某个小算子留回 CPU，也会毁掉整个硬件加速器的收益？
16. 为什么 PhantomFHE 极度强调要把 Automorphism 融合进 ModUp Kernel，而不是单独写一个简洁的 `rotate_kernel`？
17. 结合半导体良率与光罩极限（Reticle Limit），解释为什么 BTS / CraterLake 那种“塞进 512 MB SRAM 的巨型单芯片”在面对加密 BERT 时不再划算？
18. 在 Cinnamon 的多芯片 Scale-Out 架构中，为什么“只按 Batch/密文切分”或者“死板按 Limb 切分”都有缺陷？Cinnamon 怎么破局？
19. 用 Orion 的 Single-Shot Multiplexed Packing 思路说明：为什么普通打包方式一遇到 `stride=2` 的卷积层就会导致算力大面积浪费？
20. 同样是做混合 HE+MPC Transformer 推理，为什么前人用 **BFV** 会被“层壁垒”卡死、通信量爆炸，而 **BLB** 换用 **CKKS** 后能实现跨层细粒度融合并砍掉 21× 通信？

### 10.3 第三档：批判与科研视角（8 题）

21. `PhantomFHE` 原论文版本明确写着不支持 Bootstrapping（Leveled Only）。如果让你基于 PhantomFHE 往上叠加完整的 CKKS Bootstrapping，显存容量和带宽上会立刻爆发什么新瓶颈？
22. 同样号称“自动化 FHE 深度学习”，`Orion` (ASPLOS '25) 和 `ANT-ACE` (CGO '25) 在评估基线、目标生态和技术栈深度上有什么差异？哪一个更容易拓展到非深度学习的通用密文计算？
23. `Cinnamon` 报告了 1.67 秒跑通加密 BERT 和 5× `Perf/$` 提升，但它和 F1/CraterLake/BTS 一样都没有真正流片。审稿人读这种仿真论文时，最应该重点盘查哪些参数假设（如互联带宽、晶圆良率模型、精确模拟范围）？
24. 对比 `Cinnamon`（纯 FHE 跑 BERT，约 1.67 秒，ASIC 集群）和 `BLB`（CKKS+MPC 跑 BERT，GPU/CPU + 网络交互）：在什么真实业务部署场景下应该选前者？什么场景下必须选后者？
25. 近年来 AI GPU（如 H100/B200）的 INT64 整数算力相对于 FP16/FP8 Tensor Core 占比越来越小。从长远体系结构趋势看，这会对 PhantomFHE 这类纯粹跑原生整数指令的 GPU FHE 库带来什么挑战？有什么潜在绕行思路？
26. 纯 FHE 用高次切比雪夫多项式逼近 ReLU 要求事先知道激活值的动态上下界 $[-B, B]$。在没有看到测试集私密输入的前提下，如果推理时突然出现一个极端的离群点超出了 $[-B, B]$，会发生什么系统性后果？
27. `Orion` 把 Bootstrapping 放置建模成静态计算图优化；如果未来面对像 **LLM 自回归解码（Token-by-Token 生成、KV Cache 动态增长）** 这样的动态图工作负载，现有的静态 FHE 编译器栈会遇到什么新挑战？
28. 如果把 **FHE 硬件加速器**（本文主题）与 **ZKP 硬件加速器**（如 `[[知识库/UniZK 前置知识学习指南|UniZK]]`）放在一起做横向比较：两者共同的核心算子是什么？最本质的“数据结构体量差异”又在哪里？

### 10.4 答案要点

**第一档**
1. $2 \times 40 \times 65536 \times 8\text{ B} \approx 41.9\text{ MB}$。
2. EvK 是在加密私钥映射（如 $s^2$ 或 $s(X^{5^r})$）下的辅助密钥矩阵，用于重线性化与旋转后的密钥切换；每个步长一把密钥，单把约数百 MB，几十把合计达数 GB，远超单密文。
3. $\text{AI} = \text{总计算 Ops} / \text{片外访存 Bytes}$；Memory-Bound 在左侧斜坡区（受限于带宽 $\times$ AI），Compute-Bound 在右侧平台区（受限于峰值算力）。
4. Cache 由硬件自动根据地址标签（Tag）替换，易在 NTT 跨步访问时抖动；Scratchpad 由编译器静态管理、无 Tag 面积开销，数据驻留完全确定。
5. 等价于小基矩阵 $[L_{\text{out}}\times L_{\text{in}}]$ 乘以系数矩阵 $[L_{\text{in}}\times N]$ 的**稠密矩阵乘法（GEMM）**。
6. 系数下标映射 $i \mapsto (i \cdot 5^r) \bmod N$；由于按固定奇数步长跳跃，原本连续存放在不同 Bank 的元素很容易同时撞进同一个 SRAM Bank。
7. 同一 Warp 的 32 个线程访问连续显存地址时，硬件将其合并成极少次宽总线突发传输；不连续则会拆成几十次离散传输。
8. BSGS 将对角线矩阵乘的索引分解为 $k = i\cdot n_1 + j$，把旋转操作从 $O(d)$ 次降到 $O(\sqrt{d})$ 次（约 $2\sqrt{d}$ 次）。
9. Rescaling 把乘积后的密文除以最后一个 RNS 素数以把缩放因子 $\Delta^2$ 拉回 $\Delta$，代价是永久消耗 1 个 Level（减少 1 个 RNS Limb）。
10. 切回 MPC 计算后，客户端重新对秘密分享加密发回服务器时，产生的是**全新最高水位、几乎零噪声的新鲜密文**，天然重置了层级，省去了 FHE Bootstrapping。

**第二档**
11. FHE 的多数核心算子（如读取巨型 EvK 的 Key-Switching、点乘、未融合 NTT）算术强度极低，处于 Roofline 左侧斜坡；增加算力只抬高水平天花板，无法突破片外带宽 $\times$ AI 的斜坡限制。
12. 把 $N = N_1 \times N_2$（如 $256\times 256$）看成二维矩阵，先对每列做 256 点小 NTT（仅 2 KB，全留在片上寄存器/Shared Mem 算完 8 级蝶形），片上转置后再做每行 256 点小 NTT，无需在 16 个蝶形级之间反复读写片外。
13. 40 个 Limb 的完整 NTT+iNTT 旋转因子高达 ~42 MB，直接存储浪费巨额片上 SRAM 面积；用少量种子加几个步进模乘器实时递推，仅占几百 KB 即可替代几十 MB 存储。
14. `dnum` 增大（2→8）后：辅助模数 $K \approx (L+1)/\text{dnum}$ 变小（省出了模数总位宽/深度）；但每把 EvK 体积按 $\text{dnum}$ 成倍暴涨，且每组切片都需独立走 iNTT+ModUp+NTT，计算量成倍上升。
15. 按 Amdahl 定律，5% 未加速部分把极限锁死在 $20\times$；更致命的是 CPU↔加速器之间低速的 PCIe 带宽（32–64 GB/s）还要来回搬运几十 MB 的密文，通信时间往往直接压垮剩余所有收益。
16. 独立启动 `rotate_kernel` 需要把几十 MB 密文从 Global Memory 读出重排后再写回，紧接着 `modup_kernel` 又得全量读一遍；融在一起在读数时顺手算旋转坐标，直接白省一次几十 MB 级别的全显存读写。
17. 光刻机光罩极限约为 858 mm²，SRAM 密度缩放停滞导致 512 MB SRAM 吃掉半壁江山且良率暴跌、成本极差；同时加密 BERT 的激活与 EvK 工作集高达数十 GB，512 MB SRAM 依然装不下，最终还是退化成被 HBM 卡死的单芯片。
18. 只按 Batch 切分在 Batch=1 时无法降低单次推理延迟；只按 Limb 切分虽然均摊了 EvK 存储，但每逢 BConv 就会爆发跨所有芯片的 All-to-All 网络拥塞。Cinnamon 通过多级混合并行切分计算图、拆解 BConv 通信并用静态调度把本地计算与跨芯片通信流水重叠。
19. `stride=2` 下采样会让输出特征图在原本连续的槽位里每隔一个空出一个 0（空间稀疏化），随层数加深空槽比例可达 75%–90% 以上；Multiplexed Packing 把多个不同通道的交错数据塞回空隙，维持接近 100% 槽利用率。
20. BFV 整数定点乘会令小数位宽成倍增长且缺乏密文低成本截断手段，迫使每算一层就切回 MPC 做昂贵截断（层壁垒）；CKKS 可用本地零通信的 Rescaling 随时削掉缩放因子，从而支持 `FineGrainFusion` 跨层一路融合到底，仅在遇到非线性时才切 MPC。

**第三档**
21. 加入 Bootstrapping 后：第一，必须支持高达 $N=2^{16}$、$L=40\sim 60$ 的超大水位密文，单密文和几十把旋转密钥工作集立刻飙升至数 GB（普通 16–24 GB 消费卡显存可能直接爆掉）；第二，C2S/S2C 阶段密集的旋转密钥加载会把显存带宽推向极限，必须进一步做密钥分块流式调度或多 GPU 拆分。
22. `Orion` 绑定 PyTorch 与 CNN/ViT/检测等深度学习模式（Multiplexed Packing + DAG 自举），对传统通用程序或非线性控制流较弱；`ANT-ACE` 建构在 ONNX + 类似编译器的分层 IR 与强类型系统之上，其形式化类型推导与代码生成架构更容易泛化扩展到通用密文算子与 DSL。
23. 重点盘查：(a) 芯片间互联（Die-to-Die / Scale-Out Link）设定的总带宽、延迟与功耗开销是否现实；(b) `Perf/$` 计算采用的晶圆缺陷密度 $D_0$ 与光罩切割假设；(c) 跑 1.67s BERT 时是否对完整端到端做了周期精确仿真，还是用局部 RTL/周期模型外推拼接。
24. 若业务要求**极低客户端负担、允许客户端提交密文后离线异步等待、或者防客户端高频交互泄密/弱网高延迟场景**，选纯 FHE（如 Cinnamon/Orion）；若客户端本身就是高带宽稳定在线的设备（如云边协同/B2B 两机构联调）且**对模型精度（Softmax/LayerNorm 零近似误差）要求极严、不希望买单昂贵专用 ASIC**，选混合 CKKS+MPC（BLB）。
25. 原生 INT64 吞吐继续被压缩会使纯靠 64-bit 整数乘的传统 CUDA FHE 算力墙凸显；潜在绕行思路包括：用 32-bit `IMAD` 多段拼装、把部分小模数（如 16–24 bit 多通道 CRT）映射进 **INT8 / FP16 Tensor Core** 矩阵单元来做 BConv 与小点数 NTT（已有相关前沿工作探索利用 Tensor Core 跑模乘/NTT）。
26. 若某离群激活值落到区间 $[-B, B]$ 之外，切比雪夫/Minimax 多项式在区间外会按最高次幂（如 $x^{15}$、$x^{27}$）指数级剧烈发散，导致结果彻底数值爆炸损坏；工程上需要在训练/校准期加激活裁剪（Clipping）或区间余量正则化（Crypto-Aware Calibration）。
27. 自回归解码的序列长度 $T$ 动态逐 Token 增长，KV Cache 形状每步都在变：如果沿用静态图编译器，每次长度变化要么按最大 `max_seq_len` 预先补齐（造成前期巨量算力和槽位浪费），要么面临重新编译图与动态分配旋转密钥表的挑战。
28. **共同点**：核心算子都是大点数 **NTT / iNTT**、**64-bit 有限域模乘**、**对片上旋转因子存储和片外带宽（Memory-Bound）的抗争**。**本质差异**：ZKP（如 UniZK）操作的是**明文可验证多项式**，单元素常在 64-bit Goldilocks 域，无噪声/缩放概念、无需 Bootstrapping、最大的单核是 Poseidon 哈希与 Merkle 树（Compute-Bound）；FHE（如 Cinnamon/PhantomFHE）操作的是**带噪声的千位 RNS 密文与数百 MB 评估密钥**，工作集比 ZKP 大一到两个数量级，核心困难在 Key-Switching 访存与 Bootstrapping 深度管理。

---

## 11. 常见误区清单（读论文前先排雷）

1. **“FHE 慢是因为计算机算力不够”** —— 错。多数时候是**内存墙（Memory-Bound）**，评估密钥（EvK）和密文太大导致算力单元在等数据。
2. **“一个密文就是一个多项式，最多几 KB”** —— 错。64-bit 系数 $\times 2^{16}$ 阶 $\times 2$ 个多项式 $\times 40$ 个 RNS Limb 约 **42 MB**；一把旋转密钥更是 **200+ MB**。
3. **“NTT 是计算密集型（Compute-Bound）任务”** —— 错。大点数 NTT 算术强度极低且跨步大，在 CPU/GPU/ASIC 上几乎都是典型的 **Memory-Bound**；真正的 Compute-Bound 主角反而是 **BConv（基转换）**。
4. **“RNS 只是软件里的代码技巧，硬件不用管”** —— 错。没有 RNS 把千位模数拆成 64-bit，硬件根本造不出高主频模乘器；而且 RNS 造就了 NTT（Limb 内）与 BConv（跨 Limb）正交的访存难题。
5. **“在 GPU 上只要把 OpenFHE/SEAL 每个函数写个 CUDA Kernel 就很快了”** —— 错。不融合 Kernel 的朴素移植会让几十 MB 数据来回刷 Global Memory，性能大打折扣；必须像 **PhantomFHE** 那样做激进 Kernel Fusion。
6. **“ASIC 只要片上 SRAM 够大就能通吃所有 FHE 模型”** —— 错。512 MB SRAM 在面对加密 BERT 几十 GB 工作集时依然溢出，且受 ~858 mm² 光罩极限与良率崩盘限制，因此 **Cinnamon** 转向 Scale-Out 多芯片。
7. **“Cinnamon 的 1.67 秒是实测真芯片跑出来的”** —— 注意口径。该数字是经由 RTL 综合 + CACTI + Ramulator + 自研周期精确模拟器评估的硬件架构结果，不是台积电流片实测。
8. **“在 CKKS 里，两个不同层级的密文只要明文含义对就能直接相加”** —— 错。Level（当前剩余 RNS Limb 数）和 Scale（缩放因子 $\Delta$）必须完全一致，否则直接解密乱码。
9. **“CKKS 的 Rescaling 只是改一个数字标签，不花代价”** —— 错。每次 Rescale 会永久丢弃一个 RNS Limb（消耗 1 个 Level），直接逼近 Bootstrapping 触发点。
10. **“ResNet / BERT 里的矩阵乘只要用朴素对角线法做 $d$ 次 Rotation 就够了”** —— 错。主流框架全用 **BSGS** 将旋转次数从 $O(d)$ 降为 $O(\sqrt{d})$，否则推理慢一个数量级。
11. **“纯 FHE 也能用 `if (x > 0)` 精确算 ReLU，只是慢一点”** —— 错。算术 FHE（CKKS/BGV/BFV）根本没有比较指令，必须用切比雪夫等高次多项式逼近（有精度与区间误差），或者转给 TFHE PBS / MPC。
12. **“ANT-ACE 和 Orion 是一回事，只是前端框架不同”** —— 不完全对。Orion 偏深度学习算法与全局自举/卷积多路复用映射（PyTorch）；ANT-ACE 偏形式化编译基础设施、领域类型系统与双端代码生成（ONNX）。
13. **“混合 HE+MPC 一定比纯 FHE 好”** —— 看场景。混合方案（BLB）省掉了 Bootstrapping 且精确算非线性，但把系统瓶颈变成了**客户端必须全程在线交互**以及**GB 级网络通信**。
14. **“BLB 用 CKKS 替换 BFV 是为了利用 CKKS 的浮点数近似性”** —— 只说对一半。BLB 看中 CKKS 最核心的系统红利是**本地零通信 Rescaling**，借此打破 BFV 必须每层切回 MPC 做定点截断的“层壁垒”。
15. **“FHE 论文没有提量子攻击，所以它们不是后量子安全的”** —— 错。只要底层是符合参数标准的 RLWE/LWE（如 HomomorphicEncryption.org 128-bit 标准），BFV/BGV/CKKS/TFHE 天生都是抗量子计算机（Shor 算法无效）的后量子密码方案。

---

## 12. 术语表（中英对照）

| 中文 | English | 一句话解释 |
| :--- | :--- | :--- |
| 全同态加密 | Fully Homomorphic Encryption (FHE) | 允许直接在密文上做任意深度加乘计算的加密体系 |
| 带噪声学习问题 | Learning With Errors (LWE / RLWE) | 格密码主流抗量子数学底座，也是 FHE 的安全基石 |
| 环维度 | Ring Dimension ($N$) | 多项式环 $\mathbb{Z}_q[X]/(X^N+1)$ 的次数（常为 $2^{15}, 2^{16}$） |
| 槽 / SIMD 打包 | Slot / SIMD Packing | 将 $N/2$ 个明文实数塞进单个 CKKS 密文并行计算 |
| 剩余数系统 | Residue Number System (RNS) | 用中国剩余定理把千位大模数拆成几十个 64-bit 素数通道 |
| 模数通道 / 分支 | RNS Limb / Tower | 单个 64-bit 素数 $q_i$ 对应的长度为 $N$ 的多项式数组 |
| 模数链 | Modulus Chain ($Q$) | 从高到低供逐层消耗的所有 RNS 素数集合 |
| 层级 | Level ($L$) | 当前密文还剩下多少个活跃的 RNS Limb（还能乘几层） |
| 缩放因子 | Scale ($\Delta$) | CKKS 把浮点数放大转成整数编码的倍率（如 $2^{40}$） |
| 重缩放 | Rescaling | 乘后除以最后一个素数 $q_l$ 以拉回缩放因子 $\Delta$（耗 1 Level） |
| 评估密钥 | Evaluation Key (EvK) | 重线性化（RelinKey）和旋转（Galois Key）必需的数百 MB 辅助公钥 |
| 密钥切换 | Key-Switching | 把 $s^2$ 或旋转密钥 $s(X^{5^r})$ 下的密文切换回原私钥 $s$ |
| 混合密钥切换 | Hybrid Key-Switching | 结合 Digit 分解（`dnum`）与辅助模数 $P$ 折中噪声和带宽的 KS 算法 |
| 数字分段数 | Digit Number (`dnum`) | 将 $L+1$ 个 Limb 切成几组进入 Hybrid Key-Switching 的关键超参 |
| 自同构 / 密文旋转 | Automorphism / Rotation | 将 CKKS 槽向量循环移位，硬件上对应系数重排 $X \mapsto X^{5^r}$ |
| 数论变换 | Number Theoretic Transform (NTT) | 有限域上的 FFT，把多项式乘从 $O(N^2)$ 降到 $O(N\log N)$ |
| 旋转因子 | Twiddle Factor | NTT 蝶形运算里的单位根幂 $\omega^k$ |
| 4-Step 分解 NTT | 4-Step / Hierarchical NTT | 将大点数一维 NTT 拆为二维片上小 NTT + 转置，减少片外访存 |
| 基转换 | Base Conversion (BConv / ModUp / ModDown) | 跨 Limb 的模数基映射，本质是小基矩阵乘系数矩阵（GEMM） |
| 自举 | Bootstrapping | 同态刷新噪声并恢复可用 Level（含 `C2S → EvalMod → S2C`） |
| 大步小步法 | Baby-Step Giant-Step (BSGS) | 把对角线矩阵乘的旋转次数从 $O(d)$ 降为 $O(\sqrt{d})$ |
| 多路复用打包 | Multiplexed Packing | 在卷积降采样空隙交织填入多通道数据以打满槽位利用率 |
| 切比雪夫逼近 | Chebyshev Approximation | 用低误差正交多项式逼近 ReLU/GELU 等非线性激活函数 |
| 内存墙 | Memory Wall | 计算远快于数据搬运，性能被显存/HBM 带宽锁死的现象 |
| 算术强度 | Arithmetic Intensity (AI) | 每从片外内存读取 1 字节所能完成的算术操作数（Ops/Byte） |
| 屋顶线模型 | Roofline Model | 判断任务是 Memory-Bound 还是 Compute-Bound 的经典模型 |
| 暂存器 | Scratchpad | 由编译器显式调度数据搬入搬出的纯片上 SRAM（无硬件 Tag） |
| 双缓冲 | Double Buffering | 两块缓存交替负责计算和后台 DMA 搬运，以隐藏访存延迟 |
| 合并访存 | Memory Coalescing | GPU 同一 Warp 连续地址请求合并为最少显存突发事务 |
| 存储体冲突 | Bank Conflict | 多线程同时撞击 Shared Memory 或 SRAM 同一物理 Bank 导致串行化 |
| 算子融合 | Kernel Fusion | 将多步连续计算合并在单一内核，避免中间结果落地显存 |
| 占用率 | Occupancy | GPU 单个 SM 上实际活跃 Warp 数与硬件最大上限之比 |
| 光罩极限 | Reticle Limit | 单颗硅芯片光刻一次能曝光的最大物理面积（~858 mm²） |
| 晶圆良率 | Wafer Yield | 单片晶圆上制造出完好无缺陷芯片的比例（随面积增大陡降） |
| 单芯片架构 | Monolithic Architecture | 所有计算与巨型 SRAM 全部集成在同一块大硅片上的传统 ASIC |
| 横向扩展架构 | Scale-Out Architecture | 用多颗良率更高的中等面积芯片/Chiplet 互联协同完成大模型 |
| 性能美元比 | Performance per Dollar (`Perf/$`) | 单位芯片制造成本下换来的系统吞吐量，Cinnamon 核心评估指标 |
| 秘密分享 | Additive Secret Sharing | 把数值拆成两份随机加和（$\langle x \rangle_0 + \langle x \rangle_1 = x$）供 MPC 协作计算 |
| 定点截断 | Fixed-Point Truncation | 定点数乘法后右移丢弃多余小数位的操作（BFV 中通信极贵） |
| 混淆电路 / 不经意传输 | Garbled Circuits (GC) / OT | MPC 用来精确执行非线性激活与比较的典型两方密码原语 |

---

## 13. 延伸阅读：按这个顺序读，不要跳

> 带 `★` 的是“读完最能打通体系结构任督二脉”的必读；其余按自身科研主线选读。

### 第一层：五篇目标文献（按认知坡度排序）
1. ★ **PhantomFHE** (*IEEE TDSC '24* — Hao Yang et al.) — 先打通底层 RNS-CKKS 原语、GPU 显存与 Kernel Fusion。
2. ★ **Orion** (*ASPLOS '25* — Austin Ebel et al.) — 看懂 PyTorch 模型如何自动打包、对角线乘与全局自举调度。
3. **ANT-ACE** (*CGO '25* — Ant Research) — 对比学习 ONNX 编译器前端、FHE 领域类型系统与代码生成。
4. ★ **Breaking the Layer Barrier (BLB)** (*USENIX Security '25* — Tianshi Xu et al.) — 掌握 CKKS+MPC 混合推理与 `FineGrainFusion` 通信消减。
5. ★ **Cinnamon** (*ASPLOS '25* — Siddharth Jayashankar et al.) — 登顶专用硬件架构，看清为什么单芯片走向 Scale-Out。

### 第二层：经典单芯片 FHE ASIC 演进（读 Cinnamon 必查前史）
6. **F1** (*MICRO '21*, Feldmann et al.) — 首个可编程 FHE 加速器，理解最初 64 MB 向量架构的设计思路。
7. ★ **CraterLake** (*ISCA '22*, Samardzic et al.) — 引入 Bootstrapping、K-CRU 与 256 MB SRAM，开启深层全同态硬件时代。
8. **BTS** (*ISCA '22*, Kim et al.) & **ARK** (*MICRO '22*, Kim et al.) — 理解 512 MB SRAM 的系数网格切分与算法-硬件协同消减密钥开销。

### 第三层：FHE 编译器与理论/系统基础（按需补齐）
9. **Roofline 原始论文** (*CACM '09*, Williams, Waterman, Patterson) — 花半小时彻底掌握 Memory-Bound 分析法。
10. **EVA / HECATE** (*PLDI '20 / ASPLOS '23*) & **Google HEIR**（开源 MLIR 项目）— 理解 Scale/Rescale 自动化演进历史。
11. **Cheetah** (*USENIX Security '22*, Huang et al.) & **BumbleBee** — 读 BLB 前若想看懂前代 BFV 混合推理的通信墙由来，翻这两篇的引言与协议图即可。

### 推荐阅读闭环顺序图

```
[[知识库/格密码数学基础与深度入门：通向PQC与FHE文献之路]] (补数学)
        │
        ▼
本文档第 1–4 章 ──▶ 精读 PhantomFHE (懂底层算子与 GPU 显存瓶颈)
        │
        ▼
本文档第 6 章   ──▶ 精读 Orion & ANT-ACE (懂神经网络映射、BSGS 与类型系统)
        │
        ▼
本文档第 7 章   ──▶ 精读 Breaking the Layer Barrier (懂混合 CKKS+MPC 与通信墙)
        │
        ▼
本文档第 5 章   ──▶ 回扫 F1/CraterLake/ARK 引言 ──▶ 精读 Cinnamon (懂 Scale-Out ASIC)
```

---

## 附录 A：高频符号表

| 符号 | 含义 | 常见上下文 |
| :--- | :--- | :--- |
| $N$ | 多项式环维度（如 $2^{15}, 2^{16}$）；槽位数为 $N/2$ | 密文大小、4-Step NTT 拆分 |
| $R_Q$ | 商环 $\mathbb{Z}_Q[X]/(X^N+1)$ | 所有 RLWE/CKKS 密文所在代数空间 |
| $Q = \prod_{i=0}^L q_i$ | 密文主模数链，共 $L+1$ 个 RNS 素数通道 | RNS 拆分、Rescaling |
| $P = \prod_{j=0}^{K-1} p_j$ | Hybrid Key-Switching 引入的辅助模数链 | ModUp / ModDown |
| $L$ | 最大可用乘法层级（Max Level） | 决定何时需要触发 Bootstrapping |
| $\Delta$ | CKKS 编码缩放因子（Scale，如 $2^{40}$） | 每次乘后需 Rescale 拉回 $\Delta$ |
| $\text{dnum}$ | Hybrid Key-Switching 的 Digit 划分组数 | 折中 EvK 大小与计算量 |
| $\text{EvK}$ | 评估密钥（含 RelinKey 和各步长 Rotation/Galois Key） | 几百 MB 到数 GB 的最大内存占用源 |
| $\omega_N$ | 模素数 $q_i$ 下的 $N$ 次本原单位根 | NTT 蝶形旋转因子 |
| $X^{5^r}$ | 槽循环左移 $r$ 步对应的自同构指数变换 | Automorphism、Bank Conflict 源头 |
| $\text{AI}$ | 算术强度（Ops / Byte） | Roofline 模型横轴 |
| $\langle x \rangle_0, \langle x \rangle_1$ | 两方加法秘密分享分片（$\langle x \rangle_0 + \langle x \rangle_1 = x$） | BLB 中的 HE ↔ MPC 转换 |

---

## 附录 B：FHE × 体系结构关键数字速查表

| 数量 / 指标 | 典型数值 | 体系结构含义（看到它立刻想起什么） |
| :--- | :--- | :--- |
| **$N = 2^{16}\ (65536)$** | 常见高水位环维 | 支持 32768 个复数槽，支持 128-bit 安全下 $\log_2(QP)\approx 1600\sim 1800$ bit |
| **$\sim 42\text{ MB}$** | 单个新鲜密文体积（$N=2^{16}, 40\text{ Limbs}$） | 已接近塞满 CPU L3 或 GPU A100 L2 Cache（40 MB） |
| **$\sim 210\text{ MB}$** | 单把 Hybrid KS 密钥大小（`dnum=4`） | 几十个步长合计达数 GB，片上根本放不下全部密钥 |
| **$\sim 15\text{–}20\text{ Levels}$** | 单次 CKKS Bootstrapping 消耗层数 | 迫使纯 FHE 必须开出 $L\ge 35$ 的大底盘才能有足够“净可用层数” |
| **$\text{AI} < 1\text{ Ops/Byte}$** | 未融合 Key-Switching / Elem-wise 算术强度 | 落在 Roofline 左侧斜坡，极端受限于片外 HBM/显存带宽 |
| **32 Threads / 32 Banks** | NVIDIA GPU Warp 宽度与 Shared Mem Bank 数 | 合并访存与 Padding 避 Bank Conflict 的黄金对齐数字 |
| **$\sim 858\text{ mm}^2$** | 先进光刻机光罩面积极限（Reticle Limit） | 限制 CraterLake/BTS 等单芯片继续膨胀片上 SRAM 的物理死线 |
| **256–512 MB** | 上代单芯片加速器（CraterLake/BTS）片上 SRAM | 吞噬超半数硅片面积、拖垮良率，且面对 BERT 几十 GB 工作集仍溢出 |
| **1.67 s / 36,600× / 5× `Perf/$`** | **Cinnamon (ASPLOS '25)** 跑加密 BERT 成绩 | Scale-Out 多芯片压垮单芯片经济性与延迟天花板 |
| **2.38× / ResNet-50 & YOLO-v1** | **Orion (ASPLOS '25)** 纯 FHE 深度学习成绩 | 自动 Multiplexed Packing + 图级 Bootstrapping 放置 |
| **2.24× CPU 加速** | **ANT-ACE (CGO '25)** 编译器生成代码成绩 | ONNX + 领域类型系统超越手写专家级实现 |
| **21× 通信削减** | **BLB (USENIX Security '25)** Transformer 成绩 | 用 CKKS 本地 Rescale 支撑 `FineGrainFusion` 打破 BFV 层壁垒 |
