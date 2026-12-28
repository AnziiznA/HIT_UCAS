---
title: "格密码数学基础与深度入门：通向 PQC 与 FHE 文献之路"
aliases:
  - "格密码数学基础"
  - "PQC 与 FHE 前置数学指南"
subtitle: "为系统阅读 PQC（ML-KEM / ML-DSA / FALCON）与 FHE（BGV / BFV / CKKS / TFHE）算法及硬件加速文献准备的最小完整数学集"
type: study-guide
tags:
  - study-guide
  - lattice-cryptography
  - pqc
  - fhe
  - math-foundation
created: 2026-12-08
target_reader: "希望快速入门并深入掌握格密码数学底座，读完后能独立看懂 PQC 与 FHE 顶会及标准文献的研究者"
companion_files:
  - "[[前置知识指南/批注/格密码数学基础与深度入门：通向PQC与FHE文献之路（问答批注）]]"
---

# 格密码数学基础与深度入门：通向 PQC 与 FHE 文献之路

> 这份文档的目标只有一个：**读完之后，你打开一篇 PQC<span style="color:#CC878E">（Post-Quantum Cryptography，后量子密码）</span>或 FHE<span style="color:#CC878E">（Fully Homomorphic Encryption，全同态加密）</span>领域的标准与论文，从摘要到参数表、从数学推导到系统架构，每一段都知道它在算什么、为什么这么设计、数字从哪来。**
>
> 覆盖的主要体系包括：
> - **PQC 方向**：NIST<span style="color:#CC878E">（National Institute of Standards and Technology，美国国家标准与技术研究院）</span>发布的 FIPS<span style="color:#CC878E">（Federal Information Processing Standards，联邦信息处理标准）</span>203/204，以及 FALCON<span style="color:#CC878E">（Fast-Fourier Lattice-based Compact Signatures over NTRU，基于 NTRU 格的快速傅里叶紧凑签名；NTRU 指 N-th degree Truncated polynomial Ring Units，N 次截断多项式环密码体制）</span>；
> - **FHE 方向**：BGV<span style="color:#CC878E">（Brakerski-Gentry-Vaikuntanathan，BGV 整数全同态加密方案）</span>、BFV<span style="color:#CC878E">（Brakerski/Fan-Vercauteren，BFV 尺度不变整数全同态加密方案）</span>、CKKS<span style="color:#CC878E">（Cheon-Kim-Kim-Song，CKKS 近似算术全同态加密方案）</span>、TFHE<span style="color:#CC878E">（Fast Fully Homomorphic Encryption over the Torus，环面全同态加密方案）</span>及各类硬件加速论文。
>
> 它不替代密码学专著，也不替代原论文。它做的是“把你读文献时缺的那几块数学拼图按依赖顺序补上”。

---

## 0. 怎么用这份文档

### 0.1 先看这个"五分钟版本"

