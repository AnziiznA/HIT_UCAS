---
type: literature-fulltext
title: "Compiler-Aware Heterogeneous Graph Learning for HLS QoR Prediction and Design Space Exploration"
zotero_key: "FRA9GXLC"
pdf_key: "VN4FSZC4"
doi: "10.1109/TCAD.2026.3732102"
collection: "付荣亮"
note_path: "精读笔记/付荣亮/Compiler-Aware Heterogeneous Graph Learning for HLS QoR Prediction and Design Space Exploration.md"
fulltext_path: "全文/付荣亮/FRA9GXLC.md"
zotero_item: "zotero://select/library/items/FRA9GXLC"
zotero_pdf: "zotero://open-pdf/library/items/VN4FSZC4"
source_type: "MinerU 4.2.0 standard tier (Apple MPS + llama.cpp)"
page_mapping: unknown
---

# Compiler-Aware Heterogeneous Graph Learning for HLS QoR Prediction and Design Space Exploration

Yanlong Huang, Student Member, IEEE, Jierui Liu, Student Member, IEEE, Yuhan She, Rongliang Fu, Hong Yan, Fellow, IEEE, Tsung-Yi Ho, Fellow, IEEE, and Ray C.C. Cheung, Senior Member, IEEE

**Abstract—High-level synthesis (HLS) design space exploration seeks Pareto-optimal designs within vast directive configuration spaces. Existing graph neural network approaches rely mostly on single-graph, homogeneous-style representations that do not model pragma-to-target semantics explicitly, which is especially limiting for memory-related optimizations whose hardware effects are realized through compiler IR rather than source syntax. We propose Chariot, an end-to-end HLS optimization framework with a compiler-aware graph construction pipeline that uses LLVM static analysis and Use-Def tracking to link pragmas to their resolved targets across memory boundaries, and represents each design as a heterogeneous graph with distinct node and edge types and a dedicated directive-to-target relation. Built on a multi-suite dataset from an AST-based rules engine, Chariot attains strong post-implementation QoR prediction and improves DSE ranking quality on unseen benchmarks, improving average top-**k **ranking quality by 2.3–4.8**× **over the strongest prior baseline across ranking budgets while delivering orders-of-magnitude speedup over synthesis-in-the-loop exploration. The advantages carry over to an independent public HLS dataset on a different FPGA family, where Chariot again attains the lowest QoR prediction error across all targets, demonstrating cross-dataset and cross-device generalization.**

**Index Terms—High-Level Synthesis, Graph Neural Networks, Compiler Analysis, Hardware Acceleration, Design Space Exploration.**

## I. INTRODUCTION

High-Level Synthesis (HLS) has become an important paradigm for modern hardware design by translating highlevel programming languages such as C/C++ into hardware implementations [1]. Its main promise lies in enabling designers to explore a large space of hardware microarchitectures through compiler directives, commonly referred to as pragmas. This process, known as Design Space Exploration (DSE), is essential for identifying Pareto-optimal designs that balance conflicting objectives such as performance and area [2]. Despite its appeal, HLS DSE remains challenging due to the vast combinatorial design space, the high cost of Quality-of-Result (QoR) evaluation, and the inherently multi-objective nature of optimization [2], [3]. Consequently, a central question is how to transform an HLS design, composed of source code and pragma configurations, into a representation that preserves compiler-relevant semantics and is sufficiently informative for predictive learning models [4].

To address these challenges, the community has increasingly turned to machine learning (ML) to develop fast surrogate models for QoR prediction [5], an evolution viewed in three stages. The first stage used analytical performance models (e.g., Lin-Analyzer [6], MPSeeker [7], FlexCL [8], and COMBA [9]) to estimate design quality without invoking the full HLS flow, but they struggle to capture the heuristic, tool-dependent behavior of modern HLS compilers; blackbox alternatives such as AutoDSE [10] instead search via bottleneck-guided heuristics, which remain costly for large solution spaces.

The second stage learned from handcrafted features, extracted either from intermediate HLS reports (Dai et al. [11], Pyramid [12]) or directly from compiler IR and controldataflow graphs (Goswami et al. [13]); the former still require time-consuming HLS runs to produce inputs, and both remain limited by manual feature engineering.

More recently, the third and current state-of-the-art stage uses Graph Neural Networks (GNNs) [14] over structured program graphs, from early delay- and dependency-modeling works [15], [16] to shared-graph pragma-aware predictors [17], hierarchical graph models [18]–[20], fine-grained exploration frameworks [21], and compact HLS-tailored graph compilers [22]. Task-adjacent work such as PowerGear [23] further suggests the value of typed or heterogeneous graph modeling in FPGA design, although it targets power estimation rather than HLS QoR prediction and DSE.

A fourth, very recent direction applies large language models to HLS, in three broad groups: generating and optimizing HLS code from sequential C/C++ (HLSPilot [24], which couples code generation with profiling, kernel identification, and design space exploration); fine-tuning a language model to insert performance-critical directives (LIFT [25], supervised by a GNN-based QoR model so the language model gains structural information it cannot infer from token sequences alone); and driving the search with language-model agents that invoke the tool chain (LLM-DSE [26]). This direction is complementary rather than competing: to decide whether one configuration is preferable to another, these methods must either call the synthesis flow or consult a learned QoR model, and that component is precisely what we address here. LIFT makes the connection explicit, since the quality of the supervising GNN bounds what the language model can learn about directive effects.

<small><span class="docvortex-page-footnote" data-block-type="page_footnote" style="color:#6b7280">This work was supported by City University of Hong Kong under Project 9678187.</span></small>

<small><span class="docvortex-page-footnote" data-block-type="page_footnote" style="color:#6b7280">Yanlong Huang, Jierui Liu, Yuhan She, Hong Yan, and Ray C.C. Cheung are with the CityU Architecture Lab for Arithmetic and Security (CALAS), Department of Electrical Engineering, City University of Hong Kong, Kowloon, Hong Kong SAR, China. (Corresponding author: Ray C.C. Cheung.) (E-mail: yanlhuang5-c@my.cityu.edu.hk; jieruiliu2-c@my.cityu.edu.hk; yuhanshe3-c@my.cityu.edu.hk; h.yan@cityu.edu.hk; r.cheung@cityu.edu.hk).</span></small>

<small><span class="docvortex-page-footnote" data-block-type="page_footnote" style="color:#6b7280">Rongliang Fu and Tsung-Yi Ho are with the Department of Computer Science and Engineering, The Chinese University of Hong Kong, Shatin, N.T., Hong Kong SAR, China. (E-mail: rlfu@cse.cuhk.edu.hk; tyho@cse.cuhk.edu.hk).</span></small>

TABLE I: Representative GNN-based HLS optimization works most relevant to Chariot.

| Work | Comp. -Aug. | Graph | TypedN/E | Explicit Pragma |
| --- | --- | --- | --- | --- |
| GNN-DSE [17] | No | Homo. | Yes | Yes |
| HGBO-DSE [18] | No | Homo. | Yes | No |
| IRONMAN-PRO [21] | No | Homo. | Yes | Yes |
| HARP [19] | No | Homo. | Yes | Yes |
| Gao et al. [20] | Yes | Homo. | Yes | No |
| Balor [22] | No | Homo. | Yes | Yes |
| Chariot (ours) | Yes | Hetero. | Yes | Yes |

‘Typed N/E’ refers to typed node and edge attributes, which most prior works provide. We reserve ‘heterogeneous’ (the ‘Graph’ column) for relation-specific message passing, i.e. a dedicated message-passing operator per edge type; typed attributes alone do not imply this.

Table I summarizes representative GNN-based works along four dimensions central to our positioning: ‘Comp.-Aug. (compiler-guided or LLVM-pass-assisted graph augmentation), ‘Graph’ (homogeneous-style shared-graph vs. explicit heterogeneous), ‘Typed N/E’ (whether semantic node and edge categories are distinguished), and ‘Explicit Pragma’ (whether pragma information is materialized on graph carriers such as pragma nodes or node/edge features, rather than only indirectly reflected through transformed graph structure).

## A. Limitations of Existing Graph-Based HLS Methods

Despite the substantial progress of graph-based HLS optimization, several challenges remain unresolved in faithfully modeling optimization semantics and in generalizing across programs, directive interactions, and benchmark families [19], [27], [28]. As summarized in Table I, several prior works already distinguish different node and edge categories, and some even use compiler- or IR-level information to improve graph construction. However, most still rely on homogeneousstyle formulations and do not explicitly encode compilerresolved pragma-target relations as first-class semantic links.

Specifically, these structural and methodological limitations manifest in the following ways:

1) **Representation Limits of Single-Graph Homogeneous-Style Modeling:** Existing methods often model instructions, variables, and pragmas in a shared graph space, even with typed attributes or hierarchical augmentations, without elevating directivetarget interactions into a dedicated heterogeneous ontology. Semantic distinctions can therefore remain under-modeled, and message passing may suffer information bottlenecks or over-squashing [29] when pragma effects propagate over long dependency paths.

2) **Limited Precision in Pragma Linking:** Coarse sourcelevel associations (location matching, loop-level attachment, shallow syntax cues) struggle to link pragmas to the hardware-relevant IR operations, particularly for memory optimizations such as array\_partition and array\_reshape; even with compiler-guided augmentation, the pragma-target relation is often not made explicit as a dedicated semantic relation.

TABLE II: Publicly available HLS design datasets, compared along properties relevant to learning-based QoR prediction and DSE.

| Dataset | Tool / Directives | Labels | Failed designs | Kernels / Designs |
| --- | --- | --- | --- | --- |
| DB4HLS [30] | Vivado / DSL | post-HLS | No | 39‡ / >100k |
| HLSDataset [31] | Vitis / Tcl | post-HLS/impl. | No | 34 / 18,876 |
| HLSyn [32] | Merlin | post-HLS | Yes | 42 / >42k |
| ForgeHLS [33] | Vitis / #pragma | post-HLS | No | 846 / 459,850 |
| GNΩSIS [34] | Vitis / #pragma | post-HLS | Yes | 55 / ≈219k¶ |
| Ours | Vitis / #pragma | post-impl. | Yes | 19 / 10,667† |

‘Failed designs’ indicates whether configurations that fail synthesis or implementation are recorded as labeled samples. †Training database; the nine disjoint unseen kernels additionally provide 2.6k–6.3k candidate configurations each for DSE. ‡39 individual functions extracted from MachSuite benchmarks rather than complete kernels. ¶GNΩSIS designs span two device architectures and three clock frequencies, so the space of a single kernel under one (device, frequency) setting is ≈700 configurations.

3) **Insufficiently Studied Pragma Encoding Modalities:** How pragma semantics should be encoded (explicit topology, propagated target-side attributes, semantic edge features, or hybrids) has remained largely ad hoc [17], [19], [20], [22]; a systematic study is needed to determine which representation best preserves optimization semantics for QoR prediction and DSE.

4) **Gaps in Available HLS Design Data:** Learning-based HLS optimization is ultimately bounded by the data on which it can be trained. As Table II summarizes, public HLS datasets are complementary rather than competing, but they share three gaps that are decisive for this work: QoR labels are almost exclusively post-HLS estimates rather than post-implementation measurements; per-kernel design spaces are typically of the order of ${10^{2} - 10^{3}}$ configurations; and designs that fail synthesis or implementation are usually not recorded, so a failure indicator cannot be learned from them. No public dataset simultaneously satisfies these three requirements. These gaps, rather than a lack of benchmark-suite diversity, motivate the database constructed in this work.

## B. Overview of Chariot and Our Contributions

We therefore propose **Chariot**, an end-to-end framework for HLS QoR prediction and design space exploration that combines a compiler-aware graph construction pipeline with an explicit heterogeneous graph representation, bridging sourcelevel directives and hardware-relevant program entities. A heterogeneous GNN then jointly predicts design failure and multiple post-implementation QoR metrics, and the trained model serves as a fast surrogate for DSE.

A second key aspect is that Chariot is a complete framework rather than an isolated predictor: QoR predictors are trained and validated on a sampled multi-suite database (PolyBench, MachSuite, CHStone), while DSE is evaluated on disjoint unseen kernels.

The main contributions of this article are summarized as follows:

1) **A Semantic Heterogeneous Graph Representation:** We model HLS designs as heterogeneous graphs with distinct node types and a dedicated applies\_to relation, elevating directive-target interactions into a firstclass semantic relation exploitable by relation-aware message passing.

2) **A Compiler-Aware Graph Construction Pipeline:** We introduce a pipeline integrating LLVM symbol mapping and Use-Def analysis for compiler-guided pragma-to-target association, reducing the ambiguity of sourcelevel heuristic linking.

3) **A Systematic Study of Pragma Encoding:** We evaluate four pragma encoding modalities (ENR, FP, HTA, SNR) to determine how optimization semantics should be represented for QoR prediction and exploration.

4) **An Intelligent Multi-Suite Dataset Generation Framework:** We develop an automated, expert-guided rules engine that builds an HLS database addressing the three gaps above: post-implementation QoR from the full synthesis-plus-implementation flow, 10,667 sampled training designs plus 2.6k–6.3k fully labeled candidates per unseen DSE kernel, and retained failed designs so a failure indicator can be learned, spanning multiple benchmark suites.

5) **An End-to-End Evaluation on QoR Prediction and DSE:** We demonstrate strong post-implementation QoR accuracy and improved DSE ranking on unseen benchmarks, supported by encoding-modality ablations and extensive unseen-kernel DSE experiments.

## II. PRELIMINARIES

## A. HLS Program Representation as Graphs

To apply graph learning to HLS, a design is compiled to LLVM IR and converted into a graph: its Static Single Assignment (SSA) form exposes computation, control, and data dependencies and maps naturally onto control/data-flow graphs [35], with nodes as instructions or program entities and edges encoding control-flow, data-flow, and call dependencies. Unlike flat handcrafted feature vectors, such graphs preserve structural context; and because pragma effects are often realized non-locally after compilation, a useful HLS representation should also preserve the relation between optimization directives and the hardware-relevant program entities they influence.

## B. Graph Neural Networks for Program Modeling

Graph Neural Networks (GNNs) learn from graphstructured data by message passing: through stacked convolution layers each node aggregates information from its neighbors, so after k rounds its embedding captures its khop neighborhood [14]. This suits HLS QoR prediction, where hardware behavior emerges from interactions among operations, memory accesses, and control structure, and a pragma’s effect depends on a broader dependency context rather than a single program location.

When a graph contains multiple node and edge types, heterogeneous GNNs (H-GNNs) generalize message passing via type-aware representations and relation-aware aggregation [36]–[38]. In this article we use the term heterogeneous in a specific, operational sense: a representation is heterogeneous when message passing is relation-specific, i.e. each edge type is assigned its own message-passing operator and each node type its own embedding, so that semantically different relations are not collapsed into a single shared aggregation. We emphasize that this is a stronger requirement than attaching type labels or typed attributes to nodes and edges: many prior formulations are typed in that weaker sense, yet still propagate all relations through one shared operator. Throughout this article we refer to the latter as homogeneous-style formulations. This is relevant to HLS graphs, where instructions, memory objects, and directives play different semantic roles, motivating a representation that distinguishes ordinary program dependencies from directive-specific interactions.

## C. Problem Formulation

We consider an HLS design point as a pair

$$
x = (P, \pi),\tag{1}
$$

where P denotes a C/C++ program and π denotes a specific pragma configuration. Each design point is associated with a hardware implementation outcome obtained from the downstream HLS and implementation flow. We focus on post-implementation QoR targets, including a binary failure indicator and multiple continuous metrics:

$$
y = \left(y ^ {\text {fail}}, y ^ {\text {lat}}, y ^ {\text {lut}}, y ^ {\text {ff}}, y ^ {\text {dsp}}, y ^ {\text {bram}}\right).\tag{2}
$$

Here $y^{\mathrm{fail}}$ is a binary indicator that the design fails synthesis or implementation; $y^{\mathrm{lat}}$ is the post-implementation worst-case latency, expressed in clock cycles; and $y^{\mathrm{lut}},y^{\mathrm{ff}},y^{\mathrm{dsp}}$ and $y^{\mathrm{bram}}$ are the post-implementation utilizations of look-up tables, flipflops, DSP blocks and block RAMs, each expressed as a percentage of the resources available on the target device. The failure indicator is retained as a prediction target rather than discarded, because a configuration that cannot be implemented is information the surrogate must reproduce when it is later used to rank candidates.

Given a design point $x = (P, \pi)$ , we first construct a graph representation

$$
G = (V, E, X _ {V}, X _ {E}),\tag{3}
$$

where V and E denote nodes and edges, and $X_{V}$ and $X_{E}$ denote node and edge features. The learning task is then to train a predictive model

$$
f _ {\theta}: G \to \hat {y},\tag{4}
$$

which jointly performs failure classification and multi-target QoR regression.

Beyond pointwise QoR prediction, our ultimate goal is design space exploration. For a benchmark with candidate pragma configurations

$$
\mathcal {X} = \{(P, \pi_ {1}), (P, \pi_ {2}), \dots , (P, \pi_ {n}) \},\tag{5}
$$

the surrogate model $f_{\theta}$ is used to rapidly estimate QoR, rank candidates, and guide exploration toward promising or Paretooptimal designs without exhaustive synthesis [17], [18], [21]. Therefore, Chariot targets not only accurate QoR prediction, but also effective surrogate-guided exploration on unseen design points and kernels.

![](images/FRA9GXLC/page_3_image_1.jpg)

Fig. 1: The overall workflow of the Chariot framework.

## III. METHODOLOGY: THE CHARIOT FRAMEWORK

Chariot replaces slow synthesis-in-the-loop evaluation with a fast surrogate for HLS QoR prediction and design space exploration. As shown in Fig. 1, it has four stages: ① data generation, ② hardware result generation, ③ GNN training, and ④ GNN-driven DSE. From C/C++ kernels, Chariot generates valid pragma configurations; each design point is run through the full HLS and implementation flow to obtain golden post-implementation labels, while a compiler-aware pipeline transforms it into a semantically rich graph. The graph-label pairs train a multi-task QoR predictor, which then serves as a surrogate that evaluates unseen configurations and guides exploration without invoking synthesis.

## A. Intelligent and Comprehensive Dataset Generation

A robust and diverse dataset is the foundation of any learning-based HLS optimization framework. To address the limitations of prior datasets, Chariot adopts an automated and expert-guided design generation framework that systematically explores the pragma space while enforcing semantic validity and practical relevance. The same framework serves two related but distinct purposes: constructing a curated training database for GNN learning, and generating a large yet tractable candidate space for DSE.

1) AST-based Program Analysis: The generation flow begins by parsing each C/C++ kernel into an Abstract Syntax Tree (AST) using pycparser. We traverse the AST to identify synthesizable program structures, including functions, loops, and array variables. For each loop, we further analyze its body to determine which arrays are accessed, establishing the basis for targeted pragma assignment.

2) Heuristic-driven Generation for Training Database: For training-database construction, the goal is not to exhaustively enumerate the entire design space, but rather to generate a high-quality and diverse set of valid design points that cover meaningful optimization patterns. To this end, Chariot employs several expert-guided heuristics to prune the raw combinatorial space:

• **Scope & Redundancy Pruning:** We apply HLS-aware rules that prioritize effective optimization scopes, such as focusing transformations on inner loops and preventing redundant pragmas within already pipelined regions.

• **Feasibility Pruning:** We enforce directive-specific validity constraints. For example, dataflow is restricted to suitable multi-function benchmarks and excluded from kernels with recurrent data dependencies that violate the intended producer-consumer structure.

• **Dynamic Factor Correlation:** We correlate memory and compute optimizations by linking array partition or reshape factors to loop unroll factors, so that increased computational parallelism is not immediately bottlenecked by insufficient memory bandwidth.

These heuristics are intended to generate semantically meaningful training samples rather than to exhaustively search the design space. For instance, if a loop accessing an array is unrolled by a factor of 4, Chariot encourages array partitioning or reshaping decisions to expose sufficient memory parallelism to support the intended computation. Likewise, infeasible or structurally invalid pragma combinations are filtered before the costly hardware flow is invoked. After pruning, we perform controlled sampling from the valid candidate set to obtain a diverse yet manageable training database.

Two levels of validity must be distinguished, since they are handled differently. The rules above establish structural validity: a directive is emitted only where legal and meaningful (e.g., dataflow is not applied to a kernel whose recurrent dependencies violate the producer–consumer structure, and unroll/partition factors are kept consistent), removing configurations the tool would reject or that are trivially redundant. This does not guarantee synthesizability: a structurally valid configuration may still fail later, most often by exceeding device resources or being unschedulable. Rather than predict this by rule, we push every configuration through the full flow during database construction and keep and label the failures instead of discarding them; this is the origin of the failure indicator $y^{\mathrm{fail}}$ in Eq. (2). The surrogate thus learns to recognize such configurations and, during exploration, deprioritizes candidates with high predicted failure probability, filtering infeasible designs before they waste synthesis effort.

3) Adaptive Pruned Exploration for DSE: For unseen kernels, Chariot balances coverage and tractability: when valid pragma combinations fall below a threshold, the space is enumerated exhaustively; otherwise (deeply nested loops or very large spaces) an adaptive policy prioritizes innermostloop optimizations and expands outward, stopping once another outer-loop level would exceed a configurable bound on candidate count. This yields a large yet manageable DSE space focused on the most impactful optimizations.