如果你现在只有五分钟，记住下面五句话，它们就是整套现代格密码与 FHE/PQC 文献的骨架： [[前置知识指南/批注/格密码数学基础与深度入门：通向PQC与FHE文献之路（问答批注）#T1 FHE 与 PQC 是什么|💬 1条问答]] ^qa-t1

1. **传统公钥密码会被量子计算机秒破**：RSA<span style="color:#CC878E">（Rivest-Shamir-Adleman，RSA 非对称公钥密码体制）</span>和 ECC<span style="color:#CC878E">（Elliptic Curve Cryptography，椭圆曲线密码）</span>依赖整数分解与椭圆曲线离散对数，底层都有隐藏的周期/阿贝尔群结构，会被 Shor 算法在多项式时间内击穿。 [[前置知识指南/批注/格密码数学基础与深度入门：通向PQC与FHE文献之路（问答批注）#T2 RSA 与 ECC 为什么会被 Shor 算法击穿|💬 1条问答]] ^qa-t2
2. **格密码的秘密武器是“带微小噪声的线性方程组”**：没有噪声的线性方程 $As = b \pmod q$ 可以被高斯消元秒破；加上极小的随机噪声变成 $As + e = b \pmod q$——即 **LWE**<span style="color:#CC878E">（Learning With Errors，容错学习问题）</span>——在几何上就变成“在网格中找离目标点最近的格点”——即 **BDD**<span style="color:#CC878E">（Bounded Distance Decoding，有界距离解码）</span>/ **CVP**<span style="color:#CC878E">（Closest Vector Problem，最近向量问题）</span>——连量子计算机也只能靠指数级格基约化 BKZ<span style="color:#CC878E">（Block Korkine-Zolotarev，分块 Korkine-Zolotarev 格基约化算法）</span>硬啃。
3. **为了性能，必须把随机矩阵换成多项式环**：标准 LWE 公钥太大、乘法 $O(n^2)$ 太慢。于是人们搬出分圆多项式环 $R_q = \mathbb{Z}_q[X]/(X^N+1)$，衍生出 **RLWE**<span style="color:#CC878E">（Ring Learning With Errors，环容错学习）</span>——FHE 最爱，支持 SIMD<span style="color:#CC878E">（Single Instruction, Multiple Data，单指令多数据并行）</span>槽位——和 **MLWE**<span style="color:#CC878E">（Module Learning With Errors，模容错学习）</span>——PQC 最爱，固定环长靠秩 $k$ 调安全级——并用 **NTT**<span style="color:#CC878E">（Number Theoretic Transform，数论变换）</span>把乘法压到 $O(N \log N)$。
4. **FHE 文献的全部花样，本质上只为解决乘法带来的两个灾难**：同态加法天然线性，但密文相乘会导致**维度膨胀**（出现 $s^2$）和**噪声平方级增长**。于是就有了三大核心算子：**KeySwitch**<span style="color:#CC878E">（Key Switching，密钥切换，压回二维）</span>、**ModSwitch**<span style="color:#CC878E">（Modulus Switching，模数切换）</span>/ **Rescale**<span style="color:#CC878E">（Rescaling，重缩放，压低噪声与尺度）</span>、**Bootstrapping**<span style="color:#CC878E">（自举，密文下重加密清零噪声）</span>，以及解决千比特模数的 **RNS**<span style="color:#CC878E">（Residue Number System，余数系统）</span>。
5. **PQC 文献的核心博弈，在于抗主动攻击与不泄露私钥方向**：基础加密内核 K-PKE<span style="color:#CC878E">（Kyber Public-Key Encryption，Kyber 公钥加密）</span>抗不了选择密文攻击，必须套上 **FO<span style="color:#CC878E">（Fujisaki-Okamoto，藤崎-冈本）</span>变换**（重加密检验 + 隐式拒绝）升级为 ML-KEM<span style="color:#CC878E">（Module-Lattice-Based Key-Encapsulation Mechanism，基于模格的密钥封装机制）</span>；格签名则必须防止签名响应向量泄露私钥方向，分化出 **Fiat-Shamir with Aborts**<span style="color:#CC878E">（带中止的 Fiat-Shamir 范式，对应 ML-DSA：Module-Lattice-Based Digital Signature Algorithm，基于模格的数字签名算法）</span>与 **GPV<span style="color:#CC878E">（Gentry-Peikert-Vaikuntanathan）</span>陷门高斯采样**（对应 FALCON）两条路线。

### 0.2 三条阅读路线

| 路线 | 适合 | 做法 | 大约用时 |
|---|---|---|---|
| **A. PQC 速通** | 主攻 ML-KEM / ML-DSA / FALCON 算法或芯片实现 | 读第 0、1（1.1–1.2, 1.5–1.6）、2（2.1–2.2, 2.4）、3、4（4.1, 4.3）、5 章 + 附录 B | 4–6 小时 |
| **B. FHE 系统与加速** | 主攻 BGV / BFV / CKKS / TFHE 或 GPU<span style="color:#CC878E">（Graphics Processing Unit，图形处理器）</span>/ FPGA<span style="color:#CC878E">（Field-Programmable Gate Array，现场可编程门阵列）</span>/ ASIC<span style="color:#CC878E">（Application-Specific Integrated Circuit，专用集成电路）</span>加速器 | 第 0、1（1.1–1.2, 1.6）、2（2.2, 2.4）、3、4（全章）、6 章 + 第 7–9 章、附录 B | 6–10 小时 |
| **C. 扎实全通** | 要独立做理论研究、看懂安全归约或严谨定参 | 第 0–6 章全读（不跳过 ☆）+ 第 7 章三档自测 + 第 10 章延伸阅读 | 12–16 小时 |

带 ★ 的是必读（★ 越多越核心），带 ☆ 的是理论加深/选读，可以第二遍再补。

### 0.3 知识依赖图

```
                   ┌──────────────────────────────┐
                   │  1. 欧氏格几何与线性代数      │
                   │  (基变换 / GSO / 对偶 / BKZ)  │
                   └──────────────┬───────────────┘
                                  │
                                  ▼
                   ┌──────────────────────────────┐
                   │  2. 格上困难问题与归约        │
                   │  (SVP/CVP/BDD → SIS/LWE+噪声) │
                   └──────────────┬───────────────┘
                                  │
                                  ▼
                   ┌──────────────────────────────┐
                   │  3. 代数数论与分圆多项式环    │
                   │  (Rq / 反循环卷积 / 典范嵌入) │
                   └──────────┬───────────┬───────┘
                              │           │
               ┌──────────────▼──┐     ┌──▼───────────────┐
               │ 4.1 域上 CRT：  │     │ 4.2 模数 CRT：   │
               │ 完全/不完全 NTT │     │ RNS 与快速基转换  │
               └────────┬────────┘     └─────────┬────────┘
                        │                        │
           ┌────────────┴──────────┐             │
           ▼                       ▼             ▼
┌───────────────────┐    ┌──────────────────────────────┐
│ 5. PQC 核心范式    │    │ 6. FHE 数学骨架与四大方案     │
│ FO变换 / 拒绝采样  │    │ KeySwitch / Rescale / 自举   │
└─────────┬─────────┘    └──────────────┬───────────────┘
          │                             │
          └──────────────┬──────────────┘
                         ▼
             ┌───────────────────────┐
             │ 7–10 & 附录：实战工具箱│
             └───────────────────────┘
```

> 图中首次出现的缩写：GSO<span style="color:#CC878E">（Gram-Schmidt Orthogonalization，格拉姆-施密特正交化）</span>、SVP<span style="color:#CC878E">（Shortest Vector Problem，最短向量问题）</span>、SIS<span style="color:#CC878E">（Short Integer Solution，小整数解问题）</span>、CRT<span style="color:#CC878E">（Chinese Remainder Theorem，中国剩余定理）</span>。

**关键依赖只有三条**，别被图吓到：

- 不懂 **好基/坏基 + LWE 加噪声几何含义**（第 1–2 章），就看不懂为什么加密安全、解密就是解 BDD。
- 不懂 **分圆环 $R_q$ + 典范嵌入 + NTT**（第 3–4.1 章），就看不懂 ML-KEM 的 `BaseCaseMultiply`<span style="color:#CC878E">（基础情形乘法）</span>和 CKKS 的复数 SIMD 槽位。
- 不懂 **RNS + Gadget<span style="color:#CC878E">（工具矩阵/进制切片）</span>分解（KeySwitch）+ ModSwitch/Rescale**（第 4.2、6.2 章），就看不懂 FHE 文献为什么动辄几百 MB 密钥、为什么要调 `dnum`<span style="color:#CC878E">（Digit Number，进制分解块数）</span>和做 `ModUp`<span style="color:#CC878E">（Modulus Up，模数基扩展）</span>/`ModDown`<span style="color:#CC878E">（Modulus Down，模数基缩减）</span>。

### 0.4 每章的统一结构

每章都是同一个套路，方便你跳读：

- **直觉**：先用一句话或一个比喻说清它在干嘛
- **形式**：必要的严格定义、推导和小参数手算例子
- **文献钩子**：这块知识在 PQC/FHE 哪些具体标准或顶会论文的哪一节出现
- **检查点**：你能不能用自己的话回答那三五个问题（支持与原文双向跳转）

---

## 1. 欧氏格的几何与线性代数基础

> 格密码所有的“安全感”都来自高维点阵的几何复杂性。读论文时看到的 $\mathcal{L}(B)$、$\lambda_1$、对偶格、BKZ 块大小 $\beta$、Lattice Estimator<span style="color:#CC878E">（格安全强度估算器）</span>，全部出自这一章。

### 1.1 格的严格定义：连续空间中的离散网格 ★

**直觉**：实数向量空间 $\mathbb{R}^m$ 是连续且密不透风的；如果我们只允许从原点出发、沿着几根基向量走**整数步**，连续空间就会变成一张规整的、具有严格周期性的离散“网格点阵”。这就是**格（Lattice）**。

**两种等价严格定义**：

1. **代数/拓扑定义**：$\mathbb{R}^m$ 的一个非空子集 $\mathcal{L}$ 是格，当且仅当它是 $\mathbb{R}^m$ 的**离散加法子群**——即对任意 $x, y \in \mathcal{L}$ 有 $x - y \in \mathcal{L}$，且原点邻域内不存在除 $0$ 以外的其他格点（离散性）。
2. **基生成定义**：设 $b_1, b_2, \dots, b_n \in \mathbb{R}^m$ 是 $n$ 个线性无关的向量（$m \ge n$），把它们作为列排成**基矩阵（Basis Matrix）** $B = [b_1 \mid b_2 \mid \dots \mid b_n] \in \mathbb{R}^{m \times n}$，则由 $B$ 生成的格为：

$$ \mathcal{L}(B) = \left\{ \sum_{i=1}^n x_i b_i \;\middle|\; x_i \in \mathbb{Z} \right\} = \{ B x \mid x \in \mathbb{Z}^n \} $$

其中 $m$ 称为格的**维数（Dimension）**，$n$ 称为格的**秩（Rank）**。当 $m = n$ 时称为**满秩格（Full-rank Lattice）**。密码学里几乎所有的格——如 $q$-ary 格<span style="color:#CC878E">（模 <i>q</i> 周期格，<i>q</i>-ary Lattice）</span>、理想格——都是满秩的整格（$\mathcal{L} \subseteq \mathbb{Z}^n$）。

### 1.2 基的非唯一性与幺模变换：好基 vs 坏基 ★★★

在普通线性代数里，可逆矩阵 $U \in \text{GL}_n(\mathbb{R})$<span style="color:#CC878E">（General Linear Group，一般线性群）</span>都能做基变换；但在格里，系数只能取**整数**，所以基变换矩阵也受到极苛刻的限制。

**定理（基等价条件）**：设 $B, B' \in \mathbb{R}^{m \times n}$ 均列满秩，则 $\mathcal{L}(B) = \mathcal{L}(B')$ 当且仅当存在一个**幺模矩阵（Unimodular Matrix）** $U \in \text{GL}_n(\mathbb{Z})$（即 $U \in \mathbb{Z}^{n \times n}$ 且 $|\det(U)| = 1$），使得：

$$ B' = B U $$

> **为什么必须 $|\det(U)| = 1$？** 由克莱姆法则，$U^{-1} = \frac{1}{\det(U)} \text{adj}(U)$。整矩阵的伴随矩阵 $\text{adj}(U)$ 必然也是整矩阵；要让 $B$ 反过来也能由 $B'$ 整线性表出（即 $U^{-1} \in \mathbb{Z}^{n\times n}$），$\det(U)$ 只能是 $\pm 1$。如果 $|\det(U)| = 3$，那么 $BU$ 的基本域体积扩大 3 倍，只生成原格的一个真子格（丢失了 $2/3$ 的格点）。

**好基 vs 坏基的 2D 数值实算**：

同一张格可以同时拥有一组极漂亮的“好基”和一组极其病态的“坏基”：
- **好基（Good Basis）**：基向量短，且彼此接近垂直（正交）。
- **坏基（Bad Basis）**：基向量很长，且彼此夹角极小（近乎平行）。

设二维满秩格的好基 $B$ 与幺模矩阵 $U$（检验 $\det(U) = 3\times 3 - 4\times 2 = 1$）：

$$ B = \begin{bmatrix} 1 & 0 \\ 0 & 2 \end{bmatrix}, \qquad U = \begin{bmatrix} 3 & 4 \\ 2 & 3 \end{bmatrix} \implies B' = BU = \begin{bmatrix} 3 & 4 \\ 4 & 6 \end{bmatrix} $$

- 在 $B$ 中，向量长度只有 $1$ 和 $2$，夹角正好 $90^\circ$；
- 在 $B'$ 中，向量 $b'_1 = (3, 4)^\top,\; b'_2 = (4, 6)^\top$ 长度高达 $5$ 和 $\sqrt{52} \approx 7.21$，夹角余弦 $\cos\theta = \frac{36}{5\sqrt{52}} \approx 0.9985$（夹角仅约 $3.2^\circ$）！

**现在看解最近向量问题（CVP）时的灾难差异**：给定目标点 $t = (1.15, 1.90)^\top$（离真格点 $(1, 2)^\top$ 距离仅 $\sqrt{0.15^2 + 0.1^2} \approx 0.18$），运行经典的 **Babai 取整算法**（先解 $Bx = t$，再对 $x$ 四舍五入得 $B\lfloor x \rceil$）：

1. **用好基 $B$ 求解**：
   $$ B^{-1} t = \begin{bmatrix} 1 & 0 \\ 0 & 1/2 \end{bmatrix} \begin{bmatrix} 1.15 \\ 1.90 \end{bmatrix} = \begin{bmatrix} 1.15 \\ 0.95 \end{bmatrix} \xrightarrow{\text{四舍五入}} \begin{bmatrix} 1 \\ 1 \end{bmatrix} \implies B \begin{bmatrix} 1 \\ 1 \end{bmatrix} = \begin{bmatrix} 1 \\ 2 \end{bmatrix} $$
   一次直接命中最近的格点！
2. **用坏基 $B'$ 求解**：
   由于 $\det(B') = 2$，$B'^{-1} = \frac{1}{2} \begin{bmatrix} 6 & -4 \\ -4 & 3 \end{bmatrix}$：
   $$ B'^{-1} t = \frac{1}{2} \begin{bmatrix} 6(1.15) - 4(1.90) \\ -4(1.15) + 3(1.90) \end{bmatrix} = \frac{1}{2} \begin{bmatrix} -0.70 \\ 1.10 \end{bmatrix} = \begin{bmatrix} -0.35 \\ 0.55 \end{bmatrix} \xrightarrow{\text{四舍五入}} \begin{bmatrix} 0 \\ 1 \end{bmatrix} \implies B' \begin{bmatrix} 0 \\ 1 \end{bmatrix} = \begin{bmatrix} 4 \\ 6 \end{bmatrix} $$
   结果直接飞到了 $(4, 6)^\top$，离目标点距离高达 $5.0$！原因正是坏基逆矩阵 $B'^{-1}$ 的条件数太大，把微小的噪声偏移瞬间放大并推过了 $[-0.5, 0.5]$ 的取整边界。

> **记住这个直觉**：在格密码——尤其是 FALCON 陷门签名和早期 GGH<span style="color:#CC878E">（Goldreich-Goldwasser-Halevi，GGH 格加密体制）</span>加密——里，**私钥/陷门 = 好基**，**公钥 = 坏基**。知道好基就能轻松求最近格点，只有坏基的攻击者必须先花指数时间把基“约化变好”。

> **↩ 检查点回跳**：[[#^q-1-8-1|1.8-1]]

### 1.3 基本域、行列式、GSO 与正交缺陷 ★

1. **基本平行多面体（Fundamental Parallelepiped）**：
   给定基 $B$，它张成的基本域是 $\mathcal{P}(B) = \{ B c \mid c \in [0, 1)^n \}$。把 $\mathcal{P}(B)$ 按所有格向量平移，刚好不重叠地铺满整个空间。
2. **格的行列式（Determinant / Covolume）**：
   基本域体积是一个**与基的选择无关的格不变量**（因为 $|\det U|=1$）：
   $$ \det(\mathcal{L}) := \text{vol}(\mathcal{P}(B)) = \sqrt{\det(B^\top B)} $$
   满秩时 $\det(\mathcal{L}) = |\det(B)|$。行列式越大，格点越稀疏；行列式越小，格点越稠密。
3. **Gram-Schmidt 正交化**<span style="color:#CC878E">（Gram-Schmidt Orthogonalization，GSO）</span>：
   递归定义基向量组对应的正交向量组 $\tilde{b}_1, \dots, \tilde{b}_n$：
   $$ \tilde{b}_1 = b_1, \qquad \tilde{b}_i = b_i - \sum_{j=1}^{i-1} \mu_{i,j} \tilde{b}_j, \quad \mu_{i,j} = \frac{\langle b_i, \tilde{b}_j \rangle}{\|\tilde{b}_j\|_2^2} $$
   注意 $\tilde{b}_i$ 通常不在格 $\mathcal{L}$ 里（因为 $\mu_{i,j} \notin \mathbb{Z}$），但它给出极有用的不变量分解式 $\det(\mathcal{L}) = \prod_{i=1}^n \|\tilde{b}_i\|_2$。

   > [!annotation]- 批注：为什么 $\tilde b_i$ 通常不在格 $\mathcal L$ 里？
   > **“不在格里”** 不是说不存在于空间中，而是说它不是格 $\mathcal L$ 的格点：一般不能写成原始基向量的整数线性组合。
   >
   > 给定基 $B=[b_1,\dots,b_n]$，格是
   > $$
   > \mathcal L(B)=\{Bz\mid z\in\mathbb Z^n\}.
   > $$
   > 所以 $v\in\mathcal L$ 意味着存在整数系数 $z_i\in\mathbb Z$，使
   > $$
   > v=z_1b_1+\cdots+z_nb_n.
   > $$
   >
   > 例如取
   > $$
   > B=\begin{bmatrix}2&1\\0&1\end{bmatrix},
   > \qquad b_1=(2,0)^\top,\quad b_2=(1,1)^\top.
   > $$
   > Gram-Schmidt 中
   > $$
   > \mu=\frac{\langle b_2,b_1\rangle}{\langle b_1,b_1\rangle}=\frac12,
   > \qquad
   > \tilde b_2=b_2-\frac12b_1=(0,1)^\top.
   > $$
   > 若 $(0,1)^\top\in\mathcal L$，就应存在整数 $z_1,z_2$，使
   > $$
   > z_1(2,0)+z_2(1,1)=(0,1).
   > $$
   > 解得 $z_2=1$，但 $z_1=-\frac{1}{2}\notin\mathbb Z$，所以 $(0,1)^\top\notin\mathcal L$。
   >
   > 原因是 Gram-Schmidt 用非整数倍 $\mu_{i,j}$ 去减原基向量，得到的新向量通常就离开了离散格点。$\tilde b_i$ 是分析格几何的辅助正交方向，不是新的格基；Babai 等算法用它确定投影方向，但最后仍要把系数取整，再用原始基 $B$ 重建真正的格点。
4. **基质量指标**：
   - **正交缺陷（Orthogonality Defect）**：$\delta(B) = \frac{\prod_{i=1}^n \|b_i\|_2}{\det(\mathcal{L})} \ge 1$，完全正交时取 $1$。
   - **Hadamard 比率**<span style="color:#CC878E">（Hadamard Ratio）</span>：$\mathcal{H}(B) = \left( \frac{\det(\mathcal{L})}{\prod_{i=1}^n \|b_i\|_2} \right)^{1/n} \in (0, 1]$，越靠近 $1$ 基越好。

### 1.4 逐次最小长度、Minkowski 定理与高斯启发式 ★★

1. **逐次最小长度 $\lambda_i(\mathcal{L})$**：
   以原点为球心，内部至少包含 $i$ 个**线性无关**非零格向量的最小闭球半径：
   $$ \lambda_i(\mathcal{L}) = \inf \{ r > 0 \mid \dim(\text{span}(\mathcal{L} \cap \mathcal{B}(0, r))) \ge i \} $$
   显然 $0 < \lambda_1(\mathcal{L}) \le \lambda_2(\mathcal{L}) \le \dots \le \lambda_n(\mathcal{L})$，其中 $\lambda_1(\mathcal{L})$ 是最短非零格向量的欧氏长度。

   > [!annotation]- 批注：什么是“非零格向量”，它是基向量的意思吗？
   > **不是**只指基向量，它的范围比基向量大得多。
   >
   > 1. **格向量（Lattice Vector）**：从原点指向格中**任意一个格点**的向量，即由基向量做任意整数线性组合 $x_1 b_1 + \dots + x_n b_n$（$x_i \in \mathbb{Z}$）得到的向量，共有无穷多个。**基向量**只是用来生成整张网格的那 $n$ 根骨架向量，只是格向量中极小的子集。
   > 2. **为什么强调“非零”**：零向量 $\mathbf{0}$（原点）永远属于任何格且长度为 $0$；不排除 $\mathbf{0}$，“最短格向量”永远是平凡的 $\mathbf{0}$，没有意义，因此必须限定 $v \in \mathcal{L} \setminus \{\mathbf{0}\}$。
   >
   > **用 1.2 节的坏基举例**：坏基向量 $b'_1 = (3, 4)^\top,\; b'_2 = (4, 6)^\top$ 的长度分别是 $5$ 和 $\sqrt{52} \approx 7.21$，但它们的整线性组合：
   > $$
   > 3b'_1 - 2b'_2 = (9 - 8,\; 12 - 12)^\top = (1, 0)^\top
   > $$
   > 虽然**不在坏基里**，却是这张格的一个**非零格向量**，且长度只有 $1$（即真正的 $\lambda_1(\mathcal{L}) = 1$）。正因 $\lambda_i(\mathcal{L})$ 考察的是整张格里的所有非零格向量而非某组特定的基，它才是与基选择无关的格几何不变量。
2. **Minkowski 第一定理**：任意秩为 $n$ 的格必定存在短向量，满足：
   $$ \lambda_1(\mathcal{L}) \le \sqrt{n} \cdot \det(\mathcal{L})^{1/n} \quad \text{（高维渐近界 } \sqrt{\frac{2n}{\pi e}}\det(\mathcal{L})^{1/n}\text{）} $$
3. **高斯启发式**<span style="color:#CC878E">（Gaussian Heuristic，GH）</span>：
   对于密码学里随机出现的 $n$ 维格，半径为 $R$ 的球内大约包含的格点数等于“球体积 / 基本域体积”：$\frac{V_n(R)}{\det(\mathcal{L})}$。令其等于 $1$，即可估计随机格真实的最短向量长度：
   $$ \text{gh}(\mathcal{L}) \approx \sqrt{\frac{n}{2\pi e}} \cdot \det(\mathcal{L})^{1/n} $$

> **论文里怎么用 GH**：做安全性攻击分析时，攻击者会把私钥或误差向量埋入一个格里当成目标短向量 $v$。如果 $\|v\|_2 \ll \text{gh}(\mathcal{L})$，说明 $v$ 构成了全格里“鹤立鸡群”的唯一最短向量问题<span style="color:#CC878E">（Unique Shortest Vector Problem，uSVP）</span>目标解，BKZ 更容易把它拽出来；反过来设计参数时要让它足够接近或隐匿在周围格点尺度中。

> **↩ 检查点回跳**：[[#^q-1-8-2|1.8-2]]

### 1.5 对偶格与 $q$-ary 格：连接线性方程与几何格的桥梁 ★★

**直觉**：为什么像 $Az \equiv 0 \pmod q$ 这种纯模线性方程问题，突然就能用高维欧氏球和格基约化来分析？靠的就是 **$q$-ary 格**。

> [!annotation]- 批注：什么是“纯模线性方程” $Az \equiv 0 \pmod q$？为什么靠 $q$-ary 格就能用欧氏球与格基约化分析？
> **一、什么是“纯模线性方程” $Az \equiv 0 \pmod q$？**
> - **$A$** 是已知的 $n \times m$ 整数矩阵（通常未知数多于方程，$m > n$），**$z = (z_1, \dots, z_m)^\top \in \mathbb{Z}^m$** 是待求的整数向量。
> - **$\equiv 0 \pmod q$** 读作“模 $q$ 余数为 $0$”，即左边算出来**正好是 $q$ 的整数倍（能被 $q$ 整除）**。它把线代里的齐次方程 $Az = 0$ 从“严格等于 $0$”放宽为“是 $q$ 的整数倍”。
> - **例子**：取 $q = 7$、$A = \begin{bmatrix} 1 & 2 & 3 \\ 4 & 1 & 5 \end{bmatrix}$，方程即要求 $z_1 + 2z_2 + 3z_3$ 与 $4z_1 + z_2 + 5z_3$ 同时为 $7$ 的倍数；代入 $z = (1, 0, 2)^\top$ 得 $7$ 与 $14$，均满足。
> - **为什么说“纯”**：从表面看它只是纯代数/算余数的解方程问题，不涉及距离、角度或球体（若再要求找到“很短”的非零整数解，就构成 **SIS 问题**）。
>
> **二、$q$-ary 格如何把它翻译成几何问题？**
> 1. **全部整数解天然构成一张格**：把所有满足 $Az \equiv 0 \pmod q$ 的整数向量收集成 $\Lambda_q^\perp(A)$。若 $z_1, z_2$ 是解，则 $A(z_1 - z_2) \equiv 0 \pmod q$ 仍是解（加法/减法封闭），且所有解都在 $\mathbb{Z}^m$ 上（天然离散），满足 1.1 节格的定义。
> 2. **为何叫 $q$-ary 格**：把任意解的任意坐标加上 $q$ 的整数倍，模 $q$ 后结果不变仍是解，因此网格每隔距离 $q$ 周期性重复（包含 $q\mathbb{Z}^m$ 子格）。
> 3. **2D 极简例子**：取 $q = 5$、$A = \begin{bmatrix} 1 & 2 \end{bmatrix}$，方程 $z_1 + 2z_2 \equiv 0 \pmod 5$ 的整数解包含 $(0,0),(5,0),(0,5),(-2,1),(1,2),(3,1)$ 等，画在 $\mathbb{R}^2$ 上恰好是由基向量 $(-2,1)^\top$ 和 $(1,2)^\top$ 生成的二维网格。
> 4. **代数 $\to$ 几何武器对接**：
>    - **欧氏球（Minkowski / 高斯启发式）**：问“方程有没有长度 $< R$ 的短非零解”，等价于问“以原点为球心、半径 $R$ 的高维欧氏球内有没有非零格点”，可用 $\det(\Lambda_q^\perp(A)) \le q^n$ 估算最短解尺度；
>    - **格基约化（LLL / BKZ）**：先写出解空间的一组长而歪的坏基，交给 LLL/BKZ 压短，输出的短基向量就是方程的短解；
>    - **LWE 同理**：像空间 $q$-ary 格 $\Lambda_q(A)$ 对应无噪点阵 $A^\top s \pmod q$，LWE 样本 $b \equiv A^\top s + e \pmod q$ 即“格点被小噪声 $e$ 推偏一点”，破解 LWE 因此等价于找最近格点（CVP / BDD）。

1. **对偶格（Dual Lattice）**：
   $$ \mathcal{L}^* = \{ y \in \text{span}(\mathcal{L}) \mid \langle x, y \rangle \in \mathbb{Z}, \;\forall x \in \mathcal{L} \} $$
   若满秩基为 $B$，则对偶格基为 $B^{-\top}$，且 $\det(\mathcal{L}^*) = \det(\mathcal{L})^{-1}$。原格最短向量越长，对偶格就越密（Banaszczyk 转移定理：$1 \le \lambda_1(\mathcal{L}) \lambda_n(\mathcal{L}^*) \le n$）。

   > [!annotation]- 批注：逐符号拆解对偶格定义 $\mathcal{L}^*$
   > 整条公式直译为：**在原格 $\mathcal{L}$ 所在的同一个实数线性空间里，收集所有满足“与原格中每一个格点做点积全都是整数”的向量 $y$。**
   >
   > - **$\mathcal{L}^*$**：原格 $\mathcal{L}$ 的对偶格（上标 `*` 表示“对偶”）。
   > - **$y \in \text{span}(\mathcal{L})$**：候选向量 $y$ 必须落在 $\mathcal{L}$ 张成的实数线性空间内。满秩时它就是整个 $\mathbb{R}^n$；但非满秩时（如 2D 网格平放在 $\mathbb{R}^3$ 的 $xy$ 平面），任意竖直向量 $(0,0,c)^\top$ 与网格点积皆为 $0 \in \mathbb{Z}$，不限制在 $\text{span}(\mathcal{L})$ 内就会把整条连续 $z$ 轴吸进来，破坏离散性。
   > - **$\langle x, y \rangle \in \mathbb{Z},\;\forall x \in \mathcal{L}$**：对原格里**任意**格点 $x$，欧氏内积 $x^\top y$ 都是整数。实操中**只需验证 $y$ 与原格的 $n$ 个基向量 $b_1,\dots,b_n$ 点积均为整数**即可（因任意格点是基向量的整线性组合，整数乘加仍为整数）。
   >
   > **小例子**：
   > - **1D**：$\mathcal{L} = 3\mathbb{Z}$（基为 $3$），满足 $3y \in \mathbb{Z}$ 的只有 $y = k/3$，故 $\mathcal{L}^* = \frac{1}{3}\mathbb{Z}$。
   > - **2D**：取基 $b_1=(2,0)^\top,\; b_2=(1,1)^\top$，需满足 $2y_1 \in \mathbb{Z}$ 且 $y_1+y_2 \in \mathbb{Z}$；如 $y=(0.5,0.5)^\top$ 满足条件（$\in \mathcal{L}^*$），而 $y=(0.5,0)^\top$ 得 $y_1+y_2=0.5 \notin \mathbb{Z}$（$\notin \mathcal{L}^*$）。

   > [!annotation]- 批注：对偶格基 $B^{-\top}$、行列式倒数与 Banaszczyk 转移定理推导
   > 1. **为什么满秩对偶格基为 $B^{-\top}$**：满秩基 $B \in \mathbb{R}^{n\times n}$ 可逆，$B^{-\top} := (B^{-1})^\top = (B^\top)^{-1}$。任意原格点写作 $Bu$（$u \in \mathbb{Z}^n$），则：
   >    $$
   >    (Bu)^\top y = u^\top (B^\top y) \in \mathbb{Z},\;\forall u \in \mathbb{Z}^n \iff B^\top y = v \in \mathbb{Z}^n \iff y = B^{-\top} v
   >    $$
   >    可见所有对偶格点正是 $B^{-\top}$ 的整线性组合，故 $B^{-\top}$ 为 $\mathcal{L}^*$ 的基。
   > 2. **为什么 $\det(\mathcal{L}^*) = \det(\mathcal{L})^{-1}$**：这里 $^{-1}$ 是实数倒数。因为转置不改行列式、求逆使行列式取倒数：
   >    $$
   >    \det(\mathcal{L}^*) = \left|\det(B^{-\top})\right| = \left|\det(B^{-1})\right| = \frac{1}{|\det(B)|} = \det(\mathcal{L})^{-1}
   >    $$
   >    几何上意味着**原格越稀疏（基本域体积大），对偶格就越稠密（基本域体积小）**。
   > 3. **Banaszczyk 转移定理 $1 \le \lambda_1(\mathcal{L})\lambda_n(\mathcal{L}^*) \le n$**：其中 $\lambda_1(\mathcal{L})$ 是原格最短非零向量长度，$\lambda_n(\mathcal{L}^*)$ 是对偶格中凑齐 $n$ 个线性无关向量的最小球半径。
   >    - **左半边 $1 \le \lambda_1(\mathcal{L})\lambda_n(\mathcal{L}^*)$**：取原格最短非零向量 $x$（$\|x\|_2=\lambda_1(\mathcal{L})$）。对偶格那 $n$ 个长度 $\le \lambda_n(\mathcal{L}^*)$ 的线性无关向量张成整个空间，不可能全与 $x$ 正交，故必存在 $y \in \mathcal{L}^*$ 使 $\langle x, y \rangle \in \mathbb{Z} \setminus \{0\}$，即 $|\langle x, y \rangle| \ge 1$。由柯西-施瓦茨不等式得 $1 \le |\langle x, y \rangle| \le \|x\|_2 \|y\|_2 \le \lambda_1(\mathcal{L})\lambda_n(\mathcal{L}^*)$。
   >    - **右半边 $\lambda_1(\mathcal{L})\lambda_n(\mathcal{L}^*) \le n$**：改写为 $\frac{1}{\lambda_1(\mathcal{L})} \le \lambda_n(\mathcal{L}^*) \le \frac{n}{\lambda_1(\mathcal{L})}$，说明两者严格成反比量级——**原格最短向量越长，对偶格在所有 $n$ 个方向上就越密**。
   > 4. **2D 验算例子**：取 $B = \begin{bmatrix} 2 & 0 \\ 0 & 5 \end{bmatrix}$（$n=2$），则 $\det(\mathcal{L})=10,\; \lambda_1(\mathcal{L})=2$；对偶格基 $B^{-\top} = \begin{bmatrix} 1/2 & 0 \\ 0 & 1/5 \end{bmatrix}$，得 $\det(\mathcal{L}^*)=1/10 = \det(\mathcal{L})^{-1}$，且 $\lambda_2(\mathcal{L}^*)=0.5$，乘积 $\lambda_1(\mathcal{L})\lambda_2(\mathcal{L}^*)=2\times 0.5 = 1 \in [1, 2]$。
2. **两类核心 $q$-ary 格**：给定模 $q$ 随机矩阵 $A \in \mathbb{Z}_q^{n \times m}$（通常 $m > n$）：
   - **正交 $q$-ary 格**（对应 **SIS**<span style="color:#CC878E">：Short Integer Solution，小整数解问题</span>）：
     $$ \Lambda_q^\perp(A) = \{ z \in \mathbb{Z}^m \mid A z \equiv 0 \pmod q \}, \qquad \det(\Lambda_q^\perp(A)) \le q^n $$
   - **像空间 $q$-ary 格（对应 LWE）**：
     $$ \Lambda_q(A) = \{ y \in \mathbb{Z}^m \mid \exists s \in \mathbb{Z}_q^n \text{ s.t. } y \equiv A^\top s \pmod q \}, \qquad \det(\Lambda_q(A)) \ge q^{m-n} $$
   两者满足严格的对偶伸缩关系：$\Lambda_q^\perp(A) = q \cdot (\Lambda_q(A))^*$，且都包含 $q\mathbb{Z}^m$ 子格（周期至多为 $q$）。这从几何上直接解释了为什么 **SIS 与 LWE 在数学上互为对偶**。

> **↩ 检查点回跳**：[[#^q-1-8-3|1.8-3]]

### 1.6 格基约化与安全评估：LLL、BKZ、Core-SVP 与 Lattice Estimator ★★★

> 几乎所有 PQC 和 FHE 论文都会在参数节写一句："We choose parameters to achieve $\lambda \ge 128$-bit security estimated by Lattice Estimator under the Core-SVP model." 下面拆开它的全部算账细节。

> [!annotation]- 批注：SVP、LLL、BKZ 的整体作用与核心数学补充
> **先看整体作用（三者不是并列概念，而是一条“考题 + 预处理器 + 主力引擎”的流水线）：**
> - **SVP（最短向量问题）是“终极考题”**：破解格密码（从 LWE / SIS 构造的格里拽出短私钥或短噪声）最终都要归结为求解高维 SVP 或其近似版。
> - **LLL 是“廉价快速预处理器”**：多项式时间内把又长又歪的坏基初步整理短直，但视野只有相邻 $2$ 维，高维精度指数退化，单靠它破不了现代格密码。
> - **BKZ-$\beta$ 是“主力攻城引擎 & 安全标尺”**：把 LLL 的 $2$ 维窗口扩大到连续 $\beta$ 维，反复调用**精确 $\beta$ 维 SVP 求解器**逼近全格最短向量；攻破所需最小块大小 $\beta$ 直接决定了密码方案的安全比特数。
> - 整体工作流：**输入坏基 $\xrightarrow{\text{LLL 快速热身}}$ 初步约化基 $\xrightarrow{\text{BKZ-}\beta\text{ 滑动调用 }\beta\text{ 维精确 SVP}}$ 极短向量（攻破 / 估参）**。
>
> **一、SVP 的数学补充：本质是什么，求解器怎么算？**
> - **数学本质（整数二次规划）**：给定基矩阵 $B \in \mathbb{R}^{m \times n}$，精确 SVP 求解的是：
>   $$
>   \min_{x \in \mathbb{Z}^n \setminus \{0\}} \|B x\|_2^2 = \min_{x \in \mathbb{Z}^n \setminus \{0\}} x^\top (B^\top B) x
>   $$
>   去掉整数限制只是一道简单的最小特征值题，但离散整数约束 $x \in \mathbb{Z}^n \setminus \{0\}$ 会引发高维组合爆炸。
> - **两类精确 $\beta$ 维 SVP 求解器（供 BKZ 内部调用）**：
>   1. **枚举法（Enumeration）**：沿 GSO 正交坐标从后往前做深度优先树搜索，剪枝穷举半径 $R$ 的球内全部整点；**内存极省（多项式空间）**，但时间为**超指数 $2^{O(\beta \log \beta)}$**，仅适合较小块 $\beta \lesssim 70$。
>   2. **格筛法（Lattice Sieving）**：先采样约 $2^{0.2075\beta}$ 个格向量，不断寻找夹角 $< 60^\circ$ 的向量对做差（因 $\cos\theta > \frac{1}{2}$ 必有 $\|u - v\|_2 < \max(\|u\|_2, \|v\|_2)$），逐轮筛出更短向量；时间为**单指数 $2^{0.292\beta + o(\beta)}$**（量子版借助 Grover 加速近邻搜索降至 $2^{0.265\beta + o(\beta)}$），是大块 $\beta$ 的最强求解器与 Core-SVP 定参基准，代价是需约 $2^{0.2075\beta}$ 指数级内存（$60^\circ$ 与 $2^{0.2075\beta}$ 完整推导见下方第 2 条格筛法批注）。
>
> **二、LLL 的数学补充（速览，详推见下方第 1 条批注）**
> - LLL 仅通过两类**保格初等整列变换**（$|\det U|=1$，不改变格点与 $\det(\mathcal{L})$）在多项式时间内完成整理：按倒序做**尺寸约化** $b_i \leftarrow b_i - \lfloor\mu_{i,j}\rceil b_j$ 压出 $|\mu_{i,j}| \le 0.5$，再按相邻 $2$ 维 **Lovász 条件**交换排序以均衡 GSO 长度轮廓，从而推出 $\|b_1\|_2 \le 2^{(n-1)/2}\lambda_1(\mathcal{L})$。低维（如 $n=2$）几乎直接命中 $\lambda_1$，高维下因 $2$ 维局部误差连乘放大而仅作 BKZ 预处理。
>
> **三、BKZ-$\beta$ 的数学补充：投影子格、滑动窗口与 $\delta_0(\beta)$**
> - **正交投影子格 $\mathcal{L}_{[j, k]}$**：记 $\pi_j(v)$ 为向量 $v$ 去除 $\text{span}(b_1, \dots, b_{j-1})$ 分量后的正交投影（只保留 $\tilde{b}_j, \dots, \tilde{b}_n$ 方向）。对窗口 $[j, k]$（$k = \min(j+\beta-1, n)$），定义维度 $\le \beta$ 的局部子格：
>   $$
>   \mathcal{L}_{[j, k]} = \mathcal{L}\big(\pi_j(b_j),\, \pi_j(b_{j+1}),\, \dots,\, \pi_j(b_k)\big)
>   $$
> - **滑动窗口一轮（Tour）流程**：窗口起点 $j$ 从 $1$ 滑到 $n-1$：先在 $\mathcal{L}_{[j,k]}$ 上调用一次**精确 $\beta$ 维 SVP 求解器**，得到最短投影向量对应的整系数 $(c_j,\dots,c_k)$ 并还原出原格向量 $v = \sum_{r=j}^k c_r b_r$；若 $\|\pi_j(v)\|_2 < \|\tilde{b}_j\|_2$，则将 $v$ 插入第 $j$ 位并用 **LLL** 消去线性相关、恢复满秩基，随后窗口右移反复迭代。
> - **两端特例**：$\beta = 2$ 时窗口只含相邻 $2$ 维，本质退化为 **LLL**；$\beta = n$ 时退化为直接求解全格精确 SVP（即 **HKZ 约化**，质量最优但 $2^{0.292n}$ 代价不可承受）。
> - **根 Hermite 因子 $\delta_0(\beta)$**：多轮约化后输出长度满足 $\|b_1\|_2 \approx \delta_0(\beta)^n \det(\mathcal{L})^{1/n}$，在大 $\beta$ 下按高斯启发式渐近满足：
>   $$
>   \delta_0(\beta) \approx \left(\frac{\beta}{2\pi e}(\pi\beta)^{1/\beta}\right)^{\frac{1}{2(\beta-1)}}
>   $$
>   增大 $\beta$ 会让 $\delta_0(\beta)$ 更接近 $1$（找到更短向量），但单次筛法代价 $2^{0.292\beta}$ 呈指数飙升——这正是现代格密码在效率与安全性之间权衡定参的核心依据。

1. **LLL**<span style="color:#CC878E">（Lenstra-Lenstra-Lovász，LLL 格基约化算法）</span>：
   在**多项式时间**内把任意坏基约化到满足 Lovász 条件，输出的第一向量长度满足 $\|b_1\|_2 \le 2^{(n-1)/2} \lambda_1(\mathcal{L})$。由于近似因子是指数级 $2^{n/2}$，当 $n \ge 500$ 时 LLL 完全无法直接破译现代格密码，但它是一切高级攻击的免费预处理步骤。

   > [!annotation]- 批注：LLL 怎么把系数压到 $|\mu_{i,j}| \le 0.5$、为何整张格不变，以及 Lovász 条件与 $2^{(n-1)/2}$ 怎么来？
   > **一、尺寸约化：如何确保所有 GSO 系数 $|\mu_{i,j}| \le 0.5$？**
   > 整理第 $i$ 根基向量 $b_i$ 时，对每个 $j < i$ 把 $\mu_{i,j}$ 四舍五入取最近整数 $c = \lfloor \mu_{i,j} \rceil \in \mathbb{Z}$，执行：
   > $$
   > b_i \leftarrow b_i - c \cdot b_j
   > $$
   > 1. **为何立刻落进 $[-0.5, 0.5]$**：因为 $b_j \in \text{span}(b_1, \dots, b_{i-1})$，减去它不改变任何正交基 $\tilde{b}_k$，且新系数 $\mu_{i,j}^{\text{new}} = \mu_{i,j} - \lfloor \mu_{i,j} \rceil$ 必然满足 $|\mu_{i,j}^{\text{new}}| \le 0.5$。
   > 2. **为何必须倒序 $j = i-1, i-2, \dots, 1$**：因 $b_j = \tilde{b}_j + \sum_{k=1}^{j-1}\mu_{j,k}\tilde{b}_k$ **不含**编号大于 $j$ 的 $\tilde{b}_{j+1},\dots,\tilde{b}_{i-1}$，减 $c\,b_j$ 只会连带改动前面的 $\mu_{i,k}$（$k<j$），而**绝不破坏已经修好的后面系数**（$k>j$）。例如 $\mu_{3,2}=2.7,\;\mu_{3,1}=0.2,\;\mu_{2,1}=0.4$：先修 $j=2$（减 $3b_2$）得 $\mu_{3,2}=-0.3,\;\mu_{3,1}=-1.0$；再修 $j=1$（加 $b_1$）得 $\mu_{3,1}=0$，且 $\mu_{3,2}=-0.3$ 纹丝不动。
   >
   > **二、为什么 $b_i \leftarrow b_i - c \cdot b_j$（$c \in \mathbb{Z}$）整张格完全不变？**
   > 以 $b'_2 = b_2 - 3b_1$（$b_1$ 不动）为例，直接检验**双向整数可达**：
   > - **新基 $\subseteq$ 旧基（不多出新点）**：$x_1 b_1 + x_2 b'_2 = (x_1 - 3x_2)b_1 + x_2 b_2$，系数仍是整数，必在旧格内。
   > - **旧基 $\subseteq$ 新基（不漏掉旧点）**：移项得 $b_2 = b'_2 + 3b_1$，故 $y_1 b_1 + y_2 b_2 = (y_1 + 3y_2)b_1 + y_2 b'_2$，系数仍是整数，旧格里任意点新基全能走到。
   > - **对比两个反例**：若系数用小数（如 GSO 里的 $b_2 - 0.5 b_1$），会走出旧格之外（多出非格点，所以 GSO 的 $\tilde{b}_i$ 只作辅助标尺、绝不替换原基）；若把基向量乘整数（如 $b'_2 = 2b_2$），移项需走半步 $b_2 = \frac{1}{2}b'_2$，会丢掉一半格点。
   > - **矩阵视角**：该操作等价于右乘初等幺模矩阵 $U = \begin{bmatrix} 1 & -c \\ 0 & 1 \end{bmatrix}$，满足 $\det(U) = 1$ 且 $U^{-1} = \begin{bmatrix} 1 & +c \\ 0 & 1 \end{bmatrix}$ 全为整数，因此整张格纹丝不动。
   >
   > **三、Lovász 条件、GSO 顺序依赖与 $2^{(n-1)/2}$ 近似界**
   > - **为何需要交换基向量顺序**：GSO 强依赖基向量排列顺序，且 $\prod_{i=1}^n \|\tilde{b}_i\|_2 = \det(\mathcal{L})$ 恒定（此消彼长）。标准 Lovász 条件（$\delta = \frac{3}{4}$）要求 $\frac{3}{4}\|\tilde{b}_{k-1}\|_2^2 \le \|\tilde{b}_k\|_2^2 + \mu_{k,k-1}^2\|\tilde{b}_{k-1}\|_2^2$；一旦不满足，说明把 $b_k$ 调到 $b_{k-1}$ 前面能让靠前的正交长度显著变短，立即交换（$\det = -1$ 仍保格）并重新倒序尺寸约化。
   > - **三行导出 $2^{(n-1)/2}$**：将 $|\mu_{k,k-1}| \le \frac{1}{2}$ 代入 Lovász 条件得 $\|\tilde{b}_k\|_2^2 \ge \frac{1}{2}\|\tilde{b}_{k-1}\|_2^2$，一路递推有 $\|\tilde{b}_i\|_2 \ge 2^{-(i-1)/2}\|b_1\|_2 \ge 2^{-(n-1)/2}\|b_1\|_2$；而格中任意非零向量长度都不小于 $\min_i \|\tilde{b}_i\|_2$，故 $\lambda_1(\mathcal{L}) \ge 2^{-(n-1)/2}\|b_1\|_2$，即 $\|b_1\|_2 \le 2^{(n-1)/2}\lambda_1(\mathcal{L})$。
   > - **注（维数 $n$ 的含义）**：这里的 $n$ 是**格的维度（秩）**，而非多项式最高次数；映射到多项式体制时，RLWE（模 $X^N+1$，共 $N$ 项系数）对应 $n = N$，MLWE（秩 $k$）对应基础维度 $n = kN$（如 ML-KEM-512 为 $2\times 256 = 512$），实际攻击格维数通常更大。
2. **BKZ-$\beta$（Block Korkine-Zolotarev）**：
   用**块大小（Block Size）$\beta$** 在计算时间与基质量之间连续折中：每次取连续 $\beta$ 维的 GSO 投影子格，调用一次**精确 $\beta$ 维 SVP（Shortest Vector Problem，最短向量问题）求解器**（目前最强的是**格筛法 Lattice Sieving**），然后滑动窗口反复迭代。
   - **约化质量**：输出向量长度满足 $\|b_1\|_2 \approx \delta_0(\beta)^n \det(\mathcal{L})^{1/n}$，根 Hermite 因子 $\delta_0(\beta)$ 随 $\beta$ 增大而趋近 $1$。
   - **指数时间代价（筛法）**：经典筛法需 $2^{0.292\beta + o(\beta)}$ 次操作；量子筛法（用 Grover 加速邻近向量搜索）需 $2^{0.265\beta + o(\beta)}$ 次操作。

   > [!annotation]- 批注：格筛法为什么是 $60^\circ$？高维球冠概率 $(\sin 60^\circ)^\beta$ 与 $2^{0.2075\beta} / 2^{0.292\beta}$ 怎么推出来的？
   > **一、4 行余弦定理：为什么夹角 $< 60^\circ$ 做差一定变短？**
   > 不失一般性设 $\|u\|_2 \ge \|v\|_2 > 0$（即 $\max(\|u\|_2, \|v\|_2) = \|u\|_2$），两向量夹角 $\theta < 60^\circ \iff \cos\theta > \frac{1}{2}$：
   > $$
   > \begin{aligned}
   > \|u - v\|_2^2 &= \|u\|_2^2 + \|v\|_2^2 - 2\|u\|_2\|v\|_2 \cos\theta \\
   > &< \|u\|_2^2 + \|v\|_2^2 - \|u\|_2\|v\|_2 \\
   > &= \|u\|_2^2 - \|v\|_2\underbrace{\big(\|u\|_2 - \|v\|_2\big)}_{\ge\, 0} \le \|u\|_2^2
   > \end{aligned}
   > $$
   > 两边开根号即得 $\|u - v\|_2 < \|u\|_2 = \max(\|u\|_2, \|v\|_2)$。
   > - **几何直觉**：等长两向量夹角正好 $60^\circ$ 时围成等边三角形（底边 $u - v$ 与腰等长，打平）；只要顶角比 $60^\circ$ 更尖，底边必然变短，可用短向量 $v$ 把长向量 $u$ 削短并替换放回池子（对称地，夹角 $> 120^\circ$ 即 $\cos\theta < -\frac{1}{2}$ 时，做加法 $u + v$ 同样必变短）。
   >
   > **二、高维球冠概率：$\Pr[\theta(u, v) < 60^\circ] \approx (\sin 60^\circ)^\beta$ 怎么算出来的？**
   > 固定单位向量 $u$ 在 $\beta$ 维单位球面 $S^{\beta-1}$ 的北极点，随机撒单位向量 $v$（余纬度 $\theta \in [0, \pi]$），则 $\theta < \alpha$ 对应扣在北极的半张角 $\alpha$ 球冠。按纬度 $\theta$ 水平切片，截面是半径 $r = \sin\theta$ 的 $(\beta - 2)$ 维球面，面积微元正比于 $(\sin\theta)^{\beta - 2}\,\mathrm{d}\theta$，故精确概率为：
   > $$
   > \Pr[\theta < \alpha] = \frac{\displaystyle\int_0^{\alpha} (\sin\theta)^{\beta-2}\,\mathrm{d}\theta}{\displaystyle\int_0^{\pi} (\sin\theta)^{\beta-2}\,\mathrm{d}\theta}
   > $$
   > 当 $\beta$ 很大时，曲线 $(\sin\theta)^{\beta-2}$ 被各自区间最高峰主导（拉普拉斯近似）：
   > 1. **分母（全貌挤在赤道 $\theta = \frac{\pi}{2}$）**：设 $\theta = \frac{\pi}{2} + t$，$\cos t \approx e^{-t^2/2}$，高斯积分得 $\int_0^\pi (\sin\theta)^{\beta-2}\,\mathrm{d}\theta \approx \int_{-\infty}^{+\infty} e^{-\frac{\beta-2}{2}t^2}\,\mathrm{d}t = \sqrt{\frac{2\pi}{\beta-2}} \sim \sqrt{\frac{2\pi}{\beta}}$。
   > 2. **分子（球冠挤在帽檐 $\theta = \alpha < \frac{\pi}{2}$）**：设 $s = \alpha - \theta \ge 0$，$\ln\sin(\alpha-s) \approx \ln\sin\alpha - s\cot\alpha$，积分得 $\int_0^\alpha (\sin\theta)^{\beta-2}\,\mathrm{d}\theta \approx (\sin\alpha)^{\beta-2}\int_0^{+\infty} e^{-(\beta-2)(\cot\alpha)s}\,\mathrm{d}s = \frac{(\sin\alpha)^{\beta-1}}{(\beta-2)\cos\alpha}$。
   > 3. **分子 $\div$ 分母**：
   >    $$
   >    \Pr[\theta < \alpha] \sim \frac{1}{\sqrt{2\pi\beta}\,\cos\alpha}\,(\sin\alpha)^{\beta-1}
   >    $$
   >    代入 $\alpha = 60^\circ$（$\sin 60^\circ = \frac{\sqrt{3}}{2},\;\cos 60^\circ = \frac{1}{2}$），多项式因子并入 $2^{o(\beta)}$，得 $\Pr[\theta(u, v) < 60^\circ] \approx (\sin 60^\circ)^\beta = \left(\frac{3}{4}\right)^{\beta/2} = 2^{-0.2075\beta + o(\beta)}$。
   > - **一句话几何直觉**：高维球面面积几乎全集中在**赤道**（半径 $1$），半张角 $60^\circ$ 球冠面积几乎全集中在**帽檐**（半径 $\sin 60^\circ$），故面积比在指数级上就是 $(\sin 60^\circ / 1)^\beta$。
   >
   > **三、由此推出的 $2^{0.2075\beta}$ 内存与 $2^{0.292\beta}$ 时间**
   > - **内存规模**：要让池子里总能凑出夹角 $< 60^\circ$ 的向量对不卡死，池子至少需常驻该概率倒数级别的向量数：
   >   $$
   >   N_{\text{list}} \approx \left(\frac{2}{\sqrt{3}}\right)^\beta = 2^{\,\log_2(2/\sqrt{3})\cdot\beta} \approx 2^{0.2075\beta} \qquad \left(\log_2\frac{2}{\sqrt{3}} = 1 - \frac{1}{2}\log_2 3 \approx 0.2075\right)
   >   $$
   > - **时间规模**：暴力两两比对需 $N_{\text{list}}^2 \approx 2^{0.415\beta}$；现代 BDGL16 筛法用局部敏感哈希（LSH）按方向分桶加速近邻查找，将经典时间指数压至 $\frac{1}{2}\log_2(3/2)\beta \approx \mathbf{0.292\beta}$（Core-SVP 经典安全模型基准）。
3. **Core-SVP<span style="color:#CC878E">（Core Shortest Vector Problem，核心最短向量问题安全模型）</span>安全估算与两大攻击**：
   - **Core-SVP 保守模型**：只计算 BKZ-$\beta$ **调用一次** $\beta$ 维筛法的指数成本（忽略低阶项与多次调用系数），即经典安全强度 $\approx 0.292\beta$ bits，量子安全强度 $\approx 0.265\beta$ bits。因此要达到 128-bit 经典安全，通常必须迫使攻击者使用 $\beta \gtrsim 128/0.292 \approx 438$（实务往往取 $\beta \ge 450$）。
   - **Primal Attack（原攻击）**：把 LWE 实例 $(A, b=As+e)$ 经过 Kannan 嵌入变成齐次格，使 $(s, e, 1)$ 成为唯一的极短向量（uSVP），用 BKZ 找出来。
   - **Dual Attack（对偶攻击）**：在 $\Lambda_q^\perp(A)$ 中用 BKZ 找短向量 $v$，然后算 $v^\top b = v^\top e \pmod q$；因为 $v$ 和 $e$ 都短，$v^\top e$ 集中在 $0$ 附近，从而与均匀随机样本区分开。
   - **Lattice Estimator**：由 Martin Albrecht 等维护的开源 Python 工具，把论文参数 $(n, q, \chi_s, \chi_e)$ 输入后会自动穷举 Primal、Dual、Hybrid<span style="color:#CC878E">（混合攻击）</span>等所有已知变体攻击并取最弱项的 $\beta$ 作为该参数集的实际安全比特数。

> **↩ 检查点回跳**：[[#^q-1-8-4|1.8-4]]

### 1.7 文献钩子汇总

| 知识 | PQC / FHE 文献出现位置 |
|---|---|
| 好基/坏基与 Babai 取整 | FALCON 规范（GPV vs GGH）、Regev '05 解码分析 |
| 高斯启发式 $\text{gh}(\mathcal{L})$ | Albrecht et al. *Concrete Hardness of LWE*、各类 uSVP 攻击边界推导 |
| $q$-ary 格 $\Lambda_q, \Lambda_q^\perp$ | Ajtai '96、SIS/LWE 安全性归约与 Dual Attack |
| BKZ-$\beta$ 与 Core-SVP | NIST FIPS 203/204 安全参数论证、FHE 标准化白皮书（HomomorphicEncryption.org） |
| Lattice Estimator | 几乎所有 2018 年后的 PQC/FHE 算法论文的参数表（如 CKKS/TFHE/ML-KEM 定参） |

### 1.8 检查点

- 为什么格的基变换矩阵 $U$ 必须是整数矩阵且 $|\det(U)| = 1$？如果换成坏基直接跑 Babai 取整算法求解 CVP 会怎样？ ^q-1-8-1
  > **答**：只有 $|\det(U)| = 1$ 时 $U^{-1}$ 才是整数矩阵，才能双向整线性表出同一张格（否则会变成原格的真子格）。坏基向量长且近乎共线，导致 $B'^{-1}$ 条件数极大，目标点到最近格点的微小偏移会被严重放大并越过 $[-0.5, 0.5]$ 取整边界，输出远离目标的错误格点。
  >
  > **[[#1.2 基的非唯一性与幺模变换：好基 vs 坏基 ★★★|🔘 原文：1.2]]**
- 论文用高斯启发式（GH）判断攻击难度时，为什么不希望目标短向量 $\|v\|_2 \ll \text{gh}(\mathcal{L})$？ ^q-1-8-2
  > **答**：$\text{gh}(\mathcal{L})$ 估算了随机格中最短向量的典型尺度；如果秘密向量比 $\text{gh}(\mathcal{L})$ 短得多，它就成了全格唯一显著突出的极短向量（uSVP），更容易被 BKZ 在较小的块大小 $\beta$ 下识别提取。
  >
  > **[[#1.4 逐次最小长度、Minkowski 定理与高斯启发式 ★★|🔘 原文：1.4]]**
- 正交 $q$-ary 格 $\Lambda_q^\perp(A)$ 和像空间 $q$-ary 格 $\Lambda_q(A)$ 分别对应哪个密码难题，它们之间是什么几何关系？ ^q-1-8-3
  > **答**：$\Lambda_q^\perp(A) = \{z : Az \equiv 0 \bmod q\}$ 对应 SIS 问题（找短向量）；$\Lambda_q(A) = \{A^\top s \bmod q\}$ 对应 LWE 问题（在附近找最近点）。两者互为缩放对偶格：$\Lambda_q^\perp(A) = q \cdot (\Lambda_q(A))^*$。
  >
  > **[[#1.5 对偶格与 $q$-ary 格：连接线性方程与几何格的桥梁 ★★|🔘 原文：1.5]]**
- 论文说“在 Core-SVP 模型下达到了 128-bit 经典安全”，这背后的 BKZ 块大小 $\beta$ 是怎么估算出来的？ ^q-1-8-4
  > **答**：Core-SVP 只计算 BKZ-$\beta$ 调用一次 $\beta$ 维筛法的复杂度，经典约为 $2^{0.292\beta}$（量子约为 $2^{0.265\beta}$）；令 $0.292\beta \ge 128$，得到攻击所需最小块大小 $\beta \gtrsim 438$（并由 Lattice Estimator 遍历 Primal/Dual 等攻击取最小值验证）。
  >
  > **[[#1.6 格基约化与安全评估：LLL、BKZ、Core-SVP 与 Lattice Estimator ★★★|🔘 原文：1.6]]**

---

## 2. 格上困难问题、归约与噪声分布

> 理论论文里满屏的 $\text{GapSVP}_\gamma$<span style="color:#CC878E">（Gap Shortest Vector Problem，间隙最短向量问题）</span>、$\text{SIVP}_\gamma$<span style="color:#CC878E">（Shortest Independent Vectors Problem，最短线性无关向量问题）</span>、$\text{BDD}$、SIS、LWE、$\eta_\epsilon(\mathcal{L})$<span style="color:#CC878E">（平滑参数）</span>和 $\text{CBD}$<span style="color:#CC878E">（Centered Binomial Distribution，中心二项分布）</span>到底谁是谁？这一章把“几何难题 $\to$ 平均难题 $\to$ 理论归约 $\to$ 实际噪声选型”的整条逻辑链一次穿起来。

### 2.1 经典几何困难问题：SVP、GapSVP、CVP、BDD 与 SIVP ★★

1. **最短向量问题（SVP & $\gamma$-SVP & $\text{GapSVP}_\gamma$）**：
   - **精确 SVP**：给定格基 $B$，找非零向量 $v \in \mathcal{L}(B)\setminus\{0\}$ 使 $\|v\|_2 = \lambda_1(\mathcal{L})$。
   - **近似 $\gamma$-SVP（Search 搜索版）**：给定近似因子 $\gamma \ge 1$，找非零格向量 $v$ 使 $\|v\|_2 \le \gamma \cdot \lambda_1(\mathcal{L})$。
   - **间隙最短向量问题**（<span style="color:#CC878E">Gap Shortest Vector Problem，</span>$\text{GapSVP}_\gamma$，Decision 判定版）：给定基 $B$ 和阈值 $d > 0$，承诺输入必属以下两类之一，要求判定属于哪一类：YES 实例满足 $\lambda_1(\mathcal{L}(B)) \le d$；NO 实例满足 $\lambda_1(\mathcal{L}(B)) > \gamma \cdot d$。
   > **读论文时的坑**：不要把 $\gamma$-SVP（搜索近似最短向量）和 $\text{GapSVP}_\gamma$（判定最短向量长度是否超过 $\gamma d$ 的间隙判定问题）混为一谈。Regev 等人的理论安全归约证明直接使用的是判定版 $\text{GapSVP}_\gamma$ 与搜索版 $\text{SIVP}_\gamma$（此时 $\gamma = \text{poly}(n)$，如 $\tilde{O}(n^{1.5})$）——而非 NP-hard<span style="color:#CC878E">（Non-deterministic Polynomial-time hard，非确定性多项式时间难）</span>的常数近似因子 $\gamma=O(1)$。

2. **最近向量问题（CVP）与有界距离解码（$\text{BDD}_\gamma$）**：
   - **CVP（非齐次版 SVP）**：给定基 $B$ 和不在格上的目标点 $t \in \mathbb{R}^m$，找格点 $v \in \mathcal{L}(B)$ 最小化 $\|v - t\|_2$。
   - **$\text{BDD}_\gamma$（Bounded Distance Decoding）**：CVP 的承诺子问题，专门对应“格密文解密”。给定基 $B$ 和目标点 $t$，并**额外承诺** $t$ 离格足够近：$\text{dist}(t, \mathcal{L}) < \frac{\lambda_1(\mathcal{L})}{2\gamma}$（当 $\gamma \ge 1$ 时半径小于 $\lambda_1/2$，保证**最近格点唯一**），要求找出这唯一的最近格点 $v$。

3. **最短线性无关向量问题**（<span style="color:#CC878E">Shortest Independent Vectors Problem，</span>$\text{SIVP}_\gamma$）：
   给定秩为 $n$ 的基 $B$，输出 $n$ 个**线性无关**的格向量 $v_1, \dots, v_n \in \mathcal{L}(B)$，满足 $\max_i \|v_i\|_2 \le \gamma \cdot \lambda_n(\mathcal{L}(B))$。直观上就是要求“找出一整套能张成全空间的较短的好基”。

> **↩ 检查点回跳**：[[#^q-2-6-1|2.6-1]]

### 2.2 密码学平均情况核心难题：SIS、LWE 与 LWR ★★★

几何问题输入的是任意实数格基，不适合直接构造均匀随机、紧凑高效的密码协议。密码学家因此提炼出三个代数-概率难题：

1. **小整数解问题（SIS, Short Integer Solution）**：
   给定整数参数 $(n, m, q, \beta)$ 与均匀随机矩阵 $A \xleftarrow{\$} \mathbb{Z}_q^{n \times m}$，找非零整向量 $z \in \mathbb{Z}^m \setminus \{0\}$ 使得：
   $$ A z \equiv 0 \pmod q \quad \text{且} \quad \|z\|_2 \le \beta $$
   **几何本质**：在正交 $q$-ary 格 $\Lambda_q^\perp(A)$ 中寻找长度不超过 $\beta$ 的短向量（必须要求 $\beta < q$，否则 $(q, 0, \dots, 0)^\top$ 是平凡解）。主要用于抗碰撞哈希和格数字签名。

   > [!annotation]- 批注：一句话看懂 SIS
   > **一句话总结**：SIS 的本质，就是**把随机矩阵 $A$ 的各列当成一堆模 $q$ “大砝码”，不许全拿 $0$ 也不许偷懒拿 $q$ 个凑整，只用极小的整系数（$\|z\|_2 \le \beta < q$）把它们刚好配平到模 $q$ 归零**——不限系数大小时随便配，一卡死“极小整系数”就在高维格里难如登天。
2. **容错学习问题（LWE, Learning With Errors, Regev 2005）**：
   给定秘密向量 $s \in \mathbb{Z}_q^n$（从均匀分布或短分布采样），公开样本由独立均匀行 $a_i \xleftarrow{\$} \mathbb{Z}_q^n$ 与小误差 $e_i \leftarrow \chi$ 组成，堆叠成矩阵形式：
   $$ b = A s + e \pmod q, \qquad A \in \mathbb{Z}_q^{m \times n}, \; s \in \mathbb{Z}_q^n, \; e \in \mathbb{Z}^m $$

   > [!annotation]- 批注：如何直觉理解 LWE、矩阵堆叠 $b = As + e \pmod q$ 与各符号含义？
   > **一句话直译**：LWE（容错学习）的本质，就是“**解一组被故意掺入了一点点小误差的模 $q$ 线性方程组**”。
   >
   > **一、先看故事：谁公开、谁保密、难在哪？**
   > 1. **藏好秘密**：心里想好一组 $n$ 个秘密数字，记作列向量 $s = (s_1, s_2, \dots, s_n)^\top$（私钥）。
   > 2. **出 $m$ 道“带一点误差”的算术题**：第 $i$ 道题随机抽 $n$ 个系数 $a_i = (a_{i,1}, \dots, a_{i,n})$，算出内积 $\langle a_i, s \rangle$ 后，**偷偷加上一个小随机误差 $e_i$**（如 $+1, -1, 0$），模 $q$ 得到 $b_i$：
   >    $$
   >    a_{i,1}s_1 + a_{i,2}s_2 + \dots + a_{i,n}s_n + e_i \equiv b_i \pmod q \qquad (i = 1, \dots, m)
   >    $$
   >    每一组 $(a_i, b_i)$ 就是一个公开样本。
   > 3. **公开 vs 保密**：对外只公开系数行 $a_1,\dots,a_m$、带噪结果 $b_1,\dots,b_m$ 与模数 $q$；秘密 $s$ 和误差 $e_1,\dots,e_m$ 全部藏起来。
   > 4. **难在哪**：若无误差（$e_i = 0$），普通高斯消元瞬间就能解出 $s$；一旦每条方程都混进未知小误差 $e_i$，消元时误差会互相乘加放大导致彻底算崩，高维（$n$ 达几百上千）下连量子计算机也无法高效反推 $s$。
   >
   > **二、什么叫“堆叠成矩阵形式”？**
   > 把 $m$ 条方程竖着摞到一起，每一条方程对应矩阵 $A$ 的一行：
   > $$
   > \begin{cases}
   > \langle a_1, s \rangle + e_1 \equiv b_1 \pmod q \\
   > \langle a_2, s \rangle + e_2 \equiv b_2 \pmod q \\
   > \vdots \\
   > \langle a_m, s \rangle + e_m \equiv b_m \pmod q
   > \end{cases}
   > \;\Longleftrightarrow\;
   > \underbrace{\begin{bmatrix} b_1 \\ b_2 \\ \vdots \\ b_m \end{bmatrix}}_{b \;(m\times 1)}
   > =
   > \underbrace{\begin{bmatrix} a_{1,1} & \cdots & a_{1,n} \\ a_{2,1} & \cdots & a_{2,n} \\ \vdots & \ddots & \vdots \\ a_{m,1} & \cdots & a_{m,n} \end{bmatrix}}_{A \;(m\times n)}
   > \underbrace{\begin{bmatrix} s_1 \\ \vdots \\ s_n \end{bmatrix}}_{s \;(n\times 1)}
   > +
   > \underbrace{\begin{bmatrix} e_1 \\ e_2 \\ \vdots \\ e_m \end{bmatrix}}_{e \;(m\times 1)}
   > \pmod q
   > $$
   > $As$ 是一次算出 $m$ 道题的无误差真值，加上 $e$ 是给每道题各自叠加上小误差，最后对 $q$ 取余得到公开向量 $b$。
   >
   > **三、逐符号对照**
   > - **$s \in \mathbb{Z}_q^n$**：$n$ 维秘密列向量（私钥）；可从 $\{0,\dots,q-1\}$ 均匀抽取，也可从短分布（如 $\{-1,0,1\}$）抽取。
   > - **$a_i \xleftarrow{\$} \mathbb{Z}_q^n$**：第 $i$ 道题的公开系数行向量；“独立均匀行”指各行互相独立、每个系数等概率随机抽取，排成 $A$ 的第 $i$ 行。
   > - **$\chi$（读 chi）**：小误差概率分布（如离散高斯或中心二项分布），值集中在 $0$ 附近、远小于 $q$。
   > - **$e_i \leftarrow \chi$**：按分布 $\chi$ 抽取第 $i$ 道题的小误差（箭头无 `$`，因为不是均匀分布）。
   > - **$A \in \mathbb{Z}_q^{m \times n}$**：由 $m$ 个行向量 $a_i$ 上下堆叠成的 $m$ 行 $n$ 列公开矩阵（**注意尺寸与上一条 SIS 的 $n \times m$ 相反**，LWE 中方程数 $m$ 通常大于未知数个数 $n$）。
   > - **$e \in \mathbb{Z}^m$**：$m$ 个小误差组成的整列向量（写 $\mathbb{Z}^m$ 不带下标 $q$，强调它是有正有负的小整数）。
   > - **$b = As + e \pmod q$**：最终公开的 $m$ 维模 $q$ 带噪结果向量。
   >
   > **四、对照下方超小参数例子（$n=2, m=3, q=17$）**
   > 藏起秘密 $s=(4,10)^\top$ 与小误差 $e=(1,-1,0)^\top$，对公开矩阵 $A$ 逐行算 $b = As + e \pmod{17}$：
   > - 第 1 行：$5\times 4 + 11\times 10 + (+1) = 131 \equiv 12 \pmod{17}$
   > - 第 2 行：$14\times 4 + 3\times 10 + (-1) = 85 \equiv 0 \pmod{17}$
   > - 第 3 行：$2\times 4 + 9\times 10 + 0 = 98 \equiv 13 \pmod{17}$
   >
   > 对外只公开 $A$ 和 $b = (12, 0, 13)^\top$；攻击者看到的就是“每条结果都被偷偷加减了未知小误差”的模 17 方程组，高维下无法反推出 $s$。

   - **Search-LWE**<span style="color:#CC878E">（搜索版 LWE）</span> vs **Decision-LWE**<span style="color:#CC878E">（判定版 LWE）</span>：前者要求从 $(A, b)$ 中求出 $s$；后者要求区分 $(A, b)$ 究竟是 LWE 样本还是 $\mathbb{Z}_q^{m\times n} \times \mathbb{Z}_q^m$ 上的**真均匀随机样本**。当 $q$ 为多项式素数等常见模数时，**Decision-LWE 与 Search-LWE 多项式时间等价**！这就直接赋予了 LWE 密文“看起来像真随机数”的伪随机性，即满足 IND-CPA<span style="color:#CC878E">（Indistinguishability under Chosen-Plaintext Attack，选择明文攻击下的不可区分性）</span>安全。

     > [!annotation]- 批注：Search-LWE 与 Decision-LWE 为何等价？如何推出伪随机性与 IND-CPA？
     > 整段话串起了格密码安全证明的一条核心因果链：
     > $$
     > \text{算不出私钥（Search-LWE）} \;\Longleftrightarrow\; \text{分不清真假（Decision-LWE）} \;\Longrightarrow\; \text{密文像纯乱码（伪随机性）} \;\Longrightarrow\; \text{猜不出明文（IND-CPA）}
     > $$
     >
     > **一、两种考题：抓真凶（Search）vs 辨真假（Decision）**
     > - **Search-LWE（搜索版）**：明确告诉你 $b = As + e \pmod q$，要求从公开的 $(A, b)$ 中把私钥 $s$ 算出来。
     > - **Decision-LWE（判定版）**：给一对 $(A, b)$，以各 50% 概率来自“真 LWE 样本”或“真均匀随机样本” $\mathbb{Z}_q^{m\times n} \times \mathbb{Z}_q^m$（$\times$ 为笛卡尔积，表示 $A$ 随机抽、$b$ 也完全独立乱填，两者毫无关系）。只要求你以明显高于瞎蒙（50%）的概率分辨真假。
     >
     > **二、为什么“辨真假”和“算私钥”多项式时间等价？（为何要 $q$ 为多项式素数？）**
     > - **Search $\Rightarrow$ Decision（显然）**：若能算出 $s$，验算 $b - As \pmod q$ 是否全是小整数即可瞬间分辨真假。
     > - **Decision $\Rightarrow$ Search（核心归约）**：哪怕手里只有一个极弱的“真假分辨器”，也能把 $s = (s_1,\dots,s_n)^\top$ 的每个分量逐个套出来。以套出第 1 个分量 $s_1$ 为例：
     >   1. 猜一个候选值 $g \in \{0, 1, \dots, q-1\}$；
     >   2. 对每条样本 $(a_i, b_i)$ 独立抽均匀随机数 $r_i \xleftarrow{\$} \mathbb{Z}_q$，构造改造样本：
     >      $$
     >      a'_i = a_i + (r_i, 0, \dots, 0) \pmod q, \qquad b'_i = b_i + r_i \cdot g \pmod q
     >      $$
     >   3. 检查新样本差值：$b'_i - \langle a'_i, s \rangle = e_i + r_i(g - s_1) \pmod q$：
     >      - **猜对了（$g = s_1$）**：$r_i(g - s_1) = 0$，新样本依然是合法的 **LWE 样本**；
     >      - **猜错了（$g \ne s_1$）**：因 $q$ 为素数，非零数 $(g - s_1)$ 模 $q$ 可逆，$r_i(g - s_1)$ 会把 $b'_i$ 彻底打散成**真均匀随机样本**。
     >   4. 喂给分辨器，只有 $g = s_1$ 会被判为 LWE；同理依次套出 $s_2,\dots,s_n$。
     > - **为什么要求“$q$ 为多项式素数”**：**素数**保证 $g \ne s_1$ 时乘以 $r_i$ 能均匀铺满整个 $\mathbb{Z}_q$；**多项式大小**保证逐个试 $g$ 最多只需 $q$ 次，解出完整 $s$ 总共只需 $n \cdot q$（多项式时间）。因此只要算不出 $s$，就必然连真假都分不清。
     >
     > **三、为什么这直接推出“伪随机性”与 IND-CPA 安全？**
     > - **什么是 IND-CPA**：攻击者自选两条明文 $m_0, m_1$ 交给加密者随机挑一个加密；拿到密文后，即使能无限次用公钥自测加密，也猜不出密文对应 $m_0$ 还是 $m_1$（猜对率趋近 50%）。
     > - **伪随机性 + 一次一密效应**：Decision-LWE 困难说明 LWE 样本在计算上与真均匀随机数不可区分（伪随机性）。LWE 加密（无论是单样本形式 $c = (a, \langle a,s\rangle + e + \lfloor q/2\rfloor \mu \bmod q)$，还是下方公钥形式 $v = r^\top b + \lfloor q/2\rfloor \mu \bmod q$）都是用 LWE 伪随机输出去掩盖明文；而在模 $q$ 下，**真均匀随机数加上 $0$ 或加上 $\lfloor q/2\rfloor$ 后分布完全一致**，因此无论加密 `0` 还是 `1`，密文在攻击者眼里全像纯随机乱码，直接满足 IND-CPA 安全。
   - **为什么必须加噪声 $e$？** 若 $e = 0$，攻击者只需取 $n$ 组线性无关方程做 $O(n^3)$ 高斯消元即可秒解出唯一 $s$；一旦加上 $e$，高斯消元会把各方程的噪声线性混合放大导致解完全崩坏，问题在几何上瞬间变成 $\Lambda_q(A^\top)$ 上的 **BDD 问题**。

**超小参数 Toy LWE 加解密手动演算（$n=2, q=17, m=3$）**：
- **密钥生成（Alice）**：选 $A = \begin{bmatrix} 5 & 11 \\ 14 & 3 \\ 2 & 9 \end{bmatrix} \in \mathbb{Z}_{17}^{3\times 2}$，私钥 $s = \begin{bmatrix} 4 \\ 10 \end{bmatrix}$，误差 $e = \begin{bmatrix} 1 \\ -1 \\ 0 \end{bmatrix}$。算出公钥 $b = As + e \bmod 17 = [12, \; 0, \; 13]^\top$（验证第一行：$5\times 4 + 11\times 10 + 1 = 131 \equiv 12 \pmod{17}$）。
- **加密 1 比特 $\mu = 1$（Bob）**：随机选二进制小向量 $r = [1, 0, 1]^\top \in \{0,1\}^3$，计算：
  $$ u^\top = r^\top A \bmod 17 = [5+2,\; 11+9] \bmod 17 = [7,\; 3] $$
  $$ v = r^\top b + \lfloor q/2 \rfloor \cdot \mu \bmod 17 = (12 + 13) + 8 \cdot 1 = 33 \equiv 16 \pmod{17} $$
- **解密（Alice）**：计算 $v - u^\top s \bmod 17 = 16 - (7\times 4 + 3\times 10) = -42 \equiv 9 \pmod{17}$。理论展开恰好是 $r^\top e + 8\mu = (1+0) + 8 = 9$。因为 $9$ 靠近 $8$（距离 $1 < 17/4 = 4.25$）而远离 $0$，准确恢复出 $\mu = 1$！

3. **舍入容错学习问题**<span style="color:#CC878E">（LWR，Learning With Rounding）</span>：
   用**确定性的模数缩放舍入**替代显式噪声采样：$b_i = \left\lfloor \frac{p}{q} (\langle a_i, s \rangle \bmod q) \right\rceil \pmod p$（$p < q$）。省去了物理噪声采样器——例如 NIST 第 3 轮备选方案 Saber 即基于 MLWR<span style="color:#CC878E">（Module Learning With Rounding，模舍入容错学习）</span>。当 $q/p$ 足够大时，LWR 可归约到 LWE。

> **↩ 检查点回跳**：[[#^q-2-6-2|2.6-2]]

### 2.3 最坏情况到平均情况的归约（Ajtai 与 Regev 定理）☆

为什么密码学界如此推崇格密码的安全性根基？对比一下 RSA：
- **RSA 的软肋**：RSA 靠的是“随机合数很难分解”，但**不存在最坏情况到平均情况的归约**。即便存在极难分解的特定合数，也无法阻止随机抽样抽到某个带弱点（如 $p-1$ 光滑）的模数而被单独击破。
- **格密码的护城河**：
  1. **Ajtai (1996)** 证明：只要能以不可忽略的概率攻破**随机生成（平均情况）**的 SIS 实例，就能解决**任意（最坏情况）**格上的 $\text{GapSVP}_\gamma$ 和 $\text{SIVP}_\gamma$（$\gamma = \text{poly}(n)$）。
  2. **Regev (2005/2009)** 证明了著名的**量子归约**（后经 Peikert 等给出部分经典归约）：当噪声标准差 $\alpha q > 2\sqrt{n}$ 时，若存在多项式时间算法解决平均情况 **LWE**，则存在量子多项式时间算法解决任意 $n$ 维最坏情况格上的 $\text{GapSVP}_{\tilde{O}(n/\alpha)}$ 与 $\text{SIVP}_{\tilde{O}(n/\alpha)}$。

> **正确读论文的口径**：当你看到论文写“本方案基于最坏情况 $\text{SIVP}_\gamma$ 困难性”，意思是方案本身用平均情况 LWE/SIS，理论归约保证“除非所有最坏情况格都能被攻破，否则随机抽取的密码实例不会整体塌方”；但实际方案为了效率往往取 $\alpha q < 2\sqrt{n}$，因此具体安全比特数仍必须由第 1.6 节的 Lattice Estimator 评估。

> **↩ 检查点回跳**：[[#^q-2-6-3|2.6-3]]

### 2.4 噪声分布选型与平滑参数 ★★

1. **连续高斯与离散高斯 $D_{\Lambda, \sigma, c}$**：
   离散高斯给每个格点 $x \in \Lambda$ 赋概率正比于 $\exp(-\pi \|x-c\|_2^2 / \sigma^2)$。其关键理论指标是 Micciancio-Regev 定义的**平滑参数（Smoothing Parameter）$\eta_\epsilon(\mathcal{L})$**：当 $\sigma \ge \eta_\epsilon(\mathcal{L})$ 时，连续高斯模基本域 $\mathcal{P}(B)$ 折叠后的分布与均匀分布统计距离 $\le \epsilon$，也就是**噪声宽度彻底抹平了格点的离散颗粒感**（FALCON 高斯采样与理论证明高度依赖它）。但离散高斯在硬件上需要高精度指数计算或 CDT<span style="color:#CC878E">（Cumulative Distribution Table，累积分布表）</span>查表，实现复杂且极易漏泄时间侧信道。
2. **中心二项分布（<span style="color:#CC878E">Centered Binomial Distribution，</span>CBD / $\beta_\eta$）——PQC 工程首选**：
   从随机比特串抽 $2\eta$ 个比特 $(a_1,\dots,a_\eta, b_1,\dots,b_\eta)$，输出 $x = \sum_{i=1}^\eta (a_i - b_i) \in [-\eta, \eta]$，方差为 $\eta/2$。ML-KEM 用它替代离散高斯：只需几次位计数与减法，天然恒定时间执行、无浮点运算。
3. **三元分布与稀疏私钥——FHE 常用选型**：
   FHE 中的私钥 $s$ 常取三元系数 $\{-1, 0, 1\}$，甚至是**固定汉明重量 $h$ 的稀疏三元分布**（如 $N=65536$ 中只有 $h=192$ 个非零 $\pm 1$）。原因很现实：在 FHE 解密与 KeySwitch 中，噪声经常乘以私钥范数 $\|s\|_1$；稀疏私钥把 $\|s\|_1$ 从 $2N/3$ 压到 $h$，能大幅减小噪声膨胀和自举门槛——但代价是 $h$ 过小时会招致针对稀疏密钥的 Meet-in-the-Middle<span style="color:#CC878E">（中途相遇攻击）</span>/ Dual<span style="color:#CC878E">（对偶）</span>组合攻击。

   > [!annotation]- 批注：稀疏私钥如何把 $\|s\|_1$ 从 $2N/3$ 压到 $h$，并降低噪声膨胀与自举门槛？
   > **一、$\|s\|_1$ 如何从 $2N/3$ 压到 $h$？—— 人为把绝大多数系数强行设成 $0$**
   > - **$\|s\|_1$ 是 $\ell_1$ 范数**（所有系数绝对值之和）：$\|s\|_1 = |s_0| + |s_1| + \dots + |s_{N-1}|$。对三元系数 $\{-1, 0, +1\}$ 而言，每项绝对值非 $0$ 即 $1$，因此 **$\|s\|_1$ 恰好等于非零项（$\pm 1$）的个数**（汉明重量）。
   > - **普通均匀三元私钥**：每个位置各以 $\frac{1}{3}$ 概率取 $-1, 0, +1$，非零项占 $\frac{2}{3}$，故 $\|s\|_1 \approx \frac{2N}{3}$（$N=65536$ 时约 $43691$ 个非零项）。
   > - **稀疏私钥**：生成私钥时直接规定在 $N$ 个位置里**只随机挑 $h$ 个填 $\pm 1$，其余 $N-h$ 个全填 $0$**，于是 $\|s\|_1 = h$（$N=65536, h=192$ 时 $99.7\%$ 的系数都是 $0$，$\|s\|_1$ 缩小约 $227$ 倍）。
   >
   > **二、为何能大幅减小噪声膨胀？—— 乘以 $0$ 吞掉了绝大部分误差项**
   > - 在 FHE 的解密、模数切换（ModSwitch / Rescale）与 KeySwitch 中，舍入引入的小误差向量 $\tau$（如 $|\tau_i| \le 0.5$）在解密展开时会与私钥做内积：
   >   $$
   >   \langle \tau,\; s \rangle = \tau_0 s_0 + \tau_1 s_1 + \dots + \tau_{N-1} s_{N-1}
   >   $$
   > - 其最坏上界满足 $|\langle \tau, s \rangle| \le \|\tau\|_\infty \cdot \|s\|_1$，典型标准差 $\propto \sqrt{\|s\|_1}$。均匀三元私钥会把约 $43691$ 个小误差累加在一起，而稀疏私钥（$h=192$）因 $99.7\%$ 的位置 $s_i = 0$ 直接消掉了对应误差项，只有 $192$ 项参与累加——上界降约 $227$ 倍，典型标准差降约 $\sqrt{227} \approx 15$ 倍。
   >
   > **三、为何能大幅降低自举（Bootstrapping）门槛？**
   > - 自举需在密文下同态执行解密式 $c_0 + c_1 \cdot s \pmod q$，其中最消耗乘法深度的一步是用多项式逼近“模 $q$ 折返”（例如 CKKS 中逼近三角函数）。
   > - 未取模前 $c_0 + c_1 \cdot s$ 的波动幅度跨越约 $K$ 个 $q$ 的周期（受 $\|s\|_1$ 控制，典型值 $\propto \sqrt{\|s\|_1}$）。将 $\|s\|_1$ 从 $2N/3$ 压到 $h$ 后，待逼近的模 $q$ 周期数 $K$ 骤减，所需近似多项式次数更低、乘法深度更浅，叠加更慢的噪声增长，自举的精度与门槛随之大幅改善。

> **↩ 检查点回跳**：[[#^q-2-6-4|2.6-4]]

### 2.5 文献钩子汇总

| 知识 | PQC / FHE 文献出现位置 |
|---|---|
| $\text{GapSVP}_\gamma / \text{SIVP}_\gamma / \text{BDD}$ | Regev '05/'09、Peikert *Decade of Lattice Cryptography* |
| LWE / Search-Decision 等价性 | Regev '05、FIPS 203（K-PKE 原型） |
| LWR（确定性舍入） | Banerjee et al. '12、Saber（NIST Round 3 备选） |
| 平滑参数 $\eta_\epsilon(\mathcal{L})$ & $D_{\Lambda,\sigma}$ | GPV '08、FALCON（Fast Fourier Sampling） |
| 中心二项分布 $\beta_\eta$ | FIPS 203 中的 ML-KEM `SamplePolyCBD`<span style="color:#CC878E">（中心二项分布多项式采样）</span>、NewHope |
| 稀疏三元私钥 $h$ | HEAAN<span style="color:#CC878E">（Homomorphic Encryption for Arithmetic of Approximate Numbers，近似算术同态加密库）</span>/ CKKS '17/'18、FHE 标准安全性讨论 |

### 2.6 检查点

- 为什么说“格密码解密”在几何上本质就是求解 $\text{BDD}_\gamma$ 问题？ $\text{GapSVP}_\gamma$ 和 $\gamma$-SVP 有什么区别？ ^q-2-6-1
  > **答**：密文可看作“格点 $A^\top s$ 加上极小噪声 $e$”；只要噪声长度严格小于 $\lambda_1/2$，最近格点唯一，找出该唯一格点正是 BDD。$\gamma$-SVP 是找一条 $\le \gamma\lambda_1$ 的短向量（搜索问题），而 $\text{GapSVP}_\gamma$ 是判定 $\lambda_1 \le d$ 还是 $> \gamma d$（判定问题）。
  >
  > **[[#2.1 经典几何困难问题：SVP、GapSVP、CVP、BDD 与 SIVP ★★|🔘 原文：2.1]]**
- 如果把 LWE 式子 $b = As + e \pmod q$ 里的误差 $e$ 去掉，会发生什么？为什么 Search-LWE 与 Decision-LWE 等价对密码设计极其关键？ ^q-2-6-2
  > **答**：没有 $e$ 时只需收集 $n$ 个方程用 $O(n^3)$ 高斯消元就能精确解出 $s$。Search 与 Decision 等价意味着只要恢复密钥困难，LWE 密文/公钥在计算上就和真均匀随机数不可区分，直接保证语义安全（IND-CPA）。
  >
  > **[[#2.2 密码学平均情况核心难题：SIS、LWE 与 LWR ★★★|🔘 原文：2.2]]**
- 论文说“格密码拥有最坏情况到平均情况的归约”，这句话解决了传统数论密码（如 RSA）的什么痛点？ ^q-2-6-3
  > **答**：RSA 没有最坏到平均归约，无法防止随机选出的某些特定模数本身脆弱；Ajtai/Regev 归约保证只要存在任何一个最坏情况格难以近似求解，随机平均生成的 LWE/SIS 实例就不会整体失效。
  >
  > **[[#2.3 最坏情况到平均情况的归约（Ajtai 与 Regev 定理）☆|🔘 原文：2.3]]**
- 为什么 ML-KEM 选用中心二项分布 $\beta_\eta$ 而不是理论最完美的离散高斯 $D_\sigma$？为什么 FHE 喜欢用稀疏三元私钥？ ^q-2-6-4
  > **答**：离散高斯需要高精度指数/查找表且极易有时间侧信道漏洞，而 $\text{CBD}$ 只用比特相加减即可逼近高斯且天然恒定时间；FHE 噪声经常乘以 $\|s\|_1$，稀疏私钥能大幅压低乘法和自举噪声膨胀。
  >
  > **[[#2.4 噪声分布选型与平滑参数 ★★|🔘 原文：2.4]]**

---

## 3. 代数数论、分圆多项式环与结构化格（RLWE & MLWE）

> 纯 LWE 的矩阵太大、太慢，根本跑不动几千槽位的 FHE 和轻量化的 PQC。这一章把向量升级为多项式环 $R_q = \mathbb{Z}_q[X]/(X^N+1)$，同时解开 FHE 论文里最让人头疼的“典范嵌入 $\sigma(a)$”。

### 3.1 为什么必须放弃纯矩阵 LWE？ ★

**直觉**：在标准 LWE 中，为了达到 128-bit 安全，维度 $n \approx 512 \sim 1024$，公钥矩阵 $A \in \mathbb{Z}_q^{m\times n}$ 往往高达几 MB，矩阵向量乘 $As$ 复杂度是 $O(n^2)$。对需要 $N = 2^{15} \sim 2^{16}$ 个并行元素的 FHE 来说，纯矩阵存储和乘法直接就是灾难。

**解决之道**：用**一个多项式 $a(X)$ 隐式代表一个 $N \times N$ 的结构化矩阵**。通信和存储开销从 $O(N^2)$ 暴降到 $O(N)$，乘法利用 NTT 从 $O(N^2)$ 降到 $O(N \log N)$。

### 3.2 分圆多项式 $\Phi_m(X)$ 与 2 次幂分圆环 ★★★

> [!annotation]- 批注：3.2 节通俗理解思路——每一步的目的、为何偏偏选 $X^N + 1$、有何特点、最终达成什么？
> 读这一节最容易卡壳的原因，是正文按数学教材“先甩定义 $\Phi_m(X)$ $\to$ 再特化为 $X^N+1$ $\to$ 最后给出环 $R_q$”顺着写。换个角度，按**工程需求倒推**，整节其实是一条极其自然的 4 步因果链：
>
> **一、每一步在干什么、目的是什么？**
> 1. **第 1 步（承接 3.1）：把大矩阵压缩成“多项式乘法 + 取余数”**
>    - **目的**：标准 LWE 的 $N \times N$ 随机矩阵存 $O(N^2)$、算 $O(N^2)$ 太慢。若只存矩阵第 1 列（$N$ 个数），其余列靠移位生成，矩阵乘向量就等价于**把矩阵第 1 列和秘密向量写成两个多项式相乘，再对一个 $N$ 次多项式 $f(X)$ 取余数**（把越界高次项折回低位，锁死项数不超过 $N$）。
> 2. **第 2 步（引入分圆多项式 $\Phi_m(X)$）：找一个“不可约”的防漏风除数**
>    - **目的**：如果选最直白的 $f(X) = X^N - 1$（越界直接绕回，对应循环矩阵），它会因式分解出 $(X - 1)$ 因子——把 $X = 1$ 代入密文方程，整道 $N$ 维难题立刻坍缩成 $1$ 维标量方程而漏风。因此除数 $f(X)$ 必须**不可约**（像素数一样无法再拆），而数论里最规整的不可约多项式家族就是**分圆多项式 $\Phi_m(X)$**。
> 3. **第 3 步（特化为 $m = 2^t = 2N$，得到 $X^N + 1$）：在不可约多项式里挑最简单、最好算的那个**
>    - **目的**：一般 $m$ 的分圆多项式展开后项多系数杂（如 $\Phi_{105}(X)$），做多项式除法很慢且根分布不均；当且仅当选 $m = 2^t = 2N$（即 $N = 2^k$）时，$\Phi_{2N}(X)$ 奇迹般坍缩成极简二项式 **$X^N + 1$**，同时守住“绝对不可约”与“极致好算”。
> 4. **第 4 步（构造商环 $R$ 与 $R_q$）：搭出正式的密码运算容器**
>    - **目的**：对 $X^N + 1$ 取余数得到 $R = \mathbb{Z}[X]/(X^N+1)$，封死**横向长度**（永远最多 $N$ 项）；再对系数模 $q$ 得到 $R_q = \mathbb{Z}_q[X]/(X^N+1)$，封死**纵向数值大小**（每个系数落在 $\{0, \dots, q-1\}$），得到封闭可控的标准容器。
>
> **二、为什么偏偏用 $X^N + 1$？它有哪 4 大不可替代的特点？**
> - **绝对不可约（安全底线）**：$X^N + 1$ 在整数上不可约**当且仅当 $N = 2^k$**（如 $N=3$ 时 $X^3+1=(X+1)(X^2-X+1)$ 仍会漏风），彻底堵死低维分解漏洞。
> - **极简二项式（零代价降次）**：中间 $N-1$ 项系数全为 $0$，取模退化为一条口诀 **$X^N \equiv -1$**（越界高次项只需下标减 $N$ 并变负号，完全不做通用多项式除法）。
> - **天然契合 2 的幂次硬件加速（NTT + SIMD）**：$N = 2^k$ 完美适配最快的基-2 蝶形 NTT（把乘法从 $O(N^2)$ 降到 $O(N\log N)$）；当 $q \equiv 1 \pmod{2N}$ 时还能裂解出 $N$ 个独立并行槽位。
> - **本原根严格均匀分布（几何无畸变）**：$m = 2^t$ 留下的全部奇数本原根在单位圆上均匀构成正 $N$ 边形（非 2 次幂如 $m=12$ 存在 $60^\circ/120^\circ$ 疏密窟窿），使后续 3.4 节复数嵌入矩阵各列完全正交，不引入额外噪声放大。
>
> **三、最后达成什么目的？（一句话总验收）**
> 用**单个多项式（$O(N)$ 存储）**无缝替代 $N \times N$ 巨型随机矩阵（$O(N^2)$ 存储），<span class="hl-red">把核心乘法从 $O(N^2)$ 压到 **$O(N\log N)$</span>**，同时**守住高维格密码的安全性与规整几何**——这正是让 PQC（ML-KEM / ML-DSA）足够轻巧、让几万维 FHE（CKKS / BGV / BFV）真正跑得起来的数学底座。

**形式定义**：第 $m$ 个分圆多项式 $\Phi_m(X) \in \mathbb{Z}[X]$ 是以所有 $m$ 次本原单位根为根的首一不可约多项式，次数为欧拉函数 $N = \varphi(m)$：

$$ \Phi_m(X) = \prod_{\substack{1 \le k \le m \\ \gcd(k, m) = 1}} \left( X - e^{2\pi i k / m} \right) $$

**为什么 PQC 和 FHE 几乎只选 $m = 2N$（且 $N = 2^k$，如 256、1024、65536）？**
当 $m = 2^t$ 时，$\varphi(2^t) = 2^{t-1} = N$，分圆多项式坍缩成极其简洁的二项式：

$$ \Phi_{2N}(X) = X^N + 1 $$

由此定义整个领域最核心的两个环：

$$ R = \frac{\mathbb{Z}[X]}{(X^N + 1)}, \qquad R_q = \frac{\mathbb{Z}_q[X]}{(X^N + 1)} $$

> [!annotation]- 批注：逐句拆解分圆多项式 $\Phi_m(X)$、2 次幂坍缩 $X^N + 1$ 与分圆环 $R, R_q$
> **一、分圆多项式 $\Phi_m(X)$ 逐词拆解（为何虚数抵消、系数全为整数？）**
> - **$e^{2\pi i k / m}$ 与“本原”**：复平面单位圆 $m$ 等分的第 $k$ 个点（角度 $\frac{2\pi k}{m}$），满足 $m$ 次方等于 $1$（$m$ 次单位根）。条件 $\gcd(k, m) = 1$ 专门筛选出**必须走满 $m$ 步才第一次回到 $1$** 的**本原单位根**（排除提前回到 $1$ 的点；基础复习见 [[前置知识指南/UniZK 前置知识学习指南|UniZK 指南]] 2.4 节）。乘了多少个 $(X - r)$ 括号次数就是多少，恰好为欧拉函数 $N = \varphi(m)$。
> - **首一、不可约与 $\in \mathbb{Z}[X]$**：每个一次因式 $X$ 系数为 $1$（**首一**），且在整数/有理数系数下不能再分解（**不可约**）。因 $\overline{e^{2\pi i k/m}} = e^{2\pi i (m-k)/m}$ 且 $\gcd(m-k, m) = \gcd(k, m) = 1$，$m \ge 3$ 时本原根严格上下**共轭成对**出现，两两相乘得 $X^2 - 2\cos(\frac{2\pi k}{m})X + 1 \in \mathbb{R}[X]$ 彻底消掉虚数 $i$；再由首一整式恒等式 $X^m - 1 = \prod_{d \mid m}\Phi_d(X)$ 逐层相除不产生分母，保证系数全为纯整数（如 $m=4$ 时 $\Phi_4(X)=(X-i)(X+i)=X^2+1$）。
>
> **二、为何 $m = 2^t = 2N$ 时坍缩为 $\Phi_{2N}(X) = X^N + 1$，且本原根均匀分布？**
> - **次数减半**：$2^t$ 唯一素因子是 $2$，与它互素的恰为全部奇数（占一半），故 $N = \varphi(2^t) = 2^{t-1}$，$m = 2^t = 2N$。
> - **平方差切两半**：$X^{2N} - 1 = (X^N - 1)(X^N + 1)$。把圆周 $2N$ 等分点 $r = e^{2\pi i k/(2N)}$ 代入 $r^N$，利用指数约分和欧拉公式 $e^{\pi i} = -1$ 得：
>   $$
>   r^N = \left(e^{2\pi i k / (2N)}\right)^N = e^{\pi i k} = (-1)^k
>   $$
>   - **偶数 $k$**（$r^N = +1$）：对应左半边 $X^N - 1$，至多走 $N$ 步提前回 $1$ 且与 $2N$ 不互素，全非本原根（例如 $m=8, N=4$ 时 $X^4 - 1 = 0$ 的 $4$ 个根为 $k=2,4,6,8$ 对应的 $i, -1, -i, 1$）；
>   - **奇数 $k$**（$r^N = -1$）：对应右半边 $X^N + 1$；因 $2N = 2^t$，全部奇数自动满足 $\gcd(k, 2^t) = 1$，恰好囊括全部 $N$ 个本原根，中间 $N-1$ 项全消为 $0$，坍缩为 $\Phi_{2N}(X) = X^N + 1$。
> - **为何唯有 2 次幂的本原根均匀分布？** 一般 $m$ 的本原根**并不等距**（如 $m=12$ 时互素点 $k\in\{1,5,7,11\}$ 相邻夹角交替为 $60^\circ, 120^\circ$）；而 $m=2^t$ 只保留全部奇数 $k = 2j+1$，角度 $\theta_j = \frac{\pi}{N} + j\cdot\frac{2\pi}{N}$ 严格等间距构成正 $N$ 边形——这正是下方“红利 4”中复数嵌入矩阵各列完全正交、无额外几何畸变的根本原因。
>
> **三、商环 $R = \mathbb{Z}[X]/(X^N + 1)$ 与 $R_q = \mathbb{Z}_q[X]/(X^N + 1)$ 怎么理解？**
> - 横线不是普通除法，而是**商环（取余数）**记号（类比整数取模 $\mathbb{Z}_q = \mathbb{Z}/(q)$）。分母 $(X^N + 1)$ 意为强制规定 $X^N + 1 \equiv 0$，即运算中**每逢 $X^N$ 直接替换成 $-1$**。
> - **$R$**：次数 $< N$ 的整系数多项式集合（如 $N=4$ 时，$(X^2+1)(X^3+2) = X^5+X^3+2X^2+2 \equiv X^3+2X^2-X+2$）。
> - **$R_q$**：在 $R$ 基础上再加一层**系数模 $q$**（如上式在 $R_7$ 下得 $X^3+2X^2+6X+2$）。横向靠模 $X^N+1$ 锁死最多 $N$ 项，纵向靠模 $q$ 锁死系数大小，构成 PQC / FHE 存放公钥、私钥、明文与密文的标准容器。

**四大工程红利**：
1. **零代价降次**：由于 $X^N \equiv -1$，任何高次项只需把下标减 $N$ 并取相反数，完全无需通用多项式除法；
2. **硬件完美对齐**：$N=2^k$ 天然适配 Radix-2<span style="color:#CC878E">（基 2）</span>Cooley-Tukey / Gentleman-Sande 蝶形 NTT 硬件；
3. **满槽位分裂**：当 $q \equiv 1 \pmod{2N}$ 时，$R_q$ 彻底裂解为 $N$ 个独立的 $\mathbb{Z}_q$（SIMD 并行）；
4. **最规整的几何**：在复数嵌入下，2 次幂分圆环对应的格正交比例最均匀，没有任何额外的奇异扩张系数。

> **↩ 检查点回跳**：[[#^q-3-7-1|3.7-1]]

### 3.3 环乘法、反循环卷积与理想格 ★★

在 $R = \mathbb{Z}[X]/(X^N+1)$ 中，两多项式 $a(X) = \sum_{i=0}^{N-1} a_i X^i$ 与 $b(X) = \sum_{j=0}^{N-1} b_j X^j$ 相乘，因为 $X^N \equiv -1$，越界项折回低位时要**变负号**，称为**反循环卷积（Negacyclic Convolution）**：

$$ (a \cdot b)_k = \sum_{i+j=k} a_i b_j - \sum_{i+j=k+N} a_i b_j \quad (0 \le k < N) $$

把乘数 $a(X)$ 写成矩阵（以 $N=4$ 为例），就是著名的**反循环矩阵（Negacyclic Matrix）** $\text{Rot}(a)$：

$$ \text{Rot}(a) = \begin{bmatrix} a_0 & -a_3 & -a_2 & -a_1 \\ a_1 & a_0 & -a_3 & -a_2 \\ a_2 & a_1 & a_0 & -a_3 \\ a_3 & a_2 & a_1 & a_0 \end{bmatrix}, \qquad \vec{c} = \text{Rot}(a) \cdot \vec{b} $$

**什么是理想格（Ideal Lattice）？**
环 $R$ 中的主理想 $(a) = \{ a \cdot z \mid z \in R \}$ 映射到系数空间 $\mathbb{Z}^N$，正是以 $\text{Rot}(a)$ 各列为基张成的满秩格。相比一般随机格，理想格自带反循环代数对称性（如果 $v$ 是格中短向量，那么 $Xv, X^2 v, \dots$ 全部是同等长度的短向量）。虽然在极其特殊的非分圆/主理想生成元问题上有过亚指数研究，但迄今尚未出现能攻破标准 **RLWE / MLWE** 的有效加速攻击。

> **↩ 检查点回跳**：[[#^q-3-7-2|3.7-2]]

### 3.4 典范嵌入（Canonical Embedding）vs 系数嵌入 ★★★

读 RLWE 理论和 CKKS 论文时，一定会遇到两套范数：$\|a\|_\infty$ 与 $\|a\|_\infty^{\text{can}}$。为什么必须引入**典范嵌入 $\sigma$**？

1. **系数嵌入（Coefficient Embedding）$\tau$**：
   直接把 $a(X)$ 写成系数向量 $(a_0, \dots, a_{N-1})^\top$。缺点是：两个系数向量做反循环卷积时，无穷范数会发生膨胀：$\|a \cdot b\|_\infty \le N \|a\|_\infty \|b\|_\infty$（最坏放大 $N$ 倍，即扩张因子 $\gamma_R = N$）。连续乘几层，理论上界就松得没法用。
2. **典范嵌入（Canonical Embedding）$\sigma$**：
   设 $\zeta = e^{\pi i / N}$ 是 $2N$ 次本原复单位根，把多项式在 $X^N+1$ 的全部 $N$ 个复根 $\zeta^{2j+1}$（$j=0,\dots,N-1$）处同时求值：
   $$ \sigma(a) = \big( a(\zeta^1),\; a(\zeta^3),\; \dots,\; a(\zeta^{2N-1}) \big)^\top \in \mathbb{H} \subset \mathbb{C}^N $$
   因为实系数满足共轭对称 $a(\overline{z}) = \overline{a(z)}$，且根两两共轭（$\zeta^{2N-1-2j} = \overline{\zeta^{2j+1}}$），向量 $\sigma(a)$ 实际上只有**前一半（$N/2$ 个）独立复数分量**！
3. **典范嵌入的三大杀手锏**：
   - **乘法直接变逐点乘**：$\sigma(a \cdot b) = \sigma(a) \odot \sigma(b)$；
   - **范数严格次可乘（零扩张因子！）**：定义 $\|a\|_\infty^{\text{can}} := \max_j |a(\zeta^{2j+1})|$，直接拥有：
     $$ \|a \cdot b\|_\infty^{\text{can}} \le \|a\|_\infty^{\text{can}} \cdot \|b\|_\infty^{\text{can}} $$
     并且满足 $\|a\|_\infty \le \|a\|_\infty^{\text{can}} \le \|a\|_1$，以及欧氏长度等距伸缩关系 $\|\sigma(a)\|_2 = \sqrt{N}\|\tau(a)\|_2$。
   - **在 CKKS 论文里的直接用途**：CKKS 编码器正是用截断典范嵌入的逆变换 $\pi^{-1}: \mathbb{C}^{N/2} \to R$，把 $N/2$ 个待计算的复数打包进一条多项式系数里——从而在环上做一次多项式乘法，复数槽里就自动完成了 $N/2$ 对复数的并行 SIMD 乘法！

> **↩ 检查点回跳**：[[#^q-3-7-3|3.7-3]]

### 3.5 LWE / RLWE / MLWE 系统对比 ★★

| 对比维度 | 标准 LWE | RLWE（环 LWE） | MLWE（模 LWE） |
|---|---|---|---|
| **核心方程** | $b = A s + e \pmod q$ | $b = a \cdot s + e \in R_q$ | $\mathbf{b} = \mathbf{A} \mathbf{s} + \mathbf{e} \in R_q^k$ |
| **底层格类型** | 一般 $q$-ary 格 | 理想格（单环结构） | 模格（秩为 $k$ 的自由模） |
| **总格维数** | $n$ | $N$（通常 $512 \sim 65536$） | $k \cdot N$（固定 $N=256,\; k \in \{2,3,4\}$） |
| **安全粒度调节** | 逐维连续调 $n$ | 极僵硬：只能按 $2$ 的幂翻倍（$512 \to 1024 \to 2048$） | **极灵活**：环长固定 $256$，调 $k=2,3,4$ 即匹配三级安全 |
| **硬件友好性** | 矩阵大，难加速 | 不同安全级要换不同规模的 NTT | **同一套 $N=256$ NTT 核**跑 $k$ 次通吃所有等级 |
| **主导领域** | TFHE 标量密文 | **FHE 主力**（BGV/BFV/CKKS，需要大 $N$ 装满槽位与支撑大 $Q$） | **PQC 主力**（ML-KEM / ML-DSA） |

> **↩ 检查点回跳**：[[#^q-3-7-4|3.7-4]]

### 3.6 文献钩子汇总

| 知识 | PQC / FHE 文献出现位置 |
|---|---|
| 分圆环 $R_q = \mathbb{Z}_q[X]/(X^N+1)$ | Lyubashevsky et al. '10 (RLWE)、所有 PQC/FHE 主流标准 |
| 反循环卷积 $\text{Rot}(a)$ | RLWE 硬件加速、TFHE 矩阵乘法视角 |
| 典范嵌入 $\sigma(a)$ 与 $\|a\|_\infty^{\text{can}}$ | CKKS '17（Encoding/Decoding 节）、RLWE 噪声上界证明 |
| MLWE 模块格权衡 | Langlois & Stehlé '15、FIPS 203（ML-KEM）、FIPS 204（ML-DSA） |

### 3.7 检查点

- 为什么 PQC 和 FHE 的多项式环几乎清一色选 $\Phi_{2N}(X) = X^N + 1$（$N$ 为 2 的幂）？ ^q-3-7-1
  > **答**：当 $m=2N=2^t$ 时分圆多项式退化为极简二项式 $X^N+1$，高次项折叠只需变号无需通用除法；且 2 的幂长度完美契合 Radix-2 NTT 硬件，并在 $q\equiv 1 \pmod{2N}$ 时可完全分裂。
  >
  > **[[#3.2 分圆多项式 $\Phi_m(X)$ 与 2 次幂分圆环 ★★★|🔘 原文：3.2]]**
- 环 $R = \mathbb{Z}[X]/(X^N+1)$ 上的乘法在系数空间为什么叫“反循环卷积”？ ^q-3-7-2
  > **答**：因为 $X^N \equiv -1$，下标 $i+j \ge N$ 的乘积项折叠回 $(i+j-N)$ 位置时必须乘以 $-1$ 变号，对应的循环矩阵右上角全带负号。
  >
  > **[[#3.3 环乘法、反循环卷积与理想格 ★★|🔘 原文：3.3]]**
- 为什么 CKKS 的加密编码与噪声上界分析都要依赖“典范嵌入 $\sigma$”而不是直接看多项式系数？ ^q-3-7-3
  > **答**：系数表示的乘法存在至多 $N$ 倍的范数扩张；而典范嵌入把环乘法变成复向量逐点乘，严格满足 $\|ab\|_\infty^{\text{can}} \le \|a\|_\infty^{\text{can}}\|b\|_\infty^{\text{can}}$（无 $N$ 倍膨胀），同时把 $N/2$ 个独立复数精准映射为 SIMD 槽位。
  >
  > **[[#3.4 典范嵌入（Canonical Embedding）vs 系数嵌入 ★★★|🔘 原文：3.4]]**
- 为什么 PQC 标准倾向于用 MLWE，而 FHE 方案却普遍直接用 RLWE？ ^q-3-7-4
  > **答**：PQC 追求中等安全维数下的灵活分级与硬件复用，MLWE 保持 $N=256$ 不变只改 $k=2,3,4$ 即可分级；FHE 原本就需要极大 $N$（$2^{14}\sim 2^{16}$）来容纳深乘法大模数 $Q$ 和上万个 SIMD 槽位，直接用单环 RLWE 即可。
  >
  > **[[#3.5 LWE / RLWE / MLWE 系统对比 ★★|🔘 原文：3.5]]**

---

## 4. 快速多项式运算与工程数学底座（NTT、CRT 与 RNS）

> 无论是 PQC 还是 FHE 的高速软件/硬件实现，底层骨架几乎全部建立在中国剩余定理<span style="color:#CC878E">（Chinese Remainder Theorem，CRT）</span>在不同环上的两次拆分之上：**多项式层面的 CRT 就是 NTT，大整数模数层面的 CRT 就是 RNS**。

### 4.1 多项式域的 CRT = 数论变换（NTT）★★★

**直觉**：如果能把 $N$ 次多项式模 $X^N+1$ 的复杂卷积乘法，拆成 $N$ 个独立的“点值求值与点乘”，复杂度立刻从 $O(N^2)$ 降到 $O(N\log N)$。支撑这个拆分的正是**多项式上的中国剩余定理（CRT）**。

#### 1. 完全 NTT（Negacyclic NTT）与超小参数手算
若模素数 $q$ 满足数论条件：

$$ q \equiv 1 \pmod{2N} $$

则 $\mathbb{Z}_q^*$ 中存在 **$2N$ 次本原单位根** $\psi$（即 $\psi^N \equiv -1 \pmod q$ 且 $\psi^{2N} \equiv 1 \pmod q$），于是 $X^N + 1$ 可以在 $\mathbb{Z}_q$ 上彻底裂解为 $N$ 个互素一次因子的乘积：

$$ R_q = \frac{\mathbb{Z}_q[X]}{(X^N + 1)} \;\cong\; \prod_{j=0}^{N-1} \frac{\mathbb{Z}_q[X]}{(X - \psi^{2j+1})} $$

对多项式模 $(X - \psi^{2j+1})$ 等价于直接求值 $f(\psi^{2j+1}) \bmod q$。这就是**负包裹卷积（Negative Wrapped Convolution）NTT**：**无需像常规卷积那样补零到 $2N$，直接在长度 $N$ 上一次完成卷积并自动模 $(X^N+1)$ 约简**！令 $\omega = \psi^2 \bmod q$（$N$ 次本原单位根），前向与逆向变换公式为：

$$ \hat{f}_j = \sum_{i=0}^{N-1} (f_i \psi^i) \omega^{ij} \bmod q, \qquad h_i = N^{-1} \psi^{-i} \sum_{j=0}^{N-1} \hat{h}_j \omega^{-ij} \bmod q $$

**手算验证（$N=4,\; q=17,\; \psi=2$）**：
检查 $2N=8,\; 17 \equiv 1 \pmod 8$；$2^4=16 \equiv -1 \pmod{17}$，故 $\psi=2,\; \omega=4,\; 4^{-1}\equiv 13,\; 2^{-1}\equiv 9 \pmod{17}$；四个求值点依次为 $\psi^1=2,\; \psi^3=8,\; \psi^5\equiv 15,\; \psi^7\equiv 9$。
设 $f(X) = 1 + 2X + 3X^3$、$g(X) = 2 + X^2 + X^3$：
- **直接乘法对照**：$f(X)g(X) \equiv X + 15X^2 + 9X^3 \pmod{X^4+1, 17}$。
- **Step 1（NTT 求值）**：$\hat{f} = [f(2), f(8), f(15), f(9)] \bmod 17 = [12, 6, 7, 13]$；$\hat{g} = [14, 0, 15, 13]$。
- **Step 2（逐点乘）**：$\hat{h} = [12\times 14,\; 6\times 0,\; 7\times 15,\; 13\times 13] \bmod 17 = [15, 0, 3, 16]$。
- **Step 3（INTT<span style="color:#CC878E">，Inverse Number Theoretic Transform，逆数论变换</span>）还原**：代入 $\omega^{-1}=13, \omega^{-2}=16, \omega^{-3}=4$：
  - $h_0 = 13 \cdot 1 \cdot (15+0+3+16) \equiv 0$
  - $h_1 = 13 \cdot 9 \cdot (15 + 0 + 3\cdot 16 + 16\cdot 4) \equiv 13 \cdot 9 \cdot 8 \equiv 1$
  - $h_2 = 13 \cdot 13 \cdot (15 + 0 + 3\cdot 1 + 16\cdot 16) \equiv 16 \cdot 2 \equiv 15$
  - $h_3 = 13 \cdot 15 \cdot (15 + 0 + 3\cdot 16 + 16\cdot 13) \equiv 8 \cdot 16 \equiv 9$
  得到 $h(X) = X + 15X^2 + 9X^3$，与直接卷积分毫不差！

#### 2. 不完全 NTT（Incomplete NTT）——ML-KEM（FIPS 203）的核心秘密
为什么 ML-KEM 取 $N=256$、模数却选 $q=3329$？因为 $q-1 = 3328 = 256 \times 13$：$\mathbb{Z}_{3329}$ 中**存在 $256$ 次本原单位根**（$\zeta = 17$，满足 $17^{128} \equiv -1 \pmod{3329}$），但**不存在 $512$ 次本原单位根**（$3329 \not\equiv 1 \pmod{512}$）！

因此 ML-KEM 只能做 **7 层蝶形分解**（不是 8 层），把 $X^{256}+1$ 分解成 **128 个二次不可约多项式**的乘积：

$$ X^{256} + 1 \;\equiv\; \prod_{i=0}^{127} \left( X^2 - \zeta^{2\text{BitRev}_7(i) + 1} \right) \pmod{3329} $$

> **读标准时的坑**：注意 `+1` 在指数上（表示奇数次幂），$\text{BitRev}_7(i)$ 是 7 比特索引 $i$ 的二进制位反转<span style="color:#CC878E">（Bit Reversal）</span>。7 层 NTT 后，多项式变成 128 对系数 $(\hat{f}[2i], \hat{f}[2i+1])$（即一次多项式 $\hat{f}[2i] + \hat{f}[2i+1]X$）；NTT 域乘法 `MultiplyNTTs` 必须调用 128 次 `BaseCaseMultiply`$(a_0, a_1, b_0, b_1, \gamma_i)$（其中 $\gamma_i = \zeta^{2\text{BitRev}_7(i)+1}$）：
> $$ c_0 = (a_0 b_0 + a_1 b_1 \gamma_i) \bmod q, \qquad c_1 = (a_0 b_1 + a_1 b_0) \bmod q $$

> **↩ 检查点回跳**：[[#^q-4-5-1|4.5-1]]

#### 3. 工程技巧：CT（DIT）+ GS（DIF）混搭消除位反转
软件与硬件加速器通常绝不单独跑位反转重排（Bit-reversal Permutation），而是配对使用两种蝶形核：
- **前向 NTT 用 Cooley-Tukey**<span style="color:#CC878E">（CT，即 DIT：Decimation-In-Time，按时间抽取）</span>：输入自然序 $\to$ 输出位反转序；蝶形为 $(u + \omega v,\; u - \omega v)$。
- **NTT 域点乘**：两多项式下标全处于位反转序，直接对应位置相乘即可！
- **逆向 INTT 用 Gentleman-Sande**<span style="color:#CC878E">（GS，即 DIF：Decimation-In-Frequency，按频率抽取）</span>：接收位反转序 $\to$ 直接吐出自然序；蝶形为 $(u + v,\; (u - v)\omega^{-1})$。

> **↩ 检查点回跳**：[[#^q-4-5-2|4.5-2]]

### 4.2 系数模数域的 CRT = 余数系统（RNS）★★★

**直觉**：PQC 的模数 $q$ 只有 12–23 bit，机器字长轻松装下；但 FHE 论文动辄使用 **200–2000 bit** 的超大模数 $Q$ 来支撑深乘法与噪声空间。在硬件里直接算 1500-bit 整数模乘慢到不可接受，因此主流全同态软件库——如 SEAL<span style="color:#CC878E">（Simple Encrypted Arithmetic Library，微软开源同态加密库）</span>与 OpenFHE<span style="color:#CC878E">（Open-Source Fully Homomorphic Encryption，开源全同态加密库）</span>——以及硬件加速器全部采用 **RNS 变体**。

1. **RNS 表示与 Double-CRT**<span style="color:#CC878E">（双重中国剩余定理表示，即系数 RNS + 多项式 NTT）</span>：
   挑选 $L+1$ 个两两互素且都满足 $q_i \equiv 1 \pmod{2N}$ 的 30–60 bit 素数，令 $Q = \prod_{i=0}^{L} q_i$。由整数 CRT：
   $$ \mathbb{Z}_Q \;\cong\; \mathbb{Z}_{q_0} \times \mathbb{Z}_{q_1} \times \dots \times \mathbb{Z}_{q_L} $$
   一条大模数多项式被切成 $(L+1)$ 条互不干扰的小模数多项式（称为 **Limb / 通道**）。加法、乘法、甚至 NTT 都在每个通道 $i$ 内部完全独立并行完成！
2. **核心瓶颈：快速基转换（Fast Base Conversion, `ModUp` / `ModDown`）**：
   遇到 Rescaling 或密钥切换扩展模数时，必须把已知在基 $\mathcal{B} = \{q_0, \dots, q_l\}$ 下的余数 $(x_0, \dots, x_l)$ 转换到另一组目标基 $\mathcal{C} = \{p_0, \dots, p_{k-1}\}$。令 $\hat{q}_i = Q / q_i$，精确 CRT 重构为：
   $$ x = \left( \sum_{i=0}^{l} [x_i \cdot \hat{q}_i^{-1}]_{q_i} \cdot \hat{q}_i \right) - v \cdot Q \qquad (v \in \{0, \dots, l\}) $$
   为避免计算大整数确定溢出商 $v$，**FastBConv**<span style="color:#CC878E">（Fast Base Conversion，快速基转换）</span>直接在目标基 $p_j$ 下丢弃 $-vQ$ 近似计算，或在 BEHZ<span style="color:#CC878E">（Bajard-Eynard-Hasan-Zucca，全 RNS 同态基转换算法）</span>/ HPS<span style="color:#CC878E">（Halevi-Polyakov-Shoup，改进型 RNS 基转换算法）</span>算法中利用冗余素数高效消去 $v$：
   $$ \text{FastBConv}_{\mathcal{B}\to\mathcal{C}}(x)_j = \left( \sum_{i=0}^{l} [x_i \cdot \hat{q}_i^{-1}]_{q_i} \cdot (\hat{q}_i \bmod p_j) \right) \bmod p_j $$
   **在 FHE 加速器中，`ModUp`（扩展基）和 `ModDown`（除以 $P$ 缩基）里的 FastBConv 是仅次于 NTT 的第二大算力与片上互连热点**。

> **↩ 检查点回跳**：[[#^q-4-5-3|4.5-3]]

### 4.3 硬件模约简与压缩实现技巧 ★★

硬件电路极度排斥整数除法指令（`/` 或 `%` 面积大、延迟几十周期），格密码芯片全靠**常数乘 + 移位**替代除法：

1. **Barrett 约简**<span style="color:#CC878E">（Barrett Reduction，巴雷特模约简）</span>：预先离线算好 $\mu = \lfloor 2^k / q \rfloor$，计算 $z \bmod q$ 时用 $z - \lfloor (z \cdot \mu) \gg k \rfloor \cdot q$ 再做至多 1–2 次减 $q$ 修正，全程零除法。
2. **Montgomery 约简**<span style="color:#CC878E">（Montgomery Reduction，蒙哥马利模约简）</span>：把操作数转入 Montgomery 域 $\tilde{x} = x R \bmod q$（$R = 2^w$），利用加 $q$ 的倍数将低 $w$ 比特清零再直接右移舍弃，非常适合流水线模乘器——NTT 旋转因子通常提前转成 Montgomery 形式存进 SRAM<span style="color:#CC878E">（Static Random-Access Memory，静态随机存取存储器）</span>。
3. **ML-KEM `Compress_d` 如何避开 `/ q`？**
   标准公式 $\text{Compress}_d(x) = \lfloor (2^d / q) \cdot x \rceil \bmod 2^d$ 表面上有除以 $q = 3329$。实际硬件/C 参考实现用高精度的定点数常数乘移位替代除法：把 $(x \cdot 2^d + \lfloor q/2 \rfloor) / q$ 改写为 $((x \ll d) + 1664) \cdot M \gg k$（如取足够宽的常数 $M \approx 2^k / 3329$），最后只需按位 `& ((1 << d) - 1)` 即可！

> **↩ 检查点回跳**：[[#^q-4-5-4|4.5-4]]

### 4.4 文献钩子汇总

| 知识 | PQC / FHE 文献出现位置 |
|---|---|
| Negacyclic NTT 与 CT/GS 配对 | Longa & Naehrig '16、SEAL / OpenFHE、所有 PQC/FHE 硬件论文 |
| 不完全 NTT 与 `BaseCaseMultiply` | FIPS 203（Alg 9–12, ML-KEM） |
| RNS & `FastBConv` (`ModUp`/`ModDown`) | BEHZ '16、HPS '19、Han-Ki '20、F1/CraterLake/ARK 硬件论文 |
| Barrett / Montgomery / `Compress_d` 近似 | `pq-crystals/kyber` 源码、各类 PQC ASIC/FPGA 算子设计 |

### 4.5 检查点

- 为什么 ML-KEM 选 $q = 3329$ 时只能做 7 层不完全 NTT？NTT 域乘法会有什么不同？ ^q-4-5-1
  > **答**：因为 $3329 - 1 = 256 \times 13$，仅存在 $256$ 次单位根而不存在 $512$ 次单位根，故 $X^{256}+1$ 只能分解到 128 个二次多项式 $X^2 - \zeta^{2\text{BitRev}_7(i)+1}$。乘法不再是 256 次标量点乘，而需 128 次调用 `BaseCaseMultiply` 做一次多项式模二次式乘。
  >
  > **[[#4.1 多项式域的 CRT = 数论变换（NTT）★★★|🔘 原文：4.1]]**
- 为什么几乎所有高速库都用 Cooley-Tukey (DIT) 做前向 NTT、用 Gentleman-Sande (DIF) 做逆向 INTT？ ^q-4-5-2
  > **答**：CT-NTT 接收自然序输出位反转序，GS-INTT 接收位反转序输出自然序；中间的逐点乘在位反转序下可以直接下标对齐相乘，因此完全省掉了昂贵的位反转重排访存操作。
  >
  > **[[#4.1 多项式域的 CRT = 数论变换（NTT）★★★|🔘 原文：4.1]]**
- FHE 为什么要引入 RNS（Double-CRT）？`FastBConv` 在 `ModUp`/`ModDown` 中起什么作用，又有什么副产物？ ^q-4-5-3
  > **答**：RNS 把几百到上千比特的大模数 $Q$ 拆成几十个 30–60 bit 互素小通道，使加法、乘法和 NTT 在通道内完全独立并行。跨通道缩放或基扩展时需用 `FastBConv` 重构并投影到新基；但为避开大整数定界，FastBConv 会留下一小倍整数 $v \cdot Q$ 的近似偏移（需在 `ModDown` 或用冗余素数处理）。
  >
  > **[[#4.2 系数模数域的 CRT = 余数系统（RNS）★★★|🔘 原文：4.2]]**
- 硬件电路中如何实现 ML-KEM 的 `Compress_d(x)` 而不使用昂贵的整数除法器？ ^q-4-5-4
  > **答**：利用高精度定点数乘法近似 $1/3329 \approx M / 2^k$，将 $((x \ll d) + 1664) / 3329$ 转为常数整数乘法后右移 $k$ 位，最后做位掩码 `& ((1<<d)-1)` 取模 $2^d$。
  >
  > **[[#4.3 硬件模约简与压缩实现技巧 ★★|🔘 原文：4.3]]**

---

## 5. 通向 PQC 文献——密钥封装与数字签名的数学范式

> 2024 年 8 月 NIST 正式发布了首批后量子密码标准：**FIPS 203（ML-KEM）** 与 **FIPS 204（ML-DSA）**，随后推进基于 NTRU 格的 **FALCON**，对应标准代号为 **FN-DSA**<span style="color:#CC878E">（Fast Fourier Transform over NTRU-Lattice-Based Digital Signature Algorithm，基于 NTRU 格快速傅里叶变换的数字签名算法）</span>。这一章帮你彻底看懂三大标准背后的全部数学细节。

### 5.1 KEM 与传统密钥交换（DH / RSA）的差异 ★

- **RSA 密钥传输**：Bob 生成随机密钥 $K$ 用 Alice 的长期 RSA 公钥加密发过去；缺点是若长期私钥未来泄露，历史抓包密文全部被破（**无前向安全性**）。
- **Diffie-Hellman**<span style="color:#CC878E">（DH，迪菲-赫尔曼密钥交换）</span>/ **ECDH**<span style="color:#CC878E">（Elliptic Curve Diffie-Hellman，椭圆曲线迪菲-赫尔曼密钥交换）</span>：双方互发公钥算共享密钥，在量子计算下被 Shor 击穿。
- **KEM**<span style="color:#CC878E">（Key Encapsulation Mechanism，密钥封装机制）</span>：由 `KeyGen() → (ek, dk)`、`Encaps(ek) → (K, c)`、`Decaps(dk, c) → K'` 组成——其中 `KeyGen`<span style="color:#CC878E">（Key Generation，密钥生成）</span>、`Encaps`<span style="color:#CC878E">（Encapsulation，封装）</span>、`Decaps`<span style="color:#CC878E">（Decapsulation，解封装）</span>为三大接口，`ek`<span style="color:#CC878E">（Encapsulation Key，封装公钥）</span>与 `dk`<span style="color:#CC878E">（Decapsulation Key，解封装私钥）</span>分别为加解密密钥。Alice 发来封装公钥 `ek`；Bob **内部生成随机熵并通过哈希直接派生出共享密钥 $K$**，把随机熵封装成密文 `c` 发回。若每次会话现场生成临时 `ek`——即 Ephemeral KEM<span style="color:#CC878E">（临时密钥封装机制）</span>——同时获得抗量子性与前向安全性。

> **↩ 检查点回跳**：[[#^q-5-6-1|5.6-1]]

### 5.2 K-PKE 加解密、噪声界与解密失败率（DFR）★★★

ML-KEM 的内核是底层公钥加密子程序 **K-PKE**（为展现数学本质，下式用 $R_q$ 形式写出）：

1. **`K-PKE.KeyGen`**：由种子 $\rho$ 采样 $\mathbf{A} \in R_q^{k\times k}$；由 $\beta_{\eta_1}$ 采样 $\mathbf{s}, \mathbf{e} \in R_q^k$；计算公钥 $\mathbf{t} = \mathbf{A}\mathbf{s} + \mathbf{e}$。
2. **`K-PKE.Encrypt`（明文 $m \in \{0,1\}^{256}$）**：
   - 由 $\beta_{\eta_1}$ 采样 $\mathbf{y} \in R_q^k$，由 $\beta_{\eta_2}$ 采样 $\mathbf{e}_1 \in R_q^k, e_2 \in R_q$；
   - 用 $\text{Decompress}_1(m)$ 把明文比特 $m_i \in \{0,1\}$ 映射为系数 $m_i \cdot \lceil q/2 \rceil = 1665 m_i$（最大化 0/1 间欧氏距离以抵抗噪声），记为多项式 $\bar{m}$；
   - 计算未压缩密文 $\mathbf{u} = \mathbf{A}^\top \mathbf{y} + \mathbf{e}_1$，$v = \mathbf{t}^\top \mathbf{y} + e_2 + \bar{m}$，再压缩成 $c_1 = \text{Compress}_{d_u}(\mathbf{u}),\; c_2 = \text{Compress}_{d_v}(v)$ 发送。
3. **`K-PKE.Decrypt`（显式计入压缩舍入误差！）**：
   解压还原得到 $\mathbf{u}' = \mathbf{u} + \Delta \mathbf{u}$，$v' = v + \Delta v$（其中 $\Delta \mathbf{u}, \Delta v$ 是有损压缩-解压引入的量化舍入误差）。算解密差值：

$$
\begin{aligned}
w &= v' - \mathbf{s}^\top \mathbf{u}' \\
  &= (\mathbf{t}^\top \mathbf{y} + e_2 + \bar{m} + \Delta v) - \mathbf{s}^\top (\mathbf{A}^\top \mathbf{y} + \mathbf{e}_1 + \Delta \mathbf{u}) \\
  &= (\mathbf{A}\mathbf{s} + \mathbf{e})^\top \mathbf{y} + e_2 + \bar{m} + \Delta v - \mathbf{s}^\top \mathbf{A}^\top \mathbf{y} - \mathbf{s}^\top \mathbf{e}_1 - \mathbf{s}^\top \Delta \mathbf{u} \\
  &= \bar{m} + \underbrace{\mathbf{e}^\top \mathbf{y} - \mathbf{s}^\top \mathbf{e}_1 + e_2 - \mathbf{s}^\top \Delta \mathbf{u} + \Delta v}_{\text{总解密噪声 } \text{noise}} \pmod q
\end{aligned}
$$

**解密正确性条件与 DFR**：对 $w$ 做 $\text{Compress}_1(w)$ 实质上以 $q/4$ 为界判断接近 $0$ 还是 $q/2$。只要 $\|\text{noise}\|_\infty < q/4$（约 $832$），解密必对。当模块秩 $k$ 从 $2 \to 3 \to 4$ 增大时，内积项 $\mathbf{e}^\top\mathbf{y}$ 与 $\mathbf{s}^\top\mathbf{e}_1$ 累加次数增多，**总噪声方差增大**。为了把**解密失败率**<span style="color:#CC878E">（Decryption Failure Rate，DFR）</span>死死压在 $2^{-139}$ 以下，标准在提高 $k$ 时同步收紧了 $\eta_1$ 并加大了压缩保留位数 $(d_u, d_v)$：

| 参数集 | 安全等级 | $k$ | $\eta_1$ | $\eta_2$ | $d_u$ | $d_v$ | DFR（约） |
|---|---|---|---|---|---|---|---|
| **ML-KEM-512** | NIST Level 1 (AES-128<span style="color:#CC878E">：Advanced Encryption Standard，高级加密标准 128 位</span>) | $2$ | $3$ | $2$ | $10$ | $4$ | $2^{-139}$ |
| **ML-KEM-768** | NIST Level 3 (AES-192) | $3$ | $2$ | $2$ | $10$ | $4$ | $2^{-164}$ |
| **ML-KEM-1024** | NIST Level 5 (AES-256) | $4$ | $2$ | $2$ | $11$ | $5$ | $2^{-174}$ |

> **↩ 检查点回跳**：[[#^q-5-6-2|5.6-2]]

### 5.3 SampleNTT 的 XOF 拒绝采样与 Fujisaki-Okamoto（FO）变换 ★★★

1. **`SampleNTT` 的 XOF<span style="color:#CC878E">（Extendable-Output Function，可扩展输出函数）</span>拒绝采样机制**：
   `SHAKE128`<span style="color:#CC878E">（Secure Hash Algorithm KECCAK-128，基于 Keccak 的 128 位可扩展输出函数）</span>吸收 34 字节 $(\rho \| j \| i)$ 后持续挤出字节流，每次取 **3 字节**拆成两个 12-bit 整数 $d_1, d_2 \in [0, 4095]$。因为 $q = 3329 < 4096$，若直接取 `% 3329` 会导致 $[0, 766]$ 出现概率是其余数的两倍！因此采用**拒绝采样（Rejection Sampling）**：仅当 $d_k < 3329$ 时采纳为系数，$\ge 3329$ 时直接丢弃继续读取，直到填满 256 个绝对均匀的系数（接收率 $\approx 81.3\%$）。
2. **为什么 K-PKE 严禁单独使用？FO 变换如何将其升级为 IND-CCA2<span style="color:#CC878E">（Indistinguishability under Adaptive Chosen-Ciphertext Attack，自适应选择密文攻击下的不可区分性）</span>？**
   - **K-PKE 仅满足 IND-CPA**：攻击者截获密文后故意在 $v$ 上微调一小步，通过观察接收方是否解密出错（解密失败预言机），可在数千次查询内逐比特推导出私钥 $\mathbf{s}$！
   - **FO 变换的两大核心操作**：
     1. **确定性重加密检验**：`Encaps` 对随机消息 $m$ 算 $(K, r) = G(m \| H(\text{ek}))$，用 $r$ 确定性运行 `K-PKE.Encrypt(ek, m, r)`；在 `Decaps` 中，Alice 解出 $m'$ 后重新算出 $(K', r')$ 并在**本地重跑一次 `c' = K-PKE.Encrypt(ek, m', r')`**，严格比对 $c' \stackrel{?}{=} c$。只要密文被改过 1 bit，$c' \neq c$ 立刻暴露。
     2. **隐式拒绝（Implicit Rejection）**：一旦 $c' \neq c$，Alice **绝对不报错**，而是悄悄用私钥里预存的随机盐 $z$ 算一个伪随机垃圾密钥 $\bar{K} = J(z \| c)$ 返回。攻击者拿不到任何关于密文是否合法的侧信息，从而严谨证明达到 **IND-CCA2** 安全！

> **↩ 检查点回跳**：[[#^q-5-6-3|5.6-3]]

### 5.4 格数字签名两大路线：ML-DSA 与 FALCON ★★★

格签名的核心难点：签名值必须和私钥 $\mathbf{s}$ 线性/仿射相关才能通过验证，但绝不能让大量签名暴露 $\mathbf{s}$ 的统计中心或几何形状！

1. **路线一：Fiat-Shamir with Aborts（ML-DSA / Dilithium, FIPS 204）**
   - **流程**：公钥 $\mathbf{t} = \mathbf{A}\mathbf{s}_1 + \mathbf{s}_2$。签名者先生成掩码 $\mathbf{y} \in [-\gamma_1+1, \gamma_1]$，算承诺高位 $\mathbf{w}_1$ 与消息一起哈希得稀疏挑战 $c$，输出响应 $\mathbf{z} = \mathbf{y} + c\mathbf{s}_1$。验证者检查 $\|\mathbf{z}\|_\infty$ 足够小且 $\mathbf{A}\mathbf{z} - c\mathbf{t} = \mathbf{A}\mathbf{y} - c\mathbf{s}_2$ 的高位能还原 $\mathbf{w}_1$。
   - **Abort（拒绝采样）的核心作用**：若直接发出 $\mathbf{z} = \mathbf{y} + c\mathbf{s}_1$，其分布中心会偏移到 $c\mathbf{s}_1$，收集足够多签名求平均就会直接泄露 $\mathbf{s}_1$！因此规定：**只保留严格落在安全内部盒 $[-\gamma_1+\beta, \gamma_1-\beta]$（$\beta = \max\|c\mathbf{s}_1\|_\infty$）内的 $\mathbf{z}$**；一旦越界立即 **Abort（丢弃重抽 $\mathbf{y}$）**。落在该内部盒里的 $\mathbf{z}$ 呈绝对均匀分布，完全抹除了 $\mathbf{s}_1$ 的任何信息！
   - **公钥压缩**：利用 `Power2Round` 只公开 $\mathbf{t}$ 的高位，低位进位偏差用少量提示比特 `MakeHint`/`UseHint` 补偿。
2. **路线二：Hash-and-Sign<span style="color:#CC878E">（先哈希再签名）</span>/ GPV 陷门框架（FALCON / FN-DSA）**
   - **原理**：把消息哈希到目标向量 $t = H(m \| r)$，找短向量 $(s_1, s_2)$ 满足 NTRU 验证方程 $s_1 + s_2 h \equiv t \pmod q$。只有公钥坏基 $h = g f^{-1} \bmod q$ 的人解不动随机 CVP；签名者手里握有 NTRU 短好基 $\begin{bmatrix} g & -f \\ G & -F \end{bmatrix}$（满足 $fG - gF = q$）。
   - **为什么不用 Babai 取整而用 Fast Fourier Sampling<span style="color:#CC878E">（快速傅里叶采样）</span>？** 确定性取整出来的误差落在倾斜平行多面体内，会泄漏好基矩阵的形状；FALCON 采用 **GPV 框架**，在复频域做二叉树递归的**球对称离散高斯采样**，使签名分布只取决于格点集合本身、彻底隐藏了好基形状。代价是极度依赖 64-bit 浮点运算，硬件/抗侧信道实现难度远高于纯整数的 ML-DSA。

> **↩ 检查点回跳**：[[#^q-5-6-4|5.6-4]]

### 5.5 文献钩子汇总

| 知识 | PQC / FHE 文献出现位置 |
|---|---|
| K-PKE 含压缩误差解密界 & DFR | FIPS 203（Sec 3.3, Alg 13–15）、Kyber 设计文档 |
| `SampleNTT` XOF 拒绝采样 | FIPS 203（Alg 7）、FIPS 204 |
| FO 变换与隐式拒绝 | Hofheinz et al. '17、FIPS 203（Alg 16–18） |
| Fiat-Shamir with Aborts | Lyubashevsky '09/'12、FIPS 204（ML-DSA） |
| GPV 陷门高斯采样 | Gentry, Peikert, Vaikuntanathan '08、FALCON 规范 |

### 5.6 检查点

- 为什么 K-PKE 明文比特 `1` 要经 $\text{Decompress}_1$ 映成 $\lceil q/2 \rceil = 1665$ 而不是直接加 `1`？ ^q-5-6-1
  > **答**：为了在模 $q$ 圆环上最大化 0 和 1 的欧氏距离（拉开到 $q/2$），从而容忍绝对值小于 $q/4 \approx 832$ 的全部通信噪声与压缩舍入误差。
  >
  > **[[#5.2 K-PKE 加解密、噪声界与解密失败率（DFR）★★★|🔘 原文：5.2]]**
- 在 ML-KEM 参数从 512 升到 1024（$k: 2\to 4$）时，为什么不能只加大 $k$ 而不调整 $\eta_1$ 和 $(d_u, d_v)$？ ^q-5-6-2
  > **答**：$k$ 增大导致矩阵向量内积项变多，总解密噪声方差增大，会拉高解密失败率（DFR）；因此标准同步减小 $\eta_1$（降初始噪声）并增大 $d_u, d_v$（降压缩舍入误差），将 DFR 压在 $2^{-164} \sim 2^{-174}$。
  >
  > **[[#5.2 K-PKE 加解密、噪声界与解密失败率（DFR）★★★|🔘 原文：5.2]]**
- 为什么 K-PKE 明明攻破私钥很困难，FIPS 203 却严禁单独使用它？FO 变换中的“重加密”和“隐式拒绝”分别防什么？ ^q-5-6-3
  > **答**：K-PKE 仅满足 IND-CPA，攻击者可通过微调密文观察解密是否失败来逐步套取私钥。重加密检验确保任何篡改密文都会被发现（防可延展性）；隐式拒绝在检验失败时返回伪随机密钥 $J(z\|c)$ 而不报错，彻底切断失败预言机，实现 IND-CCA2。
  >
  > **[[#5.3 SampleNTT 的 XOF 拒绝采样与 Fujisaki-Okamoto（FO）变换 ★★★|🔘 原文：5.3]]**
- 对比 ML-DSA 和 FALCON：它们分别靠什么数学机制防止签名泄漏私钥？为什么硬件通常更偏爱 ML-DSA？ ^q-5-6-4
  > **答**：ML-DSA 对响应 $\mathbf{z}=\mathbf{y}+c\mathbf{s}_1$ 做矩形盒拒绝采样，使统计分布与 $\mathbf{s}_1$ 彻底独立；FALCON 在 NTRU 格好基上用 GPV 球对称离散高斯采样隐藏好基几何形状。ML-DSA 全程只用整数算术与哈希，无需 FALCON 那样高精度的 64-bit 浮点傅里叶递归树，更易硬件化与防护侧信道。
  >
  > **[[#5.4 格数字签名两大路线：ML-DSA 与 FALCON ★★★|🔘 原文：5.4]]**

---

## 6. 通向 FHE 文献——全同态加密的数学骨架与四大方案

> 全同态加密（FHE）的所有论文看起来千变万化，其实全围绕同一件事转圈：**密文相加很便宜，密文相乘却让维度膨胀、噪声爆炸**。只要吃透 **KeySwitch、Rescale/ModSwitch、Bootstrapping** 这三大算子，再对比看 BGV/BFV/CKKS/TFHE，所有 FHE 顶会都会变得非常透明。

### 6.1 FHE 的核心矛盾：加法线性与乘法双危机 ★

把所有 RLWE 型 FHE 密文（BGV/BFV/CKKS）统一抽象为一条二元多项式向量 $\mathbf{ct} = (c_0, c_1) \in R_Q^2$，满足近似线性解密关系：

$$ \langle \mathbf{ct}, (1, s) \rangle = c_0 + c_1 s \equiv \text{Encoded}(m) + e \pmod Q $$

1. **同态加法（几乎免费）**：直接按多项式逐项相加 $\mathbf{ct}_{\text{add}} = (c_0 + c'_0,\; c_1 + c'_1)$，解密结果满足线性叠加 $\text{Encoded}(m+m') + (e+e')$，维度不变、噪声仅线性相加。
2. **同态乘法（引发两大灾难）**：
   把两条解密等式直接相乘（张量积）：
   $$ (c_0 + c_1 s)(c'_0 + c'_1 s) = \underbrace{c_0 c'_0}_{d_0} + \underbrace{(c_0 c'_1 + c_1 c'_0)}_{d_1} s + \underbrace{c_1 c'_1}_{d_2} s^2 \equiv \text{Encoded}(m \cdot m') + e_{\text{mult}} \pmod Q $$
   立刻爆发两个致命问题：
   - **维度膨胀（$2 \to 3$）**：冒出二次私钥项 $d_2 s^2$，密文变成 3 个多项式 $(d_0, d_1, d_2)$；若不降维，乘法次数一多密文维度就会指数膨胀。
   - **噪声平方/指数级爆炸**：新噪声里包含了交叉放大项（如 $m e' + m' e + e e'$，或缩放后的 $\Delta \cdot e$），连乘几次噪声就会撞穿模数边界 $Q/2$，密文彻底损毁！

### 6.2 工具 1：重线性化与密钥切换（Gadget 分解、dnum 与 Hybrid KS）★★★

**目标**：把用旧私钥 $s_{\text{old}}$（例如 $s^2$，或旋转自同构后的 $\sigma_k(s)$）加密的项 $d_2 \cdot s_{\text{old}}$，转换回标准私钥 $s$ 下的二元密文 $(c'_0, c'_1)$，使 3 元密文缩回 2 元！

- **为什么不能直接公布评估密钥<span style="color:#CC878E">（Evaluation Key）</span>$P_{\text{evk}} = (-a s + e + s^2,\; a)$？** 因为密文系数 $d_2 \in R_Q$ 近似均匀随机、幅度高达 $Q$；直接算 $d_2 \cdot P_{\text{evk}}$ 会把小噪声 $e$ 放大 $d_2 \sim Q$ 倍，密文当场报废！
- **解法 A：Gadget 分解（Digit Decomposition）**：
  把大系数 $d_2$ 按小进制基 $B$ 拆成 $l = \lceil \log_B Q \rceil$ 个小系数多项式切片：$d_2 = \sum_{j=0}^{l-1} d_2^{(j)} B^j$（$\|d_2^{(j)}\|_\infty < B$），并对应提供一组按 $B^j$ 缩放的评估密钥 $\text{evk}_j = (-a_j s + e_j + B^j s_{\text{old}},\; a_j) \pmod Q$。做内积 $\sum_{j=0}^{l-1} d_2^{(j)} \cdot \text{evk}_j$ 后，新引入噪声仅为 $\sum d_2^{(j)} e_j \approx l \cdot B \cdot \sigma_e \ll Q$！
- **解法 B：RNS-Gadget（`dnum`）与混合密钥切换（Hybrid Key Switching，<span style="color:#CC878E">简称 Hybrid KS，</span>现代顶会标配）**：
  在 RNS 下（$Q = \prod_{i=0}^{L} q_i$），不能做常规二进制切片（会破坏 RNS 独立性），于是把 $L+1$ 个素数划分成 **`dnum`（Digit Number）** 个大块（每块积为 $Q_j$），用 CRT 基分解切片。为进一步把噪声压到极致，**Hybrid KS** 引入一组**辅助模数 $P = \prod_{r=0}^{k-1} p_r$**（尺度 $P \approx Q_j$）：
  1. 评估密钥预先放大 $P$ 倍存放在大模数 $P \cdot Q$ 下：$\text{evk}_j = (-a_j s + e_j + P \cdot [\hat{Q}_j^{-1}]_{Q_j}\hat{Q}_j s_{\text{old}},\; a_j) \pmod{PQ}$；
  2. 在线用 `ModUp` 把每个切片从基 $Q_j$ 扩展到全基 $P \cdot Q$（并转入 NTT 域）；
  3. 在 $P \cdot Q$ 下做 `dnum` 次乘加累加；
  4. 最后做 **`ModDown`（除以 $P$ 舍入回到模 $Q$）**：这一步直接把累加进来的全部评估密钥噪声 $d_2^{(j)} e_j$ 也一并除以 $P$ 压扁成 $O(1)$ 级别！

> **参数表里的经典权衡**：`dnum` 越大，单个切片 $Q_j$ 越短、所需的辅助模数 $P$ 越小（因为总安全模数 $\log(PQ)$ 有上限，省下来的位数全能留给有效计算层数 $L$），但代价是评估密钥 `evk` 体积成倍变大、`ModUp` 和乘加计算量也按 `dnum` 线性上升！

> **↩ 检查点回跳**：[[#^q-6-9-1|6.9-1]]

### 6.3 工具 2：模数切换（Modulus Switching）与重缩放（Rescaling）★★★

**直觉**：既然每次乘法都会让噪声（或 CKKS 里的缩放因子 $\Delta$）膨胀，不如每乘完一次，就把密文和噪声“整体按比例缩小一个素数 $q_l$ 倍”！

设当前模数为 $Q_l = \prod_{i=0}^{l} q_i$，把密文整体除以末尾素数 $q_l$ 并四舍五入：

$$ \mathbf{ct}' = \left\lfloor \frac{1}{q_l} \mathbf{ct} \right\rceil \pmod{Q_{l-1}} $$

在解密等式上，由于 $c_0 + c_1 s = \text{Encoded}(m) + e + k Q_l$，整体除以 $q_l$ 变为：

$$ c'_0 + c'_1 s = \frac{\text{Encoded}(m)}{q_l} + \underbrace{\frac{e}{q_l} + \epsilon_{\text{round}}}_{\text{噪声同比例缩小 } q_l \text{ 倍}} \pmod{Q_{l-1}} $$

- **在 BGV 中（ModSwitch）**：明文在低位 $m + te$，缩放对齐后把噪声压低 $q_l$ 倍，使噪声指数增长变成线性增长；
- **在 CKKS 中（Rescaling）**：两条带缩放因子 $\Delta$ 的密文相乘后，明文变为 $\Delta^2 m_1 m_2$；挑选 $q_l \approx \Delta$ 做 Rescale，刚好把尺度从 $\Delta^2$ 拉回 $\Delta$，同时消掉末尾噪声；
- **代价**：每次 ModSwitch/Rescale 永久消耗掉一层素数 $q_l$（剩余可用乘法深度 **Level $l$** 减 1）。当 $l$ 消耗到只剩 $q_0$（Level 0）时，必须通过**自举**续命！

> **↩ 检查点回跳**：[[#^q-6-9-2|6.9-2]]

### 6.4 工具 3：自举（Bootstrapping）——打破乘深上限的魔法 ★★★

**Gentry 的核心思想（2009）**：若服务器无法直接解密密文清零噪声，那就公开一份加密了旧私钥的自举密钥<span style="color:#CC878E">（Bootstrapping Key）</span>$\text{bk} = \text{Enc}(s)$，让服务器**在密文状态下同态执行一遍解密电路 $\text{Dec}(\text{bk}, \mathbf{ct})$**！运行完毕后，得到的新密文加密着同一份明文，但噪声被重置、模数也回到了满血高位！

**CKKS Bootstrapping 四步核心流程（FHE 系统/硬件顶会第一大算力目标）**：
CKKS 解密本来就是线性内积 $c_0 + c_1 s \pmod{q_0}$，唯独 $\bmod\; q_0$ 不是多项式加乘运算！于是分四步解决：
1. **`ModRaise`**<span style="color:#CC878E">（Modulus Raising，模提升）</span>：把仅剩模 $q_0$ 的底层密文系数硬解释成满血大模数 $Q_L$ 下的数，代价是内部变成 $m + q_0 \cdot I(X)$（多出整数倍溢出项 $q_0 I(X)$）。
2. **`CoeffToSlot`**<span style="color:#CC878E">（Coefficients to Slots，系数转槽位）</span>：通过加密的旋转-乘加线性变换（对应傅里叶矩阵乘法），把多项式系数搬进并行复数槽位，使第 $j$ 个槽独立持有 $m_j + q_0 I_j$。
3. **`EvalMod`**<span style="color:#CC878E">（Evaluate Modulo，同态模约简）</span>：因为周期函数 $x \bmod q_0$ 在 $x$ 靠近 $q_0$ 整数倍附近可用正弦函数 $\frac{q_0}{2\pi} \sin\left(\frac{2\pi x}{q_0}\right)$ 高度逼近，于是用高阶**切比雪夫多项式（Chebyshev）+ 倍角公式 + Paterson-Stockmeyer 算法**在密文上同态求值，从而抹掉 $q_0 I_j$ 溢出项！
4. **`SlotToCoeff`**<span style="color:#CC878E">（Slots to Coefficients，槽位转系数）</span>：逆线性变换把洗干净的明文搬回多项式系数域，恢复可继续深层乘法计算的密文。

> **↩ 检查点回跳**：[[#^q-6-9-3|6.9-3]]

### 6.5 四大主流 FHE 方案的数学本质对照 ★★

| 方案 | 明文空间与编码位置 | 解密核心等式（mod $Q$） | 乘法后维度与噪声管理机制 | 典型应用 |
|---|---|---|---|---|
| **BGV** | 整数环 $R_t$；**LSB<span style="color:#CC878E">（Least Significant Bit，最低有效位）</span>编码**（明文放低位，噪声乘 $t$） | $c_0 + c_1 s \equiv m + t e \pmod Q$ | Relin<span style="color:#CC878E">（Relinearization，重线性化）</span>+ **ModSwitch**（除以 $q_l$ 并对齐 $q_l^{-1} \bmod t$ 降噪） | 精确整数算术、低乘深大吞吐 SIMD |
| **BFV** | 整数环 $R_t$；**MSB<span style="color:#CC878E">（Most Significant Bit，最高有效位）</span>编码**（明文放高位 $\Delta = \lfloor Q/t \rfloor$） | $c_0 + c_1 s \equiv \Delta m + e \pmod Q$ | 张量积后在 $\mathbb{Z}$ 上精确乘以 $t/Q$ 舍入（RNS 用 BEHZ/HPS）+ Relin | 精确整数计算（无需逐层追踪明文缩放） |
| **CKKS** | 复向量 $\mathbb{C}^{N/2}$；**近似算术**（噪声融合进低有效位） | $c_0 + c_1 s \equiv \Delta m + e \pmod Q$ | Relin + **Rescaling**（除以 $q_l \approx \Delta$ 恢复尺度与压噪声） | **隐私 AI 推理/训练**、浮点统计与信号处理 |
| **TFHE** | 小整数 / 1~数比特；**MSB 或放进单项式指数** | $b - \langle a, s \rangle = \Delta m + e \pmod q$ | **每次门操作后立刻跑一次廉价 PBS**<span style="color:#CC878E">（Programmable Bootstrapping，可编程自举）</span>，无有限乘深概念 | 布尔电路如 MUX<span style="color:#CC878E">（Multiplexer，多路选择器）</span>/ XOR<span style="color:#CC878E">（Exclusive OR，异或逻辑门）</span>与**非线性激活如 ReLU<span style="color:#CC878E">（Rectified Linear Unit，修正线性单元）</span>/ 查表** |

### 6.6 CKKS 深入机制：典范打包与伽罗瓦槽位旋转 ★★★

1. **SIMD 槽位打包**：如第 3.4 节所述，CKKS 利用截断典范嵌入 $\pi^{-1}: \mathbb{C}^{N/2} \to R$ 把 $N/2$ 个复数一次性编入一条多项式，一次多项式乘相当于 $N/2$ 对复数并行乘。
2. **如何做槽位旋转（Slot Rotation，如矩阵乘里的错位求和）？**
   靠分圆环的**伽罗瓦自同构（Galois Automorphism）**：群 $\mathbb{Z}_{2N}^* \cong \mathbb{Z}_2 \times \mathbb{Z}_{N/2}$ 由 $5$（槽位循环移位）和 $-1$（复共轭）生成。对密文 $(c_0, c_1)$ 作用映射 $\sigma_k: X \mapsto X^{5^k} \bmod (X^N+1)$：
   $$ \sigma_k(c_0) + \sigma_k(c_1) \cdot \sigma_k(s) \equiv \sigma_k(\Delta m + e) \pmod Q $$
   系数层面上只是**下标重排 + 偶奇符号翻转**（几乎零算术代价！），但在复数槽位视角下，密文里的向量刚好循环左移了 $k$ 位！
   - **关键代价**：移位后的密文对应的私钥变成了 $\sigma_k(s)$，因此旋转的最后一步必须调用一次 **KeySwitch**——加载旋转密钥（<span style="color:#CC878E">Rotation Key，</span>$\text{rk}_k$）——把它切回原私钥 $s$！

> **读 FHE 硬件论文时的醍醐灌顶**：为什么 CraterLake、ARK、Sharp 这些顶级 FHE 加速器论文 80% 的篇幅都在折腾 **KeySwitch 和片上旋转密钥缓存**？因为**不仅每一次密文乘法要调 KeySwitch，每一次槽位旋转也要调一次完整的 KeySwitch**（在 `CoeffToSlot` 和神经网络卷积里旋转次数动辄成百上千次）！

> **↩ 检查点回跳**：[[#^q-6-9-4|6.9-4]]

### 6.7 TFHE 深入机制：外积、CMux 与盲旋转（PBS）★★★

TFHE 放弃了高阶多项式逼近，利用“把数据藏在 $X$ 的指数上”实现了几毫秒级的可编程自举（PBS）：

1. **三类密文协同工作**：
   - **LWE 密文** $(a_1, \dots, a_n, b) \in \mathbb{Z}_q^{n+1}$：轻量级标量密文，放待刷新的单个比特或小整数；
   - **RLWE 密文** $(a(X), b(X)) \in R_Q^2$：把查找表多项式 $T(X) = \sum t_j X^j$ 编进多项式系数；
   - **RGSW<span style="color:#CC878E">（Ring Gentry-Sahai-Waters，环 GSW 同态加密）</span>密文**：用 Gadget 分解把私钥比特 $s_i \in \{0, 1\}$ 加密成 $2l \times 2$ 的多项式矩阵，作为自举密钥 $\text{BK}_i = \text{RGSW}(s_i)$。
2. **外积 $\boxdot$ 与密文受控选择器** $\text{CMux}$<span style="color:#CC878E">（Controlled Multiplexer）</span>：
   定义 **RLWE $\boxdot$ RGSW $\to$ RLWE** 外积运算，据此构造密文三元运算符：
   $$ \text{CMux}(C_{\text{sel}}, d_0, d_1) = d_0 + C_{\text{sel}} \boxdot (d_1 - d_0) $$
   当 $C_{\text{sel}} = \text{RGSW}(1)$ 时输出 $d_1$，为 $\text{RGSW}(0)$ 时输出 $d_0$。
3. **盲旋转（Blind Rotation）实现可编程自举（PBS）**：
   先将输入 LWE 密文模缩放到 $2N$，使 $\tilde{b} - \sum_{i=1}^n \tilde{a}_i s_i \approx \tilde{\mu} + \tilde{e} \in \mathbb{Z}_{2N}$。初始化累加器<span style="color:#CC878E">（Accumulator）</span>$\text{ACC} = X^{-\tilde{b}} \cdot T(X)$（其中 $T(X)$ 编码了任意非线性函数如 ReLU 或比较表），随后对 $i = 1, \dots, n$ 循环执行：
   $$ \text{ACC} \leftarrow \text{CMux}\big(\text{BK}_i,\; X^{\tilde{a}_i} \cdot \text{ACC},\; \text{ACC}\big) \qquad (\text{密文下乘以 } X^{\tilde{a}_i s_i}!) $$
   循环结束时，$\text{ACC}$ 内部多项式总旋转量为 $X^{-\tilde{b} + \sum \tilde{a}_i s_i} \approx X^{-(\tilde{\mu}+\tilde{e})}$。其**常数项系数**恰巧就是查找表值 $T_{\tilde{\mu}+\tilde{e}}$！随后用 `SampleExtract`<span style="color:#CC878E">（Sample Extraction，样本系数抽取）</span>抽出常数项变回 LWE 密文，再用 `KeySwitch` 压回小维度 $n$——**一次操作同时完成“噪声清零（自举）”与“任意非线性查找表计算”**！

> **↩ 检查点回跳**：[[#^q-6-9-5|6.9-5]]

### 6.8 文献钩子汇总

| 知识 | PQC / FHE 文献出现位置 |
|---|---|
| RNS-Gadget / Hybrid KS（`dnum`, $P$） | Han & Ki '20、OpenFHE、F1 / CraterLake / ARK |
| ModSwitch / Rescaling 与 Level 链 | BGV '12、BFV '12、CKKS '17 |
| CKKS Bootstrapping 四步（`EvalMod`） | Cheon et al. EUROCRYPT<span style="color:#CC878E">（Annual International Conference on the Theory and Applications of Cryptographic Techniques，欧洲密码学年会）</span>'18、Bossuat et al. '21 |
| 伽罗瓦自同构槽位旋转 $\sigma_k$ | CKKS '17、FHE CNN<span style="color:#CC878E">（Convolutional Neural Network，卷积神经网络）</span>/ Transformer 隐私推理论文 |
| 外积 $\boxdot$、CMux 与 Blind Rotation (PBS) | Chillotti et al. (TFHE '20)、Strix / Matcha 硬件论文 |

### 6.9 检查点

- 在 Hybrid Key Switching 中，为什么要同时引入 `dnum` 切片和辅助扩展模数 $P$？它们之间有什么经典权衡？ ^q-6-9-1
  > **答**：把 $Q$ 拆成 `dnum` 块可以限制乘数切片的幅度；引入 $P$ 把评估密钥放大到 $PQ$ 下乘法，再在 `ModDown` 除以 $P$ 时把引入的新增噪声一同压扁到 $O(1)$。权衡：`dnum` 越大，单个切片和所需 $P$ 越小（留给有效计算的总 Level $L$ 越大），但 `evk` 体积、`ModUp` 和乘加开销成倍增大。
  >
  > **[[#6.2 工具 1：重线性化与密钥切换（Gadget 分解、dnum 与 Hybrid KS）★★★|🔘 原文：6.2]]**
- 为什么 CKKS 每次乘法后必须执行一次 Rescaling（除以 $q_l$）？它的数学副作用是什么？ ^q-6-9-2
  > **答**：两条缩放因子为 $\Delta$ 的密文相乘后明文变成 $\Delta^2 m_1 m_2$，选取 $q_l \approx \Delta$ 执行 Rescaling 把尺度拉回 $\Delta$ 并同步按 $q_l$ 倍削减尾部噪声。副作用是永久消耗掉一层 RNS 素数 $q_l$（可用乘法深度 Level 减 1）。
  >
  > **[[#6.3 工具 2：模数切换（Modulus Switching）与重缩放（Rescaling）★★★|🔘 原文：6.3]]**
- CKKS Bootstrapping 的核心四步是什么？为什么非要经过 `EvalMod`（正弦/切比雪夫多项式逼近）？ ^q-6-9-3
  > **答**：四步为 `ModRaise → CoeffToSlot → EvalMod → SlotToCoeff`。因为 `ModRaise` 会引入不需要的整数倍溢出项 $q_0 I(X)$，而同态只支持加乘不支持直接取余 $\bmod q_0$，必须利用周期函数 $\frac{q_0}{2\pi}\sin(\frac{2\pi x}{q_0})$ 的高阶切比雪夫多项式逼近在密文下消去溢出项。
  >
  > **[[#6.4 工具 3：自举（Bootstrapping）——打破乘深上限的魔法 ★★★|🔘 原文：6.4]]**
- 为什么 FHE 硬件加速论文不仅在乘法时算 KeySwitch，做向量旋转时也要算 KeySwitch？ ^q-6-9-4
  > **答**：CKKS 槽位旋转靠伽罗瓦自同构 $\sigma_k: X \mapsto X^{5^k}$ 实现（本身几乎零算术代价），但它会把密文对应的解密私钥变成 $\sigma_k(s)$，必须紧跟一次 KeySwitch（使用旋转密钥 $\text{rk}_k$）才能切回原私钥 $s$ 继续参与后续运算。
  >
  > **[[#6.6 CKKS 深入机制：典范打包与伽罗瓦槽位旋转 ★★★|🔘 原文：6.6]]**
- TFHE 为什么号称“可编程自举（PBS）”，它是如何同时完成噪声清零和非线性函数（如 ReLU）计算的？ ^q-6-9-5
  > **答**：TFHE 将 LWE 密文缩放映射进环 $R_Q$ 上多项式 $X$ 的指数位置，利用自举密钥 $\text{BK}_i = \text{RGSW}(s_i)$ 控制 CMux 门把预先装有非线性查找表 $T(X)$ 的累加器盲旋转到 $X^{-(\tilde{\mu}+\tilde{e})}$；环的模 $2N$ 幂次周期自然吸收取模溢出，抽出常数项系数 $T_{\tilde{\mu}+\tilde{e}}$ 就同时完成了去噪刷新和 LUT<span style="color:#CC878E">（Look-Up Table，查找表）</span>查表。
  >
  > **[[#6.7 TFHE 深入机制：外积、CMux 与盲旋转（PBS）★★★|🔘 原文：6.7]]**

---

## 7. 自测题：读完能不能真的懂

> 合上正文做一轮自测。第一档检验概念有没有混；第二档检验数学推导和算子机制；第三档检验读论文参数表和硬件权衡时能不能自己做判断。

### 7.1 第一档：概念（10 题）

1. 格的基变换矩阵 $U$ 必须满足哪两个条件？如果 $|\det(U)|=2$ 会怎样？
2. 什么是格的基本域 $\mathcal{P}(B)$ 与行列式 $\det(\mathcal{L})$？换一组基后行列式会变吗？
3. 用一句话区分 SVP、$\gamma$-SVP 与 $\text{GapSVP}_\gamma$。
4. 为什么说格密码解密在几何上等价于求解 $\text{BDD}_\gamma$（而不是一般 CVP）？
5. SIS 和 LWE 分别栖身在哪个 $q$-ary 格中？两者在几何上是什么关系？
6. Search-LWE 与 Decision-LWE 的等价性在密码协议设计中赋予了 LWE 什么核心安全性质？
7. 什么是理想格？RLWE 和 MLWE 在底层格结构与安全调参粒度上有什么区别？
8. 什么是 2 次幂分圆环 $R_q = \mathbb{Z}_q[X]/(X^N+1)$ 上的“负包裹卷积”？
9. 什么是 Double-CRT 表示？两个 CRT 分别作用在什么代数结构上？
10. Leveled FHE<span style="color:#CC878E">（分级全同态加密）</span>与 Pure FHE<span style="color:#CC878E">（纯全同态加密）</span>的唯一分界线是什么？

### 7.2 第二档：推导与机制（10 题）

11. 为什么知道好基能用 Babai 取整解 CVP，而只知道坏基就不行？
12. 在 Core-SVP 模型下，如何把“128-bit 经典安全”换算成 BKZ 的最小块大小 $\beta$？
13. 为什么最坏情况到平均情况归约（Regev/Ajtai）是格密码比 RSA 更让人安心的理论护城河？
14. 为什么 ML-KEM 选用中心二项分布（$\text{CBD}$）而不直接用离散高斯？FHE 为什么常选稀疏三元私钥？
15. 为什么在 $q=3329, N=256$ 下 ML-KEM 只能做 7 层不完全 NTT，乘法时必须调用 128 次 `BaseCaseMultiply`？
16. 为什么高速库混用 Cooley-Tukey (DIT) 前向 NTT 和 Gentleman-Sande (DIF) 逆向 INTT？
17. 写出 K-PKE 解密 $v' - \mathbf{s}^\top \mathbf{u}'$ 后的噪声项组成，说明为什么要计入压缩舍入误差 $\Delta\mathbf{u}, \Delta v$，以及为什么 $k$ 增大时必须同步调 $(d_u, d_v)$？
18. 为什么 K-PKE 仅满足 IND-CPA，必须通过 FO 变换的重加密和隐式拒绝才能升级为 IND-CCA2？
19. 对比 ML-DSA 和 FALCON：两者分别用什么机制防止签名暴露私钥的几何信息？
20. 推导 CKKS 同态乘法为什么要同时伴随 Relinearization（KeySwitch）和 Rescaling（除以 $q_l$）？

### 7.3 第三档：架构判断与批判（8 题）

21. 在 CKKS 文献中，为什么噪声分析与 SIMD 打包都绕不开典范嵌入 $\| \cdot \|_\infty^{\text{can}}$，而不用系数无穷范数？
22. 在 FHE 的 RNS 快速基转换（FastBConv）中，忽略溢出商 $v \cdot Q$ 为什么能在 `ModUp`/`ModDown` 流程中被容忍？
23. 在硬件上实现 ML-KEM 的 `Compress_d(x)` 为什么绝不能直接实例化整数除法器？通常怎么改写？
24. 在 Hybrid Key Switching 中，增大 `dnum` 对片上算力、片外访存带宽以及可用乘法深度 $L$ 分别有什么影响？
25. 为什么 FHE 加速器论文（如 CraterLake、ARK）不仅重视乘法，还把 **旋转密钥 `rk` 的片外 HBM<span style="color:#CC878E">（High Bandwidth Memory，高带宽内存）</span>带宽**视为头号瓶颈？
26. 比较 CKKS Bootstrapping 的 `EvalMod` 与 TFHE 的 PBS（Blind Rotation）：为什么一个需要高阶切比雪夫多项式逼近 $\sin$，另一个却能直接算任意查找表？
27. 如果一篇 FHE 硬件论文给出参数 $\log N=16, \log Q=1200, \log P=355, \text{dnum}=3$，请估算单条满层密文和单个 KeySwitch 密钥分别占多少 MB？
28. 有人说“ML-KEM 已经过 Lattice Estimator 证明在 128-bit 下不可攻破，所以直接删掉 FO 变换里的重加密步骤还能省一半耗时”，这个观点哪里致命？

### 7.4 答案要点

**第一档**

1. 必须是整矩阵（$U \in \mathbb{Z}^{n\times n}$）且 $|\det(U)|=1$；若 $|\det(U)|=2$，则 $BU$ 的基本域扩大 2 倍，只生成原格的一个真子格（丢失一半格点）。
2. 基本域 $\mathcal{P}(B)=B[0,1)^n$ 是平铺空间的最小单元，其体积就是行列式 $\det(\mathcal{L})=|\det(B)|$；只要合法换基（$|\det U|=1$），行列式完全不变。
3. SVP 是找精确最短非零格向量；$\gamma$-SVP 是找长度不超过 $\gamma\lambda_1$ 的近似短向量（搜索版）；$\text{GapSVP}_\gamma$ 是判定 $\lambda_1 \le d$ 还是 $> \gamma d$（判定版）。
4. 密文可视为“格点 $A^\top s$ + 小噪声 $e$”，噪声半径严格小于 $\lambda_1/2$ 时最近格点唯一，找出这个唯一格点就是 $\text{BDD}_\gamma$。
5. SIS 栖身于正交格 $\Lambda_q^\perp(A) = \{z: Az\equiv 0 \bmod q\}$，LWE 栖身于像格 $\Lambda_q(A) = \{A^\top s \bmod q\}$；两者互为缩放对偶：$\Lambda_q^\perp(A) = q(\Lambda_q(A))^*$。
6. 只要密钥难求，LWE 样本在计算上就和真均匀随机数不可区分（伪随机性），直接赋予密文 IND-CPA 语义安全。
7. 理想格是环 $R$ 中主理想对应的具有反循环对称性的格；RLWE 仅用单环且维数只能按 2 的幂翻倍，MLWE 固定环长靠模块秩 $k$ 灵活微调安全等级。
8. 在 $R_q=\mathbb{Z}_q[X]/(X^N+1)$ 中，$X^N \equiv -1$ 使越界高次项折回低位时变负号，对应的卷积即负包裹（反循环）卷积。
9. 整数模数 CRT 把大模数 $Q$ 拆成互素小素数通道（RNS）；多项式 CRT 把每个通道内的 $N$ 次多项式通过 NTT 拆成点值乘。
10. 是否拥有在密文下刷新噪声并恢复层数的 **Bootstrapping（自举）**。

**第二档**

11. 坏基向量极度共线导致 $B'^{-1}$ 条件数很大，微小偏移 $e$ 经 $B'^{-1}$ 放大后越过 $[-0.5, 0.5]$ 取整边界，落到很远的错误格点。
12. Core-SVP 按单次 $\beta$ 维筛法算成本 $\approx 2^{0.292\beta}$；令 $0.292\beta \ge 128$，得 $\beta \gtrsim 438$（实际定参常留余量取更高，量子按 $0.265\beta$）。
13. 理论归约保证只要任意最坏情况格难以 $\gamma$-近似求解，随机抽出的平均情况 LWE/SIS 实例就不会塌方（避免像 RSA 那样怕随机抽中弱素数）。
14. $\text{CBD}$ 无需浮点/查找表，天然恒定时间防侧信道；FHE 噪声经常乘以私钥范数 $\|s\|_1$，稀疏私钥可大幅压低噪声和自举门槛。
15. $3329-1 = 256\times 13$，只有 256 次单位根而无 512 次单位根，故 $X^{256}+1$ 只分裂到 128 个二次不可约式 $X^2 - \zeta^{2\text{BitRev}_7(i)+1}$，需 128 次 `BaseCaseMultiply`。
16. CT-NTT 自然序进、位反转序出；GS-INTT 位反转序进、自然序出；点乘直接在位反转序下标对齐相乘，彻底免除位反转重排访存。
17. $w = \bar{m} + \mathbf{e}^\top\mathbf{y} - \mathbf{s}^\top\mathbf{e}_1 + e_2 - \mathbf{s}^\top\Delta\mathbf{u} + \Delta v$；$\Delta\mathbf{u}, \Delta v$ 是有损压缩量化误差，会放大噪声；$k$ 增大使内积项变多方差变大，必须降 $\eta_1$ 并升 $d_u,d_v$ 压低 DFR。
18. K-PKE 密文可被微调探测解密失败边界（失败预言机）从而逐比特破译私钥；FO 靠重加密比对 $c'=c$ 拦截篡改，失败时返回隐式拒绝密钥 $J(z\|c)$ 不吐露任何报错。
19. ML-DSA 用矩形盒拒绝采样（Abort）抹除 $c\mathbf{s}_1$ 方向偏移；FALCON 用 GPV 球对称高斯采样隐藏好基形状。
20. 乘法产生二次项 $d_2 s^2$ 需 Relin 切回二维，同时缩放因子从 $\Delta$ 膨胀成 $\Delta^2$（且噪声放大）需 Rescale 除以 $q_l \approx \Delta$ 拉回标准尺度并降噪。

**第三档**

21. 系数范数下卷积最多放大 $N$ 倍；典范嵌入下乘法变逐点乘，满足零膨胀的 $\|ab\|_\infty^{\text{can}} \le \|a\|_\infty^{\text{can}}\|b\|_\infty^{\text{can}}$，且直接给出 $N/2$ 个复数 SIMD 槽位。
22. `ModUp` 把切片扩到大基 $PQ$ 时保留的 $v\cdot Q$ 偏移在后续乘加后，会在 `ModDown` 除以 $P$ 舍入环节（或配合冗余素数消除）被缩减进极小的噪声预算内。
23. 整数除法电路面积大延迟长；改写为定点数常数乘法加右移（$((x\ll d)+1664)\cdot M \gg k$）再掩码取模 $2^d$。
24. `dnum` 越大，切片越短、所需 $P$ 越小、留给计算的乘深 $L$ 越大；但 `evk` 体积、`ModUp` 计算量与访存带宽需求按 `dnum` 倍增。
25. 每次乘法和每一次槽位旋转都要调用一次 KeySwitch，而每个步长的旋转密钥高达几十 MB，几十个步长直接把片上 SRAM 撑爆，使整个加速沦为严重的 HBM memory-bound。
26. CKKS 把整数溢出藏在实数系数里（$m + q_0 I$），必须用多项式逼近周期函数 $\sin$ 消掉 $q_0 I$；TFHE 把数据放进多项式 $X$ 的指数，利用环 $X^N+1$ 的周期性在盲旋转中自动绕回取模并直接从常数项取出查找表。
27. 设每 RNS 素数约 50 bit，则 $L \approx 24$（25 Limb），$P$ 约 7 Limb，满层密文 $2\times 25 \times 65536 \times 8\text{ B} \approx 25\text{ MB}$；KeySwitch 密钥在 $PQ$（31 Limb）下有 $\text{dnum}=3$ 切片，占 $3\times 2\times 31\times 65536\times 8\text{ B} \approx 93\text{ MB}$。
28. Lattice Estimator 只衡量被动恢复私钥或区分密文（IND-CPA）的难度；删掉 FO 重加密后密文立刻失去 IND-CCA2 保护，攻击者利用选择密文微调和解密失败预言机可在极短时间内恢复私钥。

---

## 8. 常见误区清单（读论文前先看一遍）

1. **"格密码完全没有代数结构、量子无解"**——不是。RLWE/MLWE 利用了分圆环结构才获得高效率；目前只是尚未发现比 BKZ+量子筛法（$2^{0.265\beta}$）更快的多项式量子攻击。
2. **"$\gamma$-SVP 和 $\text{GapSVP}_\gamma$ 是同一个问题"**——不是。前者是搜索短向量，后者是判定最短长度间隙，理论归约里严格区分。
3. **"LWR 因为不用采样随机噪声，所以比 LWE 更不安全"**——不是。确定性缩放舍入本身充当了均匀分布的量化噪声，只要 $q/p$ 够大，LWR 可由 LWE 归约证明安全。
4. **"ML-KEM 的 NTT 和普通 FHE 一样直接变成 256 个标量点乘"**——错。因为 $q=3329$ 缺乏 512 次单位根，ML-KEM 是 7 层**不完全 NTT**，乘法必须做 128 次二次模乘 `BaseCaseMultiply`。
5. **"ML-KEM 笔记里的 $X^2 - \zeta^{2\text{BitRev}_7(i)} + 1$ 是常数项加 1"**——错。正确的公式是 $X^2 - \zeta^{2\text{BitRev}_7(i)+1}$，`+1` 在指数上，确保全部是奇数次幂。
6. **"K-PKE 里的明文编码就是把 0/1 直接加到多项式系数上"**——错。`Decompress_1` 把比特 `1` 映射成 $\lceil q/2 \rceil = 1665$，拉开距离才能抗噪声。
7. **"K-PKE 已经满足抗量子加密了，FO 变换只是锦上添花"**——大错。FIPS 203 明确规定 K-PKE **严禁单独使用**，没有 FO 的重加密和隐式拒绝就抗不住 IND-CCA2 反应攻击。
8. **"KEM 的 `Decaps` 不需要重新运行加密"**——错。恰恰相反，ML-KEM 的 `Decaps` 内部必须完整重跑一次 `K-PKE.Encrypt` 来验证密文未被篡改（芯片里也因此常考虑复用加密硬件单元）。
9. **"ML-DSA 做拒绝采样是因为硬件算错了"**——不是。Abort 是为了把响应 $\mathbf{z}=\mathbf{y}+c\mathbf{s}_1$ 的分布截断到与私钥无关的均匀安全盒里，防止统计泄露私钥。
10. **"FHE 乘法把密文乘完就结束了"**——不是。乘完后密文从 2 个多项式膨成 3 个且尺度变成 $\Delta^2$，必须跟上 Relinearization（KeySwitch）和 Rescaling/ModSwitch。
11. **"Rescaling 可以无限做下去"**——不行。每做一次永久消耗一个 RNS 素数 $q_l$，Level 耗尽后必须跑昂贵的 Bootstrapping 刷新。
12. **"CKKS 是精确加密，解密出来必须和明文一字不差"**——不是。CKKS 是**近似同态加密**，刻意把微小噪声融合在明文的最低有效位中以换取极高的浮点/复数向量计算效率。
13. **"FHE 槽位旋转要做全多项式乘法，代价和密文乘一样贵"**——前半句错、后半句对。自同构 $\sigma_k$ 本身几乎免费，但旋转后为了切回原私钥必须调一次完整 KeySwitch，所以和乘法里的 Relin 一样昂贵！
14. **"TFHE 每次逻辑门都要 Bootstrapping，所以一定比 CKKS 慢得多"**——分场景。做大规模向量矩阵乘（如线性层）CKKS SIMD 碾压 TFHE；但做深度非线性分支、ReLU 或查找表时，TFHE 单次毫秒级 PBS 反而比 CKKS 切比雪夫逼近快得多。
15. **"FHE 硬件加速器主要是算力不够<span style="color:#CC878E">（计算受限，Compute-bound）</span>"**——恰恰相反。由于 RNS 下每个操作数和旋转密钥（`evk` / `rk`）动辄几十上百 MB，片上 SRAM 放不下，绝大多数 FHE 算子（尤其是 NTT 与 KeySwitch）高度 **Memory-bound**<span style="color:#CC878E">（访存受限，卡在 HBM 带宽）</span>。

---

## 9. 术语表（中英对照）

| 中文 | English | 一句话解释 |
|---|---|---|
| 格 | lattice | 实数空间中具有周期性的离散点阵 |
| 幺模矩阵 | unimodular matrix | 行列式为 $\pm 1$ 的整矩阵，格基等价变换工具 |
| 基本域 | fundamental parallelepiped | 由一组格基张成的最小空间平铺单元 |
| 格的行列式 | lattice determinant | 基本域体积，反映格点稀疏程度的不变量 |
| 逐次最小长度 | successive minima ($\lambda_i$) | 包含 $i$ 个线性无关格向量的最小球半径 |
| 高斯启发式 | Gaussian heuristic (GH) | 估计高维随机格最短向量长度的经验公式 |
| 对偶格 | dual lattice ($\mathcal{L}^*$) | 与原格内积全为整数的向量集合 |
| $q$-ary 格 | $q$-ary lattice | 包含 $q\mathbb{Z}^m$ 的周期格，SIS/LWE 的几何载体 |
| 格基约化 | lattice basis reduction | 把长而共线的坏基变成短而正交的好基（LLL/BKZ） |
| 块大小 | block size ($\beta$) | BKZ 中调用精确 SVP 的窗口维度，决定安全强度 |
| 最短向量问题 | shortest vector problem (SVP) | 在格中找最短非零向量 |
| 间隙 SVP | gap SVP ($\text{GapSVP}_\gamma$) | 判定最短向量长度间隙的困难问题 |
| 最近向量问题 | closest vector problem (CVP) | 找离给定非格目标点最近的格点 |
| 有界距离解码 | bounded distance decoding (BDD) | 承诺目标点很近时的唯一最近格点查找（即解密） |
| 小整数解 | short integer solution (SIS) | 找满足 $Az\equiv 0 \bmod q$ 的短非零整向量 |
| 容错学习 | learning with errors (LWE) | 从带微小噪声的模线性方程中恢复私钥 |
| 环容错学习 | Ring Learning With Errors (RLWE) | 在多项式环上构造的紧凑高效 LWE 变体 |
| 模容错学习 | Module Learning With Errors (MLWE) | 在多项式向量/矩阵模块上构造的可灵活调参 LWE |
| 舍入容错学习 | learning with rounding (LWR) | 用缩放取整替代显式噪声采样的 LWE 变体 |
| 平滑参数 | smoothing parameter ($\eta_\epsilon$) | 离散高斯分布彻底抹平格点离散感的标准差阈值 |
| 中心二项分布 | centered binomial distribution (CBD) | 用随机比特加减逼近高斯的硬件友好噪声分布 |
| 分圆多项式环 | cyclotomic ring ($R_q$) | 通常指 $\mathbb{Z}_q[X]/(X^N+1)$，$N$ 为 2 的幂 |
| 反循环卷积 | negacyclic convolution | 模 $X^N+1$ 下越界项折回变号的卷积乘法 |
| 理想格 | ideal lattice | 由多项式环中的理想映射生成的结构化格 |
| 典范嵌入 | canonical embedding ($\sigma$) | 把多项式映射到所有本原复根求值的同态映射 |
| 拒绝采样 | rejection sampling | 丢弃越界或非均匀样本以保证分布纯净（SampleNTT/ML-DSA） |
| 数论变换 | number theoretic transform (NTT) | 有限域上的快速多项式求值/插值（多项式 CRT） |
| 不完全 NTT | incomplete NTT | 只分解到二次不可约式便停止的 NTT（如 ML-KEM） |
| 旋转因子 | twiddle factor | NTT 蝶形单元乘的单位根幂次 |
| 余数系统 | residue number system (RNS) | 把大模数拆成多个互素小模数通道（系数 CRT） |
| 快速基转换 | fast base conversion (FastBConv) | RNS 下跨不同素数基集合投影计算余数的算法 |
| 密钥封装机制 | key encapsulation mechanism (KEM) | 发送随机派生密钥的加密封装体以建立共享密钥 |
| 解密失败率 | decryption failure rate (DFR) | 噪声尾部越过解密阈值导致恢复出错的概率 |
| Fujisaki-Okamoto 变换 | Fujisaki-Okamoto (FO) transform | 靠确定性重加密与隐式拒绝把 IND-CPA 升为 IND-CCA2 |
| 隐式拒绝 | implicit rejection | 解封装校验失败时不报错而返回伪随机密钥 |
| 中止的 Fiat-Shamir | Fiat-Shamir with Aborts | 丢弃越界响应以防止私钥方向泄漏的格签名范式 |
| GPV 陷门框架 | Gentry-Peikert-Vaikuntanathan (GPV) trapdoor framework | 在好基上做球对称离散高斯采样以生成短签名 |
| 重线性化 | relinearization (Relin) | 用评估密钥将乘法膨胀的 $s^2$ 密文压回二维 |
| 密钥切换 | key switching (KeySwitch) | 在密文下更换加密所使用的私钥 |
| 模数切换 | modulus switching (ModSwitch) | 丢弃一层素数并缩放密文以压低噪声（BGV） |
| 重缩放 | rescaling | CKKS 乘法后除以 $q_l$ 把 $\Delta^2$ 拉回 $\Delta$ 并降噪 |
| 自举 | bootstrapping | 用加密私钥同态跑解密电路以彻底清零噪声 |
| 伽罗瓦自同构 | Galois automorphism ($\sigma_k$) | 通过变量幂次替换 $X\mapsto X^{5^k}$ 实现密文槽位旋转 |
| 外积 | external product ($\boxdot$) | TFHE 中 RLWE 密文与 RGSW 密文的混合低噪乘法 |
| 盲旋转 | blind rotation | TFHE 中用密文控制多项式指数旋转从而完成 PBS 查表 |

---

## 10. 延伸阅读：按这个顺序读，不要跳

> 你不需要一上来就把几十篇大论文啃完。带 ★ 的是读完最能打通任督二脉的核心文献，建议按层次推进。

### 第一层：把数学直觉与综述骨架立住（必读）

1. ★ **王小云, 刘明洁：《格密码学研究》**（密码学报, 2014）
   - 中文最经典的格密码入门综述，帮你快速把格几何、LWE 与基础概念过一遍。
2. ★ **Chris Peikert: *A Decade of Lattice Cryptography***（FnT-TCS<span style="color:#CC878E">：Foundations and Trends in Theoretical Computer Science，《理论计算机科学基础与趋势》</span>, 2016）
   - 格密码理论“圣经”，重点读第 2–4 章（格、高斯平滑参数、SIS/LWE、RLWE/MLWE 与归约直觉）。
3. **Martin Albrecht et al.: *On the Concrete Hardness of Learning with Errors***（J. Math. Cryptology, 2015）
   - 理解 Lattice Estimator 到底在算什么、Primal 与 Dual 攻击怎么把 LWE 变成格最短向量问题。

### 第二层：PQC 标准与源码对照（PQC 方向必读）

4. ★ **NIST FIPS 203 (ML-KEM) & FIPS 204 (ML-DSA)** 官方标准文档
   - 算法伪代码极其规范，拿着本文第 4–5 章对照看 `Algorithm 7–18`，能做到逐行零障碍。
5. **PQClean / `pq-crystals/kyber` 开源代码**
   - 重点看 `ntt.c`（CT/GS 蝶形与 Montgomery 约简）和 `reduce.c`（`compress` 无除法实现）。
6. **FALCON 官方技术规范**（Prest et al.）
   - 重点看 NTRU 格好基生成与 Fast Fourier Sampling 原理。

### 第三层：FHE 算法演进（FHE 方向必读）

7. ★ **Cheon, Kim, Kim, Song: *Homomorphic Encryption for Arithmetic of Approximate Numbers***（CKKS / HEAAN，ASIACRYPT 2017<span style="color:#CC878E">：International Conference on the Theory and Application of Cryptology and Information Security，亚洲密码学年会</span>）
   - 必读！重点看典范嵌入编码、Rescaling 与同态误差分析。
8. ★ **Cheon et al.: *Bootstrapping for Approximate Homomorphic Encryption* (EUROCRYPT 2018)**
   - 重点看 `ModRaise → CoeffToSlot → EvalMod → SlotToCoeff` 完整数学推导。
9. ★ **Han & Ki: *Better Bootstrapping for Approximate Homomorphic Encryption***（CT-RSA 2020<span style="color:#CC878E">：Cryptographers' Track at the RSA Conference，RSA 大会密码学家专题会</span>）
   - 现代 RNS-CKKS 与 **Hybrid Key Switching（`dnum` 与 $P$ 模数）** 的奠基之作，系统/硬件论文全引用它。
10. **Chillotti et al.: *TFHE: Fast Fully Homomorphic Encryption Over the Torus* (J. Cryptology, 2020)**
    - 理解 LWE / RLWE / RGSW 三形态、外积 $\boxdot$、CMux 与可编程自举 PBS。

### 第四层：FHE / PQC 硬件与体系结构代表作（系统与芯片加速方向）

11. **F1**（MICRO<span style="color:#CC878E">：IEEE/ACM International Symposium on Microarchitecture，国际微体系结构研讨会</span> '21） / **CraterLake**（ISCA<span style="color:#CC878E">：International Symposium on Computer Architecture，国际计算机体系结构研讨会</span> '22） / **BTS**（ISCA '22） / **ARK**（MICRO '22） / **Sharp**（ISCA '23）
    - 重点看它们如何把本文第 4.2 节的 `FastBConv (ModUp/ModDown)`、NTT 阵列、旋转密钥片上复用与 HBM 带宽墙画成硬件架构。

### 阅读顺序建议

```
第 1–3 章（本文） + 王小云综述 / Peikert 第 2–4 章
                 ↓
      第 4 章（NTT / RNS） + NIST FIPS 203
                 ↓
    ┌────────────┴────────────┐
    ▼                         ▼
PQC 深入：                FHE 深入：
FIPS 204 + FALCON         CKKS '17/'18 + Han-Ki '20 + TFHE '20
    │                         │
    └────────────┬────────────┘
                 ▼
       硬件加速器顶会（F1 / CraterLake / ARK）
```

---

## 附录 A：符号表（文献里常出现的）

| 符号 | 含义 | 出现位置 |
|---|---|---|
| $\mathbb{Z}_q$ | 模 $q$ 整数环，通常取 $\{0,\dots,q-1\}$ 或 $(-q/2, q/2]$ | 所有文献 |
| $R, R_q$ | 分圆整数环 $\mathbb{Z}[X]/(X^N+1)$ 及其模 $q$ 商环 | RLWE / MLWE / FHE |
| $\Phi_m(X)$ | 第 $m$ 个分圆多项式（当 $m=2N=2^t$ 时等于 $X^N+1$） | 3.2 节、RLWE 理论 |
| $\mathcal{L}(B)$ | 基矩阵 $B$ 生成的格 $\{Bx \mid x\in\mathbb{Z}^n\}$ | 1.1 节、格理论 |
| $\det(\mathcal{L}), \mathcal{P}(B)$ | 格的行列式（基本域体积）与基本平行多面体 | 1.3 节 |
| $\lambda_i(\mathcal{L}), \text{gh}(\mathcal{L})$ | 第 $i$ 个逐次最小长度与高斯启发式长度 | 1.4 节、安全分析 |
| $\mathcal{L}^*$ | 格 $\mathcal{L}$ 的对偶格 | 1.5 节、归约证明 |
| $\Lambda_q(A), \Lambda_q^\perp(A)$ | 矩阵 $A$ 定义的像空间 $q$-ary 格与正交 $q$-ary 格 | 1.5 节、SIS/LWE |
| $\beta$ | BKZ 块大小（决定 Core-SVP 安全比特数） | 1.6 节、参数表 |
| $\chi, \beta_\eta, D_{\Lambda,\sigma}$ | 一般噪声分布、中心二项分布、离散高斯分布 | 2.4 节、ML-KEM |
| $\eta_\epsilon(\mathcal{L})$ | 格的平滑参数 | 2.4 节、FALCON |
| $\sigma(a), \|a\|_\infty^{\text{can}}$ | 典范嵌入映射与典范无穷范数 | 3.4 节、CKKS |
| $\psi, \omega, \zeta$ | $2N$ 次或 $N$ 次本原单位根（ML-KEM 用 $\zeta=17$） | 4.1 节、NTT |
| $\hat{f}, \odot$ | NTT 域表示与逐点/逐对乘法 | 4.1 节、FIPS 203 |
| $\text{Compress}_d, \text{Decompress}_d$ | 模 $q$ 与模 $2^d$ 间的有损压缩与解压 | 4.3、5.2 节 |
| $Q = \prod q_i, \; P = \prod p_j$ | RNS 密文模数链与 Hybrid KS 辅助模数 | 4.2、6.2 节 |
| $\text{dnum}, L, \Delta$ | RNS Gadget 块数、最大乘法深度、CKKS 缩放因子 | 6.2、6.3 节 |
| $\sigma_k$ | 伽罗瓦自同构映射 $X \mapsto X^{5^k} \bmod (X^N+1)$ | 6.6 节、CKKS 旋转 |
| $\boxdot$ | TFHE 中的 RLWE 与 RGSW 外积 | 6.7 节、TFHE |

---

## 附录 B：关键参数与数字速查表

### B.1 核心数字速查

| 数字 / 公式 | 含义 |
|---|---|
| $0.292\beta$ / $0.265\beta$ | Core-SVP 下经典 / 量子筛法的攻击安全比特数估算 |
| $256$ | ML-KEM 与 ML-DSA 固定的分圆环多项式次数 $N$ |
| $3329$ | ML-KEM 素数模数（$3329-1 = 2^8\times 13$，仅支持 7 层不完全 NTT） |
| $17$ | ML-KEM 256 次本原单位根 $\zeta$（满足 $17^{128} \equiv -1 \pmod{3329}$） |
| $1665$ | ML-KEM 明文比特 `1` 编码后的系数 $\lceil 3329/2 \rceil$ |
| $832$ | ML-KEM 噪声极限阈值 $\approx q/4$（超界即解密失败） |
| $81.3\%$ | ML-KEM `SampleNTT` 12-bit 拒绝采样接受率（$3329/4096$） |
| $8380417$ | ML-DSA 素数模数（$2^{23} - 2^{13} + 1$，支持完整 8 层 256 点 NTT） |
| $2^{14} \sim 2^{16}$ | CKKS / BGV / BFV 典型环次数 $N$（对应 $8192 \sim 32768$ 个复槽位） |
| $200 \sim 2000\text{ bit}$ | FHE 典型总密文模数位宽 $\log(PQ)$（拆成几十个 30–60 bit RNS Limb） |

### B.2 论文参数表"一眼心算拆解"实战模板

拿到一篇 **FHE 论文**（例如见到 CKKS 参数 $\log N=16,\; \log Q=1200,\; \log P=355,\; \text{dnum}=3,\; L=24,\; \Delta=2^{45},\; \lambda=128$），立刻心算 4 个关键工程量（按单 RNS 素数 $\approx 50$ bit、64-bit 字长对齐 $= 8\text{ B}$ 估算）：
1. **SIMD 槽位数**：$N/2 = 2^{15} = 32768$ 个复数；
2. **RNS 通道数**：$\log Q/50 \approx 24$（加上底层共计 25 Limb），辅助模数 $P$ 占 $\log P/50 \approx 7$ Limb，全基 $PQ$ 共约 31 Limb；
3. **单条满层密文体积**：$2 \times 25 \times 65536 \times 8\text{ B} \approx 25\text{ MB}$；
4. **单个 KeySwitch 密钥体积**：$\text{dnum} \times 2 \times 31 \times 65536 \times 8\text{ B} \approx 93\text{ MB}$——这瞬间解释了为什么多步旋转时片上 SRAM 装不下、必然卡在 HBM 带宽！

拿到一篇 **PQC 论文**（例如 ML-KEM-768：$n=256, k=3, q=3329, \eta_1=\eta_2=2, d_u=10, d_v=4$），立刻心算：
1. **总格维数**：$k \times n = 3 \times 256 = 768$；
2. **公钥字节数**：$k \times (256 \times 12 / 8) + 32 = 3\times 384 + 32 = 1184\text{ B}$；
3. **密文字节数**：$k \times (256 \times d_u / 8) + (256 \times d_v / 8) = 3\times 320 + 128 = 1088\text{ B}$。

---

## 附录 C：经典文献核心章节/算法索引（读的时候对照）

| 文献 / 标准 | 核心内容 | 本文前置对应 |
|---|---|---|
| NIST FIPS 203 (ML-KEM) Alg 7–8 | `SampleNTT` 拒绝采样与 `SamplePolyCBD` | 2.4 节、5.3 节 |
| NIST FIPS 203 (ML-KEM) Alg 9–12 | 7 层不完全 NTT 与 `BaseCaseMultiply` | 4.1 节 |
| NIST FIPS 203 (ML-KEM) Alg 13–15 | `K-PKE` KeyGen / Encrypt / Decrypt | 5.2 节 |
| NIST FIPS 203 (ML-KEM) Alg 16–18 | FO 变换（确定性重加密与隐式拒绝） | 5.3 节 |
| NIST FIPS 204 (ML-DSA) | Fiat-Shamir with Aborts、Power2Round、MakeHint | 5.4 节 |
| FALCON 规范 | NTRU 格好基、Fast Fourier Sampling 高斯陷门 | 1.2 节、2.4 节、5.4 节 |
| CKKS '17 / '18 (HEAAN) | 典范嵌入打包、Rescaling、`EvalMod` 自举四步 | 3.4 节、6.3–6.6 节 |
| Han & Ki '20 | RNS-Gadget (`dnum`) 与 Hybrid Key Switching ($P$) | 4.2 节、6.2 节 |
| TFHE '20 | LWE/RLWE/RGSW、外积 $\boxdot$、CMux 与 Blind Rotation (PBS) | 6.7 节 |
| F1 / CraterLake / ARK | Double-CRT、ModUp/ModDown 流水线与密钥片上复用 | 4.2 节、6.2、6.6 节 |

---

## 最后：读完这份文档，你应该能做到

- [ ] 用自己的话讲清为什么加了极小误差 $e$，就能把“高斯消元秒破的线性方程”变成连量子计算机都头痛的 BDD/SVP 难题。
- [ ] 构造出一个 2D 幺模变换实例，直观说明好基与坏基在 Babai CVP 解码上的巨大差异。
- [ ] 分辨 $\text{SVP}$、$\text{GapSVP}_\gamma$、$\text{BDD}$、$\text{SIS}$、$\text{LWE}$，并说出 Core-SVP 模型下 128-bit 安全对应的 BKZ 块大小 $\beta$ 是怎么算出来的。
- [ ] 解释分圆环 $R_q = \mathbb{Z}_q[X]/(X^N+1)$ 上的反循环卷积，并说清典范嵌入 $\| \cdot \|_\infty^{\text{can}}$ 为什么是 CKKS 的基石。
- [ ] 手算一个 $N=4, q=17$ 的 Negacyclic NTT，并指出 ML-KEM $q=3329$ 为什么只能做 7 层不完全 NTT。
- [ ] 写出 K-PKE 解密噪声的完整展开（含压缩舍入误差 $\Delta\mathbf{u}, \Delta v$），并说明为什么没有 FO 变换就绝对不能直接用 K-PKE。
- [ ] 对比 ML-DSA（拒绝采样）与 FALCON（GPV 傅里叶高斯采样）防私钥泄漏的本质区别。
- [ ] 说清 FHE 乘法为什么必须配套 KeySwitch（含 `dnum` 和辅助模数 $P$）与 Rescale/ModSwitch，以及为什么旋转操作一样要调 KeySwitch。
- [ ] 不查资料画出 CKKS Bootstrapping 四步流（`ModRaise → CoeffToSlot → EvalMod → SlotToCoeff`）以及 TFHE 盲旋转（CMux + 查找表 $T(X)$）的工作原理。
- [ ] 拿到一篇 FHE 或 PQC 顶会论文的参数表，在两分钟内独立心算出密文大小、KeySwitch 密钥体积、槽位数和底层 NTT 规模。

如果这十条你都能做到，再翻开 PQC 标准或 FHE 顶会论文时，那些密集的希腊字母、RNS 通道和算法伪代码就不再是天书，而是一套你已经看透底层结构的工程拼图。

---

*文档版本：2026-12-08。核心理论与标准参数参照 NIST FIPS 203/204、Peikert (2016)、CKKS (2017/2018)、Han-Ki (2020) 与 TFHE (2020) 体系整理，如有细节差异以对应原标准/论文为准。*