4) Dataset Scope: Using the above framework, Chariot constructs a multi-suite HLS dataset spanning PolyBench [39], MachSuite [40], and CHStone [41] benchmarks, covering pipeline, unroll, array\_partition, array\_reshape, and dataflow directives.

![](images/FRA9GXLC/page_4_image_1.jpg)

Fig. 2: An example of compiler-aware graph construction in Chariot. (a) Input C code with pragmas. (b) Static analysis performs symbol mapping and Use-Def tracking to identify hardware-relevant targets; the base LLVM IR instructions represent standard compiler output, while the highlighted paths denote Chariot’s custom analysis. (c) Based on these analysis-resolved dependencies, Chariot augments the baseline graph with pragma semantics. (d) The final heterogeneous graph contains semantic applies\_to edges that explicitly link pragma nodes to their resolved instruction or variable targets.

TABLE III: Feature Definitions for Nodes and Edges in Chariot’s Graph.

<table><tr><td>Component</td><td>Attribute</td><td>Description</td><td>Encoding</td><td>Dim</td></tr><tr><td rowspan="6">Node Features (Total: 122)</td><td>Block</td><td>Basic block ID</td><td>One-Hot</td><td>56</td></tr><tr><td>Function</td><td>Function ID</td><td>One-Hot</td><td>8</td></tr><tr><td>Type</td><td>Node category ID</td><td>One-Hot</td><td>5</td></tr><tr><td>Text</td><td>Opcode/keyword text</td><td>One-Hot</td><td>38</td></tr><tr><td>Pragma kw.</td><td>Pragma-specific keyword</td><td>One-Hot</td><td>10</td></tr><tr><td>Numeric</td><td>5 numerical features (factor, dim, etc.)</td><td>Scaled/Log</td><td>5</td></tr><tr><td rowspan="3">Standard Edge Feats. (Total: 10)</td><td>Flow</td><td>Dependency type (control, data, call)</td><td>One-Hot</td><td>5</td></tr><tr><td>Position</td><td>Operand position for data flow</td><td>One-Hot</td><td>4</td></tr><tr><td>Branch type</td><td>Branch condition (true/false)</td><td>One-Hot</td><td>1</td></tr><tr><td rowspan="3">Pragma Edge Feats. (Total: 3)</td><td>Pragma type</td><td>Numerical ID for pragma category</td><td>Numerical</td><td>1</td></tr><tr><td>Pragma factor</td><td>Factor of the pragma</td><td>Numerical</td><td>1</td></tr><tr><td>Pragma style</td><td>Style of the pragma</td><td>Numerical</td><td>1</td></tr></table>

## B. Compiler-Aware Heterogeneous Graph Construction

Once valid design points are generated, each is transformed into a graph for learning. To reduce the ambiguity of sourcelevel heuristics, Chariot uses a compiler-aware construction pipeline that explicitly links directives to the hardware-relevant entities they influence, proceeding (Fig. 2) from source code through compiler-level static analysis and semantic graph augmentation to the final heterogeneous graph.

1) From Source Code to Baseline Program Graph: For each design point, Chariot starts from the C/C++ kernel and its associated pragma configuration, as shown in Fig. 2**(a)**. It then compiles the source code into LLVM IR using the Clang front-end. LLVM IR provides a normalized SSA-based representation that explicitly exposes instructions, memory objects, and dependency structure. Starting from this IR, we generate a baseline program graph using ProGraML [35], which provides control\_flow, data\_flow, and call\_flow relations among IR-level program entities.

This baseline graph is Chariot’s structural backbone, but it does not encode directives as first-class entities or specify which instructions or memory objects a pragma influences, remaining close to a single-graph, homogeneous-style representation even with typed attributes. Chariot therefore augments it through a compiler-aware analysis stage: LLVM-based analysis resolves pragma-to-target relations, while Pro-GraML provides a standardized program-graph backbone onto which these relations are injected and learned.

2) Compiler-Aware Pragma-to-Target Linking: Since pragma effects are often non-local (loop directives affect loop-control and loop-body instructions; memory directives such as array\_partition influence the memory objects and load/store operations in LLVM IR), Chariot introduces a compiler-aware linking pipeline, the static-analysis stage in Fig. 2**(b)**.

Symbol Mapping: Chariot resolves source-level variables and loops to their LLVM counterparts: a source array maps to the LLVM memory object, and loop constructs to their loopheader control instructions.

Use-Def Chain Tracking: Chariot then uses a custom LLVM Pass to trace Use-Def chains through address-computation instructions such as getelementptr, identifying the downstream load/store instructions that consume the memory object or are controlled by the relevant loop. Pragma semantics are thus attached through compiler-derived dependency paths rather than coarse source-level proximity, giving a compilerguided directive-to-target mapping that is far more informative than location-based matching while remaining compatible with graph learning.

3) Semantic Heterogeneous Graph Ontology: Based on the analysis-resolved dependencies identified in Fig. 2**(b)**, Chariot augments the baseline graph with pragma semantics, as illustrated in Fig. 2**(c)**, and produces the final heterogeneous graph in Fig. 2**(d)**.

The final graph has three node categories: instruction (LLVM IR operations), variable (memory allocations and storage objects), and pragma (HLS directives). Unlike singlegraph homogeneous-style representations, this ontology explicitly separates ordinary program logic from optimization semantics.

TABLE IV: Typed edge schema in Chariot’s heterogeneous graph. The table illustrates the implemented heterogeneous edge schema derived from the five relation families. Standard relations use 10-dimensional edge features, while pragma semantic relations use 3-dimensional features.

| Family | Forward Edge | Reverse Edge |
| --- | --- | --- |
| control_flow | variable -<sup>c</sup>-<sup>o</sup>-<sup>nt</sup>-<sup>r</sup>-<sup>o</sup>-<sup>l</sup>-_<sup>f</sup>-<sup>l</sup>-<sup>o</sup>→<sup>w</sup> variable | variable -<sup>r</sup>-<sup>e</sup>-<sup>v</sup>_-<sup>c</sup>-<sup>o</sup>-<sup>n</sup>-<sup>tr</sup>-<sup>o</sup>-<sup>l</sup>-_<sup>f</sup>-<sup>l</sup>-<sup>o</sup>→<sup>w</sup> variable |
| control_flow | variable -<sup>c</sup>-<sup>o</sup>-<sup>nt</sup>-<sup>r</sup>-<sup>o</sup>-<sup>l</sup>-_<sup>f</sup>-<sup>l</sup>-<sup>o</sup>→<sup>w</sup> instruction | instruction -<sup>r</sup>-<sup>e</sup>-<sup>v</sup>_-<sup>c</sup>-<sup>o</sup>-<sup>n</sup>-<sup>tr</sup>-<sup>o</sup>-<sup>l</sup>-_<sup>f</sup>-<sup>l</sup>-<sup>o</sup>→<sup>w</sup> variable |
| control_flow | instruction -<sup>c</sup>-<sup>o</sup>-<sup>nt</sup>-<sup>r</sup>-<sup>o</sup>-<sup>l</sup>-_<sup>f</sup>-<sup>l</sup>-<sup>o</sup>→<sup>w</sup> instruction | instruction -<sup>r</sup>-<sup>e</sup>-<sup>v</sup>_-<sup>c</sup>-<sup>o</sup>-<sup>n</sup>-<sup>tr</sup>-<sup>o</sup>-<sup>l</sup>-_<sup>f</sup>-<sup>l</sup>-<sup>o</sup>→<sup>w</sup> instruction |
| data_flow | variable -<sup>d</sup>-<sup>a</sup>-<sup>t</sup>-<sup>a</sup>_-<sup>f</sup>-<sup>l</sup>-<sup>o</sup>→<sup>w</sup> instruction | instruction -<sup>r</sup>-<sup>e</sup>-<sup>v</sup>-_<sup>d</sup>-<sup>a</sup>-<sup>t</sup>-<sup>a</sup>_-<sup>f</sup>-<sup>l</sup>-<sup>o</sup>→<sup>w</sup> variable |
| data_flow | instruction -<sup>d</sup>-<sup>a</sup>-<sup>t</sup>-<sup>a</sup>_-<sup>f</sup>-<sup>l</sup>-<sup>o</sup>→<sup>w</sup> variable | variable -<sup>r</sup>-<sup>e</sup>-<sup>v</sup>-_<sup>d</sup>-<sup>a</sup>-<sup>t</sup>-<sup>a</sup>_-<sup>f</sup>-<sup>l</sup>-<sup>o</sup>→<sup>w</sup> instruction |
| data_flow | instruction -<sup>d</sup>-<sup>a</sup>-<sup>t</sup>-<sup>a</sup>_-<sup>f</sup>-<sup>l</sup>-<sup>o</sup>→<sup>w</sup> instruction | instruction -<sup>r</sup>-<sup>e</sup>-<sup>v</sup>-_<sup>d</sup>-<sup>a</sup>-<sup>t</sup>-<sup>a</sup>_-<sup>f</sup>-<sup>l</sup>-<sup>o</sup>→<sup>w</sup> instruction |
| call_flow | instruction -<sup>c</sup>-<sup>a</sup>-<sup>l</sup>-<sup>l</sup>_-<sup>f</sup>-<sup>l</sup>-<sup>o</sup>→<sup>w</sup> variable | variable -<sup>r</sup>-<sup>e</sup>-<sup>v</sup>-_<sup>c</sup>-<sup>a</sup>-<sup>l</sup>-<sup>l</sup>_-<sup>f</sup>-<sup>l</sup>-<sup>o</sup>→<sup>w</sup> instruction |
| call_flow | instruction -<sup>c</sup>-<sup>a</sup>-<sup>l</sup>-<sup>l</sup>_-<sup>f</sup>-<sup>l</sup>-<sup>o</sup>→<sup>w</sup> instruction | instruction -<sup>r</sup>-<sup>e</sup>-<sup>v</sup>-_<sup>c</sup>-<sup>a</sup>-<sup>l</sup>-<sup>l</sup>_-<sup>f</sup>-<sup>l</sup>-<sup>o</sup>→<sup>w</sup> instruction |
| type_hierarchy | instruction -<sup>t</sup>-<sup>y</sup>-<sup>p</sup>-<sup>e</sup>_-<sup>h</sup>-<sup>i</sup>-<sup>e</sup>-<sup>ra</sup>-<sup>r</sup>-<sup>c</sup>-<sup>h</sup>→<sup>y</sup> instruction | instruction -<sup>r</sup>-<sup>e</sup>-<sup>v</sup>-_<sup>t</sup>-<sup>y</sup>-<sup>p</sup>-<sup>e</sup>_-<sup>h</sup>-<sup>i</sup>-<sup>e</sup>-<sup>ra</sup>-<sup>r</sup>-<sup>c</sup>-<sup>h</sup>→<sup>y</sup> instruction |
| applies_to | pragma -<sup>a</sup>-<sup>p</sup>-<sup>p</sup>-<sup>l</sup>-<sup>ie</sup>-<sup>s</sup>-_-<sup>t</sup>→<sup>o</sup> instruction | instruction -<sup>r</sup>-<sup>e</sup>-<sup>v</sup>-_<sup>a</sup>-<sup>p</sup>-<sup>p</sup>-<sup>l</sup>-<sup>ie</sup>-<sup>s</sup>-_-<sup>t</sup>→<sup>o</sup> pragma |
| applies_to | pragma -<sup>a</sup>-<sup>p</sup>-<sup>p</sup>-<sup>l</sup>-<sup>ie</sup>-<sup>s</sup>-_-<sup>t</sup>→<sup>o</sup> variable | variable -<sup>r</sup>-<sup>e</sup>-<sup>v</sup>-_<sup>a</sup>-<sup>p</sup>-<sup>p</sup>-<sup>l</sup>-<sup>ie</sup>-<sup>s</sup>-_-<sup>t</sup>→<sup>o</sup> pragma |

Chariot retains conventional compiler-derived dependencies, including control\_flow, data\_flow, and call\_flow edges, and further introduces a dedicated semantic edge, applies\_to. This edge connects a pragma node to the instruction or variable node resolved by compiler-aware analysis as its target, thereby explicitly encoding directive-to-target interaction in graph topology rather than leaving it implicit in node attributes or coarse proximity rules.

4) Node and Edge Features: The graph is also feature-rich. As summarized in Table III, all three node types (instruction, variable, pragma) use 122-dimensional feature vectors combining one-hot categorical encodings (basic-block ID, function ID, node type, opcode or pragma keyword) with scaled numerical attributes (pragma factor, dimension, and other directivespecific quantities).

Edges are likewise typed: standard compiler-derived relations use a 10-dimensional feature vector (dependency type, operand position, branch condition), while the semantic applies\_to relation uses a dedicated 3-dimensional vector (pragma type, factor, style), reflecting their fundamentally different roles in QoR modeling.

At the semantic level, Chariot models five relation families: control\_flow, data\_flow, call\_flow, type\_hierarchy, and applies\_to, instantiated over heterogeneous source and target node types (Table IV).

These families yield 22 concrete typed edge triplets in the final HeteroData representation; for each directed relation Chariot also adds a reverse edge (e.g., rev\_data\_flow, rev\_applies\_to) that provides an auxiliary channel for bidirectional message passing without changing program semantics. Table IV illustrates how this schema is instantiated.

Together, the typed node features, relation-specific edge attributes, and instantiated heterogeneous edge schema allow the downstream heterogeneous GNN to distinguish ordinary compiler dependencies from pragma-specific semantic links and to perform relation-aware message passing over structurally distinct channels.

5) Relation to Single-Graph Formulations: Several prior predictors also distinguish node and edge categories, so it is worth stating precisely where our representation differs: not in whether type information is present, but at which point it is used.

How the target of a directive is determined. Single-graph formulations associate a directive with graph elements via source-level cues (pragma text position, loop order). Chariot instead resolves the target set through LLVM symbol mapping and Use-Def tracking, so an array\_partition directive links to the memory object and the load/store instructions that access it after lowering, even when separated from the declaration by address-computation chains.

Where directive semantics are injected. Prior formulations attach directive information to program nodes: as node attributes of the shared graph in GNN-DSE [17], or, in HARP [19], through directive-specific MLPs that transform the embeddings of nodes within a pragma’s scope between convolution layers. These exemplify the strategies of the explicit-pragma works in Table I: Balor [22] and IRONMAN-PRO [21] also encode directives as node attributes, whereas HGBO-DSE [18] and Gao et al. [20] do not model pragmas as explicit graph entities. All operate on node representations rather than the directive-target relation itself. Chariot instead materializes each directive as a pragma node connected by a dedicated applies\_to relation with its own threedimensional edge feature (type, factor, style), making the directive a first-class graph entity.

Where type information enters message passing. In singlegraph formulations, node and edge categories are input features processed by one message-passing operator: GNN-DSE [17] and HARP [19] apply a single stack of attentionbased convolutions with the edge category supplied through the edge-attribute vector, HGBO-DSE [18] uses a single convolution stack with hierarchical pooling, Balor [22] a single stack, and IRONMAN-PRO [21] a graph-convolutional model over data-flow graphs. A directive-induced dependency and an ordinary control- or data-flow dependency are thus aggregated by the same weights. Chariot instead assigns a dedicated operator to each of the 22 typed edge triplets of Table IV within a HeteroConv stack, so the directive-to-target channel keeps its own parameters and consumes the pragma edge features rather than sharing one operator with ordinary dependencies.

These are architectural differences, evaluated end-to-end against the same baselines (Table VII) under a unified protocol.

6) Analysis Scope and Linking Assumptions: Chariot’s compiler-aware linking is designed for synthesizable HLS kernels containing structured loops, arrays, and standard LLVM memory access patterns. However, Chariot does not claim to resolve all ambiguity arising from arbitrary aliasing, highly irregular pointer manipulation, or compiler transformations outside the intended HLS kernel scope.

7) Extensibility of the Representation: Extending the directive vocabulary. The ontology is directive-agnostic: a directive is a pragma node whose target set comes from the analysis of Section III-B, with semantics on the applies\_to edge. A new directive needs only a new keyword and edge-attribute value, not changes to the ontology, Use-Def resolution, or network. Markedly non-local directives are the target case: DEPENDENCE and STABLE both reduce to reaching the memory object and its load/store operations, exactly what symbol mapping and Use-Def tracking resolve. The one real requirement is new labeled data, since a directive’s QoR effect can only be learned from synthesized designs using it.

Targeting other HLS tools. The graph backbone derives from LLVM IR and is not tied to a particular tool (open-source flows such as Bambu build on standard compiler front ends). Three components would adapt: (i) the tool-specific directive vocabulary and validity rules; (ii) the parser binding directives to source constructs for tools that specify them outside the source (e.g., Tcl in Catapult HLS), with IR resolution unchanged; and (iii), most costly, regenerating ground-truth labels, since QoR is tool- and device-specific. The ontology, applies\_to relation, compiler-aware resolution, and network carry over unchanged. We present this as a portability argument, not an empirically validated result.

## C. Systematic Exploration of Pragma Encoding Modalities

The heterogeneous graph provides the structural foundation, but a representational question remains: how should pragma semantics be encoded within it? Chariot therefore implements and systematically compares four encoding modalities.

The comparison is controlled: all four modalities share the same compiler-aware linking pipeline, the same baseline graph backbone, and the same analysis-resolved pragma-to-target associations. Consequently, the factor that changes across modalities is where and how pragma semantics are placed in the graph.

For example, once the pipeline determines that an array\_partition directive applies to a memory object and its load/store instructions, every modality receives the same target set; they differ only in whether the pragma is represented as an explicit node, propagated attributes, edge semantics, or a hybrid (Fig. 3).

Explicit Node Representation (ENR) in Fig. 3**(a)** instantiates each pragma as a graph node whose semantics (category, factor, style) are carried on the outgoing applies\_to edges to its resolved targets, letting the GNN learn pragma effects through explicit relational message passing.

![](images/FRA9GXLC/page_6_image_11.jpg)

Fig. 3: Pragma encoding modalities for an “unroll factor=2” directive.

Feature Propagation (FP) in Fig. 3**(b)** instead injects pragma information into the affected instruction and variable nodes as attributes, without materializing pragma nodes or applies\_to edges, testing whether the GNN can internalize pragma effects from target-side features alone.

Hybrid Topological-Attributive (HTA) in Fig. 3**(c)** combines both: it keeps explicit pragma nodes and applies\_to edges while also propagating pragma attributes to the targets, exposing semantics through both channels at the cost of some redundancy.

Semantic Node Representation (SNR) in Fig. 3**(d)** is an explicit-node variant that stores the pragma’s semantic attributes (factor, style) on the pragma node rather than the applies\_to edge, testing whether node-centric aggregation outperforms relation-centric edge-feature encoding.

In sum, ENR emphasizes relational topology, FP target-side injection, HTA both channels, and SNR node-centric semantics. Because all operate on the same compiler-resolved associations, comparing them (Section IV) clarifies how pragma semantics should be represented and how placement affects accuracy and training efficiency.

## D. GNN-based QoR Prediction

The final component of Chariot is a multi-task heterogeneous GNN (H-GNN) that jointly models design failure and multiple post-implementation QoR targets. As illustrated in Fig. 4, the model is designed to exploit both the typed graph topology and the semantic edge attributes introduced by the compiler-aware graph construction pipeline.

1) Heterogeneous GNN Architecture: Our model consists of an input embedding layer, a stack of L heterogeneous graph convolution layers, and a multi-head output layer.

![](images/FRA9GXLC/page_7_image_1.jpg)

Fig. 4: Architecture of Chariot. The input is a compiler-aware heterogeneous graph where nodes and edges are linked through Use-Def-based pragma-to-target analysis. Type-specific input embeddings are followed by a stack of heterogeneous graph convolution layers and graph-level pooling, whose output feeds the multi-task regression and classification heads.

Input Embedding Layer: Each node type (instruction, pragma, variable) is projected by a type-specific linear layer into a shared hidden space of dimension $d_{h}$ , preserving semantic distinctions while enabling downstream message passing.

## Heterogeneous Graph Convolution Layers:

The core is a stack of HeteroConv layers in which each edge type has a dedicated message-passing operator, enabling relation-specific transformations that distinguish ordinary compiler dependencies (data\_flow, control\_flow) from optimization relations (applies\_to). We adopt GINEConv [42] as the base operator, for its GIN-derived expressive power [43] and its ability to consume edge attributes directly in message passing, which matters because the applies\_to edges carry pragma-specific numerical features.

## Graph Pooling and Multi-head Prediction:

After L layers, the per-node-type embeddings are aggregated by global mean pooling and concatenated into a design-level representation, on which two heads operate: a classification head for synthesis/implementation failure and a regression head for the continuous QoR targets (latency and post-implementation resource usage).

2) Multi-Task Learning and Loss Function: We train the model using a composite multi-task objective. For failure classification, we use Binary Cross-Entropy with Logits Loss:

$$
L _ {\mathrm{cls}} = \text {BCEWithLogits} \big (\hat {y} ^ {\text {fail}}, y ^ {\text {fail}} \big).\tag{6}
$$

For regression, we perform prediction in logarithmic space and use a weighted $L_{1}$ loss:

$$
L _ {\mathrm{reg}} (y, \hat {y}) = \operatorname{mean} \left(\left| \log (y) - \log (\hat {y}) \right| \cdot \left(1 + \log (1 + y)\right)\right)\tag{7}
$$

This loss gives larger-valued targets proportionally greater influence during optimization, which is desirable because QoR metrics often span a wide dynamic range.

Regression loss is computed only for valid designs; failed designs still contribute to classification but provide no meaningful QoR labels for regression. The final objective is a weighted combination of classification and regression losses over all targets.

This lets Chariot jointly learn optimization-sensitive representations and perform multi-objective QoR estimation, providing the surrogate that underpins the downstream GNN-driven DSE.

## E. GNN-Driven Design Space Exploration

Once the heterogeneous GNN surrogate has been trained, Chariot deploys it as a fast evaluation engine for design space exploration (DSE), efficiently searching the pragma space of an unseen benchmark and identifying high-quality candidates without invoking full synthesis for every configuration.

1) From Unseen Kernel to Candidate Design Space: Given an unseen benchmark kernel P, Chariot first constructs a candidate pragma space

$$
\mathcal {X} = \{(P, \pi_ {1}), (P, \pi_ {2}), \dots , (P, \pi_ {n}) \},\tag{8}
$$

where each $\pi_{i}$ is a valid pragma configuration generated by the same AST-based rules engine described in Section III-A. For kernels with relatively small valid design spaces, Chariot generates the entire candidate set exhaustively; for more complex kernels, it applies the adaptive pruning strategy introduced earlier.

2) Base Graph Reuse and In-Memory Graph Mutation: Since many configurations share the same program structure and differ only in directive assignments, Chariot reuses a baseline graph and performs lightweight in-memory graph mutation during DSE rather than rebuilding the full graph for every candidate.

For each unseen benchmark, Chariot builds one baseline graph from the source with the compiler-aware pipeline of Section III-B. For each candidate $\pi_{i}$ it then injects the pragma semantics by adding or updating pragma nodes, features, and applies\_to relations per the encoding modality. Since the program graph is unchanged across configurations, the expensive compiler-aware analysis is amortized at the benchmark level, and per-candidate processing reduces to graph mutation, feature instantiation, and surrogate inference.

3) Surrogate Inference and Candidate Ranking: For each candidate $(P,\pi_{i})$ , the mutated graph is fed to the trained H-GNN surrogate, which outputs a failure prediction and continuous QoR predictions. Chariot filters or deprioritizes designs with high predicted failure probability and combines the remaining candidates’ predicted metrics into a scalar ranking objective:

$$
\mathrm{Obj} (\hat {y}) = \hat {y} ^ {\mathrm{lat}} \cdot \mathrm{Area} (\hat {y}),\tag{9}
$$

where Area(ŷ) denotes an aggregate resource term derived from the predicted utilization of LUT, FF, DSP, and BRAM. This scalar objective is used for ranking and top-k selection, while the full predicted multi-objective QoR vector is retained for Pareto-oriented analysis.

4) Pareto-oriented Search and Evaluation Interface: Chariot then ranks candidates via two complementary views: top-k ranking, evaluated by Regret@k (how close the best design in the model’s top-k is to the global optimum), and Paretooriented analysis, which builds a predicted Pareto frontier from each candidate’s multi-objective QoR vector and compares it to the golden frontier via ADRS.

5) Methodological Role of DSE in Chariot: The DSE stage is core to Chariot, not merely an application of the predictor: a surrogate with low pointwise error is of little use if it fails to preserve candidate ordering or Pareto structure, so Chariot is designed and evaluated as a DSE-oriented ranking model.

## IV. EXPERIMENTAL EVALUATION

We evaluate Chariot on post-implementation QoR prediction and on DSE over disjoint unseen kernels, together with an ablation on pragma encoding modalities.

## A. Experimental Setup

Reporting Protocol: Unless stated otherwise, the numbers reported in this section come from a single training run. Table VII, which carries the baseline comparison, additionally reports the mean and standard deviation over three random seeds (42/123/2026), each seed controlling both the data split and the weight initialisation.

Choice of Evaluation Data: Public HLS datasets are not discriminative for comparing DSE methods: their per-kernel spaces are small $(\sim 10^{3}$ configurations) with post-HLS labels, so the induced Pareto sets are shallow and any sufficiently accurate predictor reaches near-optimal points, compressing method differences to within noise. Meaningful DSE comparison needs a large per-kernel space with post-implementation ground truth, which our database provides.

Moreover, every dataset in Table II, including ours, is kernel-level; to our knowledge no public HLS dataset provides CNN- or Transformer-scale accelerators with QoR labels over a large pragma design space, a limitation we return to in Section IV-E.

Cross-Dataset Validation Benchmark: No public HLS dataset provides all properties required for this study (Table II), yet using one is essential to show our conclusions are not an artifact of our generation rules. We adopt GNΩSIS [34]: it is recent and peer-reviewed, is generated with Vitis HLS using standard #pragma directives so our pipeline applies unmodified, records failed designs, and targets a different device family (Zynq UltraScale+ ZU7EV) from our Zynq-7020 setup, giving cross-dataset and cross-device evidence.

Dataset Construction and Protocol: Chariot is trained on a database of 10 kernels from PolyBench, MachSuite, and CHStone. For each, we generate a large valid pragma space with the AST-based rules engine (Section III-A) and sample a curated set of graph-label pairs; Table V reports the tunable loops, full valid space, and sampled database size per kernel. The sampled database is split 70/15/15 into train/validation/test for QoR prediction.

DSE (Section IV-D) is conducted on nine disjoint unseen kernels not involved in training.

Hardware Flow and Target Device: The ground-truth QoR labels are obtained by running the full AMD/Xilinx Vitis HLS 2022.1 flow with downstream implementation. Our current experimental setup uses the Zynq-7020 FPGA (part xc7z020clg484-3).

Model Training and Reproducibility: All GNN models are implemented in PyTorch Geometric and trained on an NVIDIA RTX 4080 GPU with Adam (initial learning rate 0.001, batch size 16), a plateau-based learning-rate scheduler, and up to 2000 epochs with early stopping.

Baseline Configuration and Fairness: Chariot is compared against representative graph-based baselines under a unified protocol: unless a baseline requires unavailable intermediate artifacts, all models use the same sampled database, train/validation/test split, post-implementation labels, comparable early stopping, and the same tuning budget where possible.

Scope of the Baseline Set: The methods compared head-to-head address the same task under the same inputs: predicting and ranking QoR for a program under a pragma configuration. IRONMAN-PRO [21] appears in Table I as closely related in spirit, but formulates a different problem: it consumes data-flow graphs, predicts critical path with DSP and LUT usage, and its RL agent explores the resource-allocation space (assigning operations to DSP or LUT) rather than loop and array directives. Including it quantitatively would require redefining its input representation and action space. We therefore position it qualitatively; this reflects a difference in problem formulation, not a judgement about the method.

Evaluation Metrics: For QoR prediction, we use Mean Absolute Percentage Error (MAPE) to evaluate regression accuracy on latency, LUT, FF, DSP, and BRAM, and we report Accuracy and F1-score for failure classification. For DSE, we use the Average Distance from Reference Set (ADRS) to quantify how closely the approximate Pareto frontier found by the surrogate covers the reference Pareto set:

$$
A D R S (\Gamma , \Omega) = \frac {1}{| \Gamma |} \sum_ {\gamma \in \Gamma} \min _ {\omega \in \Omega} f (\gamma , \omega)\tag{10}
$$

where $f(\gamma ,\omega)$ computes the Chebyshev distance between two design points, normalized by the PPA values of a reference baseline design. We also use Top-k Regret to measure ranking quality:

$$
\text {Regret} @ k = \frac {\min _ {i \in \operatorname{Top} - k (\hat {y})} \operatorname{Obj} \left(x _ {i}\right) - \operatorname{Obj} \left(x ^ {*}\right)}{\operatorname{Obj} \left(x ^ {*}\right)} \times 100 \%.\tag{11}
$$

Here Top- $k(\hat{y})$ is the k best-predicted designs, Obj(x) the true objective, and $x^{*}$ the true optimum.

TABLE V: Design Space and Database Statistics for Training Kernels. Node/edge counts are for one representative configuration; the Total column gives the range over all sampled configurations.

| Kernel Name | jpeg decode | aes | gemm-blocked | spmv-ellpack | stencil | 2mm | 3mm | bicg | doitgen | syrk | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| # Tunable Loops | 8 | 6 | 5 | 2 | 4 | 6 | 9 | 3 | 5 | 5 | - |
| # Design Configs | 4,687,500 | 187,500 | 37,500 | 300 | 7,500 | 187,500 | 23.4M | 1,500 | 37,500 | 37,500 | 28.5M+ |
| Training DB (Valid/Total) | 2,255/2,760 | 1,230/1,380 | 88/125 | 112/126 | 126/126 | 1,194/1,380 | 993/1,380 | 602/630 | 954/1,380 | 1,260/1,380 | 8,814/10,667 |
| # Nodes | 1,753 | 1,724 | 233 | 165 | 194 | 343 | 472 | 240 | 289 | 227 | 161-1,756 |
| # Edges | 7,586 | 7,338 | 941 | 651 | 782 | 1,398 | 1,940 | 957 | 1,174 | 909 | 642-7,592 |

TABLE VI: Impact of pragma encoding modalities (using GINEConv layers). Regression metrics are reported in MAPE (%).

| Mod. | Val. | Lat. | LUT | FF | DSP | BRAM | Time |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Type | Loss | (%) | (%) | (%) | (%) | (%) | (hrs) |
| ENR | 2.28 | 8.24 | 6.65 | 7.03 | 7.19 | 11.84 | 7.39 |
| FP | 9.81 | 13.34 | 27.51 | 35.33 | 14.44 | 112.3 | 2.64 |
| HTA | 2.39 | 8.18 | 6.55 | 7.75 | 5.51 | 13.16 | 5.87 |
| SNR | 2.13 | 7.68 | 6.21 | 6.79 | 6.60 | 10.57 | 10.22 |

## B. Ablation on Pragma Encoding Modalities

We first study the effect of the pragma encoding strategy with the graph-construction pipeline and GNN backbone fixed, isolating how optimization semantics are placed into the graph (Section III-C).

Table VI shows different accuracy/efficiency trade-offs across the four modalities. Feature Propagation (FP) is weakest overall: injecting semantics directly into target nodes appears to make program structure and directive effects harder to disentangle, and although it trains fastest its accuracy is clearly less competitive.

HTA is competitive and best on DSP, but its dual-channel encoding adds redundancy without consistently helping other metrics. SNR attains the lowest validation loss and best MAPE on several targets, showing that pragma-node semantics give informative local signals. ENR nonetheless offers the best overall trade-off among accuracy, training cost, and relational interpretability, aligning with relation-centric message passing over applies\_to edges.

Strategic Selection:

We adopt ENR as Chariot’s default: although SNR achieves the best validation loss, ENR better isolates the heterogeneous graph’s architectural benefits from feature-placement effects and offers higher training efficiency.

## C. Comparison with State-of-the-Art Methods

We compare Chariot against representative graph-based baselines, GNN-DSE [17], HGBO-DSE [18], HARP [19], and Balor [22], under a consistent environment where possible, plus four Chariot variants differing only in the convolution backbone: C.-Trans., C.-GAT, C.-RGCN, and C.-GINE (TransformerConv, GATConv, RGCNConv, GINEConv).

The results in Table VII show that Chariot attains the lowest error on all five regression targets. Averaged over three seeds, it reduces latency MAPE to 8.43% and LUT to 6.59%, versus 10.52%/11.40% for GNN-DSE and 10.82%/7.21% for HARP, with clearly larger errors for HGBO and Balor; it also has low run-to-run variation, which matters because a seed-unstable surrogate is unreliable for search. The closest baseline, HARP, trails by 0.6 (LUT) and 1.2 (FF) points but 2.5 (DSP) and 5.3 (BRAM). BRAM is hardest for every method, reflecting the database’s skewed BRAM distribution (only two of ten training kernels instantiate on-chip memory); Chariot alone keeps this error near the other targets, consistent with its explicit modeling of memory objects and the load/store operations that access them.

Table VIII isolates the heterogeneous convolution with everything else fixed. GINE attains the lowest error on all five regression targets plus the highest accuracy and F1, and is the only operator that consumes the continuous applies\_to edge features; RGCN, limited to the discrete relation type, is the closest competitor but trails GINE on every metric. (HGT is argued rather than measured, per the table footnote.)

Cross-Dataset Validation. Since the comparison above uses our own database, the ranking might reflect our generation rules rather than the representation. We therefore retrained all five methods from scratch on GNΩSIS [34], using the same protocol as Table VII with no change to our pipeline (Table IX). Chariot again attains the lowest error on all five targets, and the margin holds even though this dataset differs from ours in generation rules, device family, and label type. The ranking is thus not an artifact of our data. Error orderings do differ across datasets: e.g., Balor is second-best on LUT here but among the weakest on ours, consistent with datasetspecific label semantics and resource distributions.

The gap to the single-graph baselines underscores graph fidelity: they infer pragma effects from implicit contexts, whereas Chariot explicitly links directives to hardwarerelevant targets via heterogeneous node and edge types, its applies\_to edges capturing directive-to-target interactions that homogeneous-style formulations can dilute.

## D. Design Space Exploration Results

Finally, we evaluate Chariot in its target setting: DSE on the nine unseen kernels, disjoint from training. For each, Chariot builds a candidate space with the AST-based rules engine and adaptive pruning of Section III-E, then uses the surrogate to rank and identify promising candidates.

Table XI reports, for each unseen kernel, both the size of the graphs the surrogate must process and the effective size of the candidate space. Two observations follow. First, the graphs are of the same order as the training kernels’ (no extrapolation in graph size). Second, the candidate spaces are far less redundant than their raw size suggests: on average only 33.2% of the configurations of a kernel produce a distinct QoR vector, and only 226, roughly 5%, are Pareto-optimal. The task is therefore not trivially solved by any accurate predictor: the surrogate has to separate a small non-dominated set from thousands of nearduplicates, and the ordering among those few points, rather than absolute error, determines exploration quality.

TABLE VII: Comparison of QoR prediction against representative graph-based baselines. Regression metrics are MAPE (%) and classification metrics are reported in raw (%); all entries are mean ± standard deviation over three random seeds (42/123/2026), each seed controlling both the data split and the weight initialisation. Lower is better for regression, higher for classification.

![](images/FRA9GXLC/page_10_chart_2.jpg)

<table><tr><td>Graph</td><td>Model</td><td>Lat.</td><td>LUT</td><td>FF</td><td>DSP</td><td>BRAM</td><td>Acc.</td><td>F1</td></tr><tr><td rowspan="4">Single-graph</td><td>GNN-DSE [17]</td><td>10.52 ± 0.47</td><td>11.40 ± 1.05</td><td>13.48 ± 1.78</td><td>9.07 ± 1.21</td><td>21.60 ± 2.51</td><td>94.42 ± 0.85</td><td>83.60 ± 2.31</td></tr><tr><td>HGBO [18]</td><td>23.14 ± 9.06</td><td>24.00 ± 13.12</td><td>26.58 ± 11.98</td><td>17.36 ± 6.31</td><td>34.72 ± 9.16</td><td>92.73 ± 0.34</td><td>77.12 ± 1.56</td></tr><tr><td>HARP [19]</td><td>10.82 ± 0.42</td><td>7.21 ± 0.39</td><td>8.40 ± 0.40</td><td>8.73 ± 0.26</td><td>17.64 ± 1.20</td><td>94.27 ± 0.32</td><td>84.38 ± 0.78</td></tr><tr><td>Balor [22]</td><td>11.70 ± 0.58</td><td>24.66 ± 0.98</td><td>28.56 ± 1.52</td><td>10.46 ± 1.27</td><td>26.98 ± 1.84</td><td>86.91 ± 0.51</td><td>72.64 ± 0.35</td></tr><tr><td>Hetero</td><td>Chariot (ours)</td><td>8.43 ± 0.34</td><td>6.59 ± 0.22</td><td>7.21 ± 0.16</td><td>6.26 ± 0.85</td><td>12.39 ± 0.58</td><td>95.38 ± 1.15</td><td>84.97 ± 1.76</td></tr></table>

![](images/FRA9GXLC/page_10_chart_4.jpg)

![](images/FRA9GXLC/page_10_chart_5.jpg)

(a) mvt

![](images/FRA9GXLC/page_10_chart_7.jpg)

(d) gramschmidt

(b) sha

![](images/FRA9GXLC/page_10_chart_10.jpg)

(e) md

(c) atax

![](images/FRA9GXLC/page_10_chart_13.jpg)

(f) viterbi

Fig. 5: Pareto frontier comparison on six representative unseen kernels drawn from the nine-kernel DSE benchmark set: (a) mvt, (b) sha, (c) atax, (d) gramschmidt, (e) md, and (f) viterbi. In these representative cases, the Pareto frontier induced by Chariot closely follows the true Pareto set, indicating that the surrogate preserves the multi-objective structure required for practical design exploration.

TABLE VIII: Ablation on the heterogeneous convolution backbone, with the graph construction, features and training protocol held fixed. Regression metrics are MAPE (%) and classification metrics raw (%). All numbers are from a single training run; the corresponding three-seed means for the C.- GINE backbone (reported as Chariot) are given in Table VII.

TABLE IX: Cross-dataset QoR prediction on the public GNΩSIS dataset (Zynq UltraScale+ ZU7EV, post-HLS labels). MAPE (%), lower is better.

| Backbone | Lat. | LUT | FF | DSP | BRAM | Acc. | F1 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| C.-Trans. | 15.06 | 13.39 | 14.03 | 11.24 | 19.90 | 94.69 | 83.81 |
| C.-GAT | 11.95 | 11.70 | 14.63 | 9.84 | 19.80 | 94.00 | 81.47 |
| C.-RGCN | 9.71 | 7.11 | 8.25 | 9.46 | 14.00 | 95.38 | 83.19 |
| C.-GINE | 8.24 | 6.65 | 7.03 | 7.19 | 11.84 | 96.64 | 86.10 |

Only GINE consumes the continuous applies\_to edge features; RGCN uses the discrete relation type alone. HGT is omitted: on the 22-relation schema of Table IV it cannot consume continuous edge features and the library kernel it relies on fails on this schema. Its behavior is instead indicated by the attention-based C.-Trans. variant.

| Model | Lat. | LUT | FF | DSP | BRAM |
| --- | --- | --- | --- | --- | --- |
| GNN-DSE [17] | 9.59 | 14.37 | 16.09 | 26.61 | 11.58 |
| HGBO [18] | 30.40 | 15.73 | 17.50 | 33.85 | 19.70 |
| HARP [19] | 7.04 | 12.99 | 16.40 | 13.75 | 9.02 |
| Balor [22] | 7.47 | 12.09 | 16.20 | 24.50 | 12.96 |
| Chariot (ours) | 4.45 | 8.32 | 10.98 | 10.65 | 6.33 |

Efficiency Analysis: Table X shows that Vivado-based exhaustive exploration requires an average of approximately 6.7 days across the nine unseen kernels, whereas Chariot completes surrogate-based exploration in only 8.22 minutes on average, a roughly three-orders-of-magnitude speedup.

Quality and Ranking Analysis: Beyond runtime reduction, Chariot also demonstrates strong exploration quality. Averaged across the nine unseen kernels, Chariot achieves the best ADRS (5.59%), ahead of HARP (5.74%), Balor (7.89%), GNN-DSE (12.31%) and HGBO-DSE (12.54%). The margin is considerably wider on the regret metrics: Chariot reduces Regret@50 to 15.96%, Regret@100 to 8.22% and Regret@500 to 1.50%, improving on the strongest baseline at each budget by factors of 2.3×, 3.0× and 4.8× respectively. Table X also shows that no method dominates on every kernel: HARP is best on md, Balor on gramschmidt and bfs, and HGBO-DSE on gesummv. Chariot’s weakest result is bfs (ADRS 16.18%), an irregular memory-bound kernel on which the baselines themselves disagree sharply (GNN-DSE 44.00%, HGBO-DSE 33.36%, HARP 3.34%, Balor 3.30%). The advantage of Chariot is therefore clearest in the regret metrics, which measure whether the top-ranked candidates are near-optimal, rather than per-kernel Pareto coverage alone.

TABLE X: DSE efficiency and exploration quality on the nine unseen kernels. Quality metrics are percentages (lower is better); best per column of each block in bold.

| Metric | Method | mvt | sha | atax | digit rec. | md | gesummv | gram-schmidt | bfs | viterbi | Avg. |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| # Configs | - | 2,646 | 3,000 | 3,030 | 4,008 | 4,200 | 4,740 | 4,800 | 5,098 | 6,300 | 4,202 |
| DSE time | Vivado Ours | ∼4d5m | ∼3d5m | ∼3d5m | ∼6d8m | ∼6d8m | ∼7d9m | ∼7d9m | ∼9d10m | ∼15d15m | ∼6.7d8.2m |
| ADRS (%) | GNN-DSE [17] HGBO [18] HARP [19] Balor [22] Ours | 6.916.477.5721.213.34 | 3.0711.971.753.091.64 | 4.137.064.864.800.87 | 9.9819.268.605.146.42 | 12.379.651.379.672.93 | 13.995.508.758.906.40 | 3.264.346.792.274.72 | 44.0033.363.343.3016.18 | 13.0415.298.5912.677.85 | 12.3112.545.747.895.59 |
| Regret@50 (%) | GNN-DSE [17] HGBO [18] HARP [19] Balor [22] Ours | 108.89113.540.00200.806.81 | 13.9884.12100.3352.963.88 | 5.63101.490.000.665.63 | 3.519.264.0011.188.87 | 95.3729.8599.8929.8529.85 | 0.35105.500.000.000.35 | 2.822.820.0097.900.00 | 125.7128.9823.980.0015.81 | 115.9941.58100.2119.9372.48 | 52.4757.4636.4945.9215.96 |
| Regret@100 (%) | GNN-DSE [17] HGBO [18] HARP [19] Balor [22] Ours | 108.89108.890.00183.482.30 | 13.9884.1212.3440.833.88 | 2.12101.490.000.000.66 | 3.513.294.005.444.00 | 95.3729.8598.1029.8526.96 | 0.350.000.000.000.00 | 2.822.820.0097.900.00 | 125.7110.6823.980.0015.81 | 106.5741.5884.5619.9320.39 | 51.0442.5224.7841.948.22 |
| Regret@500 (%) | GNN-DSE [17] HGBO [18] HARP [19] Balor [22] Ours | 0.000.000.000.000.00 | 0.0023.052.0411.740.00 | 0.0030.970.000.000.00 | 2.462.461.342.461.34 | 95.3726.9628.400.000.00 | 0.000.000.000.000.00 | 0.000.000.0097.900.00 | 9.309.3015.810.009.30 | 31.3737.6817.7817.782.82 | 15.3914.497.2614.431.50 |

TABLE XI: The nine unseen DSE kernels: graph size and effective size of the candidate space. Graph sizes are the range observed over sampled configurations of the same kernel; ‘Unique QoR’ counts configurations with a distinct measured QoR vector, and ‘Pareto’ counts the non-dominated ones.

| Kernel | # Nodes | # Edges | # Cfg. | Unique QoR | Uniq.% | Pareto |
| --- | --- | --- | --- | --- | --- | --- |
| mvt | 230–239 | 924–942 | 2,646 | 1,660 | 62.7 | 548 |
| sha | 805–812 | 3,456–3,470 | 3,000 | 306 | 10.2 | 1 |
| atax | 249–257 | 1,006–1,022 | 3,030 | 1,193 | 39.4 | 69 |
| digit_rec. | 316–321 | 1,270–1,280 | 4,008 | 975 | 24.3 | 102 |
| md | 373–379 | 1,538–1,550 | 4,200 | 1,774 | 42.2 | 190 |
| gesummv | 304–313 | 1,236–1,254 | 4,740 | 1,379 | 29.1 | 835 |
| gramschmidt | 438–446 | 1,834–1,850 | 4,800 | 1,667 | 34.7 | 235 |
| bfs | 327–331 | 1,334–1,342 | 5,098 | 1,554 | 30.5 | 22 |
| viterbi | 650–659 | 2,736–2,754 | 6,300 | 1,604 | 25.5 | 35 |
| Avg / overall | 230–812 | 924–3,470 | 4,202 | 1,346 | 33.2 | 226 |

Single-graph baselines are occasionally competitive on specific kernels but less consistent overall; the advantage is starkest on the control-intensive viterbi, where Chariot attains the best ADRS (7.85%) and cuts Regret@500 to 2.82% (versus 17.78% for the strongest baseline).

These results indicate that Chariot’s compiler-aware heterogeneous representation improves not only pointwise QoR estimation but also the preservation of design-space ordering, making it a more reliable ranking model for exploration, especially on kernels whose optimization effects propagate through complex structural or memory dependencies.

Cost Breakdown: The speed-up above refers to surrogatebased evaluation and ranking; we separate it from other costs. Measured on one RTX 4080 GPU (pre-processing on a single CPU core, inference batched): the compiler-aware front end (the step our representation adds) runs once per benchmark, not per candidate, since the base graph is reused and mutated in memory, at 0.11–0.18 s (below 0.1% of the budget). Per candidate, cost is dominated by graph mutation and feature instantiation (0.18–0.76 s, embarrassingly parallel), with a 0.30–0.98 ms forward pass. Golden validation by the full flow (minutes to hours per design) applies only to the finally selected designs. Under the identical protocol the baselines prepare a candidate in 0.01–0.06 s with 0.03–0.24 ms inference; Chariot’s higher per-candidate cost (the price of compiler-aware linking and relation-specific message passing) remains negligible in absolute terms. The main structural cost is offline training, 7.1–8.6 h versus ∼0.5 h (GNN-DSE, HGBO-DSE), 2.3 h (HARP), and 0.3 h (Balor); this is a onetime cost, amortized over every exploration and negligible beside the 6.7-day Vivado flow it replaces.

Fig. 5 visualizes Pareto-frontier quality on six representative unseen kernels; the Chariot-induced frontier closely tracks the This article has been accepted for publication in IEEE Transactions on Computer-Aided Design of Integrated Circuits and Systems. This is the author's version which has not been fully edi content may change prior to final publication. Citation information: DOI 10.1109/TCAD.2026.3732102

true Pareto set.

## E. Scope of the Evaluation

Chariot is evaluated on kernel-level HLS designs, whose graphs reach roughly 1.8k nodes and 7.6k edges (Table V); we do not claim results on CNN- or Transformer-scale accelerators. What prevents such an evaluation is data, not the representation: a learned surrogate needs thousands of labeled configurations per program, each with QoR from a complete synthesis-plus-implementation flow, and every public HLS dataset (Table II) is built from kernel-level programs. Evaluating at that scale would therefore first require constructing such a dataset, i.e. thousands of full flow runs on designs individually far more expensive to compile than the kernels used here.

Two properties nevertheless suggest the representation itself carries over. First, CNN and Transformer accelerators are dominated by dense matrix multiplication together with the loop and memory directives Chariot already models (GEMM-style kernels are in our training suite), and compiler-aware resolution of a directive to the memory object and its load/store operations does not depend on design size. Second, node features are fixed-width and both graph construction and message passing are linear in $\left|V\right|+\left|E\right|$ , so cost grows linearly rather than combinatorially. A full study at that scale is the natural next step rather than a property demonstrated here.

## V. CONCLUSION

We presented Chariot, an end-to-end framework for HLS QoR prediction and design space exploration that combines compiler-aware pragma-to-target linking with an explicit heterogeneous graph formulation. By modeling directives and their hardware-relevant targets more explicitly than singlegraph baselines, Chariot attains strong post-implementation QoR accuracy, improves ranking quality and Pareto-frontier approximation on unseen kernels, and reduces exploration from days of synthesis to minutes of surrogate inference. Effective HLS surrogate modeling thus benefits not only from stronger predictors but from representations that explicitly preserve directive-to-target semantics.

## ACKNOWLEDGMENT

Code and data availability. All code and the post-implementation design database are publicly available at [https://github.com/calas-leohuang/chariot](https://github.com/calas-leohuang/chariot).

Use of generative AI. Generative AI tools (Claude) were used solely for language editing and grammar checking. All technical content, ideas, and results are original work by the authors.

## REFERENCES

[1] J. Cong, B. Liu, S. Neuendorffer, J. Noguera, K. Vissers, and Z. Zhang, “High-level synthesis for FPGAs: From prototyping to deployment,” IEEE TCAD, vol. 30, no. 4, pp. 473–491, 2011.

[2] B. C. Schafer and Z. Wang, “High-level synthesis design space explo- ¨ ration: Past, present, and future,” IEEE TCAD, vol. 39, no. 10, pp. 2628–2639, 2020.

[3] J. Cong, J. Lau, G. Liu, S. Neuendorffer, P. Pan, K. Vissers, and Z. Zhang, “FPGA HLS today: Successes, challenges, and opportunities,” ACM TRETS, vol. 15, no. 4, pp. 1–42, 2022.

[4] H. Ren, S. Nath, Y. Zhang, H. Chen, and M. Liu, “Why are graph neural networks effective for EDA problems? (invited paper),” in Proc. ICCAD, 2022, pp. 1–9.

[5] G. Huang, J. Hu, Y. He, J. Liu, M. Ma, Z. Shen, J. Wu, Y. Xu, H. Zhang, K. Zhong et al., “Machine learning for electronic design automation: A survey,” ACM TODAES, vol. 26, no. 5, pp. 1–46, 2021.

[6] G. Zhong, A. Prakash, Y. Liang, T. Mitra, and S. Niar, “Lin-Analyzer: A high-level performance analysis tool for FPGA-based accelerators,” in Proc. DAC, 2016, pp. 1–6.

[7] G. Zhong, A. Prakash, S. Wang, Y. Liang, T. Mitra, and S. Niar, “Design space exploration of FPGA-based accelerators with multi-level parallelism,” in Proc. DATE, 2017, pp. 1141–1146.

[8] S. Wang, Y. Liang, and W. Zhang, “FlexCL: An analytical performance model for OpenCL workloads on flexible FPGAs,” in Proc. DAC, 2017, pp. 1–6.

[9] J. Zhao, L. Feng, S. Sinha, W. Zhang, Y. Liang, and B. He, “COMBA: A comprehensive model-based analysis framework for high level synthesis of real applications,” in Proc. ICCAD. IEEE, 2017, pp. 430–437.

[10] A. Sohrabizadeh, C. H. Yu, M. Gao, and J. Cong, “AutoDSE: Enabling software programmers to design efficient FPGA accelerators,” ACM TODAES, vol. 27, no. 4, pp. 32:1–32:27, 2022.

[11] S. Dai, Y. Zhou, H. Zhang, E. Ustun, E. F. Y. Young, and Z. Zhang, “Fast and accurate estimation of quality of results in high-level synthesis with machine learning,” in Proc. FCCM, 2018, pp. 129–132.

[12] H. M. Makrani, F. Farahmand, H. Sayadi, S. Bondi, S. M. P. Dinakarrao, H. Homayoun, and S. Rafatirad, “Pyramid: Machine learning framework to estimate the optimal timing and resource usage of a high-level synthesis design,” in Proc. FPL, 2019, pp. 344–351.

[13] P. Goswami, B. C. Schaefer, and D. Bhatia, “Machine learning based fast and accurate high level synthesis design space exploration: From graph to synthesis,” Integration, vol. 88, pp. 116–124, 2023.

[14] Z. Wu, S. Pan, F. Chen, G. Long, C. Zhang, and P. S. Yu, “A comprehensive survey on graph neural networks,” IEEE Transactions on Neural Networks and Learning Systems, vol. 32, no. 1, pp. 4–24, 2020.

[15] E. Ustun, C. Deng, D. Pal, Z. Li, and Z. Zhang, “Accurate operation delay prediction for FPGA HLS using graph neural networks,” in Proc. ICCAD, 2020, pp. 1–9.

[16] L. Ferretti, A. Cini, G. Zacharopoulos, C. Alippi, and L. Pozzi, “Graph neural networks for high-level synthesis design space exploration,” ACM TODAES, vol. 28, no. 2, 2022.

[17] A. Sohrabizadeh, Y. Bai, Y. Sun, and J. Cong, “Automated accelerator optimization aided by graph neural networks,” in Proc. DAC, 2022, pp. 55–60.

[18] H. Kuang, X. Cao, J. Li, and L. Wang, “HGBO-DSE: Hierarchical GNN and bayesian optimization based HLS design space exploration,” in Proc. ICFPT, 2023, pp. 106–114.

[19] A. Sohrabizadeh, Y. Bai, Y. Sun, and J. Cong, “Harnessing GNNs for robust representation learning in high-level synthesis,” IEEE Transactions on Circuits and Systems for Artificial Intelligence, 2024.

[20] M. Gao, J. Zhao, Z. Lin, and M. Guo, “Hierarchical source-to-post-route QoR prediction in high-level synthesis with GNNs,” in Proc. DATE, 2024, pp. 1–6.

[21] N. Wu, Y. Xie, and C. Hao, “IRONMAN-PRO: Multiobjective design space exploration in HLS via reinforcement learning and graph neural network-based modeling,” IEEE TCAD, vol. 42, no. 3, pp. 900–913, 2023.

[22] E. Murphy and L. Josipovic, “Balor: HLS source code evaluator based ´ on custom graphs and hierarchical GNNs,” in Proc. ICCAD, 2024.

[23] Z. Lin, Z. Yuan, J. Zhao, W. Zhang, H. Wang, and Y. Tian, “PowerGear: Early-stage power estimation in FPGA HLS via heterogeneous edgecentric GNNs,” in Proc. DATE. IEEE, 2022, pp. 1234–1239.

[24] C. Xiong, C. Liu, H. Li, and X. Li, “HLSPilot: LLM-based high-level synthesis,” in Proc. ICCAD, 2024, pp. 226:1–226:9.

[25] N. Prakriya, Z. Ding, Y. Sun, and J. Cong, “LIFT: LLM-based pragma insertion for HLS via GNN supervised fine-tuning,” 2025, arXiv:2504.21187.

[26] H. Wang, X. Wu, Z. Ding, S. Zheng, C. Wang, N. Prakriya, T. Nowatzki, Y. Sun, and J. Cong, “LLM-DSE: Searching accelerator parameters with LLM agents,” 2025, arXiv:2505.12188.

[27] Y. Bai, A. Sohrabizadeh, Y. Sun, and J. Cong, “Improving GNN-based accelerator design automation with meta learning,” in Proc. DAC, 2022, pp. 1347–1350.

[28] N. Wu, H. Yang, Y. Xie, P. Li, and C. Hao, “High-level synthesis performance prediction using GNNs: Benchmarking, modeling, and advancing,” in Proc. DAC, 2022, pp. 49–54.

[29] U. Alon and E. Yahav, “On the bottleneck of graph neural networks and its practical implications,” in Proc. ICLR, 2021.

[30] L. Ferretti, J. Kwon, G. Ansaloni, G. Di Guglielmo, L. Carloni, and L. Pozzi, “DB4HLS: A database of high-level synthesis design space explorations,” IEEE Embedded Systems Letters, vol. 13, no. 4, pp. 194–197, 2021.

[31] Z. Wei, A. Arora, R. Li, and L. K. John, “HLSDataset: Open-source dataset for ML-assisted FPGA design using high level synthesis,” in Proc. ASAP, 2023, pp. 197–204.

[32] Y. Bai, A. Sohrabizadeh, Z. Qin, Z. Hu, Y. Sun, and J. Cong, “Towards a comprehensive benchmark for high-level synthesis targeted to FPGAs,” in Proc. NeurIPS, 2023.

[33] Z. Peng, Z. Li, M. Gao, Q. Xu, C. Zhang, and J. Zhao, “ForgeHLS: A large-scale, open-source dataset for high-level synthesis,” arXiv preprint arXiv:2507.03255, 2025.

[34] A. Ferikoglou, D. Tomkou, D. Masouros, D. Soudris, and S. Xydis, “GNΩSIS: Lessons learned in generating a high-level synthesis dataset,” ACM TACO, vol. 23, no. 1, 2026.

[35] C. Cummins, Z. V. Fisches, T. Ben-Nun, T. Hoefler, M. F. P. O’Boyle, and H. Leather, “ProGraML: A graph-based program representation for data flow analysis and compiler optimizations,” in Proc. ICML, 2021, pp. 2244–2253.

[36] M. Schlichtkrull, T. N. Kipf, P. Bloem, R. Van Den Berg, I. Titov, and M. Welling, “Modeling relational data with graph convolutional networks,” in European Semantic Web Conference (ESWC). Springer, 2018, pp. 593–607.

[37] X. Wang, H. Ji, C. Shi, B. Wang, Y. Ye, P. Cui, and P. S. Yu, “Heterogeneous graph attention network,” in The World Wide Web Conference, 2019, p. 2022–2032.

[38] Z. Hu, Y. Dong, K. Wang, and Y. Sun, “Heterogeneous graph transformer,” in Proceedings of The Web Conference, 2020, p. 2704–2710.

[39] L.-N. Pouchet. (2012) PolyBench/C: The polyhedral benchmark suite. [Online]. Available: [https://www.cs.colostate.edu/∼pouchet/software/ polybench/](https://www.cs.colostate.edu/~pouchet/software/polybench/)

[40] B. Reagen, R. Adolf, Y. S. Shao, G.-Y. Wei, and D. Brooks, “MachSuite: Benchmarks for accelerator design and customized architectures,” in Proc. IISWC, 2014, pp. 110–119.

[41] Y. Hara, H. Tomiyama, S. Honda, H. Takada, and K. Ishii, “CHStone: A benchmark program suite for practical C-based high-level synthesis,” in Proc. ISCAS, 2008, pp. 1192–1195.

[42] W. Hu, B. Liu, J. Gomes, M. Zitnik, P. Liang, V. Pande, and J. Leskovec, “Strategies for pre-training graph neural networks,” in Proc. ICLR, 2020.

[43] K. Xu, W. Hu, J. Leskovec, and S. Jegelka, “How powerful are graph neural networks?” in Proc. ICLR, 2019.

![](images/FRA9GXLC/page_13_image_17.jpg)

Yanlong Huang (Student Member, IEEE) is a Ph.D. student in the Department of Electrical Engineering, City University of Hong Kong, Hong Kong. He received the B.S. and M.S. degrees in Electrical Engineering from the University of Massachusetts Lowell, MA, USA, in 2017 and 2019, respectively, and the M.Sc. degree in Integrated Circuit Design Engineering from the Hong Kong University of Science and Technology, Hong Kong, in 2022. His research interests include high-level synthesis, design space exploration for FPGAs, hardware/software co-

design, and LLM-assisted FPGA design flows.

![](images/FRA9GXLC/page_13_image_20.jpg)

**Jierui Liu** (Student Member, IEEE) is a Ph.D. student in the Department of Electrical Engineering, City University of Hong Kong, Hong Kong. She received the B.Eng. degree in Information Engineering from City University of Hong Kong in 2022. Her research interests focus on the efficient design of RISC-V processors, EDA tools, and efficient design space exploration.

![](images/FRA9GXLC/page_13_image_22.jpg)

**Yuhan She** received the Ph.D. degree in Electrical Engineering from the City University of Hong Kong, Hong Kong SAR, in 2025, following the B.Eng. degree from Zhejiang University, China, in 2021. His research interests include high-level synthesis, design space exploration for RISC-V architecture, and hardware/software co-design.

![](images/FRA9GXLC/page_13_image_24.jpg)

**Rongliang Fu** received his Ph.D. in Computer Science and Engineering from The Chinese University of Hong Kong in March 2026, following an M.S. from the University of Chinese Academy of Sciences in June 2021 and a B.S. in Software Engineering from Northwestern Polytechnical University in June 2018. He was awarded the Hong Kong RGC JRFS 2026/27 and has authored over 40 papers across major journals (IEEE TC and IEEE TCAD) and conferences (DAC, DATE, ICCAD, etc.). His research spans electronic design automation (EDA), especially in logic optimization and EDA for superconducting electronics.

![](images/FRA9GXLC/page_13_image_27.jpg)

**Hong Yan** (Fellow, IEEE) received the Ph.D. degree from Yale University, New Haven, CT, USA. He was a Professor of imaging science with the University of Sydney, Sydney, NSW, Australia and is currently a Wong Chun Hong Professor of Data Engineering and Chair Professor of Computer Engineering with City University of Hong Kong, Hong Kong. He has more than 600 journal and conference publications in his research fields, which include image processing, pattern recognition, and bioinformatics. Professor Yan is an IAPR Fellow. He was the recipient of the

2016 Norbert Wiener Award from the IEEE SMC Society for contributions to image and biomolecular pattern recognition techniques. He is a Foreign Member of the European Academy of Sciences and Arts and a Fellow of U.S. National Academy of Inventors.

![](images/FRA9GXLC/page_13_image_30.jpg)

**Tsung-Yi Ho** (F’24) is a Professor in the Department of Computer Science and Engineering, The Chinese University of Hong Kong (CUHK). He received his Ph.D. in Electrical Engineering from National Taiwan University in 2005. His research interests include several areas of computing and emerging technologies, especially in the design automation of microfluidic biochips. He was a recipient of the Best Paper Award at the IEEE Transactions on Computer-Aided Design of Integrated Circuits and Systems in 2015. Currently, he serves as the

VP Conferences of IEEE CEDA, and the Executive Committee of ASP-DAC and ICCAD. He is a Distinguished Member of ACM and a Fellow of IEEE.

![](images/FRA9GXLC/page_13_image_33.jpg)

**Ray C. C. Cheung** (Senior Member, IEEE) received the B.Eng. (Hons.) and M.Phil. degrees in computer engineering and computer science and engineering from The Chinese University of Hong Kong, Hong Kong, and the D.I.C. and Ph.D. degrees in computing from Imperial College London, London, U.K. He is a Professor with the Department of Electrical Engineering, and Department of Computer Science. He is also the Associate Provost (Digital Learning) and Director of Institute of Future Learning at City University of Hong Kong. His current research inter-

ests include cryptographic processor designs and embedded system designs. Prof. Cheung served as the Technical Chair for FPT’02, the General Chair/Co-Chair for ARC’12, FPT’22 and ASAP’24. He is currently an Associate Editor of the Journal of Cryptographic Engineering (Springer) and the Frontiers in High Performance Computing (Frontiers), the Chair of the IEEE Hong Kong Section, IEEE Region 10 Student Activities Chair (North Asia), and the Chair of HK STEM Education Alliance. He has been named as the Stanford’s top 2% most highly cited scientist in 2024 and 2025.
